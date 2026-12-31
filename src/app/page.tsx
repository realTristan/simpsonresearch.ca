import { GalaxyCanvas } from "@/components/galaxy-canvas";
import { Hero } from "@/components/hero";

export default function HomePage() {
  return (
    <main className="fade-in relative isolate flex min-h-svh items-center justify-center overflow-hidden px-4 py-16">
      <GalaxyCanvas />
      <Hero />
    </main>
  );
}
