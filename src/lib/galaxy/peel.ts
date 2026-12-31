import { FUNNEL, type PeeledStar } from "@/lib/light-speed";
import { VALUES_PER_OFFSET } from "./drift";
import { getFlight } from "./escape";
import { ROLL, type Shape } from "./shape";
import { VALUES_PER_STAR } from "./stars";

// The same as in the shader
const MIN_OPACITY = 0.35;

const MAX_CHANNEL = 255;

/** The galaxy as it's on the screen right now. */
export interface Pose {
  stars: Float32Array;
  offsets: Float32Array;
  shape: Shape;
  angle: number;
  age: number;
}

function rotate(x: number, y: number, turn: number) {
  const cos = Math.cos(turn);
  const sin = Math.sin(turn);

  return { x: x * cos - y * sin, y: x * sin + y * cos };
}

function peelStar(index: number, pose: Pose): PeeledStar {
  const { stars, offsets, shape, angle, age } = pose;
  const [x, y, z, red, green, blue, brightness] = stars.subarray(
    index * VALUES_PER_STAR,
  );
  const [offsetX, offsetY] = offsets.subarray(index * VALUES_PER_OFFSET);

  const turned = rotate(x, y, angle);
  const rolled = rotate(turned.x, turned.y * shape.flatness, ROLL);
  const flight = getFlight(brightness, age);
  const scale = shape.span / ((1 + z) * (1 - flight));

  const channels = [red, green, blue].map((channel) =>
    Math.round(channel * MAX_CHANNEL),
  );

  return {
    color: `rgb(${channels.join(" ")})`,
    distance: 1 + FUNNEL * (1 - Math.min(Math.hypot(x, y) * 2, 1)),
    opacity: MIN_OPACITY + (1 - MIN_OPACITY) * Math.max(brightness, flight),
    x: rolled.x * scale + offsetX,
    y: -(rolled.y * scale + offsetY),
  };
}

/** Where the last stars are, exactly as the shader draws them. */
export function peelStars(count: number, pose: Pose) {
  const first = pose.stars.length / VALUES_PER_STAR - count;

  return Array.from({ length: count }, (_, index) =>
    peelStar(first + index, pose),
  );
}
