/** Lines of text, so the browser can keep the rows about as wide. */
export function Badges({ labels }: { labels: string[] }) {
  return (
    <span className="mt-2 block text-balance">
      {labels.map((label) => (
        <span
          key={label}
          className="m-1 inline-block rounded-full bg-white/12 px-2.5 py-1 text-xs font-semibold text-gray-300"
        >
          {label}
        </span>
      ))}
    </span>
  );
}
