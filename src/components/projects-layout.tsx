import type { ReactNode } from "react";
import { ProjectsHeader } from "@/components/projects-header";
import { TeleportLink } from "@/components/teleport-link";

/** The page around the projects, or around the message shown without them. */
export function ProjectsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="fade-in">
      <TeleportLink />
      <ProjectsHeader />
      <main className="mx-auto flex w-full max-w-7xl flex-col items-center gap-10 px-4 pb-12 sm:gap-14 sm:px-6 sm:pb-16">
        {children}
      </main>
    </div>
  );
}
