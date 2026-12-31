import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { SITE_NAME } from "@/lib/site";

export const alt = SITE_NAME;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const LOGO_SIZE = 170;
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

async function loadFont(weight: 400 | 900) {
  const file = `figtree-latin-${weight}-normal.woff`;
  const data = await readFile(join(process.cwd(), "src/assets", file));

  return { name: "Figtree", data, weight };
}

async function loadLogo() {
  const data = await readFile(join(process.cwd(), "src/assets/logo.png"));

  return `data:image/png;base64,${data.toString("base64")}`;
}

export default async function OpengraphImage() {
  const [logo, ...fonts] = await Promise.all([
    loadLogo(),
    loadFont(400),
    loadFont(900),
  ]);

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
      <img
        src={logo}
        width={LOGO_SIZE}
        height={LOGO_SIZE}
        alt=""
        style={{ marginBottom: 28 }}
      />
      <div style={{ fontSize: 92, fontWeight: 900, letterSpacing: 5 }}>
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
        Search engines, physics engines and more.
      </div>
    </div>,
    { ...size, fonts },
  );
}
