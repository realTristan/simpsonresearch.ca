import { HomeLink } from "@/components/home-link";
import { Title } from "@/components/title";

export function ProjectsHeader() {
  return (
    <header className="relative mx-auto flex max-w-7xl flex-col items-center px-4 pt-20 pb-10 text-center sm:pb-14">
      <HomeLink className="absolute top-4 left-4 sm:top-6 sm:left-6" />
      <Title className="text-[clamp(3rem,15.6vw,9rem)]">PROJECTS</Title>
      <p className="mt-4 text-lg text-gray-300 sm:mt-6 sm:text-xl">
        A collection of my personal projects.
      </p>
    </header>
  );
}
