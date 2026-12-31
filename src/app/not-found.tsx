import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-3xl font-black tracking-wider sm:text-5xl">
        PAGE NOT FOUND
      </h1>
      <Link
        href="/projects"
        className="py-2 text-blue-400 underline underline-offset-4"
      >
        See all projects
      </Link>
    </main>
  );
}
