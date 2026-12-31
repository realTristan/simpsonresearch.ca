import {
  DIVE_TIME,
  FUNNEL,
  LIGHT_SPEED_DURATION,
  type PeeledStar,
} from "@/lib/light-speed";

export const STAR_COUNT = 600;
const STAR_RADIUS = 0.17;
const SPREAD = 300;
const FAR = 200;
const NEAR = 0.5;

// Speeds are in units per 1/60 of a second
const FRAME_MS = 1000 / 60;
const MAX_STEP = 3;
const CRUISE_SPEED = 0.2;

/** The colours of the galaxy, which these stars flew out of. */
const COLORS = ["#ffffff", "#ffffff", "#5ec8ff", "#2f7bff"];

/** How much speed a pixel of scrolling adds, and how much is left after 1/60 of a second. */
const SCROLL_BOOST = 0.012;
const MAX_BOOST = 6;
const BOOST_LEFT = 0.92;
const STRETCH = 1.2;

/** Light speed carries on into the next page, then takes a few seconds to wear off. */
const WARP_SPEED = 10;
const WARP_LEFT = 0.97;

/** At light speed, new stars come out of the middle of the galaxy. */
const WARP_SPREAD = 30;

/** How long it takes to get to full speed, together with the dive into the galaxy. */
const DIVE_DURATION = LIGHT_SPEED_DURATION * DIVE_TIME;

/** The distance to the edge of the galaxy. With this one, its stars and these move as one. */
const GALAXY_DISTANCE =
  (WARP_SPEED * DIVE_DURATION) / FRAME_MS / (2 * (1 + FUNNEL));

/** Some stars trail behind the galaxy by up to this many times that distance, so they keep on coming. */
const TRAIL = 3;

/** Stars wait up to this distance before they come out again, so there aren't too many. */
const WARP_GAP = 2 * FAR;

const MIN_LINE_WIDTH = 1.25;
const MAX_LINE_WIDTH = 4;
const DISTANCE_FADE = 0.6;

/** How long a new star takes to light up, so it doesn't appear out of nowhere. */
const LIGHT_UP_DISTANCE = 40;
const MAX_PIXEL_RATIO = 2;

interface Star {
  color: string;
  x: number;
  y: number;
  depth: number;
  /** The least it shines, for a star that was in the galaxy. */
  glow: number;
}

interface Point {
  x: number;
  y: number;
}

function randomOffset(spread = SPREAD) {
  return (Math.random() * 2 - 1) * spread;
}

function createStar(): Star {
  return {
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    x: randomOffset(),
    y: randomOffset(),
    depth: NEAR + Math.random() * (FAR - NEAR),
    glow: 0,
  };
}

/** Lets a star come out of the middle of the galaxy. */
function sendThroughMiddle(star: Star) {
  star.x = randomOffset(WARP_SPREAD);
  star.y = randomOffset(WARP_SPREAD);
  star.depth = FAR + Math.random() * WARP_GAP;
  star.glow = 0;
}

/** Stars flying towards the viewer. */
export class StarField {
  private readonly stars = Array.from({ length: STAR_COUNT }, createStar);

  private width = 0;
  private height = 0;
  private boost = 0;
  private warp = 0;
  private warpEnd = -Infinity;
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

  /** Flies along with the page, forwards or backwards. */
  scrollBy(pixels: number) {
    const boost = this.boost + pixels * SCROLL_BOOST;

    this.boost = Math.min(Math.max(boost, -MAX_BOOST), MAX_BOOST);
  }

  engageLightSpeed() {
    this.warp = 0;
    this.warpEnd = performance.now() + LIGHT_SPEED_DURATION;

    this.stars.forEach(sendThroughMiddle);
  }

  /** Puts stars exactly where they were in the galaxy, so they fly on from there. */
  takeStars(peeled: PeeledStar[]) {
    peeled.forEach(({ color, opacity, distance, x, y }, index) => {
      const star = this.stars[index];
      const depth = GALAXY_DISTANCE * (distance + Math.random() * TRAIL);
      const scale = depth / this.focalLength;

      star.color = color;
      star.x = x * scale;
      star.y = y * scale;
      star.depth = depth;
      star.glow = opacity;
    });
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

    this.moveStars(step);
    this.changeSpeed(step);
    this.draw();

    this.frame = requestAnimationFrame(this.animate);
  };

  private moveStars(step: number) {
    const distance = (CRUISE_SPEED + this.extraSpeed) * step;

    for (const star of this.stars) {
      star.depth -= distance;

      if (this.isWarping && !this.isOnScreen(this.project(star, star.depth))) {
        sendThroughMiddle(star);
      } else if (star.depth < NEAR) {
        this.replace(star, FAR - NEAR);
      } else if (distance < 0 && star.depth > FAR) {
        this.replace(star, NEAR - FAR);
      }
    }
  }

  private changeSpeed(step: number) {
    this.boost *= BOOST_LEFT ** step;

    if (this.isWarping) {
      this.warp = this.getDiveSpeed();
    } else {
      this.warp *= WARP_LEFT ** step;
    }
  }

  /** Builds up evenly, just like the dive in the shader. */
  private getDiveSpeed() {
    const start = this.warpEnd - LIGHT_SPEED_DURATION;
    const progress = (this.lastTime - start) / DIVE_DURATION;

    return WARP_SPEED * Math.min(Math.max(progress, 0), 1);
  }

  private get isWarping() {
    return this.lastTime < this.warpEnd;
  }

  private get extraSpeed() {
    return this.boost + this.warp;
  }

  /** Starts over at the other end. */
  private replace(star: Star, move: number) {
    star.x = randomOffset();
    star.y = randomOffset();
    star.glow = 0;
    star.depth += move;
  }

  private draw() {
    this.context.clearRect(0, 0, this.width, this.height);

    for (const star of this.stars) {
      this.drawStar(star);
    }
  }

  private drawStar(star: Star) {
    const length = STAR_RADIUS + Math.abs(this.extraSpeed) * STRETCH;
    const front = this.project(star, Math.max(star.depth - length, NEAR));
    const back = this.project(star, star.depth + length);

    if (!this.isOnScreen(back)) {
      return;
    }

    const diameter = (2 * STAR_RADIUS * this.focalLength) / star.depth;

    this.context.strokeStyle = star.color;
    this.context.globalAlpha = this.getOpacity(star);
    this.context.lineWidth = Math.min(
      Math.max(diameter, MIN_LINE_WIDTH),
      MAX_LINE_WIDTH,
    );
    this.drawLine(back, front);
  }

  private getOpacity({ depth, glow }: Star) {
    const opacity = 1 - (depth / FAR) * DISTANCE_FADE;
    const light = Math.min(Math.max(FAR - depth, 0) / LIGHT_UP_DISTANCE, 1);

    return Math.max(opacity * light, glow);
  }

  private drawLine(from: Point, to: Point) {
    this.context.beginPath();
    this.context.moveTo(from.x, from.y);
    this.context.lineTo(to.x, to.y);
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

  private isOnScreen({ x, y }: Point) {
    return x >= 0 && x <= this.width && y >= 0 && y <= this.height;
  }
}
