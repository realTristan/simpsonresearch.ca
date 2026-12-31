import { ROLL } from "@/lib/galaxy/shape";

/**
 * Every speck follows the same smooth current, so they move together like a
 * liquid: into the spiral, around with it, and then past the viewer.
 */
export const VERTEX_SHADER = `
  attribute vec2 place;
  attribute vec3 color;
  attribute float random;
  attribute float trail;

  uniform vec2 view;
  uniform float pixelRatio;
  uniform float unit;
  uniform float flatness;
  uniform vec2 origin;
  uniform float progress;

  varying vec4 tint;

  const int STEPS = 16;
  const float ROLL = ${ROLL};
  const float NEAREST = 0.03;

  mat2 rotation(float angle) {
    float c = cos(angle);
    float s = sin(angle);

    return mat2(c, s, -s, c);
  }

  // Never piles the specks up, because every eddy turns around on itself
  vec2 getEddies(vec2 point, float time) {
    vec2 large = point * 4.0 + vec2(time * 2.0, 1.7);
    vec2 small = point.yx * 9.0 + vec2(2.1, -time * 3.0);

    return vec2(sin(large.y), -sin(large.x))
      + 0.45 * vec2(sin(small.x + sin(large.x)), -sin(small.y + sin(large.y)));
  }

  // Lies in the galaxy, so it turns the same way
  vec2 follow(vec2 point, float time) {
    float stepSize = time / float(STEPS);

    point = rotation(-ROLL) * point;
    point.y /= flatness;

    for (int index = 0; index < STEPS; index++) {
      float now = (float(index) + 0.5) * stepSize;
      float start = smoothstep(0.0, 0.35, now);
      float turn = 3.6 * start / (0.3 + dot(point, point) * 1.6);

      point += getEddies(point, now) * 0.42 * smoothstep(0.0, 0.18, now) * stepSize;
      point = rotation(turn * stepSize) * point;
      point *= exp(-1.5 * start * stepSize);
    }

    point.y *= flatness;

    return rotation(ROLL) * point;
  }

  void main() {
    vec2 home = place / unit;

    // Melts outwards from the button
    float delay = 0.16 * distance(home, origin) + 0.07 * random * random;
    float time = max(progress - delay - trail * 0.012, 0.0);
    float rush = clamp((time - 0.22 - 0.1 * random) / 0.42, 0.0, 1.0);
    float depth = 1.0 - rush * rush * rush * (1.0 - NEAREST);
    vec2 point = follow(home, time) / depth;

    // The trail gets longer the closer it comes
    point *= 1.0 - trail * rush * rush * 0.16;

    float melted = smoothstep(0.0, 0.2, time);
    float size = mix(2.6, 0.9 + 2.2 * random * random * random, melted);
    float blue = melted * step(0.5, fract(random * 31.0));
    float glow = mix(1.0, 0.1 + 0.5 * random * random, melted) * (1.0 - smoothstep(0.9, 1.0, rush));

    gl_Position = vec4(point * unit * 2.0 / view, 0.0, 1.0);
    gl_PointSize = max(min(size / sqrt(depth), 6.0) * pixelRatio, 1.5);
    tint = vec4(mix(color, vec3(0.25, 0.65, 1.0), blue), glow * (1.0 - trail * 0.85));
  }
`;

export const FRAGMENT_SHADER = `
  precision mediump float;

  uniform float isLine;

  varying vec4 tint;

  void main() {
    float distance = length(gl_PointCoord - 0.5);
    float alpha = tint.a * max(isLine, smoothstep(0.5, 0.3, distance));

    gl_FragColor = vec4(tint.rgb * alpha, alpha);
  }
`;
