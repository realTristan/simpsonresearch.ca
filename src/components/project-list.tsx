"use client";

import { useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { motion, type MotionProps } from "motion/react";
import { flushSync } from "react-dom";
import { ProjectLink } from "@/components/project-link";
import { PILL } from "@/lib/pill";
import { followPointer } from "@/lib/spotlight";
import type { Project } from "@/lib/github";

const PAGE_SIZE = 12;

/** Flies in from far away once it's on the screen. */
const APPROACH: MotionProps = {
  initial: { opacity: 0, z: -700, rotateX: -35, transformPerspective: 900 },
  whileInView: { opacity: 1, z: 0, rotateX: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { type: "spring", stiffness: 90, damping: 18 },
};

function ProjectItem({ project }: { project: Project }) {
  return (
    <motion.li
      {...APPROACH}
      className="approach w-full sm:w-[calc(50%-0.625rem)] lg:w-[calc((100%-2.5rem)/3)]"
    >
      <ProjectLink
        project={project}
        nameClassName="text-xl"
        className="spotlight justify-center bg-white/7 px-5 py-6 backdrop-blur-sm"
      />
    </motion.li>
  );
}

interface ShowMoreButtonProps {
  count: number;
  onClick: () => void;
}

function ShowMoreButton({ count, onClick }: ShowMoreButtonProps) {
  return (
    <button type="button" onClick={onClick} className={PILL}>
      Show {count} more
      <ChevronDown
        aria-hidden="true"
        className="size-4 transition-transform duration-300 group-hover:translate-y-1"
      />
    </button>
  );
}

/** Every project without a screenshot. */
export function ProjectList({ projects }: { projects: Project[] }) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const listRef = useRef<HTMLUListElement>(null);

  const visibleProjects = projects.slice(0, visibleCount);
  const hiddenCount = projects.length - visibleProjects.length;

  /** Keeps keyboard users where the new ones start. */
  const focusItem = (index: number) => {
    const item = listRef.current?.children[index];

    item?.querySelector("a")?.focus({ preventScroll: true });
  };

  const showMore = () => {
    flushSync(() => setVisibleCount(visibleCount + PAGE_SIZE));
    focusItem(visibleCount);
  };

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col items-center gap-10 px-4 pt-10 pb-16 sm:px-6">
      <ul
        ref={listRef}
        onPointerMove={followPointer}
        className="flex w-full flex-wrap justify-center gap-5"
      >
        {visibleProjects.map((project) => (
          <ProjectItem key={project.id} project={project} />
        ))}
      </ul>

      {hiddenCount > 0 && (
        <ShowMoreButton
          count={Math.min(hiddenCount, PAGE_SIZE)}
          onClick={showMore}
        />
      )}
    </div>
  );
}
