/** How far the whole galaxy leans, in radians. */
export const ROLL = 0.16;

/** How the galaxy sits on the screen. */
export interface Shape {
  /** How wide it is, in pixels. */
  span: number;
  /** 1 is seen from above, and less is tilted. */
  flatness: number;
}

// Wide screens see it tilted. Phones see it from above, so it fills the height
const WIDE = { width: 0.76, flatness: 0.62 };
const NARROW = { width: 1.3, flatness: 1 };
const NARROW_WIDTH = 640;
const MAX_HEIGHT_USED = 0.92;

export function getShape(width: number, height: number): Shape {
  const { width: widthUsed, flatness } = width < NARROW_WIDTH ? NARROW : WIDE;
  const tallestSpan = (height * MAX_HEIGHT_USED) / flatness;

  return { span: Math.min(width * widthUsed, tallestSpan), flatness };
}
