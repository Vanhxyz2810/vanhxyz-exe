/**
 * Draws byte trigrams as points in a cube and moves one set into the next.
 * Plain WebGL 1: additive points, so a spot gets brighter the more often its
 * three bytes occur in the file. That brightness is the whole picture.
 */

import { link, type Rgb } from "@/lib/webgl";

export interface View {
  /** 0 is the first set, 1 the second, 2 the third, and anything between is on its way. */
  t: number;
  yaw: number;
  pitch: number;
  /** Brightness of one point. */
  gain: number;
}

export interface Cloud {
  /** Three sets of `points` x 3 bytes, one after another. */
  load(data: Uint8Array, points: number): void;
  resize(): void;
  draw(view: View): void;
  dispose(): void;
}

const VERTEX = `
attribute vec3 a;
attribute vec3 b;
attribute vec3 c;
attribute float lag;
uniform float t;
uniform vec2 turn;
uniform vec2 fit;
uniform float size;
uniform mediump float line;
varying float light;

float ease(float x) {
  return x * x * (3.0 - 2.0 * x);
}

void main() {
  // Every point leaves at its own moment, so a set arrives as a wave, not a block.
  float first = ease(clamp(t * 1.4 - lag * 0.4, 0.0, 1.0));
  float second = ease(clamp((t - 1.0) * 1.4 - lag * 0.4, 0.0, 1.0));
  vec3 p = mix(mix(a, b, first), c, second) * 2.0 - 1.0;

  float cy = cos(turn.x), sy = sin(turn.x);
  float cx = cos(turn.y), sx = sin(turn.y);
  p = vec3(p.x * cy + p.z * sy, p.y, p.z * cy - p.x * sy);
  p = vec3(p.x, p.y * cx - p.z * sx, p.y * sx + p.z * cx);

  float near = 6.0 / (6.0 - p.z);
  gl_Position = vec4(p.xy * fit * near, 0.0, 1.0);
  gl_PointSize = size * near;
  light = mix(mix(0.4, 1.2, smoothstep(0.8, 1.35, near)), 1.0, line);
}`;

const FRAGMENT = `
precision mediump float;
uniform vec3 tint;
uniform mediump float line;
varying float light;

void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float spot = mix(1.0 - smoothstep(0.3, 1.0, d), 1.0, line);
  gl_FragColor = vec4(tint * light * spot, 1.0);
}`;

/** The twelve edges of the cube, in the same 0 to 255 units as the data. */
const CUBE = (() => {
  const edges: number[] = [];
  for (let corner = 0; corner < 8; corner++) {
    for (let axis = 0; axis < 3; axis++) {
      if (corner & (1 << axis)) continue;
      const far = corner | (1 << axis);
      for (const point of [corner, far]) {
        edges.push(point & 1 ? 255 : 0, point & 2 ? 255 : 0, point & 4 ? 255 : 0);
      }
    }
  }
  return new Uint8Array(edges);
})();

const FILL = 0.56;
/** Point size on a canvas FULL_PX across. A smaller cube gets smaller points, or it clogs. */
const POINT_PX = 2.7;
const FULL_PX = 560;

