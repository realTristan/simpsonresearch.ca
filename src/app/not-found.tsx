import type { Metadata } from "next";
import Link from "next/link";
import { Title } from "@/components/title";

export const metadata: Metadata = {
  title: "Page not found",
  alternates: { canonical: null },
};

export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-4 px-4 text-center">
      <Title className="text-[clamp(1.5rem,8vw,3rem)]">PAGE NOT FOUND</Title>
      <Link
        href="/projects"
        className="py-2 text-blue-400 underline underline-offset-4"
      >
        See all projects
      </Link>
    </main>
  );
}
