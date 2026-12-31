import Link from "next/link";

function ArrowIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="size-4 fill-none stroke-current stroke-2 transition-transform duration-300 group-hover:-translate-x-1"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M14 8H2.5M7 3.5 2.5 8 7 12.5" />
    </svg>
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
