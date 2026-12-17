/**
 * Assembles a real x86-64 Linux executable from portfolio data.
 *
 * The program asks the kernel whether it is being debugged, decrypts its own
 * text with a one-byte XOR loop, prints it and exits. The hero draws its
 * control-flow graph, so every address and operand on the page comes from here.
 */

export type BlockId = "start" | "setup" | "decode" | "print" | "traced" | "exit";

export interface Instruction {
  address: number;
  bytes: number[];
  mnemonic: string;
  operands: string;
  comment?: string;
}

export interface Block {
  id: BlockId;
  label: string;
  address: number;
  instructions: Instruction[];
}

export interface Edge {
  from: BlockId;
  to: BlockId;
  /** Coloured the way IDA does it: jump taken, not taken, unconditional. */
  kind: "taken" | "fallthrough" | "jump";
}

export interface ElfImage {
  bytes: number[];
  blocks: Block[];
  edges: Edge[];
  text: string;
  textAddress: number;
  /** The text as it is stored in the file. */
  encrypted: number[];
  key: number;
}

export interface ElfInput {
  name: string;
  role: string;
  projects: { slug: string }[];
  email: string;
}

export const BASE = 0x400000;
export const HEADERS = 64 + 56;
const KEY = 0x5a;

export const hex = (value: number, width = 0): string =>
  value.toString(16).toUpperCase().padStart(width, "0");

export const hex0x = (value: number): string => `0x${hex(value)}`;

export function le(value: number, size: number): number[] {
  return Array.from({ length: size }, (_, i) => Math.floor(value / 256 ** i) % 256);
}

/**
 * Puts code and data in a 64-bit ELF with one loadable segment. Execution
 * starts at the first byte of the body. Flags are the segment's: 5 to read
 * and execute, 7 to write as well.
 */
export function wrap(body: number[], flags: 5 | 7): number[] {
  const size = HEADERS + body.length;
  return [
    // ELF header
    0x7f, 0x45, 0x4c, 0x46, 2, 1, 1, 0, ...le(0, 8),
    ...le(2, 2), ...le(0x3e, 2), ...le(1, 4),
    ...le(BASE + HEADERS, 8), ...le(64, 8), ...le(0, 8),
    ...le(0, 4), ...le(64, 2), ...le(56, 2), ...le(1, 2), ...le(0, 6),
    // Program header
    ...le(1, 4), ...le(flags, 4), ...le(0, 8), ...le(BASE, 8), ...le(BASE, 8),
    ...le(size, 8), ...le(size, 8), ...le(0x1000, 8),
    ...body,
  ];
}

function ascii(text: string): number[] {
  return Array.from(text, (char) => {
    const code = char.charCodeAt(0);
    if (code > 0x7e || (code < 0x20 && code !== 0x0a)) {
      throw new Error(`elf: "${char}" is not printable ASCII`);
    }
    return code;
  });
}

type Line = [bytes: (address: number, at: (id: BlockId | "text") => number) => number[], mnemonic: string, operands: string | ((textAddress: number) => string), comment?: string];

const raw = (...bytes: number[]) => () => bytes;

/** Displacement from the end of an instruction to its target. */
const short = (opcode: number, target: BlockId) => (address: number, at: (id: BlockId | "text") => number) => {
  const delta = at(target) - (address + 2);
  if (delta < -128 || delta > 127) throw new Error(`elf: jump to ${target} is too far`);
  return [opcode, delta & 0xff];
};

export function buildElf({ name, role, projects, email }: ElfInput): ElfImage {
  const text = `${name}\n${role}\nProjects: ${projects.map((p) => p.slug).join(", ")}\nMail: ${email}\n`;
  const plain = ascii(text);

  const source: { id: BlockId; label: string; lines: Line[] }[] = [
    {
      id: "start",
      label: "start",
      lines: [
        [raw(0xb8, ...le(101, 4)), "mov", "eax, 101", "ptrace"],
        [raw(0x31, 0xff), "xor", "edi, edi", "PTRACE_TRACEME"],
        [raw(0x0f, 0x05), "syscall", ""],
        [raw(0x48, 0x85, 0xc0), "test", "rax, rax", "already traced?"],
        [short(0x78, "traced"), "js", "traced"],
      ],
    },
    {
      id: "setup",
      label: "setup",
      lines: [
        [
          (address, at) => [0x48, 0x8d, 0x35, ...le(at("text") - (address + 7), 4)],
          "lea",
          (textAddress) => `rsi, [${hex0x(textAddress)}]`,
        ],
        [raw(0x31, 0xc9), "xor", "ecx, ecx"],
      ],
    },
    {
      id: "decode",
      label: "decode",
      lines: [
        [raw(0x80, 0x34, 0x0e, KEY), "xor", `byte [rsi+rcx], ${hex0x(KEY)}`],
        [raw(0xff, 0xc1), "inc", "ecx"],
        [raw(0x81, 0xf9, ...le(plain.length, 4)), "cmp", `ecx, ${hex0x(plain.length)}`],
        [short(0x75, "decode"), "jne", "decode"],
      ],
    },
    {
      id: "print",
      label: "print",
      lines: [
        [raw(0x89, 0xca), "mov", "edx, ecx"],
        [raw(0xb8, ...le(1, 4)), "mov", "eax, 1", "write"],
        [raw(0x89, 0xc7), "mov", "edi, eax", "stdout"],
        [raw(0x0f, 0x05), "syscall", ""],
        [raw(0x31, 0xff), "xor", "edi, edi"],
        [short(0xeb, "exit"), "jmp", "exit"],
      ],
    },
    {
      id: "traced",
      label: "traced",
      lines: [[raw(0xbf, ...le(1, 4)), "mov", "edi, 1", "give up"]],
    },
    {
      id: "exit",
      label: "exit",
      lines: [
        [raw(0xb8, ...le(60, 4)), "mov", "eax, 60", "exit"],
        [raw(0x0f, 0x05), "syscall", ""],
      ],
    },
  ];

  // Instruction lengths do not depend on addresses, so one sizing pass is enough.
  const addresses = new Map<BlockId | "text", number>();
  let cursor = BASE + HEADERS;
  for (const block of source) {
    addresses.set(block.id, cursor);
    for (const [encode] of block.lines) {
      const here = cursor;
      cursor += encode(here, () => here).length;
    }
  }
  const textAddress = cursor;
  addresses.set("text", textAddress);
  const at = (id: BlockId | "text") => addresses.get(id)!;

  const code: number[] = [];
  const blocks: Block[] = source.map(({ id, label, lines }) => ({
    id,
    label,
    address: at(id),
    instructions: lines.map(([encode, mnemonic, operands, comment]) => {
      const address = BASE + HEADERS + code.length;
      const bytes = encode(address, at);
      code.push(...bytes);
      return {
        address,
        bytes,
        mnemonic,
        operands: typeof operands === "function" ? operands(textAddress) : operands,
        comment,
      };
    }),
  }));

  const encrypted = plain.map((byte) => byte ^ KEY);
  // Writable, because the text is decrypted in place.
  const bytes = wrap([...code, ...encrypted], 7);

  return {
    bytes,
    blocks,
    edges: [
      { from: "start", to: "traced", kind: "taken" },
      { from: "start", to: "setup", kind: "fallthrough" },
      { from: "setup", to: "decode", kind: "jump" },
      { from: "decode", to: "decode", kind: "taken" },
      { from: "decode", to: "print", kind: "fallthrough" },
      { from: "print", to: "exit", kind: "jump" },
      { from: "traced", to: "exit", kind: "jump" },
    ],
    text,
    textAddress,
    encrypted,
    key: KEY,
  };
}
