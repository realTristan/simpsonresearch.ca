export function Badges({ labels }: { labels: string[] }) {
  return (
    <span className="mt-3 flex flex-wrap justify-center gap-2">
      {labels.map((label) => (
        <span
          key={label}
          className="rounded-full bg-white/12 px-2.5 py-1 text-xs font-semibold text-gray-300"
        >
          {label}
        </span>
      ))}
    </span>
  );
}
