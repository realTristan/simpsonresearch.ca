import { FLIGHT_SHARE, GROW_SHARE } from "./escape";
import { ROLL } from "./shape";

/** Where a star is, for both the stars and their streaks. */
const STAR = `
  attribute vec3 color;
  attribute float brightness;
  attribute vec2 offset;

  uniform vec2 view;
  uniform float pixelRatio;
  uniform float span;
  uniform float flatness;
  uniform float angle;
  uniform float approach;
  uniform float arrival;
  uniform float age;
  uniform float lightSpeed;

  const float ROLL = ${ROLL};
  const float CLOSEST = 0.04;

  // How far the galaxy is wound up before it arrives, in radians
  const float WINDING = 3.0;
  const float FLIGHT_SHARE = ${FLIGHT_SHARE};
  const float GROW_SHARE = ${GROW_SHARE};

  // Shares of the time that light speed takes. Together less than 1, so the
  // galaxy is gone before the next page opens
  const float LAST_LAUNCH = 0.55;
  const float LAUNCH_TIME = 0.4;
  const float COLLAPSE_START = 0.15;
  const float COLLAPSE_END = 0.9;
  const float FLYER_SHARE = 0.25;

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
  float getFlight() {
    float progress = max(getLife() - (1.0 - FLIGHT_SHARE), 0.0) / FLIGHT_SHARE;

    return progress * progress;
  }

  // At light speed, from 0 to 1 as the star leaves. A few go first, then more and more
  float getDeparture(float time) {
    float start = sqrt(fract(brightness * 41.0)) * LAST_LAUNCH;

    return clamp((time - start) / LAUNCH_TIME, 0.0, 1.0);
  }

  // Only some stars fly at the viewer. The others wind back into the middle
  bool isFlyer() {
    return fract(brightness * 173.0) < FLYER_SHARE;
  }

  float getLaunch(float time) {
    float departure = getDeparture(time);

    return isFlyer() ? departure * departure : 0.0;
  }

  // From 0 in its place to 1 in the middle. They all go together, so the arms keep their shape
  float getCollapse(float time) {
    float progress = smoothstep(COLLAPSE_START, COLLAPSE_END, time);

    return isFlyer() ? 0.0 : progress * progress;
  }

  float getDepth(float time) {
    float depth = 1.0 + position.z - approach;

    return depth * (1.0 - getFlight()) * (1.0 - getLaunch(time));
  }

  // From 0 in the middle of the galaxy to 1 in its place
  float getSpread() {
    float left = 1.0 - arrival;

    return 1.0 - left * left * left;
  }

  // How far out the star is, from 0 in the middle to 1 in its place
  float getReach() {
    return getSpread() * (1.0 - getCollapse(lightSpeed));
  }

  // In pixels from the middle
  vec2 getPoint(float depth) {
    float spread = getSpread();
    float collapse = getCollapse(lightSpeed);
    // The outer stars trail behind, so the arms wind up when the galaxy is small
    float trail = 2.0 * length(position.xy);
    float unwinding = (1.0 - spread) * (0.4 + trail);
    float windingUp = collapse * (2.0 - trail);
    float turn = angle + (windingUp - unwinding) * WINDING;
    vec2 point = rotate(position.xy * spread * (1.0 - collapse), turn);
    point.y *= flatness;

    return rotate(point, ROLL) * span / depth + offset;
  }
`;

export const STAR_VERTEX_SHADER = `
  ${STAR}

  varying vec4 tint;

  const float BIGGEST = 7.0;

  void main() {
    float depth = getDepth(lightSpeed);

    if (depth < CLOSEST) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      gl_PointSize = 0.0;
      tint = vec4(0.0);

      return;
    }

    float diameter = 0.7 + 3.2 * brightness * brightness * brightness;
    // Smaller and dimmer near the middle, where they'd add up to a white spot
    float reach = getReach();
    float size = min(diameter * mix(0.4, 1.0, reach) / sqrt(depth), BIGGEST);
    float glow = smoothstep(0.0, GROW_SHARE, getLife());

    gl_Position = vec4(getPoint(depth) * 2.0 / view, 0.0, 1.0);
    gl_PointSize = max(size * pixelRatio, 1.5);
    tint = vec4(color, (0.35 + 0.65 * max(brightness, getFlight())) * glow * smoothstep(0.0, 0.5, reach));
  }
`;

export const STAR_FRAGMENT_SHADER = `
  varying vec4 tint;

  void main() {
    float distance = length(gl_PointCoord - 0.5);
    float alpha = tint.a * smoothstep(0.5, 0.25, distance);

    gl_FragColor = vec4(tint.rgb * alpha, alpha);
  }
`;

export const STREAK_VERTEX_SHADER = `
  ${STAR}

  // Across the streak from -1 to 1, and along it from 0 to 1
  attribute vec2 corner;

  varying vec4 tint;
  varying float across;

  // How far back in time the streak reaches
  const float TAIL_TIME = 0.045;
  const float WIDTH = 1.1;
  const float WIDEST = 3.5;

  void main() {
    vec2 head = getPoint(max(getDepth(lightSpeed), CLOSEST));
    vec2 tail = getPoint(max(getDepth(lightSpeed - TAIL_TIME), CLOSEST));
    vec2 streak = head - tail;
    float streakLength = length(streak);

    if (streakLength < 1.0) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      tint = vec4(0.0);
      across = 0.0;

      return;
    }

    vec2 side = vec2(-streak.y, streak.x) / streakLength;
    float width = min(WIDTH + streakLength * 0.008, WIDEST);
    vec2 point = mix(tail, head, corner.y) + side * corner.x * width;

    gl_Position = vec4(point * 2.0 / view, 0.0, 1.0);
    tint = vec4(color, corner.y * smoothstep(1.0, 12.0, streakLength));
    across = corner.x;
  }
`;

export const STREAK_FRAGMENT_SHADER = `
  varying vec4 tint;
  varying float across;

  void main() {
    float alpha = tint.a * (1.0 - across * across);

    gl_FragColor = vec4(tint.rgb * alpha, alpha);
  }
`;
