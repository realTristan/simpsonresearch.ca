import { LIGHT_SPEED_DURATION } from "@/lib/light-speed";

/** Marks what gets pulled at the viewer. */
export const PULL_ATTRIBUTE = "data-pull";

const PULL_DURATION = 1000;
const FIRST_DELAY = 0;
const LAST_DELAY = LIGHT_SPEED_DURATION - PULL_DURATION - 200;

const KEYFRAME_COUNT = 24;
const NEAREST = 0.12;
const PULL_TO_MIDDLE = 0.8;
const STRETCH = 0.7;
const MAX_TWIST = 16;
const FADE_FROM = 0.8;

interface Offset {
  x: number;
  y: number;
}

interface Piece {
  element: Element;
  /** From the middle of the screen, in pixels. */
  offset: Offset;
}

function measure(element: Element): Piece {
  const { left, top, width, height } = element.getBoundingClientRect();

  return {
    element,
    offset: {
      x: left + width / 2 - window.innerWidth / 2,
      y: top + height / 2 - window.innerHeight / 2,
    },
  };
}

function getDistance({ offset }: Piece) {
  return Math.hypot(offset.x, offset.y);
}

/** Bends towards the middle, and stretches along the way it's going. */
function createKeyframe(
  { x, y }: Offset,
  twist: number,
  progress: number,
): Keyframe {
  const pull = progress ** 3;
  const scale = 1 / (1 - (1 - NEAREST) * pull);
  const place = (1 - PULL_TO_MIDDLE * pull) * scale - 1;
  const direction = Math.atan2(y, x);
  const stretch = 1 + STRETCH * pull;
  const fade = Math.max(progress - FADE_FROM, 0) / (1 - FADE_FROM);

  return {
    opacity: 1 - fade,
    transform: [
      `translate(${x * place}px, ${y * place}px)`,
      `rotate(${direction}rad)`,
      `scale(${scale * stretch}, ${scale})`,
      `rotate(${-direction}rad)`,
      `rotate(${twist * pull}deg)`,
    ].join(" "),
  };
}

function createKeyframes({ offset }: Piece) {
  const twist = (Math.random() * 2 - 1) * MAX_TWIST;

  return Array.from({ length: KEYFRAME_COUNT + 1 }, (_, index) =>
    createKeyframe(offset, twist, index / KEYFRAME_COUNT),
  );
}

/** Sucks every piece at the viewer, starting with the ones in the middle. */
export function pullAtViewer(container: Element) {
  const pieces = [...container.querySelectorAll(`[${PULL_ATTRIBUTE}]`)]
    .map(measure)
    .sort((first, second) => getDistance(first) - getDistance(second));
  const gap = (LAST_DELAY - FIRST_DELAY) / Math.max(pieces.length - 1, 1);

  pieces.forEach((piece, index) => {
    piece.element.animate(createKeyframes(piece), {
      delay: FIRST_DELAY + gap * index,
      duration: PULL_DURATION,
      fill: "forwards",
    });
  });
}
