import { Fluid, type Vector } from "./fluid";
import { ROLL, type Shape } from "./shape";
import { VALUES_PER_STAR } from "./stars";

export const VALUES_PER_OFFSET = 2;

// Per 1/60 of a second
const GRIP = 0.11;
const PULL_HOME = 0.0016;
const SPEED_LEFT = 0.93;

const STIR_FORCE = 0.45;
const STIR_GAP = 20;

/** Closer to home than this, in pixels, counts as back. */
const HOME_RANGE = 0.05;

/** Lets the stars float on the fluid, then brings each one back to its place. */
export class Drift {
  private fluid = new Fluid(0, 0);
  private pointer: Vector | null = null;
  private isHome = true;
  private readonly speeds: Float32Array;

  /** How far each star is from its place, in pixels. */
  readonly offsets: Float32Array<ArrayBuffer>;

  constructor(private readonly stars: Float32Array) {
    const count = stars.length / VALUES_PER_STAR;

    this.offsets = new Float32Array(count * VALUES_PER_OFFSET);
    this.speeds = new Float32Array(count * VALUES_PER_OFFSET);
  }

  resize(width: number, height: number) {
    this.fluid = new Fluid(width, height);
    this.pointer = null;
  }

  /** Only moving stirs the fluid, so holding still does nothing. */
  movePointer(point: Vector) {
    const last = this.pointer;

    this.pointer = point;

    if (last) {
      this.stirBetween(last, point);
    }
  }

  releasePointer() {
    this.pointer = null;
  }

  /** Returns whether any star moved. */
  update(step: number, angle: number, shape: Shape) {
    this.fluid.update(step);

    if (this.fluid.isStill && this.isHome) {
      return false;
    }

    this.moveStars(step, angle, shape);

    return true;
  }

  /** Stirs all along the way, so a fast swipe doesn't leave gaps. */
  private stirBetween(from: Vector, to: Vector) {
    const x = to.x - from.x;
    const y = to.y - from.y;
    const count = Math.ceil(Math.hypot(x, y) / STIR_GAP);
    const push = {
      x: (x / count) * STIR_FORCE,
      y: (y / count) * STIR_FORCE,
    };

    for (let index = 1; index <= count; index++) {
      const progress = index / count;

      this.fluid.stir(
        { x: from.x + x * progress, y: from.y + y * progress },
        push,
      );
    }
  }

  private moveStars(step: number, angle: number, shape: Shape) {
    const { stars, offsets, speeds, fluid } = this;
    const { span, flatness } = shape;
    const cosAngle = Math.cos(angle);
    const sinAngle = Math.sin(angle);
    const cosRoll = Math.cos(ROLL);
    const sinRoll = Math.sin(ROLL);
    const speedLeft = SPEED_LEFT ** step;
    const current: Vector = { x: 0, y: 0 };
    let farthest = 0;

    for (
      let star = 0, offset = 0;
      star < stars.length;
      star += VALUES_PER_STAR, offset += VALUES_PER_OFFSET
    ) {
      // The same place the vertex shader puts it
      const starX = stars[star];
      const starY = stars[star + 1];
      const scale = span / (1 + stars[star + 2]);
      const turnedX = starX * cosAngle - starY * sinAngle;
      const turnedY = (starX * sinAngle + starY * cosAngle) * flatness;
      const homeX = (turnedX * cosRoll - turnedY * sinRoll) * scale;
      const homeY = (turnedX * sinRoll + turnedY * cosRoll) * scale;

      const offsetX = offsets[offset];
      const offsetY = offsets[offset + 1];

      fluid.readSpeed(homeX + offsetX, homeY + offsetY, current);

      // Bright stars are heavier, so a crowd of them spreads out
      const grip = GRIP * (1.3 - stars[star + 6]) * step;
      const pull = PULL_HOME * step;
      const speedX =
        (speeds[offset] + current.x * grip - offsetX * pull) * speedLeft;
      const speedY =
        (speeds[offset + 1] + current.y * grip - offsetY * pull) * speedLeft;

      speeds[offset] = speedX;
      speeds[offset + 1] = speedY;
      offsets[offset] = offsetX + speedX * step;
      offsets[offset + 1] = offsetY + speedY * step;
      farthest = Math.max(farthest, Math.abs(offsetX), Math.abs(offsetY));
    }

    this.isHome = farthest < HOME_RANGE;
  }
}
