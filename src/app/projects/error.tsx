"use client";

import { LoadError } from "@/components/load-error";
import { ProjectsHeader } from "@/components/projects-header";
import { ProjectsLayout } from "@/components/projects-layout";

/** Shown when GitHub is down and there's no earlier list to fall back on. */
export default function ProjectsError() {
  return (
    <ProjectsLayout>
      <ProjectsHeader />
      <LoadError />
    </ProjectsLayout>
  );
}
