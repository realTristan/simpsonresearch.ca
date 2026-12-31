import Image from "next/image";
import Link from "next/link";
import logo from "@/assets/logo.png";
import { GalaxyCanvas } from "@/components/galaxy-canvas";
import { Title } from "@/components/title";
import { SITE_NAME } from "@/lib/site";

const LOGO_SIZE = 32;

function HomeLink() {
  return (
    <Link
      href="/"
      className="flex items-center gap-2.5 font-black tracking-[0.03em] uppercase transition-colors hover:text-blue-400"
    >
      <Image src={logo} alt="" width={LOGO_SIZE} height={LOGO_SIZE} />
      {SITE_NAME}
    </Link>
  );
}

/** The home page's galaxy again, with the page's name in front. */
export function ProjectsHeader() {
  return (
    <header className="flex flex-col items-center px-4 pt-6 sm:pt-8">
      <HomeLink />
      <div className="relative isolate flex h-64 w-full items-center justify-center sm:h-[26rem]">
        <GalaxyCanvas />
        <Title className="text-[clamp(3rem,15.6vw,10rem)]">PROJECTS</Title>
      </div>
    </header>
  );
}
