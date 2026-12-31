"use client";

import { useEffect, useRef } from "react";
import { useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import {
  LIGHT_SPEED_EVENT,
  PEEL_EVENT,
  type PeeledStar,
} from "@/lib/light-speed";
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
    const engageLightSpeed = () => starField.engageLightSpeed();

    const takeStars = (event: Event) => {
      starField.takeStars((event as CustomEvent<PeeledStar[]>).detail);
    };

    starFieldRef.current = starField;
    resizeObserver.observe(canvas);
    window.addEventListener(LIGHT_SPEED_EVENT, engageLightSpeed);
    window.addEventListener(PEEL_EVENT, takeStars);

    if (!isStill) {
      starField.start();
    }

    return () => {
      starField.stop();
      resizeObserver.disconnect();
      window.removeEventListener(LIGHT_SPEED_EVENT, engageLightSpeed);
      window.removeEventListener(PEEL_EVENT, takeStars);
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
