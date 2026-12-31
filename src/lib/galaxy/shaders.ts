import { DIVE_TIME, FUNNEL } from "@/lib/light-speed";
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
  uniform float arrival;
  uniform float age;
  uniform float lightSpeed;

  const float ROLL = ${ROLL};
  const float CLOSEST = 0.04;
  const float TURN = 6.2831853;

  const float FLIGHT_SHARE = ${FLIGHT_SHARE};
  const float GROW_SHARE = ${GROW_SHARE};

  // The stars shoot in as a few jets, one after the other. These are shares of the way in
  const float JETS = 5.0;
  const float JET_WIDTH = 0.05;
  const float LAST_JET = 0.3;
  const float JET_LENGTH = 0.2;
  const float FLY_IN_TIME = 1.0 - LAST_JET - JET_LENGTH;

  const float FUNNEL = ${FUNNEL};
  const float DIVE_TIME = ${DIVE_TIME};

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

  // How far ahead the star is once the viewer dives into the middle. Below 0, it's behind
  float getDistance(float time) {
    float depth = 1.0 + FUNNEL * (1.0 - min(length(position.xy) * 2.0, 1.0));
    float progress = min(time / DIVE_TIME, 1.0);

    return 1.0 - progress * progress * (1.0 + FUNNEL) / depth;
  }

  bool isGone(float time) {
    return getDistance(time) < CLOSEST || getFlight() > 1.0 - CLOSEST;
  }

  // Turns and tilts a point with the galaxy, in pixels from the middle
  vec2 tilt(vec2 point) {
    vec2 turned = rotate(point, angle);
    turned.y *= flatness;

    return rotate(turned, ROLL) * span;
  }

  vec2 getHome() {
    return tilt(position.xy) / ((1.0 + position.z) * (1.0 - getFlight())) + offset;
  }

  // Each jet fills the slice of the galaxy that it's closest to
  float getJet() {
    return floor(fract(atan(position.y, position.x) / TURN) * JETS);
  }

  // Just off the screen, in line with the middle of the slice
  vec2 getEntrance() {
    float turn = (getJet() + 0.5) / JETS * TURN;
    vec2 direction = normalize(tilt(vec2(cos(turn), sin(turn))));
    vec2 toEdge = 0.5 * view / max(abs(direction), 0.001);
    vec2 scatter = vec2(fract(brightness * 59.0), fract(brightness * 83.0)) - 0.5;

    return direction * min(toEdge.x, toEdge.y) * 1.15 + scatter * JET_WIDTH * length(view);
  }

  // From 0 off the screen to 1 in its place. Fast at first, then it settles
  float getArrival(float time) {
    float start = getJet() / (JETS - 1.0) * LAST_JET + fract(brightness * 41.0) * JET_LENGTH;
    float left = 1.0 - clamp((time - start) / FLY_IN_TIME, 0.0, 1.0);

    return 1.0 - left * left * left;
  }

  // At these shares of the way in, and of light speed
  vec2 getPoint(float arrivalTime, float lightSpeedTime) {
    vec2 point = mix(getEntrance(), getHome(), getArrival(arrivalTime));

    return point / max(getDistance(lightSpeedTime), CLOSEST);
  }

  // How far back in time a streak reaches
  const float TAIL_TIME = 0.045;
  const float ARRIVAL_TAIL_TIME = 0.025;

  vec2 getTail() {
    return getPoint(max(arrival - ARRIVAL_TAIL_TIME, 0.0), max(lightSpeed - TAIL_TIME, 0.0));
  }

  // At light speed every star turns from a dot into a line at the same moment
  const float LINE_TIME = 0.12;

  // From 0 for a dot to 1 for a line, so a star is never both
  float getLineShare(float streakLength) {
    float flyingIn = arrival < 1.0 ? smoothstep(2.0, 12.0, streakLength) : 0.0;

    return max(flyingIn, smoothstep(0.0, LINE_TIME, lightSpeed));
  }

  // The jets are so narrow that all of their lines together would turn white
  const float JET_LIGHT = 0.12;

  float getJetLight() {
    return mix(JET_LIGHT, 1.0, pow(getArrival(arrival), 8.0));
  }

  // Lines take more room than dots, so fewer and fewer stars are left
  const float LINES_LEFT = 0.04;

  float getShareLeft() {
    float left = mix(1.0, LINES_LEFT, smoothstep(0.0, 0.4, lightSpeed));
    float rank = fract(brightness * 71.0);

    return 1.0 - smoothstep(left, left + 0.1, rank);
  }
`;

export const STAR_VERTEX_SHADER = `
  ${STAR}

  varying vec4 tint;

  const float BIGGEST = 7.0;

  void main() {
    if (isGone(lightSpeed)) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      gl_PointSize = 0.0;
      tint = vec4(0.0);

      return;
    }

    float diameter = 0.7 + 3.2 * brightness * brightness * brightness;
    float nearness = 1.0 / ((1.0 - getFlight()) * getDistance(lightSpeed));
    float size = min(diameter * sqrt(nearness), BIGGEST);
    float glow = smoothstep(0.0, GROW_SHARE, getLife());

    gl_Position = vec4(getPoint(arrival, lightSpeed) * 2.0 / view, 0.0, 1.0);
    gl_PointSize = max(size * pixelRatio, 1.5);
    tint = vec4(color, (0.35 + 0.65 * max(brightness, getFlight())) * glow);

    // Most of the time every star is a dot, and there's nothing to work out
    if (arrival < 1.0 || lightSpeed > 0.0) {
      tint.a *= 1.0 - getLineShare(distance(getPoint(arrival, lightSpeed), getTail()));
    }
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

  const float WIDTH = 1.1;
  const float WIDEST = 3.5;

  void main() {
    vec2 head = getPoint(arrival, lightSpeed);
    vec2 tail = getTail();
    vec2 streak = head - tail;
    float streakLength = length(streak);

    if (isGone(lightSpeed) || streakLength < 1.0) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      tint = vec4(0.0);
      across = 0.0;

      return;
    }

    vec2 side = vec2(-streak.y, streak.x) / streakLength;
    float width = min(WIDTH + streakLength * 0.008, WIDEST);
    vec2 point = mix(tail, head, corner.y) + side * corner.x * width;

    gl_Position = vec4(point * 2.0 / view, 0.0, 1.0);
    tint = vec4(color, corner.y * getLineShare(streakLength) * getShareLeft() * getJetLight());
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
