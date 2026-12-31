import { ImageResponse } from "next/og";
import { SITE_NAME } from "@/lib/site";

export const alt = SITE_NAME;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const STAR_COUNT = 90;

// Multiples of these spread evenly without forming lines (the R2 sequence)
const STEP_X = 0.7548777;
const STEP_Y = 0.5698403;

/** Scattered but the same on every build, since a preview shouldn't change by itself. */
function starStyle(index: number) {
  const diameter = 2 + (index % 3);

  return {
    position: "absolute" as const,
    left: ((index * STEP_X) % 1) * size.width,
    top: ((index * STEP_Y) % 1) * size.height,
    width: diameter,
    height: diameter,
    borderRadius: diameter,
    background: "white",
    opacity: 0.3 + (index % 5) * 0.12,
  };
}

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: "black",
        color: "white",
      }}
    >
      {Array.from({ length: STAR_COUNT }, (_, index) => (
        <div key={index} style={starStyle(index)} />
      ))}
      <div style={{ fontSize: 92, letterSpacing: 6 }}>
        {SITE_NAME.toUpperCase()}
      </div>
      <div
        style={{
          fontSize: 36,
          letterSpacing: 6,
          color: "#d1d5db",
          marginTop: 20,
        }}
      >
        Innovating solutions.
      </div>
    </div>,
    size,
  );
}
