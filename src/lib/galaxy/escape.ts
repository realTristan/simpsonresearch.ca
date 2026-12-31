/** Every star flies off once in this many milliseconds, then grows back. */
const LIFETIME = 100_000;

/** The share of its life a star spends flying at the viewer. */
export const FLIGHT_SHARE = 0.08;

/** The share of its life a new star takes to light up. */
export const GROW_SHARE = 0.02;

/** How far through their lives the stars are, from 0 to 1. */
export function getAge(time: number) {
  return (time % LIFETIME) / LIFETIME;
}

/** From 0 in the galaxy to 1 at the viewer, the same as in the shader. */
export function getFlight(brightness: number, age: number) {
  const life = (brightness * 97 + age) % 1;
  const progress = Math.max(life - (1 - FLIGHT_SHARE), 0) / FLIGHT_SHARE;

  return progress * progress;
}
