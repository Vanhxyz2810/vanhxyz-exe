import type { Metadata } from "next";
import { CopyButton } from "@/components/CopyButton";
import { Operands } from "@/components/hero/Operands";
import { formatDate } from "@/components/sections/Writeups";
import { writeups } from "@/data/portfolio-data";
import { hex, hex0x, type BlockId } from "@/lib/elf";
import { program, shellCommand } from "@/lib/program";

const writeup = writeups.find((item) => item.slug === "anti-debug-elf")!;

export const metadata: Metadata = {
  title: `${writeup.title}, Vanhxyz`,
  description: writeup.summary,
  alternates: { canonical: `/writeups/${writeup.slug}/` },
};

const LOAD_ADDRESS = 0x400000;
const block = (id: BlockId) => program.blocks.find((item) => item.id === id)!;
const branch = block("start").instructions.at(-1)!;
const branchOffset = branch.address - LOAD_ADDRESS;
const textOffset = program.textAddress - LOAD_ADDRESS;

const patch = `printf '\\x90\\x90' | dd of=vanhxyz.elf bs=1 seek=${branchOffset} conv=notrunc`;
const decrypt = `data = open("vanhxyz.elf", "rb").read()[${hex0x(textOffset)}:]
print(bytes(b ^ ${hex0x(program.key)} for b in data).decode())`;
const gdb = `(gdb) catch syscall ptrace
(gdb) run
(gdb) continue
(gdb) set $rax = 0
(gdb) continue`;

export default function AntiDebugElf() {
  return (
    <main id="main" className="page article">
      <header>
        <p className="article-meta">
          <time dateTime={writeup.date}>{formatDate(writeup.date)}</time>
          <span>{writeup.kind}</span>
        </p>
        <h1>{writeup.title}</h1>
        <p className="article-lead">
          The graph on the front page belongs to a real Linux program. It is{" "}
          {program.bytes.length} bytes long, has no sections, no symbols and no libc, and it prints
          nothing if you start it in a debugger.
        </p>
      </header>

      <h2>Get the file</h2>
      <p>
        Paste this in a shell on x86-64 Linux. It writes the file, marks it executable and runs it.
      </p>
      <div className="article-action">
        <CopyButton
          text={shellCommand}
          label="Copy as shell command"
          done="Copied, paste it in a Linux shell"
          className="button button-main"
        />
      </div>

      <h2>Spotting the debugger</h2>
      <p>
        A process can have only one tracer. The program asks to be traced by its own parent with{" "}
        <code>PTRACE_TRACEME</code>. Started normally, the request succeeds and the call returns 0.
        Started under gdb or strace, the process already has a tracer, so the kernel refuses and
        returns a negative error.
      </p>
      <Code id="start" />
      <p>
        <code>test</code> sets the sign flag when the result is negative, and <code>js</code> then
        jumps to a block that exits with status 1. That is the whole check: one system call and one
        conditional jump.
      </p>

      <h2>Getting past it</h2>
      <p>
        The jump is two bytes, <code>{branch.bytes.map((b) => hex(b, 2)).join(" ")}</code> at file
        offset {branchOffset}. Replace them with two <code>nop</code>s and the answer from{" "}
        <code>ptrace</code> no longer matters.
      </p>
      <pre>{patch}</pre>
      <p>
        To leave the file alone, change the answer instead. Stop when <code>ptrace</code> is
        entered, let it return, and overwrite the result.
      </p>
      <pre>{gdb}</pre>

      <h2>The loop</h2>
      <p>
        Past the check, the program decrypts its text in place. Each byte is XORed with{" "}
        <code>{hex0x(program.key)}</code>, and <code>ecx</code> counts up to{" "}
        {program.encrypted.length}. This is why the only segment is mapped writable as well as
        executable, which would be a red flag in any binary you were handed.
      </p>
      <Code id="decode" />

      <h2>Reading the text without running anything</h2>
      <p>
        XOR with a fixed key undoes itself, so the check can be skipped altogether. The text starts
        at file offset {hex0x(textOffset)} and runs to the end.
      </p>
      <pre>{decrypt}</pre>
      <p>
        An anti-debugging check protects code that has to run. It does nothing for data you can
        decrypt yourself.
      </p>
    </main>
  );
}

function Code({ id }: { id: BlockId }) {
  return (
    <div className="listing article-code">
      <ol>
        {block(id).instructions.map((instruction) => (
          <li key={instruction.address}>
            <span className="listing-address">{hex(instruction.address)}</span>
            <span className="listing-bytes">
              {instruction.bytes.map((byte) => hex(byte, 2)).join(" ")}
            </span>
            <b>{instruction.mnemonic}</b>
            <span>
              <Operands text={instruction.operands} />
            </span>
            {instruction.comment && <i>; {instruction.comment}</i>}
          </li>
        ))}
      </ol>
    </div>
  );
}
