import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { PILL } from "@/lib/pill";

/** Stays in the corner while the page scrolls under it. */
export function TeleportLink() {
  return (
    <Link
      href="/"
      className={`${PILL} fixed top-3 left-3 z-10 sm:top-5 sm:left-5`}
    >
      <ArrowLeft
        aria-hidden="true"
        className="size-4 transition-transform duration-300 group-hover:-translate-x-1"
      />
      Teleport back
    </Link>
  );
}
