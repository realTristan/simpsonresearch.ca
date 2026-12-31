"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { Project } from "@/lib/github";

const PAGE_SIZE = 12;

function ProjectRow({ project }: { project: Project }) {
  const { name, url, description, topics } = project;

  return (
    <li>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="group block px-4 py-5 text-center transition-colors hover:bg-white/5 focus-visible:-outline-offset-2 sm:px-6"
      >
        <h2 className="font-semibold break-words transition-colors group-hover:text-blue-400">
          <span aria-hidden="true" className="text-blue-500">
            #
          </span>{" "}
          {name}
        </h2>
        <p className="mt-1 text-balance text-gray-300">{description}</p>
        {topics.length > 0 && (
          <p className="mt-2 text-sm text-balance text-gray-400">
            {topics.join(", ")}
          </p>
        )}
      </a>
    </li>
  );
}

interface ShowMoreButtonProps {
  count: number;
  onClick: () => void;
}

function ShowMoreButton({ count, onClick }: ShowMoreButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full cursor-pointer px-4 py-4 text-gray-300 transition-colors hover:bg-white/5 hover:text-blue-400 focus-visible:-outline-offset-2"
    >
      Show {count} more
    </button>
  );
}

export function ProjectList({ projects }: { projects: Project[] }) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const listRef = useRef<HTMLUListElement>(null);

  const visibleProjects = projects.slice(0, visibleCount);
  const hiddenCount = projects.length - visibleProjects.length;

  /** Keeps keyboard users where the new rows start. */
  const focusRow = (index: number) => {
    const row = listRef.current?.children[index];

    row?.querySelector("a")?.focus({ preventScroll: true });
  };

  const showMore = () => {
    flushSync(() => setVisibleCount(visibleCount + PAGE_SIZE));
    focusRow(visibleCount);
  };

  return (
    <div className="w-full divide-y divide-white/10 overflow-hidden rounded-xl border border-white/10 bg-black/40">
      <ul ref={listRef} className="divide-y divide-white/10">
        {visibleProjects.map((project) => (
          <ProjectRow key={project.id} project={project} />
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
