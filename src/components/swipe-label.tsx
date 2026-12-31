import { useLayoutEffect, useRef } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useTransform,
  type MotionValue,
} from "motion/react";
import { Jet, JET_BLUE } from "@/components/jet";
import { LogoIcon } from "@/components/logo-icon";

/** In degrees per millisecond. Any faster and the arms of the logo blur into a still picture. */
const SPIN_SPEED = 0.3;

// In pixels. They match size-5 and gap-2
const ICON_SIZE = 20;
const GAP = 8;
const TEXT_START = ICON_SIZE + GAP;

/** Letters reach a little outside of their box, so nothing hidden means no clipping at all. */
const clipRight = (hidden: number) =>
  hidden > 0 ? `inset(0 ${hidden}px 0 -2px)` : "none";
const clipLeft = (hidden: number) =>
  hidden > 0 ? `inset(0 -2px 0 ${hidden}px)` : "none";

interface SwipeLabelProps {
  /** The text you see when the logo is on the left. */
  textAtLeft: string;
  /** The text you see when the logo is on the right. */
  textAtRight: string;
  /** Where the logo is, from 0 on the left to 1 on the right. */
  position: MotionValue<number>;
  /** The power of the jet. Below 0, it points to the right. */
  thrust: MotionValue<number>;
}

/** The logo with a text next to it. When the logo moves over, it wipes one text away and leaves the other. */
export function SwipeLabel({
  textAtLeft,
  textAtRight,
  position,
  thrust,
}: SwipeLabelProps) {
  const leftRef = useRef<HTMLSpanElement>(null);
  const rightRef = useRef<HTMLSpanElement>(null);
  const leftWidth = useMotionValue(0);
  const rightWidth = useMotionValue(0);

  const rotate = useMotionValue(0);

  // As blue as the jet is strong, and the colour of the text without it
  const color = useTransform(
    () =>
      `color-mix(in oklab, ${JET_BLUE} ${Math.abs(thrust.get()) * 100}%, currentColor)`,
  );

  // The logo spins until it's back on the left
  useAnimationFrame((_, delta) => {
    if (position.get() > 0) {
      rotate.set(rotate.get() + delta * SPIN_SPEED);
    }
  });

  useLayoutEffect(() => {
    leftWidth.set(leftRef.current?.offsetWidth ?? 0);
    rightWidth.set(rightRef.current?.offsetWidth ?? 0);
  }, [textAtLeft, textAtRight, leftWidth, rightWidth]);

  const textWidth = useTransform(
    () =>
      leftWidth.get() + (rightWidth.get() - leftWidth.get()) * position.get(),
  );
  const width = useTransform(() =>
    position.get() > 0 ? TEXT_START + textWidth.get() : "auto",
  );
  const x = useTransform(() => (textWidth.get() + GAP) * position.get());
  const leftClip = useTransform(() => clipLeft(x.get() - GAP));
  const rightClip = useTransform(() => clipRight(rightWidth.get() - x.get()));
  const rightOpacity = useTransform(() => (position.get() > 0 ? 1 : 0));

  return (
    <motion.span
      style={{ width }}
      className="relative flex items-center gap-2 whitespace-nowrap"
    >
      <motion.span style={{ x }} className="relative shrink-0">
        <Jet thrust={thrust} />
        <motion.span style={{ rotate, color }} className="relative block">
          <LogoIcon className="size-5" />
        </motion.span>
      </motion.span>
      <motion.span ref={leftRef} style={{ clipPath: leftClip }}>
        {textAtLeft}
      </motion.span>
      <motion.span
        ref={rightRef}
        aria-hidden="true"
        style={{ clipPath: rightClip, opacity: rightOpacity }}
        className="absolute left-0"
      >
        {textAtRight}
      </motion.span>
    </motion.span>
  );
}
