const ARMS = [0, 180];
const DOTS = 9;

/** Each arm curls outward, and its dots get smaller on the way. */
function getDot(index: number) {
  const angle = index * 0.42;
  const distance = 7 + index * 4.4;

  return {
    cx: (Math.cos(angle) * distance).toFixed(2),
    cy: (Math.sin(angle) * distance).toFixed(2),
    r: (2.6 - index * 0.2).toFixed(2),
  };
}

/** A tiny galaxy above the title, until the real one flies in. */
export function GalaxyLoader({ isDone }: { isDone: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="-48 -48 96 96"
      className={`galaxy-loader pointer-events-none fixed inset-x-0 top-[16svh] -z-10 mx-auto size-14 fill-white transition-opacity duration-500 ${isDone ? "opacity-0" : "[animation-duration:2.4s] motion-safe:animate-spin"}`}
    >
      {ARMS.map((turn) => (
        <g key={turn} transform={`rotate(${turn})`}>
          {Array.from({ length: DOTS }, (_, index) => (
            <circle key={index} {...getDot(index)} />
          ))}
        </g>
      ))}
    </svg>
  );
}
