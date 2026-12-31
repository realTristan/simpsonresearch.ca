export function LoadError() {
  return (
    <p className="px-4 text-center text-gray-300">
      The projects couldn&apos;t load. You can find them all{" "}
      <a
        href="https://github.com/realTristan?tab=repositories"
        className="text-blue-400 underline underline-offset-4"
      >
        on GitHub
      </a>
      .
    </p>
  );
}
