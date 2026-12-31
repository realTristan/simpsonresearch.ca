import { useRef } from "react";
import { animate, useMotionValue } from "motion/react";

export const LEFT = 0;
export const RIGHT = 1;

type Side = typeof LEFT | typeof RIGHT;

/** Off right away, then it settles. */
const FLY = { duration: 0.45, ease: [0.2, 0.6, 0.3, 1] } as const;

/** The jet lights up as the logo leaves, and burns out as it stops. */
const BURN = { duration: FLY.duration, times: [0, 0.08, 0.6, 1] };

/** Flies something from one side to the other. A flight always finishes, so it never turns around halfway. */
export function useFlight() {
  const position = useMotionValue<number>(LEFT);
  const thrust = useMotionValue(0);
  const destination = useRef<Side>(LEFT);
  const wanted = useRef<Side>(LEFT);
  const isFlying = useRef(false);

  const fly = async (side: Side) => {
    const direction = side === RIGHT ? 1 : -1;

    destination.current = side;
    animate(thrust, [0, direction, direction, 0], BURN);
    await animate(position, side, FLY);
  };

  /** Goes there now, or right after the current flight. */
  const flyTo = async (side: Side) => {
    wanted.current = side;

    if (isFlying.current) {
      return;
    }

    isFlying.current = true;

    while (destination.current !== wanted.current) {
      await fly(wanted.current);
    }

    isFlying.current = false;
  };

  /** Where the current flight ends, or the other side if there isn't one. */
  const getNextStop = (): Side => {
    if (isFlying.current) {
      return destination.current;
    }

    return destination.current === LEFT ? RIGHT : LEFT;
  };

  return { position, thrust, flyTo, getNextStop };
}
