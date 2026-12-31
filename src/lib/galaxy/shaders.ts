import { ROLL } from "./shape";

export const VERTEX_SHADER = `
  attribute vec3 position;
  attribute vec3 color;
  attribute float brightness;
  attribute vec2 offset;

  uniform vec2 view;
  uniform float pixelRatio;
  uniform float span;
  uniform float flatness;
  uniform float angle;
  uniform float approach;

  varying vec4 tint;

  const float ROLL = ${ROLL};
  const float CLOSEST = 0.04;

  vec2 rotate(vec2 point, float turn) {
    float c = cos(turn);
    float s = sin(turn);

    return vec2(point.x * c - point.y * s, point.x * s + point.y * c);
  }

  void main() {
    float depth = 1.0 + position.z - approach;

    if (depth < CLOSEST) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      gl_PointSize = 0.0;
      tint = vec4(0.0);

      return;
    }

    vec2 point = rotate(position.xy, angle);
    point.y *= flatness;
    point = rotate(point, ROLL) * span / depth;
    point += offset;

    float diameter = 0.7 + 3.2 * brightness * brightness * brightness;

    gl_Position = vec4(point * 2.0 / view, 0.0, 1.0);
    gl_PointSize = max(diameter * pixelRatio / sqrt(depth), 1.5);
    tint = vec4(color, 0.35 + 0.65 * brightness);
  }
`;

export const FRAGMENT_SHADER = `
  precision mediump float;

  varying vec4 tint;

  void main() {
    float distance = length(gl_PointCoord - 0.5);
    float alpha = tint.a * smoothstep(0.5, 0.25, distance);

    gl_FragColor = vec4(tint.rgb * alpha, alpha);
  }
`;
