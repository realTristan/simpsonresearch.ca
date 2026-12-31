"use client";

import { useEffect, useRef } from "react";
import { useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { StarField } from "@/lib/star-field";

/** The stars behind every page. They speed up when you scroll. */
export function StarCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const starFieldRef = useRef<StarField>(null);
  const isStill = useReducedMotion();
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (latest) => {
    const previous = scrollY.getPrevious() ?? latest;

    starFieldRef.current?.scrollBy(latest - previous);
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");

    if (!canvas || !context) {
      return;
    }

    const starField = new StarField(canvas, context);
    const resizeObserver = new ResizeObserver(() => starField.resize());

    starFieldRef.current = starField;
    resizeObserver.observe(canvas);

    if (!isStill) {
      starField.start();
    }

    return () => {
      starField.stop();
      resizeObserver.disconnect();
    };
  }, [isStill]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="star-canvas fixed inset-0 -z-10 h-full w-full transition-opacity duration-1000"
    />
  );
}
