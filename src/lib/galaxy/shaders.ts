import { FLIGHT_SHARE, GROW_SHARE } from "./escape";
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
  uniform float age;

  varying vec4 tint;

  const float ROLL = ${ROLL};
  const float CLOSEST = 0.04;
  const float BIGGEST = 7.0;
  const float FLIGHT_SHARE = ${FLIGHT_SHARE};
  const float GROW_SHARE = ${GROW_SHARE};

  vec2 rotate(vec2 point, float turn) {
    float c = cos(turn);
    float s = sin(turn);

    return vec2(point.x * c - point.y * s, point.x * s + point.y * c);
  }

  // Spread out, so the stars don't all leave at once
  float getLife() {
    return fract(brightness * 97.0 + age);
  }

  // From 0 in the galaxy to 1 at the viewer. It starts slow, then speeds up
  float getFlight(float life) {
    float progress = max(life - (1.0 - FLIGHT_SHARE), 0.0) / FLIGHT_SHARE;

    return progress * progress;
  }

  void main() {
    float life = getLife();
    float flight = getFlight(life);
    float depth = (1.0 + position.z) * (1.0 - flight) - approach;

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
    float size = min(diameter / sqrt(depth), BIGGEST);
    float glow = smoothstep(0.0, GROW_SHARE, life);

    gl_Position = vec4(point * 2.0 / view, 0.0, 1.0);
    gl_PointSize = max(size * pixelRatio, 1.5);
    tint = vec4(color, (0.35 + 0.65 * max(brightness, flight)) * glow);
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
