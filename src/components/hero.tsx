"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Title } from "@/components/title";
import { LIGHT_SPEED_DURATION, LIGHT_SPEED_EVENT } from "@/lib/light-speed";
import { REDUCED_MOTION } from "@/lib/motion";
import { Stardust } from "@/lib/stardust/stardust";

const PROJECTS_PATH = "/projects";

/** Lets people open the link in a new tab or window. */
function opensNewTab(event: MouseEvent) {
  return event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
}

function prefersReducedMotion() {
  return window.matchMedia(REDUCED_MOTION).matches;
}

/** Turns the text and the button into stars, and returns what stops them. */
function melt(canvas: HTMLCanvasElement, content: Element, button: Element) {
  const gl = canvas.getContext("webgl", { antialias: false });

  // Without WebGL, the text only fades out
  if (!gl) {
    return () => {};
  }

  try {
    const texts = [...content.querySelectorAll("h1, p")];
    const stardust = new Stardust(
      canvas,
      gl,
      texts,
      button,
      LIGHT_SPEED_DURATION,
    );

    stardust.start();

    return () => stardust.stop();
  } catch (error) {
    console.error("No stardust:", error);

    return () => {};
  }
}

export function Hero() {
  const router = useRouter();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef(() => {});
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    return () => cancelRef.current();
  }, []);

  const handleClick = (event: MouseEvent) => {
    const canvas = canvasRef.current;
    const content = contentRef.current;

    if (opensNewTab(event) || prefersReducedMotion() || !canvas || !content) {
      return;
    }

    event.preventDefault();

    if (leaving) {
      return;
    }

    const stopStardust = melt(canvas, content, event.currentTarget);
    const openProjects = () => router.push(PROJECTS_PATH);
    const timer = setTimeout(openProjects, LIGHT_SPEED_DURATION);

    cancelRef.current = () => {
      stopStardust();
      clearTimeout(timer);
    };

    setLeaving(true);
    window.dispatchEvent(new Event(LIGHT_SPEED_EVENT));
  };

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10 h-full w-full"
      />
      <div
        ref={contentRef}
        className={`relative flex flex-col items-center text-center ${leaving ? "pointer-events-none opacity-0 transition-opacity duration-200" : ""}`}
      >
        <div
          aria-hidden="true"
          className="absolute -inset-x-1/4 top-1/3 -bottom-1/4 -z-10 bg-radial-[closest-side] from-black/90 via-black/70 to-transparent sm:inset-x-0"
        />
        <Title className="text-[15.6vw] max-sm:whitespace-normal sm:text-[clamp(3rem,min(9.1vw,26svh),10rem)]">
          SIMPSON RESEARCH
        </Title>
        <p className="mt-5 text-lg sm:mt-7 sm:text-xl">
          Search engines, physics engines and more.
        </p>
        <Link
          href={PROJECTS_PATH}
          onClick={handleClick}
          className="mt-8 rounded-xl bg-white px-8 py-4 font-black tracking-wider whitespace-nowrap text-black transition-colors duration-300 hover:bg-blue-600 hover:text-white sm:mt-9"
        >
          ENGAGE LIGHT SPEED
        </Link>
      </div>
    </>
  );
}
