import { memo, type Ref } from "react";
import { hex, type BlockId } from "@/lib/elf";
import { program } from "@/lib/program";
import { Operands } from "./Operands";
import type { Route } from "./route";

const { blocks, bytes, encrypted } = program;

export const printable = (byte: number) =>
  byte >= 0x20 && byte < 0x7f ? String.fromCharCode(byte) : ".";

interface GraphViewProps {
  routes: Route[];
  collapsed: ReadonlySet<BlockId>;
  onToggle: (id: BlockId) => void;
}

export function GraphView({ routes, collapsed, onToggle }: GraphViewProps) {
  return (
    <>
      <svg className="graph-edges" aria-hidden="true">
        {routes.map((route) => (
          <g key={route.id} data-kind={route.kind}>
            <path d={route.d} className="edge" />
            <path d={route.d} className="edge-live" data-live={route.id} pathLength={1} />
            <path d={route.arrow} className="edge-arrow" />
          </g>
        ))}
      </svg>
      {blocks.map((block) => {
        const open = !collapsed.has(block.id);
        return (
          <div key={block.id} className="node" data-block={block.id}>
            <button
              type="button"
              className="node-label"
              aria-expanded={open}
              onClick={() => onToggle(block.id)}
            >
              <span data-tok={block.label}>{block.label}</span>
              <span>{hex(block.address)}</span>
            </button>
            <ol hidden={!open}>
              {block.instructions.map((instruction) => (
                <li key={instruction.address} data-line={instruction.address}>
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
      })}
    </>
  );
}

export const AssemblyView = memo(function AssemblyView() {
  return (
    <div className="listing">
      {blocks.map((block) => (
        <div key={block.id}>
          <p>
            <span className="t-label" data-tok={block.label}>
              {block.label}
            </span>
            :
          </p>
          <ol>
            {block.instructions.map((instruction) => (
              <li key={instruction.address} data-line={instruction.address}>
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
      ))}
    </div>
  );
});

const codeAt = bytes.length - encrypted.length - blocks.flatMap((b) => b.instructions.flatMap((i) => i.bytes)).length;
const textAt = bytes.length - encrypted.length;
const region = (i: number) => (i >= textAt ? "text" : i >= codeAt ? "code" : "head");

interface HexViewProps {
  hexRef: Ref<HTMLDivElement>;
  asciiRef: Ref<HTMLDivElement>;
}

/** The whole file. The text at the end is decrypted in place while it runs. */
export const HexView = memo(function HexView({ hexRef, asciiRef }: HexViewProps) {
  return (
    <div className="file">
      <div className="file-offsets">
        {Array.from({ length: Math.ceil(bytes.length / 8) }, (_, i) => (
          <span key={i}>{hex(i * 8, 4)}</span>
        ))}
      </div>
      <div className="file-hex" ref={hexRef}>
        {bytes.map((byte, i) => (
          <span key={i} data-r={region(i)}>
            {hex(byte, 2)}
          </span>
        ))}
      </div>
      <div className="file-ascii" ref={asciiRef}>
        {bytes.map((byte, i) => (
          <span key={i} data-r={region(i)}>
            {printable(byte)}
          </span>
        ))}
      </div>
    </div>
  );
});
