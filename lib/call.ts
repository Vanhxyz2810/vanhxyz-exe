/**
 * A second real program, smaller than the hero's: _start calls one function and
 * exits with what it returns. The page steps through it one instruction at a
 * time, so every state it shows is worked out here, by running the program.
 *
 * The function decrypts the first stored byte of the hero's text, which is the
 * first letter of the name. The exit status is that letter.
 */

import { BASE, HEADERS, hex0x, le, wrap } from "@/lib/elf";
import { program } from "@/lib/program";

const BYTE = program.encrypted[0];
const KEY = program.key;
const LETTER = BYTE ^ KEY;

/** What each stack slot is for. Slot 0 is where rsp starts; each next one is 8 bytes lower. */
export const SLOTS = ["argc", "return address", "saved rbp", "local", "reserved"] as const;

interface Machine {
  rip: number;
  /** The slot rsp points at. */
  rsp: number;
  /** The slot rbp points at, or null while rbp is still zero. */
  rbp: number | null;
  rax: number;
  rdi: number;
  rsi: number;
  /** Null where this program has written nothing. */
  stack: (number | null)[];
  exit: number | null;
}

export interface Instruction {
  index: number;
  address: number;
  bytes: number[];
  mnemonic: string;
  operands: string;
  comment?: string;
}

export interface Step extends Machine {
  /** The instruction that led here, or null for the state the kernel hands over. */
  ran: number | null;
  /** The instruction that runs next, or null once the program has exited. */
  next: number | null;
  /** The lowest slot rsp has reached so far. */
  low: number;
  /** What this instruction changed: a register name, or "slot" and its number. */
  changed: string[];
  note: string;
}

type Line = [
  encode: (address: number, at: (label: string) => number) => number[],
  mnemonic: string,
  operands: string,
  run: (m: Machine, at: (label: string) => number) => void,
  note: string,
  comment?: string,
];

const raw = (...bytes: number[]) => () => bytes;

const push = (m: Machine, value: number) => {
  m.rsp += 1;
  m.stack[m.rsp] = value;
};
const pop = (m: Machine) => {
  const value = m.stack[m.rsp]!;
  m.rsp -= 1;
  return value;
};

const source: { label: string; lines: Line[] }[] = [
  {
    label: "_start",
    lines: [
      [
        raw(0xbf, ...le(BYTE, 4)),
        "mov",
        `edi, ${hex0x(BYTE)}`,
        (m) => (m.rdi = BYTE),
        "The first argument travels in rdi. It is the first byte of the text in vanhxyz.elf, as stored: still encrypted.",
        "stored byte",
      ],
      [
        raw(0xbe, ...le(KEY, 4)),
        "mov",
        `esi, ${hex0x(KEY)}`,
        (m) => (m.rsi = KEY),
        "The second argument travels in rsi. It is the key.",
        "key",
      ],
      [
        (address, at) => [0xe8, ...le(at("decode") - (address + 5), 4)],
        "call",
        "decode",
        (m, at) => {
          push(m, m.rip);
          m.rip = at("decode");
        },
        "call pushes the address of the instruction after it, then jumps. That one value is how decode will find its way back.",
      ],
      [
        raw(0x89, 0xc7),
        "mov",
        "edi, eax",
        (m) => (m.rdi = m.rax),
        "Back in _start, with the answer in rax. It becomes the argument of the next call.",
      ],
      [raw(0xb8, ...le(60, 4)), "mov", "eax, 60", (m) => (m.rax = 60), "System call 60 is exit.", "exit"],
      [
        raw(0x0f, 0x05),
        "syscall",
        "",
        (m) => (m.exit = m.rdi & 0xff),
        `The program ends with status ${LETTER}, which is ${hex0x(LETTER)}, the letter ${String.fromCharCode(LETTER)}. Run it, then echo $? to check.`,
      ],
    ],
  },
  {
    label: "decode",
    lines: [
      [
        raw(0x55),
        "push",
        "rbp",
        (m) => push(m, 0),
        "decode saves the caller's rbp before using the register itself. It is zero, because nothing called _start.",
      ],
      [
        raw(0x48, 0x89, 0xe5),
        "mov",
        "rbp, rsp",
        (m) => (m.rbp = m.rsp),
        "rbp now marks the frame. Everything decode owns is addressed from it.",
      ],
      [
        raw(0x48, 0x83, 0xec, 0x10),
        "sub",
        "rsp, 16",
        (m) => (m.rsp += 2),
        "Room for a local. One 8-byte value gets 16 bytes, which keeps rsp on the 16-byte boundary the ABI expects.",
      ],
      [
        raw(0x48, 0x89, 0x7d, 0xf8),
        "mov",
        "[rbp-8], rdi",
        (m) => (m.stack[m.rbp! + 1] = m.rdi),
        "The argument is stored in the frame, at rbp-8.",
      ],
      [
        raw(0x48, 0x8b, 0x45, 0xf8),
        "mov",
        "rax, [rbp-8]",
        (m) => (m.rax = m.stack[m.rbp! + 1]!),
        "And read straight back. Unoptimised code does this all the time, which is what makes it easy to follow.",
      ],
      [
        raw(0x48, 0x31, 0xf0),
        "xor",
        "rax, rsi",
        (m) => (m.rax ^= m.rsi),
        `The byte xor the key gives ${hex0x(LETTER)}. That is the letter ${String.fromCharCode(LETTER)}.`,
      ],
      [
        raw(0xc9),
        "leave",
        "",
        (m) => {
          m.rsp = m.rbp!;
          m.rbp = pop(m) === 0 ? null : m.rbp;
        },
        "leave takes the frame down: rsp goes back to where rbp points, and the saved rbp is popped into place.",
      ],
      [
        raw(0xc3),
        "ret",
        "",
        (m) => (m.rip = pop(m)),
        "ret pops the return address into rip. The frame's bytes are still in memory below rsp. Nothing owns them now, yet a debugger can still read them.",
      ],
    ],
  },
];

