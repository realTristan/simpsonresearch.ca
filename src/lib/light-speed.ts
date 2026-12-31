export const LIGHT_SPEED_EVENT = "lightspeed";

/** How long the stars take to fly out of the galaxy, in milliseconds. */
export const LIGHT_SPEED_DURATION = 2100;

/** Sent right after light speed engages, with the stars that leave the galaxy for the star field. */
export const PEEL_EVENT = "peel";

/** A star that leaves the galaxy, in pixels from the middle of the screen and down. */
export interface PeeledStar {
  color: string;
  opacity: number;
  x: number;
  y: number;
}
