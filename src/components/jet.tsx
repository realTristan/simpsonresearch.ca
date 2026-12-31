import type { CSSProperties } from "react";
import { motion, useTransform, type MotionValue } from "motion/react";

/** The blue of the fire, and of whatever it pushes. */
export const JET_BLUE = "#2f7bff";

const FLAMES = [
  { color: JET_BLUE, length: 100, height: 100, flicker: "90ms" },
  { color: "#5ec8ff", length: 72, height: 66, flicker: "70ms" },
  { color: "#ffffff", length: 44, height: 36, flicker: "110ms" },
];

/** Where each spark ends up, in pixels, and when it leaves, in milliseconds. */
const SPARKS = [
  { x: -95, y: -15, delay: 0 },
  { x: -120, y: 7, delay: -50 },
  { x: -80, y: 17, delay: -110 },
  { x: -135, y: -5, delay: -160 },
  { x: -100, y: 12, delay: -210 },
  { x: -70, y: -19, delay: -260 },
  { x: -125, y: 15, delay: -310 },
  { x: -110, y: -11, delay: -360 },
];

interface JetProps {
  /** From 0 when it's off to 1 at full power, or to -1 to point it to the right. */
  thrust: MotionValue<number>;
}

/** Fire and sparks out of the back of whatever it's in. */
export function Jet({ thrust }: JetProps) {
  const opacity = useTransform(thrust, Math.abs);

  return (
    <motion.span
      aria-hidden="true"
      style={{ opacity, scaleX: thrust }}
      className="pointer-events-none absolute top-0 right-1/2 h-full w-28 origin-right"
    >
      <span className="absolute inset-y-0 right-2 w-3/4 rounded-l-full bg-blue-500/60 blur-md" />
      {FLAMES.map(({ color, length, height, flicker }) => (
        <span
          key={color}
          style={{
            width: `${length}%`,
            height: `${height}%`,
            top: `${(100 - height) / 2}%`,
            background: `linear-gradient(to left, ${color} 35%, transparent)`,
            animationDuration: flicker,
          }}
          className="animate-flicker absolute right-2 origin-right rounded-l-[100%] rounded-r-full blur-[1px]"
        />
      ))}
      {SPARKS.map(({ x, y, delay }) => (
        <span
          key={delay}
          style={
            {
              "--spark-x": `${x}px`,
              "--spark-y": `${y}px`,
              animationDelay: `${delay}ms`,
            } as CSSProperties
          }
          className="animate-spark absolute top-1/2 right-2 size-0.5 rounded-full bg-sky-200"
        />
      ))}
    </motion.span>
  );
}
