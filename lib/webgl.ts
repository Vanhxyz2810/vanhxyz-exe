export type Rgb = [number, number, number];

/** A colour token such as "#eebb72" as three numbers from 0 to 1. */
export const colour = (hex: string): Rgb => {
  const n = parseInt(hex.trim().slice(1), 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

/** Compiles and links a WebGL program, or throws with the driver's own message. */
export function link(
  gl: WebGLRenderingContext,
  vertex: string,
  fragment: string,
  /** The attribute to pin at location 0, which must always stay an array. */
  first: string,
): WebGLProgram {
  const program = gl.createProgram()!;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(shader) ?? "shader did not compile");
    }
    gl.attachShader(program, shader);
  }
  gl.bindAttribLocation(program, 0, first);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) ?? "program did not link");
  }
  return program;
}
