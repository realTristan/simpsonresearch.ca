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
  /** Which part to keep when the picture's cropped. */
  position?: string;
}

export interface ShowcaseProject {
  project: Project;
  screenshot: Screenshot;
}

/** The first two are shown bigger. */
const SCREENSHOTS: Screenshot[] = [
  { repo: "hermes", image: hermes },
  { repo: "verlet", image: verlet, position: "bottom" },
  { repo: "reborn", image: reborn, position: "top" },
  { repo: "versa", image: versa, position: "left" },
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
