"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CopyButton } from "@/components/CopyButton";
import { Arrow } from "@/components/ui/Arrow";
import { profile } from "@/data/portfolio-data";
import { hex, type BlockId } from "@/lib/elf";
import { program, shellCommand } from "@/lib/program";
import { PROGRAM_EVENT, type ProgramCommand } from "./command";
import { routeEdges, type Route } from "./route";
import { NameReveal, type NameLens } from "./NameReveal";
import { AssemblyView, GraphView, HexView, printable } from "./views";

const { blocks, bytes, encrypted, key, textAddress } = program;
const TEXT_OFFSET = bytes.length - encrypted.length;

/** Bytes shown beside the intro. The rest is one click away in the hex view. */
const PREVIEW = 60;

const VIEWS = [
  { id: "graph", label: "Graph" },
  { id: "assembly", label: "Assembly" },
  { id: "hex", label: "Hex" },
] as const;
type View = (typeof VIEWS)[number]["id"];

const INSTRUCTION_MS = 70;
const EDGE_MS = 240;
const DECODE_MS = 1700;

const sleep = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    if (signal.aborted) return reject(signal.reason);
    const timer = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });

type Status = "ready" | "running" | "exited" | "traced";
const statusText: Record<Status, string> = {
  ready: "Not running",
  running: "Running",
  exited: "Exited with 0",
  traced: "Debugger found, exited with 1",
};

