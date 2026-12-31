export const LIGHT_SPEED_EVENT = "lightspeed";

/** How long the stars take to fly out of the galaxy, in milliseconds. */
export const LIGHT_SPEED_DURATION = 2100;

/** How much deeper the middle of the galaxy is than its edge. */
export const FUNNEL = 2.5;

/** The share of light speed that the dive into it takes, so the galaxy is gone before the next page opens. */
export const DIVE_TIME = 0.95;

/** Sent right after light speed engages, with the stars that leave the galaxy for the star field. */
export const PEEL_EVENT = "peel";

/** A star that leaves the galaxy, in pixels from the middle of the screen and down. */
export interface PeeledStar {
  color: string;
  opacity: number;
  /** How far ahead it is, from 1 at the edge of the galaxy. */
  distance: number;
  x: number;
  y: number;
}