function build() {
  // Instruction lengths do not depend on addresses, so one sizing pass is enough.
  const labels = new Map<string, number>();
  let cursor = BASE + HEADERS;
  for (const block of source) {
    labels.set(block.label, cursor);
    for (const [encode] of block.lines) cursor += encode(cursor, () => cursor).length;
  }
  const at = (label: string) => labels.get(label)!;

  const code: number[] = [];
  const runs: Line[] = [];
  const blocks = source.map(({ label, lines }) => ({
    label,
    instructions: lines.map((line): Instruction => {
      const [encode, mnemonic, operands, , , comment] = line;
      const address = BASE + HEADERS + code.length;
      const bytes = encode(address, at);
      code.push(...bytes);
      runs.push(line);
      return { index: runs.length - 1, address, bytes, mnemonic, operands, comment };
    }),
  }));
  const instructions = blocks.flatMap((block) => block.instructions);

  // On Linux the kernel zeroes the general registers and leaves rsp at argc.
  const m: Machine = {
    rip: BASE + HEADERS,
    rsp: 0,
    rbp: null,
    rax: 0,
    rdi: 0,
    rsi: 0,
    stack: [1, ...SLOTS.slice(1).map(() => null)],
    exit: null,
  };
  const indexAt = (address: number) => instructions.find((item) => item.address === address)!.index;
  const steps: Step[] = [
    {
      ...m,
      stack: [...m.stack],
      ran: null,
      next: 0,
      low: 0,
      changed: [],
      note: "The kernel has just handed over. rsp points at argc, and the registers shown here start at zero.",
    },
  ];
  while (m.exit === null) {
    const before = steps.at(-1)!;
    const { index, address, bytes } = instructions[indexAt(m.rip)];
    m.rip = address + bytes.length;
    runs[index][3](m, at);

    const changed = (["rax", "rdi", "rsi", "rsp", "rbp"] as const).filter((name) => m[name] !== before[name]);
    steps.push({
      ...m,
      stack: [...m.stack],
      ran: index,
      next: m.exit === null ? indexAt(m.rip) : null,
      low: Math.max(before.low, m.rsp),
      changed: [...changed, ...m.stack.flatMap((value, slot) => (value === before.stack[slot] ? [] : [`slot${slot}`]))],
      note: runs[index][4],
    });
    if (steps.length > 64) throw new Error("call: the program does not end");
  }

  return { bytes: wrap(code, 5), blocks, instructions, steps, status: m.exit };
}

/** The program, its listing and every state it passes through. */
export const call = build();

const asHex = call.bytes.map((byte) => byte.toString(16).padStart(2, "0")).join("");

/** Recreates and runs the file on x86-64 Linux, then prints its exit status. */
export const callCommand =
  `echo ${asHex} | xxd -r -p > call.elf && chmod +x call.elf; ./call.elf; echo $?`;
