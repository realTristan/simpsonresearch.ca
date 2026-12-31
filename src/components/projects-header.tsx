import { Title } from "@/components/title";

export function ProjectsHeader() {
  return (
    <header className="mx-auto flex max-w-7xl flex-col items-center px-4 py-20 text-center">
      <Title className="text-[clamp(3rem,min(15.6vw,100svh-15rem),11rem)]">
        PROJECTS
      </Title>
      <p className="mt-4 text-lg text-gray-300 sm:mt-6 sm:text-xl">
        A collection of my personal projects.
      </p>
    </header>
  );
}
