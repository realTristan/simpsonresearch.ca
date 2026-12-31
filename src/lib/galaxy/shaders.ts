/** The mouse, and the wakes it leaves behind it. */
export const MAX_WAKES = 12;

export const VERTEX_SHADER = `
  attribute vec3 position;
  attribute vec3 color;
  attribute float brightness;

  uniform vec2 view;
  uniform float pixelRatio;
  uniform float span;
  uniform float flatness;
  uniform float angle;
  uniform float approach;
  uniform vec3 wakes[${MAX_WAKES}];

  varying vec4 tint;

  const float ROLL = 0.16;
  const float CLOSEST = 0.04;
  const float WAKE_RADIUS = 95.0;
  const float PUSH = 62.0;
  const float SWIRL = 40.0;

  vec2 rotate(vec2 point, float turn) {
    float c = cos(turn);
    float s = sin(turn);

    return vec2(point.x * c - point.y * s, point.x * s + point.y * c);
  }

  vec2 pushAway(vec2 point) {
    vec2 offset = vec2(0.0);

    for (int i = 0; i < ${MAX_WAKES}; i++) {
      vec2 gap = point - wakes[i].xy;
      float distance = length(gap) + 0.001;
      float reach = distance / WAKE_RADIUS;
      float force = wakes[i].z * exp(-reach * reach);
      vec2 away = gap / distance;

      offset += force * (away * PUSH + vec2(-away.y, away.x) * SWIRL);
    }

    return offset * (0.15 + 1.6 * fract(brightness * 57.0));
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
    point += pushAway(point);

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
