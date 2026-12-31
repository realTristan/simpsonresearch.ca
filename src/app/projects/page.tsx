import type { Metadata } from "next";
import Link from "next/link";
import { ProjectList } from "@/components/project-list";
import { getRepos, pickProjects, type Project } from "@/lib/github";

export const metadata: Metadata = {
  title: "Projects",
  description: "Open source projects by Simpson Research.",
};

export const revalidate = 3600;

async function getProjects(): Promise<Project[]> {
  try {
    return pickProjects(await getRepos());
  } catch (error) {
    // Once the site is running, throwing keeps the last good page online
    if (process.env.NEXT_PHASE !== "phase-production-build") throw error;
    console.error("Built without projects:", error);
    return [];
  }
}

export default async function ProjectsPage() {
  const projects = await getProjects();

  return (
    <main className="fade-in mx-auto w-full max-w-4xl px-4 py-10 sm:px-12 sm:py-20">
      <div className="flex flex-col items-center gap-8 rounded-xl border border-white/10 px-4 py-8 shadow-xl backdrop-blur-md sm:px-12 sm:py-12">
        <Link href="/" className="group flex flex-col items-center gap-5">
          <h1 className="text-center text-3xl font-black tracking-wider sm:text-5xl">
            SIMPSON RESEARCH
          </h1>
          <span className="h-1 w-40 rounded-full bg-blue-600 transition-[width] duration-500 group-hover:w-56" />
        </Link>

        {projects.length > 0 ? (
          <ProjectList projects={projects} />
        ) : (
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
        )}
      </div>
    </main>
  );
}
