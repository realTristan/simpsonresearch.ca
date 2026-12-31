"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Title } from "@/components/title";
import { LIGHT_SPEED_DURATION, LIGHT_SPEED_EVENT } from "@/lib/light-speed";
import { REDUCED_MOTION } from "@/lib/motion";

const PROJECTS_PATH = "/projects";

/** Lets people open the link in a new tab or window. */
function opensNewTab(event: MouseEvent) {
  return event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
}

function prefersReducedMotion() {
  return window.matchMedia(REDUCED_MOTION).matches;
}

export function Hero() {
  const router = useRouter();
  const [leaving, setLeaving] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    return () => clearTimeout(timer.current);
  }, []);

  const openProjects = () => router.push(PROJECTS_PATH);

  const handleClick = (event: MouseEvent) => {
    if (opensNewTab(event) || prefersReducedMotion()) {
      return;
    }

    event.preventDefault();

    if (leaving) {
      return;
    }

    setLeaving(true);
    window.dispatchEvent(new Event(LIGHT_SPEED_EVENT));
    timer.current = setTimeout(openProjects, LIGHT_SPEED_DURATION);
  };

  return (
    <div
      className={`flex flex-col items-center text-center transition-opacity duration-[2000ms] ${leaving ? "opacity-0" : ""}`}
    >
      <Title className="text-[clamp(1.5rem,8.3vw,3.75rem)]">
        SIMPSON RESEARCH
      </Title>
      <p className="mt-4 -mr-[0.1em] text-lg font-light tracking-widest text-gray-300">
        Search engines, physics engines and more.
      </p>
      <Link
        href={PROJECTS_PATH}
        onClick={handleClick}
        className="mt-12 rounded-lg border border-white/60 px-8 py-3 font-light tracking-widest backdrop-blur-sm transition-colors duration-300 hover:bg-white hover:text-black sm:px-10 sm:text-lg"
      >
        <span className="-mr-[0.1em] whitespace-nowrap">
          ENGAGE LIGHT SPEED
        </span>
      </Link>
    </div>
  );
}
