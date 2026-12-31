import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { ProjectList } from "@/components/project-list";
import { Title } from "@/components/title";
import { getRepos, pickProjects, type Project } from "@/lib/github";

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

function Header() {
  return (
    <Link href="/" className="group flex w-fit flex-col gap-2">
      <Title className="text-[clamp(1.25rem,6.25vw,3rem)]">
        SIMPSON RESEARCH
      </Title>
      <span className="h-1 rounded-full bg-blue-600 transition-transform duration-500 group-hover:scale-x-110" />
    </Link>
  );
}

function LoadError() {
  return (
    <p className="text-center text-gray-300">
      The projects couldn&apos;t load. You can find them all{" "}
      <a
        href="https://github.com/realTristan?tab=repositories"
        className="text-blue-400 underline underline-offset-4"
      >
        on GitHub
      </a>
      .
    </p>
  );
}

export default async function ProjectsPage() {
  const projects = await getProjects();
  const hasProjects = projects.length > 0;

  return (
    <main className="fade-in mx-auto flex w-full max-w-3xl flex-col items-center gap-10 px-4 py-14 sm:gap-12 sm:py-20">
      <Header />
      {hasProjects ? <ProjectList projects={projects} /> : <LoadError />}
    </main>
  );
}
