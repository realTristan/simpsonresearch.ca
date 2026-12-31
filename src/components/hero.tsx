"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PullText } from "@/components/pull-text";
import { Title } from "@/components/title";
import { LIGHT_SPEED_DURATION, LIGHT_SPEED_EVENT } from "@/lib/light-speed";
import { REDUCED_MOTION } from "@/lib/motion";
import { PULL_ATTRIBUTE, pullAtViewer } from "@/lib/pull";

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
  const contentRef = useRef<HTMLDivElement>(null);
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

    if (leaving || !contentRef.current) {
      return;
    }

    setLeaving(true);
    pullAtViewer(contentRef.current);
    window.dispatchEvent(new Event(LIGHT_SPEED_EVENT));
    timer.current = setTimeout(openProjects, LIGHT_SPEED_DURATION);
  };

  return (
    <div
      ref={contentRef}
      className={`relative flex flex-col items-center text-center ${leaving ? "pointer-events-none" : ""}`}
    >
      <div
        aria-hidden="true"
        className={`absolute -inset-x-1/4 top-1/3 -bottom-1/4 -z-10 bg-radial-[closest-side] from-black/90 via-black/70 to-transparent transition-opacity duration-1000 sm:inset-x-0 ${leaving ? "opacity-0" : ""}`}
      />
      <Title className="text-[15.6vw] max-sm:whitespace-normal sm:text-[clamp(3rem,min(9.1vw,26svh),10rem)]">
        <PullText>SIMPSON RESEARCH</PullText>
      </Title>
      <p className="mt-5 text-lg sm:mt-7 sm:text-xl">
        <PullText>Search engines, physics engines and more.</PullText>
      </p>
      <Link
        href={PROJECTS_PATH}
        onClick={handleClick}
        {...{ [PULL_ATTRIBUTE]: "" }}
        className="mt-8 rounded-xl bg-white px-8 py-4 font-black tracking-wider whitespace-nowrap text-black transition-colors duration-300 hover:bg-blue-600 hover:text-white sm:mt-9"
      >
        ENGAGE LIGHT SPEED
      </Link>
    </div>
  );
}
