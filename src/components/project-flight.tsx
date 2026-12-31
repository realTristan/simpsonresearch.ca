"use client";

import {
  useEffect,
  useRef,
  type CSSProperties,
  type FocusEvent,
  type ReactNode,
} from "react";
import Image from "next/image";
import { ProjectLink } from "@/components/project-link";
import { ProjectsHeader } from "@/components/projects-header";
import { Flight } from "@/lib/flight";
import { REDUCED_MOTION } from "@/lib/motion";
import type { ShowcaseProject } from "@/lib/showcase";

function runFlight(flight: Flight, signal: AbortSignal) {
  const listener = { signal, passive: true };
  const wake = () => flight.wake();

  const handlePointer = (event: PointerEvent) => {
    if (event.pointerType === "mouse") {
      flight.movePointer(event.clientX, event.clientY);
    }
  };

  window.addEventListener("scroll", wake, listener);
  window.addEventListener("resize", wake, listener);
  window.addEventListener("pointermove", handlePointer, listener);
  signal.addEventListener("abort", () => flight.stop());
  wake();
}

function ScrollHint() {
  return (
    <p
      aria-hidden="true"
      className="flight-hint absolute inset-x-0 bottom-8 hidden flex-col items-center gap-2 font-medium text-gray-300"
    >
      Scroll to explore
      <svg
        viewBox="0 0 16 16"
        className="size-5 animate-bounce fill-none stroke-current stroke-2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3.5 6 8 10.5 12.5 6" />
      </svg>
    </p>
  );
}

function Stop({ children }: { children: ReactNode }) {
  return (
    <li className="flight-stop flex items-center justify-center px-4 sm:px-6">
      {children}
    </li>
  );
}

function ProjectStop({
  item: { project, screenshot },
  isFirst,
}: {
  item: ShowcaseProject;
  isFirst: boolean;
}) {
  const { width, height } = screenshot.image;
  const size: CSSProperties = {
    aspectRatio: `${width} / ${height}`,
    width: `min(100%, 60rem, ${width / height} * 54svh)`,
  };

  return (
    <ProjectLink
      project={project}
      nameClassName="text-4xl sm:text-6xl"
      className="h-auto! w-full max-w-5xl"
    >
      <span
        style={size}
        className="mb-5 block overflow-hidden rounded-2xl bg-white/5 shadow-[0_0_6rem_-1rem] shadow-blue-500/40 transition-shadow duration-500 group-hover:shadow-blue-400/80 sm:mb-7"
      >
        <Image
          src={screenshot.image}
          alt=""
          sizes="(min-width: 1024px) 960px, 100vw"
          preload={isFirst}
          className="h-full w-full"
        />
      </span>
    </ProjectLink>
  );
}

/** The title, then every project you can see. Scrolling flies past them. */
export function ProjectFlight({ items }: { items: ShowcaseProject[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLUListElement>(null);
  const flightRef = useRef<Flight>(null);

  useEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;

    if (!track || !stage) {
      return;
    }

    const reducedMotion = window.matchMedia(REDUCED_MOTION);
    let run = new AbortController();

    const startOrStop = () => {
      run.abort();
      flightRef.current = null;

      if (!reducedMotion.matches) {
        run = new AbortController();
        flightRef.current = new Flight(track, stage);
        runFlight(flightRef.current, run.signal);
      }
    };

    reducedMotion.addEventListener("change", startOrStop);
    startOrStop();

    return () => {
      reducedMotion.removeEventListener("change", startOrStop);
      run.abort();
    };
  }, []);

  /** Flies to the project a keyboard user is on. */
  const showFocused = ({ target, currentTarget }: FocusEvent) => {
    const stop = [...currentTarget.children].findIndex((child) =>
      child.contains(target),
    );

    if (flightRef.current && target.matches(":focus-visible")) {
      window.scrollTo({ top: flightRef.current.getScrollFor(stop) });
    }
  };

  const stops = { "--stops": items.length + 1 } as CSSProperties;

  return (
    <div ref={trackRef} style={stops} className="flight-track">
      <ul ref={stageRef} onFocus={showFocused} className="flight">
        <Stop>
          <ProjectsHeader />
          {items.length > 0 && <ScrollHint />}
        </Stop>
        {items.map((item, index) => (
          <Stop key={item.project.id}>
            <ProjectStop item={item} isFirst={index === 0} />
          </Stop>
        ))}
      </ul>
    </div>
  );
}
