import { ArrowLeft } from "lucide-react";
import Link from "next/link";

function ArrowIcon() {
  return (
    <ArrowLeft
      aria-hidden="true"
      className="size-4 transition-transform duration-300 group-hover:-translate-x-1"
    />
  );
}

/** Stays in the corner while the page scrolls under it. */
export function TeleportLink() {
  return (
    <Link
      href="/"
      className="group fixed top-3 left-3 z-10 inline-flex items-center gap-2 rounded-full bg-black/75 px-4 py-2 font-medium text-gray-200 backdrop-blur-md transition-colors duration-300 hover:text-white sm:top-5 sm:left-5"
    >
      <ArrowIcon />
      Teleport back
    </Link>
  );
}
