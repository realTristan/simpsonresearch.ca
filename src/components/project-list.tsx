"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { Project } from "@/lib/github";

const PAGE_SIZE = 12;

export function ProjectList({ projects }: { projects: Project[] }) {
  const [count, setCount] = useState(PAGE_SIZE);
  const list = useRef<HTMLUListElement>(null);
  const remaining = projects.length - count;

  function showMore() {
    flushSync(() => setCount(count + PAGE_SIZE));
    // Keep keyboard users where the new rows start
    list.current?.children[count]
      ?.querySelector("a")
      ?.focus({ preventScroll: true });
  }

  return (
    <div className="w-full divide-y divide-white/10 overflow-hidden rounded-xl border border-white/10 bg-black/40">
      <ul ref={list} className="divide-y divide-white/10">
        {projects
          .slice(0, count)
          .map(({ id, name, url, description, topics }) => (
            <li key={id}>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="group block px-4 py-5 transition-colors hover:bg-white/5 focus-visible:-outline-offset-2 sm:px-6"
              >
                <h2 className="font-semibold break-words transition-colors group-hover:text-blue-400">
                  <span aria-hidden="true" className="text-blue-500">
                    #
                  </span>{" "}
                  {name}
                </h2>
                <p className="mt-1 text-gray-300">{description}</p>
                {topics.length > 0 && (
                  <p className="mt-2 text-sm text-gray-400">
                    {topics.join(", ")}
                  </p>
                )}
              </a>
            </li>
          ))}
      </ul>
      {remaining > 0 && (
        <button
          type="button"
          onClick={showMore}
          className="w-full cursor-pointer px-4 py-4 text-gray-300 transition-colors hover:bg-white/5 hover:text-blue-400 focus-visible:-outline-offset-2"
        >
          Show {Math.min(remaining, PAGE_SIZE)} more
        </button>
      )}
    </div>
  );
}
