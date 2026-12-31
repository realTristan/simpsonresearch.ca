"use client";

import { useEffect, useRef } from "react";
import { LIGHT_SPEED_EVENT } from "@/lib/light-speed";
import { REDUCED_MOTION } from "@/lib/motion";
import { StarField } from "@/lib/star-field";

/** Runs the star field, and returns what stops it. */
function runStarField(
  canvas: HTMLCanvasElement,
  context: CanvasRenderingContext2D,
) {
  const starField = new StarField(canvas, context);
  const reducedMotion = window.matchMedia(REDUCED_MOTION);
  const resizeObserver = new ResizeObserver(() => starField.resize());

  const handleLightSpeed = () => starField.engageLightSpeed();
  let lastScroll = window.scrollY;

  const handleScroll = () => {
    starField.scrollBy(window.scrollY - lastScroll);
    lastScroll = window.scrollY;
  };

  const startOrStop = () => {
    if (reducedMotion.matches) {
      starField.stop();
    } else {
      starField.start();
    }
  };

  resizeObserver.observe(canvas);
  window.addEventListener(LIGHT_SPEED_EVENT, handleLightSpeed);
  window.addEventListener("scroll", handleScroll, { passive: true });
  reducedMotion.addEventListener("change", startOrStop);
  startOrStop();

  return () => {
    starField.stop();
    resizeObserver.disconnect();
    window.removeEventListener(LIGHT_SPEED_EVENT, handleLightSpeed);
    window.removeEventListener("scroll", handleScroll);
    reducedMotion.removeEventListener("change", startOrStop);
  };
}

/** The stars behind every page. */
export function StarCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");

    if (!canvas || !context) {
      return;
    }

    return runStarField(canvas, context);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="star-canvas fixed inset-0 -z-10 h-full w-full transition-opacity duration-500"
    />
  );
}
