"use client";

import { useEffect, useRef } from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { LogoIcon } from "@/components/logo-icon";

const READY = "ENGAGE LIGHT SPEED";
const ACTIVATED = "WARP DRIVE ACTIVATED";

const SWIPE = { duration: 0.6, ease: "easeInOut" } as const;

// In pixels. They match size-5 and gap-2
const ICON_SIZE = 20;
const GAP = 8;
const TEXT_START = ICON_SIZE + GAP;

/** The logo and the text of the button. Once it's activated, the logo swipes over the text and changes it. */
export function WarpLabel({ isActivated }: { isActivated: boolean }) {
  const readyRef = useRef<HTMLSpanElement>(null);
  const activatedRef = useRef<HTMLSpanElement>(null);

  /** From 0 on the left to 1 on the right. */
  const swipe = useMotionValue(0);
  const readyWidth = useMotionValue(0);
  const activatedWidth = useMotionValue(0);

  const textWidth = useTransform(
    () =>
      readyWidth.get() +
      (activatedWidth.get() - readyWidth.get()) * swipe.get(),
  );
  const width = useTransform(() =>
    swipe.get() > 0 ? TEXT_START + textWidth.get() : "auto",
  );
  const iconLeft = useTransform(() => (textWidth.get() + GAP) * swipe.get());

  // The old text shows on the right of the logo, and the new text on the left
  const readyClip = useTransform(
    () => `inset(0 0 0 ${Math.max(iconLeft.get() - GAP, 0)}px)`,
  );
  const activatedClip = useTransform(
    () =>
      `inset(0 ${Math.max(activatedWidth.get() - iconLeft.get(), 0)}px 0 0)`,
  );

  useEffect(() => {
    if (!isActivated) {
      return;
    }

    readyWidth.set(readyRef.current?.offsetWidth ?? 0);
    activatedWidth.set(activatedRef.current?.offsetWidth ?? 0);

    const animation = animate(swipe, 1, SWIPE);

    return () => animation.stop();
  }, [isActivated, swipe, readyWidth, activatedWidth]);

  return (
    <motion.span
      style={{ width }}
      className="relative flex items-center gap-2 whitespace-nowrap"
    >
      <motion.span style={{ x: iconLeft }} className="shrink-0">
        <LogoIcon className="size-5" />
      </motion.span>
      <motion.span ref={readyRef} style={{ clipPath: readyClip }}>
        {READY}
      </motion.span>
      <motion.span
        ref={activatedRef}
        aria-hidden="true"
        style={{ clipPath: activatedClip }}
        className={`absolute left-0 ${isActivated ? "" : "invisible"}`}
      >
        {ACTIVATED}
      </motion.span>
    </motion.span>
  );
}
