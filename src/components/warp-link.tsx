"use client";

import { useState, type MouseEvent } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
} from "motion/react";
import Link from "next/link";
import { SwipeLabel } from "@/components/swipe-label";
import { PILL } from "@/lib/pill";

const MotionLink = motion.create(Link);

const IDLE = "ENGAGE LIGHT SPEED";
// At least as wide as the first one, so the button never shrinks away from the mouse
const CHARGING = "WARP DRIVE CHARGING";
const ACTIVATED = "WARP DRIVE ACTIVATED";

const LEFT = 0;
const RIGHT = 1;

const FLY = { duration: 0.7, ease: [0.6, 0, 0.3, 1] } as const;

/** The jet lights up before the logo moves, and burns out as it stops. */
const BURN = { duration: FLY.duration, times: [0, 0.15, 0.7, 1] };

interface WarpLinkProps {
  href: string;
  /** Returns whether it's taking off. If not, it's a normal link. */
  onLaunch: (event: MouseEvent) => boolean;
}

/** The button on the home page. The logo jets over the text when you hover it, and again when you click it. */
export function WarpLink({ href, onLaunch }: WarpLinkProps) {
  const isStill = useReducedMotion();
  const [isActivated, setIsActivated] = useState(false);
  const [textAtLeft, setTextAtLeft] = useState(IDLE);
  const [textAtRight, setTextAtRight] = useState(CHARGING);
  const position = useMotionValue<number>(LEFT);
  const thrust = useMotionValue(0);

  const flyTo = (side: typeof LEFT | typeof RIGHT) => {
    const direction = side === RIGHT ? 1 : -1;

    animate(position, side, FLY);
    animate(thrust, [0, direction, direction, 0], BURN);
  };

  const charge = (side: typeof LEFT | typeof RIGHT) => {
    if (!isStill && !isActivated) {
      flyTo(side);
    }
  };

  const handleClick = (event: MouseEvent) => {
    if (!onLaunch(event)) {
      return;
    }

    setIsActivated(true);

    // Always on to the other side, unless it's still on its way there
    if (position.get() === RIGHT) {
      setTextAtLeft(ACTIVATED);
      flyTo(LEFT);
    } else {
      setTextAtRight(ACTIVATED);
      flyTo(RIGHT);
    }
  };

  return (
    <MotionLink
      href={href}
      onHoverStart={() => charge(RIGHT)}
      onHoverEnd={() => charge(LEFT)}
      onClick={handleClick}
      className={`${PILL} mt-8 overflow-hidden sm:mt-9`}
    >
      <SwipeLabel
        textAtLeft={textAtLeft}
        textAtRight={textAtRight}
        position={position}
        thrust={thrust}
      />
    </MotionLink>
  );
}
