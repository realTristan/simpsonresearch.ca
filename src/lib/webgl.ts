interface Attribute {
  name: string;
  size: number;
}

function compileShader(gl: WebGLRenderingContext, type: number, code: string) {
  const shader = gl.createShader(type);

  if (!shader) {
    throw new Error("The graphics card couldn't create a shader");
  }

  gl.shaderSource(shader, code);
  gl.compileShader(shader);

  return shader;
}

export function linkProgram(
  gl: WebGLRenderingContext,
  vertexCode: string,
  fragmentCode: string,
) {
  const program = gl.createProgram();

  gl.attachShader(program, compileShader(gl, gl.VERTEX_SHADER, vertexCode));
  gl.attachShader(program, compileShader(gl, gl.FRAGMENT_SHADER, fragmentCode));
  gl.linkProgram(program);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(`A shader won't run: ${gl.getProgramInfoLog(program)}`);
  }

  return program;
}

/** Loads points that have all of their values next to each other. */
export function loadAttributes(
  gl: WebGLRenderingContext,
  program: WebGLProgram,
  attributes: Attribute[],
  values: Float32Array<ArrayBuffer>,
) {
  const valuesPerPoint = attributes.reduce((sum, { size }) => sum + size, 0);
  const stride = valuesPerPoint * Float32Array.BYTES_PER_ELEMENT;
  let offset = 0;

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, values, gl.STATIC_DRAW);

  for (const { name, size } of attributes) {
    const location = gl.getAttribLocation(program, name);

    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, stride, offset);
    offset += size * Float32Array.BYTES_PER_ELEMENT;
  }
}
