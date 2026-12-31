"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Title } from "@/components/title";
import { WarpLabel } from "@/components/warp-label";
import { LIGHT_SPEED_DURATION, LIGHT_SPEED_EVENT } from "@/lib/light-speed";
import { REDUCED_MOTION } from "@/lib/motion";
import { PILL } from "@/lib/pill";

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
      className={`relative flex flex-col items-center text-center transition-opacity delay-500 duration-1500 ${leaving ? "opacity-0" : ""}`}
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
        className={`${PILL} mt-8 sm:mt-9`}
      >
        <WarpLabel isActivated={leaving} />
      </Link>
    </div>
  );
}
