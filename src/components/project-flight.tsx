"use client";

import {
  useRef,
  type CSSProperties,
  type FocusEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { ChevronDown } from "lucide-react";
import Image from "next/image";
import { ProjectLink } from "@/components/project-link";
import { ProjectsHeader } from "@/components/projects-header";
import type { ShowcaseProject } from "@/lib/showcase";

const SPRING = { stiffness: 140, damping: 28, mass: 0.6, restDelta: 0.0005 };

/** How much of the screen's height you scroll between two stops. */
const GAP = 90;

/** The share of the scroll before and after a stop where it stays put. */
const REST = 0.2;

/** How far the stops lean towards the mouse, in degrees. */
const LEAN = 5;

// How a stop looks from this many stops away. It's behind you below 0
const DISTANCES = [-0.55, -0.12, 0, 0.35, 0.85];
const OPACITIES = [0, 1, 1, 1, 0];
const SIDEWAYS = [38, 8, 0, 5, 14];
const TURNS = [-21, -4, 0, 13, 32];

function easeInOut(progress: number) {
  return progress * progress * (3 - 2 * progress);
}

/** Slows down at every stop, so there's time to look. */
function restAtStops(position: number) {
  const stop = Math.floor(position);
  const progress = (position - stop - REST) / (1 - 2 * REST);

  return stop + easeInOut(Math.min(Math.max(progress, 0), 1));
}

function getScale(distance: number) {
  return distance > 0
    ? 1 / (1 + distance * 5)
    : 1 / Math.max(1 + distance * 1.25, 0.1);
}

interface StopProps {
  index: number;
  camera: MotionValue<number>;
  children: ReactNode;
}

/** Comes from one side and passes you on the same side, taking turns. */
function Stop({ index, camera, children }: StopProps) {
  const side = index % 2 === 0 ? -1 : 1;
  const distance = useTransform(camera, (position) => index - position);
  const opacity = useTransform(distance, DISTANCES, OPACITIES);

  const style = {
    opacity,
    scale: useTransform(distance, getScale),
    x: useTransform(
      distance,
      DISTANCES,
      SIDEWAYS.map((share) => `${side * share}vw`),
    ),
    rotateY: useTransform(
      distance,
      DISTANCES,
      TURNS.map((turn) => side * turn),
    ),
    pointerEvents: useTransform(opacity, (value) =>
      value > 0.5 ? "auto" : "none",
    ),
    zIndex: -index,
  };

  return (
    <motion.li
      style={style}
      className="flight-stop flex items-center justify-center px-4 sm:px-6"
    >
      {children}
    </motion.li>
  );
}

function ScrollHint() {
  return (
    <p
      aria-hidden="true"
      className="flight-hint absolute inset-x-0 bottom-8 flex flex-col items-center gap-2 font-medium text-gray-300"
    >
      Scroll to explore
      <ChevronDown className="size-5 animate-bounce" />
    </p>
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
        className="mb-5 block overflow-hidden rounded-2xl bg-white/5 outline outline-white/10 sm:mb-7"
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
  const isStill = useReducedMotion();
  const lastStop = items.length;

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });
  const position = useTransform(scrollYProgress, [0, 1], [0, lastStop]);
  const camera = useTransform(useSpring(position, SPRING), restAtStops);

  const leanX = useSpring(0, SPRING);
  const leanY = useSpring(0, SPRING);

  const leanToMouse = ({ pointerType, clientX, clientY }: PointerEvent) => {
    if (pointerType === "mouse") {
      leanY.set((clientX / window.innerWidth - 0.5) * 2 * LEAN);
      leanX.set((0.5 - clientY / window.innerHeight) * 2 * LEAN);
    }
  };

  /** Flies to the project a keyboard user is on. */
  const showFocused = ({ target, currentTarget }: FocusEvent) => {
    const track = trackRef.current;

    if (!track || isStill || !target.matches(":focus-visible")) {
      return;
    }

    const stop = [...currentTarget.children].findIndex((child) =>
      child.contains(target),
    );
    const distance = track.offsetHeight - window.innerHeight;

    window.scrollTo({ top: track.offsetTop + (stop / lastStop) * distance });
  };

  return (
    <div
      ref={trackRef}
      style={{ height: `${lastStop * GAP + 100}svh` }}
      className="flight-track relative"
    >
      <div onPointerMove={leanToMouse} className="flight">
        <motion.ul
          onFocus={showFocused}
          style={{ rotateX: leanX, rotateY: leanY }}
          className="flight-stops"
        >
          <Stop index={0} camera={camera}>
            <ProjectsHeader />
            {items.length > 0 && <ScrollHint />}
          </Stop>
          {items.map((item, index) => (
            <Stop key={item.project.id} index={index + 1} camera={camera}>
              <ProjectStop item={item} isFirst={index === 0} />
            </Stop>
          ))}
        </motion.ul>
      </div>
    </div>
  );
}
