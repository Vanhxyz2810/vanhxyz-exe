"use client";

import { useEffect, useRef } from "react";
import { colour, link } from "@/lib/webgl";

const MAX_ICONS = 16;
/** Each icon is read on a grid this many cells across; every other solid cell becomes a point. */
const GRID = 64;
const POINT_PX = 1.7;
const FOLLOW_S = 0.3;
const BURST_MS = 700;
const FLOATS = 8;

const VERTEX = `
attribute vec2 from;
attribute vec2 to;
attribute vec3 seed;
attribute float icon;
uniform float p;
uniform vec2 view;
uniform float size;
uniform float reach;
uniform vec2 burst[${MAX_ICONS}];
varying float alpha;
varying float home;
varying float hot;

void main() {
  // Every point leaves at its own moment, as in the cloud above.
  float e = clamp(p * 1.5 - seed.x * 0.5, 0.0, 1.0);
  e = e * e * (3.0 - 2.0 * e);

  // A sideways swing, widest half way, so the paths curve in.
  vec2 way = to - from;
  vec2 swing = vec2(-way.y, way.x) * (seed.y - 0.5) * 0.35 * sin(e * 3.14159);

  // Pointed at, an icon throws its points out on a twist and takes them back.
  vec2 b = burst[int(icon)];
  float angle = seed.y * 6.28318 + b.x * 1.4;
  vec2 thrown = vec2(cos(angle), sin(angle)) * reach * (0.3 + 0.7 * seed.z) * b.x;

  vec2 at = mix(from, to, e) + swing + thrown;
  gl_Position = vec4(at.x / view.x * 2.0 - 1.0, 1.0 - at.y / view.y * 2.0, 0.0, 1.0);
  gl_PointSize = size * mix(0.9 + seed.z * 1.6, 1.0, e);

  // The dust thins out toward the edge of the canvas, so it has no visible box.
  vec2 f = from / view;
  float edge = smoothstep(0.0, 0.14, min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y)));
  float settled = smoothstep(0.9, 1.0, p);
  alpha = mix(1.0 - settled, 1.0, b.y) * mix(0.85 * edge, 1.0, e);
  home = e;
  hot = b.y;
}`;

