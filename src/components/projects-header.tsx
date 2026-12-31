import { Title } from "@/components/title";

export function ProjectsHeader() {
  return (
    <header className="flex flex-col items-center px-4 pt-14 pb-10 text-center sm:pt-20 sm:pb-14">
      <Title className="text-[clamp(3rem,15.6vw,9rem)]">PROJECTS</Title>
      <p className="mt-4 text-lg text-gray-300 sm:mt-6 sm:text-xl">
        A collection of my personal projects.
      </p>
    </header>
  );
}
