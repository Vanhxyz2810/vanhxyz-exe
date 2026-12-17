"use client";

import { useEffect, useRef, useState } from "react";
import { createCloud } from "@/components/shape/cloud";
import { cloud } from "@/lib/cloud.generated";
import { colour, type Rgb } from "@/lib/webgl";

const VIEWS = [
  {
    name: "Compressed",
    text: "The whole file after deflate. Every byte value is about as likely as any other, so the points spread evenly through the cube. Encrypted data looks the same, which is why a section like this is usually the first sign of a packer.",
    picture: "an even fog that fills the cube",
    gain: 0.5,
  },
  {
    name: "Machine code",
    text: "The .text section. x86-64 keeps reusing the same prefixes, opcodes and small offsets, and the repeats stack up into flat sheets and bright lines.",
    picture: "flat sheets and bright lines crossing the cube",
    gain: 0.5,
  },
  {
    name: "Strings",
    text: "The text found in .rdata. Printable ASCII is a narrow band of values, so nearly everything falls into one block. The zero byte that ends each string pins the rest to the walls.",
    picture: "one dense block, with a few points on the walls",
    gain: 0.26,
  },
];

const TURN_PER_S = 0.12;
const FOLLOW_S = 0.16;

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
const smooth = (from: number, to: number, value: number) => {
  const x = clamp((value - from) / (to - from), 0, 1);
  return x * x * (3 - 2 * x);
};

/**
 * Three views of one executable as clouds of byte trigrams. Scrolling past a
 * paragraph moves the cloud into that view; dragging turns it.
 */
export function Shape() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [here, setHere] = useState(0);

  useEffect(() => {
    const section = root.current!;
    const surface = canvas.current!;
    const items = Array.from(list.current!.children) as HTMLElement[];
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const wide = window.matchMedia("(min-width: 900px)");

    const style = getComputedStyle(section);
    const ground = colour(style.getPropertyValue("--bg"));
    const edge = colour(style.getPropertyValue("--line-strong"));
    const renderer = createCloud(surface, {
      ground,
      points: colour(style.getPropertyValue("--accent")),
      // Light adds up on this canvas, so the frame is its colour less the ground.
      frame: edge.map((value, i) => value - ground[i]) as Rgb,
    });
    if (!renderer) {
      section.setAttribute("data-flat", "");
      return () => section.removeAttribute("data-flat");
    }

    let t = 0;
    let yaw = 0.62;
    let pitch = 0.36;
    let frame = 0;
    let last = 0;
    let shown = 0;
    let asked = false;
    let drag: { x: number; y: number; yaw: number; pitch: number } | null = null;

    /** Where the reader is: 0 at the first paragraph, 2 at the third. */
    const reading = () => {
      const focus = wide.matches
        ? window.innerHeight / 2
        : (stage.current!.getBoundingClientRect().bottom + window.innerHeight) / 2;
      const centres = items.map((item) => {
        const box = item.getBoundingClientRect();
        return (box.top + box.bottom) / 2;
      });
      let at = 0;
      for (let i = 0; i < centres.length - 1; i++) {
        // Hold each view while its paragraph is being read, and move in between.
        at = i + smooth(0.22, 0.78, (focus - centres[i]) / (centres[i + 1] - centres[i]));
        if (focus < centres[i + 1]) break;
      }
      return at;
    };

    const tick = (now: number) => {
      const dt = Math.min(now - last, 64) / 1000;
      last = now;
      const goal = reading();
      t = calm.matches ? Math.round(goal) : t + (goal - t) * (1 - Math.exp(-dt / FOLLOW_S));
      if (!drag && !calm.matches) yaw += dt * TURN_PER_S;

      const from = clamp(Math.floor(t), 0, VIEWS.length - 2);
      const gain = VIEWS[from].gain + (VIEWS[from + 1].gain - VIEWS[from].gain) * (t - from);
      renderer.draw({ t, yaw, pitch, gain });

      const nearest = Math.round(t);
      if (nearest !== shown) {
        shown = nearest;
        setHere(nearest);
      }
      frame = requestAnimationFrame(tick);
    };

    const watch = new IntersectionObserver(
      ([entry]) => {
        cancelAnimationFrame(frame);
        frame = 0;
        if (!entry.isIntersecting) return;
        if (!asked) {
          asked = true;
          fetch(cloud.url)
            .then((response) => (response.ok ? response.arrayBuffer() : Promise.reject(response.status)))
            .then((buffer) => renderer.load(new Uint8Array(buffer), cloud.points))
            .catch(() => {
              // The empty cube stays. The text beside it says everything the picture would.
            });
        }
        last = performance.now();
        frame = requestAnimationFrame(tick);
      },
      { rootMargin: "25% 0px" },
    );
    watch.observe(section);

    const sized = new ResizeObserver(() => renderer.resize());
    sized.observe(surface);

    const grab = (event: PointerEvent) => {
      drag = { x: event.clientX, y: event.clientY, yaw, pitch };
      surface.setPointerCapture(event.pointerId);
    };
    const turn = (event: PointerEvent) => {
      if (!drag) return;
      yaw = drag.yaw + (event.clientX - drag.x) * 0.008;
      pitch = clamp(drag.pitch + (event.clientY - drag.y) * 0.006, -1.2, 1.2);
    };
    const drop = () => {
      drag = null;
    };
    surface.addEventListener("pointerdown", grab);
    surface.addEventListener("pointermove", turn);
    surface.addEventListener("pointerup", drop);
    surface.addEventListener("pointercancel", drop);

    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      sized.disconnect();
      surface.removeEventListener("pointerdown", grab);
      surface.removeEventListener("pointermove", turn);
      surface.removeEventListener("pointerup", drop);
      surface.removeEventListener("pointercancel", drop);
      renderer.dispose();
    };
  }, []);

  return (
    <section id="shape" className="page section shape" ref={root}>
      <div className="shape-head">
        <h2 className="title">Every file has a shape</h2>
        <p className="shape-intro">
          Take three bytes in a row and plot them as one point: the first across, the second up,
          the third into the screen. Do that for a whole file and a shape appears, and the shape
          says what the bytes are before any disassembler opens. These are three views of one
          program, <span className="mono">{cloud.file}</span>.
        </p>
      </div>

      <div className="shape-stage" ref={stage}>
        <canvas
          ref={canvas}
          role="img"
          aria-label={`A cube of ${cloud.points.toLocaleString("en")} points, one for every three bytes sampled. ${VIEWS[here].name}: ${VIEWS[here].picture}.`}
        />
        <p className="shape-note">
          Drag to turn it.{" "}
          <span>
            Sample: {cloud.file}, {cloud.credit}.
          </span>
        </p>
      </div>

      <ul className="shape-views" ref={list}>
        {VIEWS.map((view, i) => (
          <li key={view.name} data-here={i === here ? "" : undefined}>
            <h3>{view.name}</h3>
            <p className="shape-bits mono">{cloud.sets[i].entropy.toFixed(2)} bits per byte</p>
            <p>{view.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
