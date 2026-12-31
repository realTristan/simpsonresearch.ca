const FRAME_MS = 1000 / 60;
const MAX_STEP = 3;

/** How much of the way to the scroll position is left after 1/60 of a second. */
const LAG = 0.84;
const ARRIVED = 0.0005;

/** The share of the scroll before and after a stop where it stays put. */
const REST = 0.2;

const FAR_SCALE = 5;
const PASS_SCALE = 1.25;
const FADE_IN = { from: 0.85, to: 0.35 };
const FADE_OUT = { from: 0.12, to: 0.5 };

/** Where a stop comes from and goes to, in shares of the screen. */
const SIDE_FAR = 0.16;
const SIDE_PAST = 0.7;

// In degrees
const TURN = 38;
const POINTER_TURN = 5;

interface Point {
  x: number;
  y: number;
}

function clamp(value: number) {
  return Math.min(Math.max(value, 0), 1);
}

function easeInOut(progress: number) {
  return progress * progress * (3 - 2 * progress);
}

/** Slows down at every stop, so there's time to look. */
function restAtStops(position: number) {
  const stop = Math.floor(position);
  const progress = clamp((position - stop - REST) / (1 - 2 * REST));

  return stop + easeInOut(progress);
}

function getOpacity(distance: number) {
  if (distance > 0) {
    return clamp((FADE_IN.from - distance) / (FADE_IN.from - FADE_IN.to));
  }

  return 1 - clamp((-distance - FADE_OUT.from) / (FADE_OUT.to - FADE_OUT.from));
}

function getScale(distance: number) {
  if (distance > 0) {
    return 1 / (1 + distance * FAR_SCALE);
  }

  return 1 / Math.max(1 + distance * PASS_SCALE, 0.1);
}

function getSideways(distance: number) {
  return distance > 0 ? distance * SIDE_FAR : -distance * SIDE_PAST;
}

/** Flies from stop to stop as the page scrolls. */
export class Flight {
  private readonly stops: HTMLElement[];
  private position: number;
  private readonly pointer: Point = { x: 0, y: 0 };
  private readonly tilt: Point = { x: 0, y: 0 };
  private lastTime = 0;
  private frame = 0;

  constructor(
    private readonly track: HTMLElement,
    private readonly stage: HTMLElement,
  ) {
    this.stops = [...stage.children] as HTMLElement[];
    this.position = this.getTarget();
    this.draw();
  }

  /** Call this after anything changes. It stops on its own. */
  wake() {
    if (this.frame === 0) {
      this.lastTime = performance.now();
      this.frame = requestAnimationFrame(this.animate);
    }
  }

  stop() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;

    for (const stop of this.stops) {
      stop.removeAttribute("style");
    }
  }

  movePointer(clientX: number, clientY: number) {
    this.pointer.x = (clientX / window.innerWidth) * 2 - 1;
    this.pointer.y = (clientY / window.innerHeight) * 2 - 1;
    this.wake();
  }

  /** Where to scroll to for a stop, in pixels. */
  getScrollFor(stop: number) {
    const { top } = this.track.getBoundingClientRect();

    return window.scrollY + top + stop * this.getGap();
  }

  /** How far the page scrolls between two stops, in pixels. */
  private getGap() {
    const distance = this.track.clientHeight - this.stage.clientHeight;

    return distance / Math.max(this.stops.length - 1, 1);
  }

  /** Counted in stops. */
  private getTarget() {
    const { top } = this.track.getBoundingClientRect();
    const position = -top / Math.max(this.getGap(), 1);

    return Math.min(Math.max(position, 0), this.stops.length - 1);
  }

  private readonly animate = (time: number) => {
    const step = Math.min((time - this.lastTime) / FRAME_MS, MAX_STEP);
    const share = 1 - LAG ** Math.max(step, 0);
    const moves = [
      this.getTarget() - this.position,
      this.pointer.x - this.tilt.x,
      this.pointer.y - this.tilt.y,
    ];
    const [forwards, sideways, down] = moves;

    this.lastTime = time;
    this.position += forwards * share;
    this.tilt.x += sideways * share;
    this.tilt.y += down * share;
    this.draw();

    const hasArrived = moves.every((move) => Math.abs(move) < ARRIVED);

    this.frame = hasArrived ? 0 : requestAnimationFrame(this.animate);
  };

  private draw() {
    const camera = restAtStops(this.position);

    this.stops.forEach((stop, index) => {
      this.place(stop, index, index - camera);
    });
  }

  private place(stop: HTMLElement, index: number, distance: number) {
    const opacity = getOpacity(distance);
    const side = index % 2 === 0 ? -1 : 1;
    const x = side * getSideways(distance) * this.stage.clientWidth;
    const turn = side * distance * TURN + this.tilt.x * POINTER_TURN;

    stop.style.opacity = `${opacity}`;
    stop.style.zIndex = `${this.stops.length - index}`;
    stop.style.pointerEvents = opacity > 0.5 ? "" : "none";
    stop.style.transform = [
      `translateX(${x}px)`,
      `scale(${getScale(distance)})`,
      `rotateX(${-this.tilt.y * POINTER_TURN}deg)`,
      `rotateY(${turn}deg)`,
    ].join(" ");
  }
}
