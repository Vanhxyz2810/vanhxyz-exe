"use client";

import { useEffect, useImperativeHandle, useRef, type Ref } from "react";
import { hex } from "@/lib/elf";
import { program } from "@/lib/program";

const { bytes, blocks, encrypted, textAddress } = program;

/** The file from its first instruction on. The headers before it are mostly zeros. */
const SAMPLE = bytes.slice(blocks[0].address - (textAddress - (bytes.length - encrypted.length)));

const FOLLOW_MS = 55;
const OPEN_MS = 90;
const CLOSE_MS = 260;
/** How long a tap keeps the lens open after the finger lifts. */
const HOLD_MS = 900;
/** Lens radius, in ems of the name. A finger needs more, or it covers the whole lens. */
const LENS = 0.7;
const LENS_TOUCH_PX = 50;

export interface NameLens {
  /** Carries the lens across the name: 0 is before the first letter, 1 past the last. Null puts it away. */
  sweep(progress: number | null): void;
}

interface Props {
  name: string;
  lens?: Ref<NameLens>;
  /** The letter under the pointer, counted from 0, or null. */
  onPoint?: (index: number | null) => void;
}

/** Fills a box the size of the name with the file's bytes, to be clipped to the letters by CSS. */
async function paint(box: HTMLElement, token: string): Promise<string | null> {
  const { width, height } = box.getBoundingClientRect();
  const style = getComputedStyle(box);
  const size = Math.min(10, Math.max(6.5, parseFloat(style.fontSize) * 0.085));
  const font = `500 ${size}px ${style.getPropertyValue("--font-mono") || "monospace"}`;
  await document.fonts.load(font, "0F").catch(() => []);

  const ratio = Math.min(window.devicePixelRatio || 1, 3);
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(width * ratio);
  canvas.height = Math.ceil(height * ratio);
  const ctx = canvas.getContext("2d");
  if (!ctx || canvas.width === 0) return null;

  ctx.scale(ratio, ratio);
  ctx.font = font;
  ctx.textBaseline = "top";
  ctx.fillStyle = style.getPropertyValue(token);
  const pair = ctx.measureText("00").width;
  let at = 0;
  for (let y = 0, row = 0; y < height; y += size * 1.16, row++) {
    // Each row starts a little further left, so no letter stem lands on a seam.
    for (let x = -((row * 0.38) % 1) * pair; x < width; x += pair) {
      ctx.globalAlpha = at % 2 ? 0.58 : 1;
      ctx.fillText(hex(SAMPLE[at % SAMPLE.length], 2), x, y);
      at++;
    }
  }
  return new Promise((resolve) =>
    canvas.toBlob((blob) => resolve(blob && URL.createObjectURL(blob))),
  );
}

/**
 * The name, with the bytes of vanhxyz.elf inside its letters. A lens follows the
 * pointer and shows them; the program's decode loop borrows the same lens.
 */
