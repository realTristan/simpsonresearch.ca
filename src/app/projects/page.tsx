import type { Metadata } from "next";
import { connection } from "next/server";
import { LoadError } from "@/components/load-error";
import { ProjectList } from "@/components/project-list";
import { ProjectShowcase } from "@/components/project-showcase";
import { ProjectsLayout } from "@/components/projects-layout";
import { getRepos, pickProjects, type Project } from "@/lib/github";
import { splitProjects } from "@/lib/showcase";

export const metadata: Metadata = {
  title: "Projects",
  description: "Open source projects by Simpson Research.",
};

export const revalidate = 3600;

const isBuilding = process.env.NEXT_PHASE === "phase-production-build";

async function getProjects(): Promise<Project[]> {
  try {
    const repos = await getRepos();

    return pickProjects(repos);
  } catch (error) {
    // Once the site is running, throwing keeps the last good page online
    if (!isBuilding) {
      throw error;
    }

    console.error("Built without projects:", error);

    // Leaves the page out of the build, so the next visit tries GitHub again
    await connection();

    return [];
  }
}

export default async function ProjectsPage() {
  const projects = await getProjects();
  const { showcase, others } = splitProjects(projects);

  return (
    <ProjectsLayout>
      {projects.length === 0 && <LoadError />}
      {showcase.length > 0 && <ProjectShowcase items={showcase} />}
      {others.length > 0 && <ProjectList projects={others} />}
    </ProjectsLayout>
  );
}
