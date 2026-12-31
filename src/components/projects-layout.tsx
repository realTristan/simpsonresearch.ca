import Link from "next/link";
import { Title } from "@/components/title";

function Header() {
  return (
    <Link href="/" className="group flex w-fit flex-col gap-2">
      <Title className="text-[clamp(1.25rem,6.25vw,3rem)]">
        SIMPSON RESEARCH
      </Title>
      <span className="h-1 scale-x-75 rounded-full bg-blue-600 transition-transform duration-500 group-hover:scale-x-100 group-focus-visible:scale-x-100" />
    </Link>
  );
}

/** The page around the project list, or around the message shown without it. */
export function ProjectsLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="fade-in mx-auto flex w-full max-w-3xl flex-col items-center gap-10 px-4 py-14 sm:gap-12 sm:py-20">
      <Header />
      {children}
    </main>
  );
}
