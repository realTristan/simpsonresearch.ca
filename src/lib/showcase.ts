import type { StaticImageData } from "next/image";
import cgl from "@/assets/projects/cgl.webp";
import hermes from "@/assets/projects/hermes.webp";
import reborn from "@/assets/projects/reborn.webp";
import verlet from "@/assets/projects/verlet.webp";
import versa from "@/assets/projects/versa.webp";
import wingl from "@/assets/projects/wingl.webp";
import type { Project } from "@/lib/github";

interface Screenshot {
  /** The repo's name in lowercase. */
  repo: string;
  image: StaticImageData;
}

export interface ShowcaseProject {
  project: Project;
  screenshot: Screenshot;
}

/** In the order you fly past them. */
const SCREENSHOTS: Screenshot[] = [
  { repo: "hermes", image: hermes },
  { repo: "verlet", image: verlet },
  { repo: "reborn", image: reborn },
  { repo: "versa", image: versa },
  { repo: "cgl", image: cgl },
  { repo: "wingl", image: wingl },
];

function hasScreenshot({ name }: Project) {
  return SCREENSHOTS.some(({ repo }) => repo === name.toLowerCase());
}

/** Splits the projects with a screenshot from the ones without. */
export function splitProjects(projects: Project[]) {
  const showcase = SCREENSHOTS.flatMap((screenshot): ShowcaseProject[] => {
    const project = projects.find(
      ({ name }) => name.toLowerCase() === screenshot.repo,
    );

    return project ? [{ project, screenshot }] : [];
  });

  const others = projects.filter((project) => !hasScreenshot(project));

  return { showcase, others };
}
