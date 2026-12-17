"use client";

import { useEffect, useRef, useState } from "react";
import { CopyButton } from "@/components/CopyButton";
import { Operands } from "@/components/hero/Operands";
import { call, callCommand, SLOTS } from "@/lib/call";
import { hex } from "@/lib/elf";

const STEP_MS = 760;
const LAST = call.steps.length - 1;
const REGISTERS = ["rip", "rax", "rdi", "rsi"] as const;

/** A 64-bit value the way a debugger prints it, with the leading zeros held back. */
function Value({ value }: { value: number | null }) {
  if (value === null) return <span className="call-blank">{"·".repeat(16)}</span>;
  const digits = hex(value);
  return (
    <>
      <span className="call-zeros">{"0".repeat(16 - digits.length)}</span>
      {digits}
    </>
  );
}

/**
 * call.elf in a debugger's three panes: listing, registers, stack. It plays
 * once when it scrolls into view, then waits to be stepped.
 */
export function CallFrame() {
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  /** The first run is nobody's request, so it is not announced. */
  const [asked, setAsked] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const code = useRef<HTMLDivElement>(null);
  const touched = useRef(false);

  const step = call.steps[at];
  const running = playing && at < LAST;
  const ran = step.ran === null ? null : call.instructions[step.ran];
  /** While the return address is on the live stack, the line it names is marked. */
  const returnsTo = step.rsp >= 1 ? step.stack[1] : null;

  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setAt((n) => n + 1), STEP_MS);
    return () => clearTimeout(timer);
  }, [running, at]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        watch.disconnect();
        if (!touched.current) setPlaying(true);
      },
      { threshold: 0.6 },
    );
    watch.observe(frame.current!);
    return () => watch.disconnect();
  }, []);

  // Where the listing is too short to show everything, it follows the program.
  useEffect(() => {
    const pane = code.current!;
    const line = pane.querySelector("[data-ip]");
    if (!line || pane.scrollHeight <= pane.clientHeight) return;
    const box = line.getBoundingClientRect();
    const middle = box.top + box.height / 2 - pane.getBoundingClientRect().top + pane.scrollTop;
    pane.scrollTo({
      top: middle - pane.clientHeight / 2,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  }, [at]);

  const move = (by: number) => {
    touched.current = true;
    setAsked(true);
    setPlaying(false);
    setAt((n) => Math.min(LAST, Math.max(0, n + by)));
  };
  const run = () => {
    touched.current = true;
    setAsked(true);
    if (running) return setPlaying(false);
    if (at >= LAST) setAt(0);
    setPlaying(true);
  };

  const status = running
    ? "Running"
    : step.exit !== null
      ? `Exited with ${step.exit}`
      : at === 0
        ? "Not started"
        : `Stopped at ${hex(step.rip)}`;

  return (
    <section id="call" className="page section call">
      <h2 className="title">Every call leaves a frame</h2>
      <p className="call-intro">
        Calling a function is a few fixed moves on the stack: a return address, a saved pointer,
        room for a local. This is a real {call.bytes.length}-byte program that makes one call, to
        decrypt the first letter of the name at the top of this page. Step through it, and look at
        what is still in memory after the function has returned.
      </p>

      <div
        className="frame"
        ref={frame}
        data-open=""
        role="group"
        aria-label={`call.elf, a real ${call.bytes.length}-byte Linux program, shown one instruction at a time with its registers and its stack.`}
        onKeyDown={(event) => {
          if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
          event.preventDefault();
          move(event.key === "ArrowRight" ? 1 : -1);
        }}
      >
        <div className="frame-head">
          <p className="frame-name">
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
              <path d="M6 1.200 10.800 6 6 10.800 1.200 6Z" fill="none" stroke="currentColor" strokeWidth="1.400" />
            </svg>
            call.elf
          </p>
          <p className="frame-meta">
            <span>Linux</span>
            <span>x86-64</span>
            <span>{call.bytes.length} B</span>
          </p>
        </div>

        <div className="call-body">
          <div className="call-pane call-code" ref={code}>
            <div className="listing">
              {call.blocks.map((block) => (
                <div key={block.label}>
                  <p>
                    <span className="t-label">{block.label}</span>:
                  </p>
                  <ol>
                    {block.instructions.map((item) => (
                      <li
                        key={item.address}
                        data-line={item.address}
                        data-ip={step.ran === item.index ? "" : undefined}
                        data-next={step.next === item.index ? "" : undefined}
                        data-return={returnsTo === item.address ? "" : undefined}
                      >
                        <span className="listing-address">{hex(item.address)}</span>
                        <span className="listing-bytes">
                          {item.bytes.map((byte) => hex(byte, 2)).join(" ")}
                        </span>
                        <b>{item.mnemonic}</b>
                        <span>
                          <Operands text={item.operands} />
                        </span>
                        {item.comment && <i>; {item.comment}</i>}
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
          </div>

          <div className="call-pane call-regs">
            <h3>Registers</h3>
            <dl className="call-registers">
              {REGISTERS.map((name) => {
                const changed = step.changed.includes(name);
                return (
                  <div key={name} data-changed={changed ? "" : undefined}>
                    <dt>{name}</dt>
                    {/* A new key restarts the flash when a register changes twice in a row. */}
                    <dd key={changed ? at : "same"}>
                      <Value value={step[name]} />
                    </dd>
                  </div>
                );
              })}
            </dl>
          </div>

          <div className="call-pane call-mem">
            <h3>Stack</h3>
            <div
              className="call-stack"
              style={{ "--rsp": step.rsp, "--rbp": step.rbp ?? step.rsp } as React.CSSProperties}
            >
              <ol>
                {SLOTS.map((name, slot) => {
                  const state = slot <= step.rsp ? "live" : slot <= step.low ? "stale" : "unused";
                  const changed = step.changed.includes(`slot${slot}`);
                  return (
                    <li
                      key={name}
                      data-state={state}
                      data-changed={changed ? "" : undefined}
                      data-return={slot === 1 && state === "live" ? "" : undefined}
                    >
                      <span className="call-offset">{slot === 0 ? "+00" : `-${hex(slot * 8, 2)}`}</span>
                      <span className="call-value" key={changed ? at : "same"}>
                        <Value value={step.stack[slot]} />
                      </span>
                      <span className="call-meaning">{state === "unused" ? "" : name}</span>
                    </li>
                  );
                })}
              </ol>
              <span className="call-pointer" data-reg="rbp" data-off={step.rbp === null ? "" : undefined} aria-hidden="true">
                rbp
              </span>
              <span className="call-pointer" data-reg="rsp" aria-hidden="true">
                rsp
              </span>
              <p className="sr-only">
                rsp points at {SLOTS[step.rsp]}.{" "}
                {step.rbp === null ? "rbp is zero." : `rbp points at ${SLOTS[step.rbp]}.`}
              </p>
            </div>
            <p className="call-caption">
              Offsets count from where rsp started. The kernel picks that address at random on
              every run.
            </p>
          </div>
        </div>

        <div className="call-note" aria-live={asked ? "polite" : "off"}>
          <p className="call-ran mono">
            <span>{ran ? `${ran.mnemonic} ${ran.operands}`.trim() : "at entry"}</span>
            <span>
              {at} of {LAST}
            </span>
          </p>
          <p>{step.note}</p>
        </div>

        <div className="frame-foot">
          <button type="button" className="button" disabled={at === 0} onClick={() => move(-1)}>
            Back
          </button>
          <button type="button" className="button" disabled={at === LAST} onClick={() => move(1)}>
            Step
          </button>
          <button type="button" className="button" onClick={run}>
            {running ? "Pause" : at === LAST ? "Run again" : "Run"}
          </button>
          <CopyButton
            text={callCommand}
            label="Copy as shell command"
            done="Copied, paste it in a Linux shell"
            className="button call-copy"
          />
          <p
            className="frame-status"
            data-status={running ? "running" : step.exit !== null ? "exited" : "ready"}
          >
            {status}
          </p>
        </div>
      </div>
    </section>
  );
}