export function NameReveal({ name, lens, onPoint }: Props) {
  const root = useRef<HTMLHeadingElement>(null);
  const solid = useRef<HTMLSpanElement>(null);
  const sweep = useRef<NameLens["sweep"]>(() => {});

  useImperativeHandle(lens, () => ({ sweep: (progress) => sweep.current(progress) }), []);

  useEffect(() => {
    const el = root.current!;
    const box = solid.current!;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");

    const lensAt = { x: 0, y: 0, k: 0 };
    const goal = { x: 0, y: 0, k: 0, r: 0 };
    let frame = 0;
    let last = 0;
    let ready = false;
    let byUser = false;
    let touching = false;
    let pointed: number | null = null;
    let hold = 0;
    let pending = 0;
    let build = 0;
    let alive = true;
    let em = 16;
    let size = { width: 0, height: 0 };
    let centres: number[] = [];
    let textures: (string | null)[] = [];

    const draw = () => {
      const open = 1 - (1 - lensAt.k) ** 3;
      el.style.setProperty("--x", `${lensAt.x.toFixed(1)}px`);
      el.style.setProperty("--y", `${lensAt.y.toFixed(1)}px`);
      el.style.setProperty("--r", `${(goal.r * (0.55 + 0.45 * open)).toFixed(1)}px`);
      el.style.setProperty("--k", lensAt.k.toFixed(3));
    };

    const step = (now: number) => {
      const dt = Math.min(now - last, 64);
      last = now;
      const toward = (ms: number) => (calm.matches ? 1 : 1 - Math.exp(-dt / ms));
      lensAt.x += (goal.x - lensAt.x) * toward(FOLLOW_MS);
      lensAt.y += (goal.y - lensAt.y) * toward(FOLLOW_MS);
      lensAt.k += (goal.k - lensAt.k) * toward(goal.k > lensAt.k ? OPEN_MS : CLOSE_MS);
      if (Math.abs(goal.k - lensAt.k) < 0.004) lensAt.k = goal.k;
      draw();
      const moving =
        lensAt.k !== goal.k ||
        (lensAt.k > 0 && Math.hypot(goal.x - lensAt.x, goal.y - lensAt.y) > 0.2);
      frame = moving ? requestAnimationFrame(step) : 0;
    };
    const wake = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(step);
    };

    const aim = (x: number, y: number, r: number) => {
      // Opening from nothing, appear in place instead of gliding in from the last spot.
      if (lensAt.k < 0.02) Object.assign(lensAt, { x, y });
      Object.assign(goal, { x, y, r, k: 1 });
      wake();
    };
    const rest = () => {
      goal.k = 0;
      wake();
    };
    const point = (x: number | null) => {
      let index: number | null = null;
      for (let i = 0; x !== null && i < centres.length; i++) {
        if (index === null || Math.abs(centres[i] - x) < Math.abs(centres[index] - x)) index = i;
      }
      if (index === pointed) return;
      pointed = index;
      onPoint?.(index);
    };

    const follow = (event: PointerEvent) => {
      const touch = event.pointerType === "touch";
      if (!ready || (touch && !touching)) return;
      const edge = box.getBoundingClientRect();
      const x = event.clientX - edge.left;
      byUser = true;
      aim(x, event.clientY - edge.top, touch ? Math.max(LENS_TOUCH_PX, em * LENS) : em * LENS);
      point(x);
    };
    const release = () => {
      byUser = false;
      rest();
      point(null);
    };
    const down = (event: PointerEvent) => {
      if (event.pointerType !== "touch") return;
      clearTimeout(hold);
      touching = true;
      follow(event);
    };
    const up = (event: PointerEvent) => {
      if (event.pointerType !== "touch" || !touching) return;
      touching = false;
      hold = window.setTimeout(release, HOLD_MS);
    };
    const leave = (event: PointerEvent) => {
      if (event.pointerType !== "touch") release();
    };

    sweep.current = (progress) => {
      if (!ready || byUser) return;
      if (progress === null) return rest();
      const r = em * LENS;
      aim(-r + progress * (size.width + 2 * r), size.height / 2, r);
    };

    const measure = async () => {
      const turn = ++build;
      const edge = box.getBoundingClientRect();
      const text = box.firstChild;
      const range = document.createRange();
      size = { width: edge.width, height: edge.height };
      em = parseFloat(getComputedStyle(box).fontSize);
      centres = Array.from({ length: text?.textContent?.length ?? 0 }, (_, i) => {
        range.setStart(text!, i);
        range.setEnd(text!, i + 1);
        const letter = range.getBoundingClientRect();
        return (letter.left + letter.right) / 2 - edge.left;
      });

      const next = await Promise.all([paint(box, "--text"), paint(box, "--accent")]);
      if (!alive || turn !== build || next.includes(null)) {
        next.forEach((url) => url && URL.revokeObjectURL(url));
        return;
      }
      el.style.setProperty("--cool", `url(${next[0]})`);
      el.style.setProperty("--hot", `url(${next[1]})`);
      textures.forEach((url) => url && URL.revokeObjectURL(url));
      textures = next;
      ready = true;
    };
    const observer = new ResizeObserver(() => {
      clearTimeout(pending);
      pending = window.setTimeout(measure, 120);
    });
    observer.observe(box);
    void document.fonts.ready.then(measure);

    el.addEventListener("pointermove", follow);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("pointerleave", leave);
    return () => {
      alive = false;
      sweep.current = () => {};
      cancelAnimationFrame(frame);
      clearTimeout(hold);
      clearTimeout(pending);
      observer.disconnect();
      el.removeEventListener("pointermove", follow);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("pointerleave", leave);
      textures.forEach((url) => url && URL.revokeObjectURL(url));
      ["--x", "--y", "--r", "--k", "--cool", "--hot"].forEach((name) => el.style.removeProperty(name));
      if (pointed !== null) onPoint?.(null);
    };
  }, [onPoint]);

  return (
    <h1 ref={root} className="name">
      <span ref={solid} className="name-solid">
        {name}
      </span>
      {/* Drawn from an attribute, so the heading's text stays the name alone. */}
      <span className="name-bytes" data-name={name} aria-hidden="true" />
      <span className="name-bytes name-hot" data-name={name} aria-hidden="true" />
    </h1>
  );
}
