import { GalaxyCanvas } from "@/components/galaxy-canvas";
import { Hero } from "@/components/hero";

export default function HomePage() {
  return (
    <main className="relative isolate flex min-h-svh touch-manipulation items-center justify-center overflow-hidden px-4 py-2">
      <GalaxyCanvas />
      <Hero />
    </main>
  );
}
