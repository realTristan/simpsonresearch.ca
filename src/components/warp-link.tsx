"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { SwipeLabel } from "@/components/swipe-label";
import { LEFT, RIGHT, useFlight } from "@/hooks/use-flight";
import { PILL } from "@/lib/pill";

const MotionLink = motion.create(Link);

const IDLE = "ENGAGE LIGHT SPEED";
// At least as wide as the first one, so the button never shrinks away from the mouse
const CHARGING = "WARP DRIVE CHARGING";
const ACTIVATED = "WARP DRIVE ACTIVATED";

/** In milliseconds, so slipping off the edge for a moment doesn't turn it around. */
const LEAVE_DELAY = 150;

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
  const { position, thrust, flyTo, getNextStop } = useFlight();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    return () => clearTimeout(timer.current);
  }, []);

  const charge = () => {
    clearTimeout(timer.current);

    if (!isStill && !isActivated) {
      flyTo(RIGHT);
    }
  };

  const settle = () => {
    clearTimeout(timer.current);

    if (!isStill && !isActivated) {
      timer.current = setTimeout(() => flyTo(LEFT), LEAVE_DELAY);
    }
  };

  const handleClick = (event: MouseEvent) => {
    if (!onLaunch(event)) {
      return;
    }

    const nextStop = getNextStop();
    const setNextText = nextStop === LEFT ? setTextAtLeft : setTextAtRight;

    clearTimeout(timer.current);
    setIsActivated(true);
    setNextText(ACTIVATED);
    flyTo(nextStop);
  };

  return (
    <MotionLink
      href={href}
      onHoverStart={charge}
      onHoverEnd={settle}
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
