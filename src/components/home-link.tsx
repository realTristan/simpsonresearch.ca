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

export function HomeLink({ className }: { className: string }) {
  return (
    <Link
      href="/"
      className={`group inline-flex items-center gap-2 py-2 font-medium text-gray-300 transition-colors duration-300 hover:text-white ${className}`}
    >
      <ArrowIcon />
      Home
    </Link>
  );
}
