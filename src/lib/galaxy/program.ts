import { linkProgram, loadAttributes } from "@/lib/webgl";
import { VALUES_PER_OFFSET } from "./drift";
import { FRAGMENT_SHADER, VERTEX_SHADER } from "./shaders";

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
  "age",
] as const;

type UniformName = (typeof UNIFORMS)[number];

export type Uniforms = Record<UniformName, WebGLUniformLocation | null>;

export interface Program {
  uniforms: Uniforms;
  uploadOffsets: (offsets: Float32Array<ArrayBuffer>) => void;
}

/** The offsets change on every frame, so they get a buffer of their own. */
function setUpOffsets(gl: WebGLRenderingContext, program: WebGLProgram) {
  const buffer = gl.createBuffer();
  const location = gl.getAttribLocation(program, "offset");

  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.enableVertexAttribArray(location);
  gl.vertexAttribPointer(location, VALUES_PER_OFFSET, gl.FLOAT, false, 0, 0);

  return (offsets: Float32Array<ArrayBuffer>) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, offsets, gl.DYNAMIC_DRAW);
  };
}

/** Gets everything onto the graphics card, ready to draw. */
export function setUpProgram(
  gl: WebGLRenderingContext,
  stars: Float32Array<ArrayBuffer>,
): Program {
  const program = linkProgram(gl, VERTEX_SHADER, FRAGMENT_SHADER);

  gl.useProgram(program);
  loadAttributes(gl, program, ATTRIBUTES, stars);

  const uploadOffsets = setUpOffsets(gl, program);

  // Overlapping stars add up and glow
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);

  const locations = UNIFORMS.map((name) => [
    name,
    gl.getUniformLocation(program, name),
  ]);

  return { uniforms: Object.fromEntries(locations), uploadOffsets };
}
