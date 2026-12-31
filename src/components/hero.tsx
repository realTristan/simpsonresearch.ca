"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LIGHT_SPEED_DURATION, LIGHT_SPEED_EVENT } from "@/lib/light-speed";

export function Hero() {
  const router = useRouter();
  const [leaving, setLeaving] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  function engageLightSpeed(event: MouseEvent) {
    // Leave new tabs alone, and go straight there with reduced motion
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    event.preventDefault();
    if (leaving) return;

    setLeaving(true);
    window.dispatchEvent(new Event(LIGHT_SPEED_EVENT));
    timer.current = setTimeout(
      () => router.push("/projects"),
      LIGHT_SPEED_DURATION,
    );
  }

  return (
    <div
      className={`flex flex-col items-center text-center transition-opacity duration-[2000ms] ${leaving ? "opacity-0" : ""}`}
    >
      <h1 className="text-4xl font-black tracking-wider sm:text-6xl">
        SIMPSON RESEARCH
      </h1>
      <p className="mt-4 text-lg font-light tracking-widest text-gray-300">
        Innovating solutions.
      </p>
      <Link
        href="/projects"
        onClick={engageLightSpeed}
        className="mt-12 rounded-lg border border-white/60 px-8 py-3 font-light tracking-widest backdrop-blur-sm transition-colors duration-300 hover:bg-white hover:text-black sm:px-10 sm:text-lg"
      >
        ENGAGE LIGHT SPEED
      </Link>
    </div>
  );
}
