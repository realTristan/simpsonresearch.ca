import { LIGHT_SPEED_DURATION } from "@/lib/light-speed";

const STAR_COUNT = 600;
const STAR_RADIUS = 0.17;
const SPREAD = 300;
const FAR = 200;
const NEAR = 0.5;

// Speeds are in units per 1/60 of a second
const FRAME_MS = 1000 / 60;
const MAX_STEP = 3;
const CRUISE_SPEED = 0.2;
const MAX_SPEED = 7;
const ACCELERATION = 0.06;
const SLOWDOWN = 0.05;

/** The colours of the galaxy, which these stars flew out of. */
const COLORS = ["#ffffff", "#ffffff", "#5ec8ff", "#2f7bff"];

const MAX_LENGTH = 12;

/** How much speed a pixel of scrolling adds, and how much is left after 1/60 of a second. */
const SCROLL_BOOST = 0.012;
const MAX_BOOST = 6;
const BOOST_LEFT = 0.92;
const BOOST_STRETCH = 1.2;

const STRETCH = 0.1;
const SHRINK = 0.15;

const MIN_LINE_WIDTH = 1.25;
const DISTANCE_FADE = 0.6;
const MAX_PIXEL_RATIO = 2;

interface Star {
  color: string;
  x: number;
  y: number;
  depth: number;
}

function randomOffset() {
  return (Math.random() * 2 - 1) * SPREAD;
}

function createStar(): Star {
  return {
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    x: randomOffset(),
    y: randomOffset(),
    depth: NEAR + Math.random() * (FAR - NEAR),
  };
}

/** Stars flying towards the viewer. */
export class StarField {
  private readonly stars = Array.from({ length: STAR_COUNT }, createStar);

  private width = 0;
  private height = 0;
  private speed = CRUISE_SPEED;
  private boost = 0;
  private length = STAR_RADIUS;
  private lightSpeedUntil = 0;
  private lastTime = 0;
  private frame = 0;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly context: CanvasRenderingContext2D,
  ) {}

  start() {
    this.stop();
    this.lastTime = performance.now();
    this.frame = requestAnimationFrame(this.animate);
  }

  stop() {
    cancelAnimationFrame(this.frame);
  }

  engageLightSpeed() {
    this.lightSpeedUntil = performance.now() + LIGHT_SPEED_DURATION;
  }

  /** Flies along with the page, forwards or backwards. */
  scrollBy(pixels: number) {
    const boost = this.boost + pixels * SCROLL_BOOST;

    this.boost = Math.min(Math.max(boost, -MAX_BOOST), MAX_BOOST);
  }

  resize() {
    const pixelRatio = Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO);

    this.width = this.canvas.clientWidth;
    this.height = this.canvas.clientHeight;
    this.canvas.width = Math.round(this.width * pixelRatio);
    this.canvas.height = Math.round(this.height * pixelRatio);

    // Resizing a canvas resets its settings
    this.context.scale(pixelRatio, pixelRatio);
    this.context.lineCap = "round";

    this.draw();
  }

  private readonly animate = (time: number) => {
    // The same speed on every screen, with no jump after a background tab
    const step = Math.min((time - this.lastTime) / FRAME_MS, MAX_STEP);
    this.lastTime = time;

    this.updateSpeed(time < this.lightSpeedUntil, step);
    this.moveStars(step);
    this.draw();

    this.frame = requestAnimationFrame(this.animate);
  };

  private updateSpeed(isLightSpeed: boolean, step: number) {
    if (isLightSpeed) {
      this.speed = Math.min(this.speed + ACCELERATION * step, MAX_SPEED);
      this.length = Math.min(this.length + STRETCH * step, MAX_LENGTH);
    } else {
      this.speed = Math.max(this.speed - SLOWDOWN * step, CRUISE_SPEED);
      this.length = Math.max(this.length - SHRINK * step, STAR_RADIUS);
    }
  }

  private moveStars(step: number) {
    const distance = (this.speed + this.boost) * step;

    this.boost *= BOOST_LEFT ** step;

    for (const star of this.stars) {
      star.depth -= distance;

      if (star.depth < NEAR) {
        this.replace(star, FAR - NEAR);
      } else if (star.depth > FAR) {
        this.replace(star, NEAR - FAR);
      }
    }
  }

  /** Starts over at the other end. */
  private replace(star: Star, move: number) {
    star.x = randomOffset();
    star.y = randomOffset();
    star.depth += move;
  }

  private draw() {
    this.context.clearRect(0, 0, this.width, this.height);

    for (const star of this.stars) {
      this.drawStar(star);
    }
  }

  private drawStar(star: Star) {
    const length = this.length + Math.abs(this.boost) * BOOST_STRETCH;
    const front = this.project(star, Math.max(star.depth - length, NEAR));
    const back = this.project(star, star.depth + length);

    if (!this.isOnScreen(back)) {
      return;
    }

    const diameter = (2 * STAR_RADIUS * this.focalLength) / star.depth;

    this.context.strokeStyle = star.color;
    this.context.globalAlpha = 1 - (star.depth / FAR) * DISTANCE_FADE;
    this.context.lineWidth = Math.max(diameter, MIN_LINE_WIDTH);
    this.context.beginPath();
    this.context.moveTo(back.x, back.y);
    this.context.lineTo(front.x, front.y);
    this.context.stroke();
  }

  private get focalLength() {
    return this.height / 2;
  }

  /** Where a star at this depth appears on the screen. */
  private project({ x, y }: Star, depth: number) {
    const scale = this.focalLength / depth;

    return {
      x: this.width / 2 + x * scale,
      y: this.height / 2 + y * scale,
    };
  }

  private isOnScreen({ x, y }: { x: number; y: number }) {
    return x >= 0 && x <= this.width && y >= 0 && y <= this.height;
  }
}
