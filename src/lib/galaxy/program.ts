import { FRAGMENT_SHADER, VERTEX_SHADER } from "./shaders";
import { VALUES_PER_STAR } from "./stars";

const ATTRIBUTES = [
  { name: "position", size: 3 },
  { name: "color", size: 3 },
  { name: "brightness", size: 1 },
];

const UNIFORMS = [
  "view",
  "pixelRatio",
  "span",
  "flatness",
  "angle",
  "approach",
  "wakes",
] as const;

type UniformName = (typeof UNIFORMS)[number];

export type Uniforms = Record<UniformName, WebGLUniformLocation | null>;

function compileShader(gl: WebGLRenderingContext, type: number, code: string) {
  const shader = gl.createShader(type);

  if (!shader) {
    throw new Error("The galaxy couldn't create a shader");
  }

  gl.shaderSource(shader, code);
  gl.compileShader(shader);

  return shader;
}

function linkProgram(gl: WebGLRenderingContext) {
  const program = gl.createProgram();

  gl.attachShader(program, compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER));
  gl.attachShader(
    program,
    compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER),
  );
  gl.linkProgram(program);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(`The galaxy won't run: ${gl.getProgramInfoLog(program)}`);
  }

  return program;
}

function loadStars(
  gl: WebGLRenderingContext,
  program: WebGLProgram,
  stars: Float32Array<ArrayBuffer>,
) {
  const stride = VALUES_PER_STAR * Float32Array.BYTES_PER_ELEMENT;
  let offset = 0;

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, stars, gl.STATIC_DRAW);

  for (const { name, size } of ATTRIBUTES) {
    const location = gl.getAttribLocation(program, name);

    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, stride, offset);
    offset += size * Float32Array.BYTES_PER_ELEMENT;
  }
}

/** Gets everything onto the graphics card, ready to draw. */
export function setUpProgram(
  gl: WebGLRenderingContext,
  stars: Float32Array<ArrayBuffer>,
): Uniforms {
  const program = linkProgram(gl);

  gl.useProgram(program);
  loadStars(gl, program, stars);

  // Overlapping stars add up and glow
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);

  const locations = UNIFORMS.map((name) => [
    name,
    gl.getUniformLocation(program, name),
  ]);

  return Object.fromEntries(locations);
}