const FRAGMENT = `
precision mediump float;
uniform vec3 dust;
uniform vec3 solid;
varying float alpha;
varying float home;
varying float hot;

void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float a = (1.0 - smoothstep(0.3, 1.0, d)) * alpha;
  // Amber in flight, the icon's own colour on arrival.
  gl_FragColor = vec4(mix(mix(dust, solid, home * home), dust, hot) * a, a);
}`;

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const smooth = (from: number, to: number, value: number) => {
  const x = clamp((value - from) / (to - from));
  return x * x * (3 - 2 * x);
};
/** The same scatter on every visit and after every resize. */
const scatter = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Where each icon is solid, as points in a unit square. */
async function shapes(names: string[]): Promise<Float32Array[]> {
  const response = await fetch("/icons/sprite.svg");
  if (!response.ok) throw new Error("the icon sprite did not load");
  const sprite = new DOMParser().parseFromString(await response.text(), "image/svg+xml");
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = GRID;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  const text = new XMLSerializer();

  const found: Float32Array[] = [];
  for (const name of names) {
    const symbol = sprite.querySelector(`symbol[id="${name}"]`);
    if (!symbol) throw new Error(`no icon called ${name}`);
    const body = Array.from(symbol.childNodes, (node) => text.serializeToString(node)).join("");
    const image = new Image();
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${symbol.getAttribute("viewBox")}" width="${GRID}" height="${GRID}">${body}</svg>`,
    )}`;
    await image.decode();
    ctx.clearRect(0, 0, GRID, GRID);
    ctx.drawImage(image, 0, 0, GRID, GRID);
    const { data } = ctx.getImageData(0, 0, GRID, GRID);
    const points: number[] = [];
    for (let y = 0; y < GRID; y++) {
      for (let x = y % 2; x < GRID; x += 2) {
        if (data[(y * GRID + x) * 4 + 3] > 127) points.push((x + 0.5) / GRID, (y + 0.5) / GRID);
      }
    }
    found.push(new Float32Array(points));
  }
  return found;
}

/**
 * Dust that gathers into the icons of the list beside it as the list scrolls
 * into view, then hands over to the real icons. Pointing at a tool throws its
 * icon back into points for a moment. Without it the icons are simply there.
 */
export function ToolDust() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const surface = canvas.current!;
    const stage = surface.parentElement!;
    const items = Array.from(stage.querySelectorAll<HTMLElement>("li")).slice(0, MAX_ICONS);
    const names = items.map((item) => item.querySelector("use")?.getAttribute("href")?.split("#")[1] ?? "");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || names.includes("")) return;

    const gl = surface.getContext("webgl", { antialias: false });
    if (!gl) return;
    let program: WebGLProgram;
    try {
      program = link(gl, VERTEX, FRAGMENT, "from");
    } catch {
      return;
    }
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    (
      [
        ["from", 2, 0],
        ["to", 2, 2],
        ["seed", 3, 4],
        ["icon", 1, 7],
      ] as const
    ).forEach(([name, size, offset]) => {
      const at = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, size, gl.FLOAT, false, FLOATS * 4, offset * 4);
    });
    const uniform = (name: string) => gl.getUniformLocation(program, name);
    const at = { p: uniform("p"), view: uniform("view"), size: uniform("size"), reach: uniform("reach"), burst: uniform("burst") };
    gl.uniform3fv(uniform("dust"), colour(getComputedStyle(stage).getPropertyValue("--accent")));
    // The icons are drawn in the text colour, which the browser reports as "rgb(r, g, b)".
    const ink = getComputedStyle(items[0].querySelector("svg")!).color.match(/[\d.]+/g) ?? [];
    gl.uniform3fv(uniform("solid"), ink.slice(0, 3).map((value) => +value / 255));
    // Light adds up, and stays a valid premultiplied colour for the page beneath.
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.clearColor(0, 0, 0, 0);

    let alive = true;
    let found: Float32Array[] | null = null;
    let count = 0;
    let frame = 0;
    let last = 0;
    let p = 0;
    let shown = "";
    let blank = true;
    const started = items.map(() => -1);
    const bursts = new Float32Array(MAX_ICONS * 2);

    const layout = () => {
      if (!found) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const box = surface.getBoundingClientRect();
      surface.width = Math.round(box.width * ratio);
      surface.height = Math.round(box.height * ratio);
      count = found.reduce((sum, shape) => sum + shape.length / 2, 0);
      const data = new Float32Array(count * FLOATS);
      let n = 0;
      let reach = 0;
      items.forEach((item, i) => {
        const icon = item.querySelector("svg")!.getBoundingClientRect();
        reach = icon.width * 0.6;
        for (let k = 0; k < found![i].length; k += 2, n++) {
          data.set(
            [
              scatter(n * 5) * box.width,
              scatter(n * 5 + 1) * box.height,
              icon.left - box.left + found![i][k] * icon.width,
              icon.top - box.top + found![i][k + 1] * icon.height,
              scatter(n * 5 + 2),
              scatter(n * 5 + 3),
              scatter(n * 5 + 4),
              i,
            ],
            n * FLOATS,
          );
        }
      });
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      gl.viewport(0, 0, surface.width, surface.height);
      gl.uniform2f(at.view, box.width, box.height);
      gl.uniform1f(at.size, POINT_PX * ratio);
      gl.uniform1f(at.reach, reach);
      blank = false;
    };

    /** 0 while the list is still below the screen, 1 once it has come up to the middle. */
    const reading = () => {
      const box = stage.getBoundingClientRect();
      const start = window.innerHeight * 0.96;
      const end = Math.min(window.innerHeight / 2 - box.height / 2, start - 1);
      const done = clamp((start - box.top) / (start - end));
      // The last stretch finishes by itself, so the list never rests half made.
      return done > 0.88 ? 1 : done;
    };

    const tick = (now: number) => {
      const dt = Math.min(now - last, 64) / 1000;
      last = now;
      const goal = reading();
      p += (goal - p) * (1 - Math.exp(-dt / FOLLOW_S));
      if (Math.abs(goal - p) < 0.003) p = goal;

      let bursting = false;
      started.forEach((start, i) => {
        if (start < 0) return;
        const u = (now - start) / BURST_MS;
        const over = u >= 1;
        bursts[i * 2] = over ? 0 : Math.sin(Math.PI * u);
        bursts[i * 2 + 1] = over ? 0 : smooth(0, 0.12, u) * (1 - smooth(0.8, 1, u));
        if (over) {
          started[i] = -1;
          items[i].style.removeProperty("--burst");
        } else {
          bursting = true;
          items[i].style.setProperty("--burst", bursts[i * 2 + 1].toFixed(3));
        }
      });

      const settle = smooth(0.9, 1, p).toFixed(3);
      if (settle !== shown) stage.style.setProperty("--settle", (shown = settle));
      if (p < 1 || bursting) {
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform1f(at.p, p);
        gl.uniform2fv(at.burst, bursts);
        gl.drawArrays(gl.POINTS, 0, count);
        blank = false;
      } else if (!blank) {
        gl.clear(gl.COLOR_BUFFER_BIT);
        blank = true;
      }
      frame = requestAnimationFrame(tick);
    };

    const stop = () => {
      alive = false;
      cancelAnimationFrame(frame);
      watch.disconnect();
      sized.disconnect();
      stage.removeAttribute("data-armed");
      stage.style.removeProperty("--settle");
      items.forEach((item) => item.style.removeProperty("--burst"));
    };
    const watch = new IntersectionObserver(
      ([entry]) => {
        cancelAnimationFrame(frame);
        if (!entry.isIntersecting || !alive) return;
        last = performance.now();
        frame = requestAnimationFrame(tick);
      },
      { rootMargin: "20% 0px" },
    );
    const sized = new ResizeObserver(layout);
    const burst = (event: Event) => {
      const i = items.indexOf(event.currentTarget as HTMLElement);
      if (alive && p >= 1 && started[i] < 0) started[i] = performance.now();
    };

    shapes(names).then(
      (result) => {
        if (!alive) return;
        found = result;
        layout();
        // Already scrolled past: the icons are simply there, with no late entrance.
        p = reading();
        stage.setAttribute("data-armed", "");
        watch.observe(stage);
        sized.observe(stage);
      },
      () => {
        // No dust, then. The icons never left.
      },
    );
    items.forEach((item) => item.addEventListener("pointerenter", burst));
    surface.addEventListener("webglcontextlost", stop);

    return () => {
      stop();
      items.forEach((item) => item.removeEventListener("pointerenter", burst));
      surface.removeEventListener("webglcontextlost", stop);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }, []);

  return <canvas ref={canvas} className="tools-dust" aria-hidden="true" />;
}
