import type { ReactNode } from "react";
import { Badges } from "@/components/badges";
import type { Project } from "@/lib/github";

interface ProjectLinkProps {
  project: Project;
  nameClassName: string;
  className?: string;
  /** Goes above the name. */
  children?: ReactNode;
}

/** A project's name, description and topics. Opens it on GitHub. */
export function ProjectLink({
  project,
  nameClassName,
  className = "",
  children,
}: ProjectLinkProps) {
  const { name, url, description, topics } = project;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={`group flex h-full flex-col items-center rounded-2xl text-center ${className}`}
    >
      {children}
      <h2
        className={`max-w-full font-black tracking-[0.03em] wrap-anywhere uppercase transition-colors group-hover:text-blue-400 ${nameClassName}`}
      >
        {name}
      </h2>
      <p className="mt-1.5 text-balance text-gray-300">{description}</p>
      {topics.length > 1 && <Badges labels={topics} />}
    </a>
  );
}
