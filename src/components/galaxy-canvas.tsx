"use client";

import { useEffect, useMemo, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useReducedMotion } from "motion/react";
import { usePathname } from "next/navigation";
import WebGL from "three/addons/capabilities/WebGL.js";
import { GalaxyLoader } from "@/components/galaxy-loader";
import { Galaxy } from "@/lib/galaxy/galaxy";
import { createStars } from "@/lib/galaxy/stars";
import { LIGHT_SPEED_EVENT, PEEL_EVENT } from "@/lib/light-speed";
import { STAR_COUNT } from "@/lib/star-field";

const PIXELS_PER_STAR = 32;
const MIN_STARS = 6_000;
const MAX_STARS = 110_000;
const PIXEL_RATIOS: [number, number] = [1, 2];

/** The galaxy never gets wider than this many times its height. */
const WIDEST = 1.6;

/** Enough to fill the galaxy without slowing down big screens. */
function getStarCount() {
  const { innerWidth, innerHeight } = window;
  const width = Math.min(innerWidth, innerHeight * WIDEST);
  const count = Math.round((width * innerHeight) / PIXELS_PER_STAR);

  return Math.min(Math.max(count, MIN_STARS), MAX_STARS);
}

/** Pressing a button shouldn't stir the stars under it. */
function isOnControl({ target }: Event) {
  return target instanceof Element && target.closest("a, button") !== null;
}

/** Very short screens have to scroll to reach the button. */
function fitsScreen() {
  return document.documentElement.scrollHeight <= window.innerHeight;
}

/** Keeps the page in place under a swipe, but still lets two fingers zoom. */
function keepPageStill(event: TouchEvent) {
  if (event.touches.length === 1 && event.cancelable && fitsScreen()) {
    event.preventDefault();
  }
}

/** Passes everything the visitor does on to the galaxy, until the signal stops it. */
function listen(galaxy: Galaxy, signal: AbortSignal) {
  const listener = { signal, passive: true };

  const moveTo = ({ clientX, clientY }: PointerEvent | Touch) => {
    galaxy.movePointer(
      clientX - window.innerWidth / 2,
      window.innerHeight / 2 - clientY,
    );
  };

  const handleMouse = (event: PointerEvent) => {
    if (event.pointerType !== "touch") {
      moveTo(event);
    }
  };

  // Pointer events stop once a phone thinks you're scrolling. These don't
  const handleFinger = (event: TouchEvent) => {
    if (!isOnControl(event)) {
      moveTo(event.touches[0]);
    }
  };

  const release = () => galaxy.releasePointer();

  // Some of the galaxy's own stars become the ones that shoot past, and stay for the next page
  const engageLightSpeed = () => {
    const detail = galaxy.peel(STAR_COUNT);

    window.dispatchEvent(new CustomEvent(PEEL_EVENT, { detail }));
    galaxy.engageLightSpeed();
  };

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
  window.addEventListener(LIGHT_SPEED_EVENT, engageLightSpeed, listener);
}

function GalaxyScene({
  stars,
  isStill,
}: {
  stars: Float32Array;
  isStill: boolean;
}) {
  const galaxy = useMemo(
    () => new Galaxy(stars, { hasArrived: isStill }),
    [stars, isStill],
  );
  const { size, viewport, invalidate } = useThree();

  useEffect(() => {
    galaxy.resize(size.width, size.height, viewport.dpr);
    invalidate();
  }, [galaxy, size, viewport.dpr, invalidate]);

  useEffect(() => {
    const pageLeft = new AbortController();

    if (!isStill) {
      listen(galaxy, pageLeft.signal);
    }

    return () => pageLeft.abort();
  }, [galaxy, isStill]);

  useEffect(() => {
    return () => galaxy.dispose();
  }, [galaxy]);

  useFrame((_, seconds) => {
    galaxy.update(isStill ? 0 : seconds);
  });

  return <primitive object={galaxy} />;
}

/** The stars, once the galaxy is needed. Without WebGL, the page keeps its background stars. */
function useStars(isNeeded: boolean) {
  const [stars, setStars] = useState<Float32Array | null>(null);
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    if (!isNeeded || stars || hasFailed) {
      return;
    }

    const load = async () => {
      if (!WebGL.isWebGL2Available()) {
        throw new Error("This browser doesn't have WebGL");
      }

      setStars(await createStars(getStarCount()));
    };

    load().catch((error) => {
      console.warn("No galaxy:", error);
      setHasFailed(true);
    });
  }, [isNeeded, stars, hasFailed]);

  return { stars, hasFailed };
}

/**
 * The Simpson Research logo, made of stars. It's only on the home page, but the
 * canvas stays around, because a new one on every visit wears the browser out.
 */
export function GalaxyCanvas() {
  const isHome = usePathname() === "/";
  const { stars, hasFailed } = useStars(isHome);
  const loader = isHome && (
    <GalaxyLoader isDone={Boolean(stars) || hasFailed} />
  );
  const isStill = Boolean(useReducedMotion());

  if (!stars) {
    return loader;
  }

  return (
    <>
      {loader}
      <div
        aria-hidden="true"
        data-replaces-stars={isHome}
        className={`pointer-events-none fixed inset-x-0 top-0 -z-10 h-svh ${isHome ? "" : "invisible"}`}
      >
        <Canvas
          dpr={PIXEL_RATIOS}
          frameloop={isHome && !isStill ? "always" : "demand"}
          gl={{ antialias: false }}
        >
          {isHome && <GalaxyScene stars={stars} isStill={isStill} />}
        </Canvas>
      </div>
    </>
  );
}
