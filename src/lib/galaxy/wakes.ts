import { MAX_WAKES } from "./shaders";

const VALUES_PER_WAKE = 3;
const WAKE_GAP = 28;
const WAKE_STRENGTH = 0.22;

// How much is left after 1/60 of a second
const WAKE_FADE = 0.965;
const POINTER_EASE = 0.88;

interface Point {
  x: number;
  y: number;
}

/** Follows the pointer, and remembers where it's been for a moment. */
export class Wakes {
  private pointer: Point = { x: 0, y: 0 };
  private lastWake: Point = { x: 0, y: 0 };
  private isTouching = false;
  private pointerStrength = 0;
  private nextSlot = 1;

  /** The first is the pointer itself. The rest are what it leaves behind. */
  readonly values = new Float32Array(MAX_WAKES * VALUES_PER_WAKE);

  moveTo(point: Point) {
    if (!this.isTouching) {
      this.lastWake = point;
    }

    this.isTouching = true;
    this.pointer = point;

    const distance = Math.hypot(
      point.x - this.lastWake.x,
      point.y - this.lastWake.y,
    );

    if (distance > WAKE_GAP) {
      this.leaveWake(point);
    }
  }

  release() {
    this.isTouching = false;
  }

  update(step: number) {
    const target = this.isTouching ? 1 : 0;
    const remaining = POINTER_EASE ** step;

    this.pointerStrength = target + (this.pointerStrength - target) * remaining;
    this.setWake(0, this.pointer, this.pointerStrength);

    for (let slot = 1; slot < MAX_WAKES; slot++) {
      this.values[slot * VALUES_PER_WAKE + 2] *= WAKE_FADE ** step;
    }
  }

  private leaveWake(point: Point) {
    this.setWake(this.nextSlot, point, WAKE_STRENGTH);
    this.lastWake = point;
    this.nextSlot = (this.nextSlot % (MAX_WAKES - 1)) + 1;
  }

  private setWake(slot: number, { x, y }: Point, strength: number) {
    this.values.set([x, y, strength], slot * VALUES_PER_WAKE);
  }
}
