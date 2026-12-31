import Link from "next/link";
import { Title } from "@/components/title";

function HomeLink() {
  return (
    <Link
      href="/"
      className="absolute top-4 left-4 inline-flex items-center gap-2 rounded-xl bg-white/12 px-4 py-2.5 text-sm font-black tracking-wider uppercase transition-colors duration-300 hover:bg-blue-600 sm:top-8 sm:left-6"
    >
      <span aria-hidden="true">&larr;</span>
      Home
    </Link>
  );
}

export function ProjectsHeader() {
  return (
    <header className="relative mx-auto flex max-w-7xl flex-col items-center px-4 pt-24 pb-10 text-center sm:pt-20 sm:pb-14">
      <HomeLink />
      <Title className="text-[clamp(3rem,15.6vw,9rem)]">PROJECTS</Title>
      <p className="mt-4 text-lg text-gray-300 sm:mt-6 sm:text-xl">
        A collection of my personal projects.
      </p>
    </header>
  );
}