export function createCloud(
  canvas: HTMLCanvasElement,
  colours: { ground: Rgb; points: Rgb; frame: Rgb },
): Cloud | null {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: true, powerPreference: "low-power" });
  if (!gl) return null;

  let data: Uint8Array | null = null;
  let count = 0;
  let ratio = 1;
  let scene: {
    program: WebGLProgram;
    at: Record<"a" | "b" | "c" | "lag", number>;
    uniform: Record<"t" | "turn" | "fit" | "size" | "line" | "tint", WebGLUniformLocation | null>;
    cube: WebGLBuffer;
    points: WebGLBuffer;
    lags: WebGLBuffer;
  } | null = null;

  const upload = () => {
    if (!scene || !data) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, scene.points);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    // A fixed scatter is enough: the points are already in no meaningful order.
    const lags = new Uint8Array(count);
    for (let i = 0; i < count; i++) lags[i] = (Math.imul(i + 1, 2654435761) >>> 24) & 255;
    gl.bindBuffer(gl.ARRAY_BUFFER, scene.lags);
    gl.bufferData(gl.ARRAY_BUFFER, lags, gl.STATIC_DRAW);
  };

  const build = () => {
    // "lag" is switched off while the frame is drawn, so it cannot have location 0.
    const program = link(gl, VERTEX, FRAGMENT, "a");
    gl.useProgram(program);

    const cube = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, cube);
    gl.bufferData(gl.ARRAY_BUFFER, CUBE, gl.STATIC_DRAW);

    const at = (name: string) => gl.getAttribLocation(program, name);
    const uniform = (name: string) => gl.getUniformLocation(program, name);
    scene = {
      program,
      at: { a: at("a"), b: at("b"), c: at("c"), lag: at("lag") },
      uniform: {
        t: uniform("t"),
        turn: uniform("turn"),
        fit: uniform("fit"),
        size: uniform("size"),
        line: uniform("line"),
        tint: uniform("tint"),
      },
      cube,
      points: gl.createBuffer()!,
      lags: gl.createBuffer()!,
    };
    for (const name of ["a", "b", "c"] as const) gl.enableVertexAttribArray(scene.at[name]);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.clearColor(...colours.ground, 1);
    upload();
  };

  const lost = (event: Event) => {
    event.preventDefault();
    scene = null;
  };
  canvas.addEventListener("webglcontextlost", lost);
  canvas.addEventListener("webglcontextrestored", build);

  try {
    build();
  } catch {
    canvas.removeEventListener("webglcontextlost", lost);
    canvas.removeEventListener("webglcontextrestored", build);
    return null;
  }

  /** Points all three positions at one buffer, each `stride` vertices apart. */
  const aim = (buffer: WebGLBuffer, stride: number) => {
    if (!scene) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    (["a", "b", "c"] as const).forEach((name, i) => {
      gl.vertexAttribPointer(scene!.at[name], 3, gl.UNSIGNED_BYTE, true, 0, i * stride * 3);
    });
  };

  return {
    load(bytes, points) {
      data = bytes;
      count = points;
      upload();
    },

    resize() {
      ratio = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.round(canvas.clientWidth * ratio);
      const height = Math.round(canvas.clientHeight * ratio);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
    },

    draw({ t, yaw, pitch, gain }) {
      if (!scene || canvas.width === 0 || canvas.height === 0) return;
      const { width, height } = canvas;
      const side = Math.min(width, height);
      gl.viewport(0, 0, width, height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(scene.uniform.t, t);
      gl.uniform2f(scene.uniform.turn, yaw, pitch);
      gl.uniform2f(scene.uniform.fit, (FILL * side) / width, (FILL * side) / height);
      const shrink = Math.min(1, Math.max(0.5, side / ratio / FULL_PX));
      gl.uniform1f(scene.uniform.size, POINT_PX * ratio * shrink);

      aim(scene.cube, 0);
      gl.disableVertexAttribArray(scene.at.lag);
      gl.vertexAttrib1f(scene.at.lag, 0);
      gl.uniform1f(scene.uniform.line, 1);
      gl.uniform3f(scene.uniform.tint, ...colours.frame);
      gl.drawArrays(gl.LINES, 0, CUBE.length / 3);

      if (!data) return;
      aim(scene.points, count);
      gl.bindBuffer(gl.ARRAY_BUFFER, scene.lags);
      gl.enableVertexAttribArray(scene.at.lag);
      gl.vertexAttribPointer(scene.at.lag, 1, gl.UNSIGNED_BYTE, true, 0, 0);
      gl.uniform1f(scene.uniform.line, 0);
      gl.uniform3f(scene.uniform.tint, ...(colours.points.map((v) => v * gain) as Rgb));
      gl.drawArrays(gl.POINTS, 0, count);
    },

    dispose() {
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", build);
      if (!scene) return;
      // The context itself is left alone: the canvas may be given a new cloud.
      for (const buffer of [scene.cube, scene.points, scene.lags]) gl.deleteBuffer(buffer);
      gl.deleteProgram(scene.program);
      scene = null;
    },
  };
}