export function Hero() {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [status, setStatus] = useState<Status>("ready");
  /** The first run is nobody's request, so it is not announced. */
  const [asked, setAsked] = useState(false);
  const [view, setView] = useState<View>("graph");
  const [collapsed, setCollapsed] = useState<ReadonlySet<BlockId>>(
    () => new Set<BlockId>(["setup", "print", "exit"]),
  );
  /** Phones show the first block only, until the visitor asks for the rest. */
  const [open, setOpen] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const graph = useRef<HTMLDivElement>(null);
  const previewHex = useRef<HTMLDivElement>(null);
  const previewAscii = useRef<HTMLDivElement>(null);
  const fileHex = useRef<HTMLDivElement>(null);
  const fileAscii = useRef<HTMLDivElement>(null);
  const job = useRef<AbortController | null>(null);
  const decoded = useRef(0);
  const lens = useRef<NameLens>(null);

  // --- Edges follow the blocks, wherever the layout puts them ----------------

  useEffect(() => {
    const root = graph.current!;
    const measure = () => setRoutes(routeEdges(root));
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    root.querySelectorAll(".node").forEach((node) => observer.observe(node));
    void document.fonts.ready.then(measure);
    return () => observer.disconnect();
  }, []);

  // --- Painting. Straight to the DOM: this runs every frame while decoding. --

  const decodeTo = useCallback((count: number) => {
    const from = Math.min(decoded.current, count);
    const to = Math.max(decoded.current, count);
    const panes = [
      { cells: previewHex.current?.children, at: 0, show: (byte: number) => hex(byte, 2) },
      { cells: previewAscii.current?.children, at: 0, show: printable },
      { cells: fileHex.current?.children, at: TEXT_OFFSET, show: (byte: number) => hex(byte, 2) },
      { cells: fileAscii.current?.children, at: TEXT_OFFSET, show: printable },
    ];
    for (const { cells, at, show } of panes) {
      if (!cells) continue;
      cells[at + decoded.current]?.removeAttribute("data-head");
      for (let i = from; i < to; i++) {
        const cell = cells[at + i];
        if (!cell) break;
        cell.textContent = show(i < count ? encrypted[i] ^ key : encrypted[i]);
        cell.toggleAttribute("data-plain", i < count);
      }
      if (count > 0 && count < encrypted.length) cells[at + count]?.setAttribute("data-head", "");
    }
    decoded.current = count;
  }, []);

  const clear = useCallback(() => {
    frame.current
      ?.querySelectorAll("[data-ip], [data-hot], [data-seen], [data-flow]")
      .forEach((el) => ["data-ip", "data-hot", "data-seen", "data-flow"].forEach((a) => el.removeAttribute(a)));
  }, []);

  const block = (id: BlockId) =>
    graph.current!.querySelector<HTMLElement>(`[data-block="${id}"]`)!;
  const wire = (from: BlockId, to: BlockId) =>
    graph.current!.querySelector<SVGPathElement>(`[data-live="${from}-${to}"]`);

  // --- Execution --------------------------------------------------------------

  const execute = useCallback(
    async (traced: boolean, signal: AbortSignal) => {
      const enter = async (id: BlockId, ms = INSTRUCTION_MS) => {
        const el = block(id);
        el.setAttribute("data-hot", "");
        el.setAttribute("data-seen", "");
        for (const { address } of blocks.find((item) => item.id === id)!.instructions) {
          const lines = frame.current!.querySelectorAll(`[data-line="${address}"]`);
          lines.forEach((line) => line.setAttribute("data-ip", ""));
          await sleep(ms, signal);
          lines.forEach((line) => line.removeAttribute("data-ip"));
        }
      };
      const follow = async (from: BlockId, to: BlockId) => {
        block(from).removeAttribute("data-hot");
        const path = wire(from, to);
        path?.setAttribute("data-seen", "");
        path?.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
          duration: EDGE_MS,
          easing: "cubic-bezier(0.4, 0, 0.2, 1)",
        });
        await sleep(EDGE_MS, signal);
      };

      await enter("start", 95);
      if (traced) {
        await follow("start", "traced");
        await enter("traced", 160);
        await follow("traced", "exit");
        await enter("exit");
        return;
      }
      await follow("start", "setup");
      await enter("setup");
      await follow("setup", "decode");

      // The first bytes one instruction at a time, then at full speed.
      for (let i = 1; i <= 2; i++) {
        await enter("decode", 45);
        decodeTo(i);
      }
      block("decode").setAttribute("data-hot", "");
      const loop = wire("decode", "decode");
      loop?.setAttribute("data-seen", "");
      loop?.setAttribute("data-flow", "");
      const began = performance.now();
      while (decoded.current < encrypted.length) {
        await new Promise(requestAnimationFrame);
        if (signal.aborted) throw signal.reason;
        const t = Math.min((performance.now() - began) / DECODE_MS, 1);
        // Slow at first, so the bytes beside the intro can be watched.
        decodeTo(Math.max(2, Math.round(t ** 1.7 * encrypted.length)));
        // The name is what this loop decrypts, so the loop reads across it.
        lens.current?.sweep(t);
      }
      lens.current?.sweep(null);
      loop?.removeAttribute("data-flow");

      await follow("decode", "print");
      await enter("print");
      await follow("print", "exit");
      await enter("exit");
      block("exit").removeAttribute("data-hot");
    },
    [decodeTo],
  );

  const run = useCallback(
    (traced: boolean) => {
      job.current?.abort();
      clear();
      decodeTo(0);
      lens.current?.sweep(null);

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const path: BlockId[] = traced
          ? ["start", "traced", "exit"]
          : ["start", "setup", "decode", "print", "exit"];
        path.forEach((id, i) => {
          block(id).setAttribute("data-seen", "");
          if (i > 0) wire(path[i - 1], id)?.setAttribute("data-seen", "");
        });
        if (!traced) {
          wire("decode", "decode")?.setAttribute("data-seen", "");
          decodeTo(encrypted.length);
        }
        setStatus(traced ? "traced" : "exited");
        return;
      }

      const controller = new AbortController();
      job.current = controller;
      setStatus("running");
      execute(traced, controller.signal).then(
        () => {
          clearHot(graph.current);
          setStatus(traced ? "traced" : "exited");
        },
        () => {
          // Replaced by a newer run, which has already reset the stage.
        },
      );
    },
    [clear, decodeTo, execute],
  );

  // Runs once by itself, as soon as the edges exist to travel along.
  const started = useRef(false);
  useEffect(() => {
    if (started.current || routes.length === 0) return;
    started.current = true;
    const timer = setTimeout(() => run(false), 450);
    return () => {
      clearTimeout(timer);
      started.current = false;
    };
  }, [routes.length, run]);

  const start = useCallback(
    (traced: boolean) => {
      setAsked(true);
      run(traced);
    },
    [run],
  );

  // The command palette drives the program from anywhere on the page.
  useEffect(() => {
    const obey = (event: Event) => {
      const command = (event as CustomEvent<ProgramCommand>).detail;
      setOpen(true);
      if (command.view) setView(command.view);
      if (command.run) start(command.run === "traced");
      frame.current!.scrollIntoView({ block: "nearest" });
    };
    window.addEventListener(PROGRAM_EVENT, obey);
    return () => window.removeEventListener(PROGRAM_EVENT, obey);
  }, [start]);

  const toggle = (id: BlockId) =>
    setCollapsed((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  // --- Cross-references ---------------------------------------------------------

  /** A letter of the name is the byte at the same place in the text. */
  const point = useCallback((letter: number | null) => {
    const panes = [
      { cells: previewHex.current, at: 0 },
      { cells: previewAscii.current, at: 0 },
      { cells: fileHex.current, at: TEXT_OFFSET },
      { cells: fileAscii.current, at: TEXT_OFFSET },
    ];
    for (const { cells, at } of panes) {
      cells?.querySelector("[data-ref]")?.removeAttribute("data-ref");
      if (letter !== null) cells?.children[at + letter]?.setAttribute("data-ref", "");
    }
  }, []);

  const highlight = (event: React.PointerEvent) => {
    const token =
      event.type === "pointerleave"
        ? null
        : (event.target as Element).closest<HTMLElement>("[data-tok]")?.dataset.tok;
    frame.current!.querySelectorAll("[data-same]").forEach((el) => el.removeAttribute("data-same"));
    if (token) {
      frame.current!
        .querySelectorAll(`[data-tok="${token}"]`)
        .forEach((el) => el.setAttribute("data-same", ""));
    }
  };

  return (
    <section id="top" className="page hero">
      <div className="hero-intro">
        <NameReveal name={profile.name} lens={lens} onPoint={point} />
        <p className="hero-role">{profile.role}</p>
        <p className="hero-statement">{profile.statement}</p>
        <div className="hero-actions">
          <a href="#projects" className="button button-main">
            View projects
            <Arrow to="down" />
          </a>
          <a href="#contact" className="button">
            Contact
          </a>
        </div>

        <div className="memory">
          <p className="memory-head">
            <span>{hex(textAddress, 8)}</span>
            <button type="button" onClick={() => setView("hex")}>
              View all bytes
            </button>
          </p>
          <div className="memory-body" aria-hidden="true">
            <div className="memory-hex" ref={previewHex}>
              {encrypted.slice(0, PREVIEW).map((byte, i) => (
                <span key={i}>{hex(byte, 2)}</span>
              ))}
            </div>
            <div className="memory-ascii" ref={previewAscii}>
              {encrypted.slice(0, PREVIEW).map((byte, i) => (
                <span key={i}>{printable(byte)}</span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div
        className="frame"
        ref={frame}
        data-open={open ? "" : undefined}
        role="group"
        aria-label={`vanhxyz.elf, a real ${bytes.length}-byte Linux program. It checks for a debugger, decrypts its text in a loop, prints it and exits.`}
        onPointerOver={highlight}
        onPointerLeave={highlight}
      >
        <div className="frame-head">
          <p className="frame-name">
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
              <path d="M6 1.200 10.800 6 6 10.800 1.200 6Z" fill="none" stroke="currentColor" strokeWidth="1.400" />
            </svg>
            vanhxyz.elf
          </p>
          <div className="frame-tabs" role="group" aria-label="View">
            {VIEWS.map(({ id, label }) => (
              <button key={id} type="button" aria-pressed={view === id} onClick={() => setView(id)}>
                {label}
              </button>
            ))}
          </div>
          <p className="frame-meta">
            <span>Linux</span>
            <span>x86-64</span>
            <span>{bytes.length} B</span>
          </p>
        </div>

        <div className="frame-body" data-view={view}>
          <div className="graph" ref={graph}>
            <GraphView routes={routes} collapsed={collapsed} onToggle={toggle} />
          </div>
          <div className="pane" hidden={view !== "assembly"} tabIndex={0} aria-label="Assembly listing">
            <AssemblyView />
          </div>
          <div className="pane" hidden={view !== "hex"} tabIndex={0} aria-label="Hex dump of the file">
            <HexView hexRef={fileHex} asciiRef={fileAscii} />
            <CopyButton
              text={shellCommand}
              label="Copy as shell command"
              done="Copied, paste it in a Linux shell"
              className="button"
            />
          </div>
        </div>

        <button
          type="button"
          className="frame-more"
          onClick={() => {
            setOpen(true);
            start(false);
          }}
        >
          Explore control flow
          <Arrow to="down" size={14} />
        </button>

        <div className="frame-foot">
          <button type="button" className="button" onClick={() => start(false)}>
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
              <path d="M2.500 1.500 10.200 6 2.500 10.500Z" fill="none" stroke="var(--accent)" strokeWidth="1.300" strokeLinejoin="round" />
            </svg>
            Run
          </button>
          <button type="button" className="button" onClick={() => start(true)}>
            Run under a debugger
          </button>
          <p className="frame-status" data-status={status} aria-live={asked ? "polite" : "off"}>
            {statusText[status]}
          </p>
        </div>
      </div>
    </section>
  );
}

function clearHot(root: HTMLElement | null) {
  root?.querySelectorAll("[data-hot]").forEach((el) => el.removeAttribute("data-hot"));
}
