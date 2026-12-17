"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { skills } from "@/data/portfolio-data";

/** Width of one bit, in pixels: as wide as lets the longest skill fit, within these bounds. */
const CELL_MIN = 4;
const CELL_MAX = 5;
const LONGEST = Math.max(...skills.map((skill) => skill.name.length));
/** A character on the wire: one idle bit, a start bit, eight data bits, a stop bit, one more idle. */
const PER_CHAR = 12;
const HEIGHT = 56;
const HIGH = 31;
const LOW = 49;
const CHAR_MS = 60;
/** How far across the view the reading head may get before the capture scrolls under it. */
const HEAD_AT = 0.7;

/**
 * The text as it would look on a serial line: 8 data bits, no parity, one stop
 * bit, least significant bit first, idling high. Every level is worked out from
 * the character codes, so the trace can be read back by hand.
 */
function capture(text: string, cell: number) {
  const levels: number[] = [];
  const frames = Array.from(text, (char, k) => {
    const code = char.charCodeAt(0);
    levels.push(1, 0, ...Array.from({ length: 8 }, (_, bit) => (code >> bit) & 1), 1, 1);
    return { x: (k * PER_CHAR + 2) * cell, label: char === " " ? "␣" : char };
  });
  let d = `M0 ${HIGH}`;
  let level = 1;
  levels.forEach((next, i) => {
    if (next === level) return;
    d += `H${i * cell}V${next ? HIGH : LOW}`;
    level = next;
  });
  const width = levels.length * cell;
  return { d: `${d}H${width}`, width, frames };
}

/**
 * A logic analyzer lane above the skills. Whichever skill is pointed at is sent
 * down the wire and decoded again, and its title lights up letter by letter in
 * step. On a phone, where nothing can be pointed at, it follows the reader.
 */
export function SkillSignal() {
  const root = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const clip = useRef<SVGRectElement>(null);
  const head = useRef<SVGLineElement>(null);
  /** Which skill is on the wire, and a count so that pointing at it again replays it. */
  const [sent, setSent] = useState<{ skill: number; run: number } | null>(null);
  const [cell, setCell] = useState(CELL_MAX);
  const wave = useMemo(() => (sent ? capture(skills[sent.skill].name, cell) : null), [sent, cell]);

  const items = () =>
    Array.from(root.current!.parentElement!.querySelectorAll<HTMLElement>(".skills > div"));

  useEffect(() => {
    const list = items();
    const narrow = window.matchMedia("(max-width: 639px)");
    let touched = false;
    let frame = 0;

    const send = (skill: number, replay: boolean) =>
      setSent((now) => (now?.skill === skill && !replay ? now : { skill, run: (now?.run ?? 0) + 1 }));
    const point = (event: Event) => {
      touched = true;
      send(list.indexOf(event.currentTarget as HTMLElement), true);
    };

    // In one column the list is longer than the screen, so the lane follows the reading line.
    const follow = () => {
      frame = 0;
      if (!narrow.matches) return;
      const line = window.innerHeight * 0.45;
      let reading = -1;
      list.forEach((item, i) => {
        if (item.getBoundingClientRect().top <= line) reading = i;
      });
      if (reading >= 0) send(reading, false);
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(follow);
    };

    // On a wide screen the first skill is read once, to show what the lane is for.
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        watch.disconnect();
        if (!touched && !narrow.matches) send(0, false);
      },
      { threshold: 0.6 },
    );
    watch.observe(root.current!);

    const sized = new ResizeObserver(([entry]) => {
      const fit = Math.floor((entry.contentRect.width / (LONGEST * PER_CHAR)) * 10) / 10;
      setCell(Math.min(CELL_MAX, Math.max(CELL_MIN, fit)));
    });
    sized.observe(view.current!);

    list.forEach((item) => item.addEventListener("pointerenter", point));
    window.addEventListener("scroll", schedule, { passive: true });
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      sized.disconnect();
      list.forEach((item) => item.removeEventListener("pointerenter", point));
      window.removeEventListener("scroll", schedule);
    };
  }, []);

  useEffect(() => {
    if (!sent || !wave) return;
    const item = items()[sent.skill];
    const title = item.querySelector("dt")!;
    const text = title.firstChild!;
    const length = text.textContent!.length;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Where each letter of the title starts and ends, to light them in step with the wire.
    const origin = title.getBoundingClientRect().left;
    const range = document.createRange();
    const letters = Array.from({ length }, (_, i) => {
      range.setStart(text, i);
      range.setEnd(text, i + 1);
      const box = range.getBoundingClientRect();
      return [box.left - origin, box.right - origin];
    });

    const paint = (done: number) => {
      const x = done * wave.width;
      const room = view.current!.clientWidth;
      const pan = Math.min(Math.max(0, x - room * HEAD_AT), Math.max(0, wave.width - room));
      clip.current!.setAttribute("width", String(x));
      head.current!.setAttribute("transform", `translate(${x})`);
      svg.current!.style.transform = `translateX(${-pan}px)`;
      const reading = Math.min(length - 1, Math.floor(done * length));
      item.style.setProperty("--lit-from", `${letters[reading][0]}px`);
      item.style.setProperty("--lit-to", `${letters[reading][1]}px`);
    };
    const settle = () => {
      item.removeAttribute("data-reading");
      item.style.removeProperty("--lit-from");
      item.style.removeProperty("--lit-to");
    };

    let frame = 0;
    const began = performance.now();
    const tick = (now: number) => {
      // A frame's timestamp can be a moment older than the clock read above.
      const done = calm ? 1 : Math.min(Math.max((now - began) / (length * CHAR_MS), 0), 1);
      paint(done);
      if (done < 1) return void (frame = requestAnimationFrame(tick));
      settle();
      head.current!.setAttribute("opacity", "0");
    };
    item.setAttribute("data-on", "");
    item.setAttribute("data-reading", "");
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      settle();
      item.removeAttribute("data-on");
    };
  }, [sent, wave]);

  return (
    <div className="signal" ref={root} aria-hidden="true">
      <p className="signal-lane">
        TX<span>8N1</span>
      </p>
      <div className="signal-view" ref={view}>
        {wave && (
          <svg key={`${sent!.run} ${cell}`} ref={svg} className="signal-wave" width={wave.width} height={HEIGHT}>
            <clipPath id="signal-read">
              <rect ref={clip} width="0" height={HEIGHT} />
            </clipPath>
            <g clipPath="url(#signal-read)">
              {wave.frames.map((frame, i) => (
                <g key={i} className="signal-frame" transform={`translate(${frame.x})`}>
                  <rect x="0.5" y="3.5" width={8 * cell - 1} height="17" rx="2" />
                  <text x={4 * cell} y="12.5">
                    {frame.label}
                  </text>
                </g>
              ))}
              <path className="signal-trace" d={wave.d} />
            </g>
            <line ref={head} className="signal-head" y1="0" y2={HEIGHT} />
          </svg>
        )}
      </div>
    </div>
  );
}
