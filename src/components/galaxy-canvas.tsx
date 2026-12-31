"use client";

import { useEffect, useRef, useState } from "react";
import { Galaxy } from "@/lib/galaxy/galaxy";
import { createStars } from "@/lib/galaxy/stars";
import { LIGHT_SPEED_EVENT } from "@/lib/light-speed";
import { REDUCED_MOTION } from "@/lib/motion";

const PIXELS_PER_STAR = 17;
const MIN_STARS = 6_000;
const MAX_STARS = 110_000;

/** The galaxy never gets wider than this many times its height. */
const WIDEST = 1.6;

/** Enough to fill the galaxy without slowing down big screens. */
function getStarCount({ clientWidth, clientHeight }: HTMLCanvasElement) {
  const width = Math.min(clientWidth, clientHeight * WIDEST);
  const count = Math.round((width * clientHeight) / PIXELS_PER_STAR);

  return Math.min(Math.max(count, MIN_STARS), MAX_STARS);
}

/** Pressing a button shouldn't stir the stars under it. */
function isOnControl({ target }: Event) {
  return target instanceof Element && target.closest("a, button") !== null;
}

/** Keeps the page in place under a swipe, but still lets two fingers zoom. */
function keepPageStill(event: TouchEvent) {
  if (event.touches.length === 1 && event.cancelable) {
    event.preventDefault();
  }
}

/** Runs the galaxy until the signal stops it. */
function runGalaxy(
  canvas: HTMLCanvasElement,
  galaxy: Galaxy,
  signal: AbortSignal,
) {
  const reducedMotion = window.matchMedia(REDUCED_MOTION);
  const resizeObserver = new ResizeObserver(() => galaxy.resize());
  const listener = { signal, passive: true };

  const startOrStop = () => {
    if (reducedMotion.matches) {
      galaxy.stop();
    } else {
      galaxy.start();
    }
  };

  const handleMouse = (event: PointerEvent) => {
    if (event.pointerType !== "touch") {
      galaxy.movePointer(event.clientX, event.clientY);
    }
  };

  // Pointer events stop once a phone thinks you're scrolling. These don't
  const handleFinger = (event: TouchEvent) => {
    const [finger] = event.touches;

    if (isOnControl(event)) {
      return;
    }

    galaxy.movePointer(finger.clientX, finger.clientY);
  };

  const release = () => galaxy.releasePointer();
  const page = document.documentElement;

  window.addEventListener("pointermove", handleMouse, listener);
  window.addEventListener("touchstart", handleFinger, listener);
  window.addEventListener("touchmove", handleFinger, listener);
  window.addEventListener("touchmove", keepPageStill, {
    signal,
    passive: false,
  });
  window.addEventListener("touchend", release, listener);
  window.addEventListener("touchcancel", release, listener);
  page.addEventListener("pointerleave", release, listener);
  window.addEventListener(
    LIGHT_SPEED_EVENT,
    () => galaxy.engageLightSpeed(),
    listener,
  );
  reducedMotion.addEventListener("change", startOrStop, listener);

  resizeObserver.observe(canvas);
  startOrStop();

  signal.addEventListener("abort", () => {
    galaxy.stop();
    resizeObserver.disconnect();
  });
}

/** The Simpson Research logo, made of stars. */
export function GalaxyCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isReady, setIsReady] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas?.getContext("webgl", { antialias: false });

    // Without WebGL, the page still has its background stars
    if (!canvas || !gl) {
      return;
    }

    const pageLeft = new AbortController();
    const { signal } = pageLeft;
    let run = new AbortController();

    const start = async () => {
      const stars = await createStars(getStarCount(canvas));

      if (signal.aborted || gl.isContextLost()) {
        return;
      }

      run = new AbortController();
      runGalaxy(canvas, new Galaxy(canvas, gl, stars), run.signal);
      setIsReady(true);
    };

    const startSafely = () => {
      start().catch((error) => console.error("No galaxy:", error));
    };

    // Phones can drop the graphics of a page in the background
    const handleLost = (event: Event) => {
      event.preventDefault();
      run.abort();
    };

    canvas.addEventListener("webglcontextlost", handleLost, { signal });
    canvas.addEventListener("webglcontextrestored", startSafely, { signal });
    startSafely();

    return () => {
      pageLeft.abort();
      run.abort();
    };
  }, []);

  useEffect(() => {
    const leave = () => setIsLeaving(true);

    window.addEventListener(LIGHT_SPEED_EVENT, leave);

    return () => window.removeEventListener(LIGHT_SPEED_EVENT, leave);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-replaces-stars={isReady && !isLeaving}
      className={`absolute inset-0 -z-10 h-full w-full transition-opacity duration-1000 ${isReady ? "" : "opacity-0"}`}
    />
  );
}
