import { LIGHT_SPEED_DURATION } from "@/lib/light-speed";
import { setUpProgram, type Uniforms } from "./program";
import { VALUES_PER_STAR } from "./stars";
import { Wakes } from "./wakes";

const FRAME_MS = 1000 / 60;
const MAX_STEP = 3;
const MAX_PIXEL_RATIO = 2;

// Radians per 1/60 of a second
const CRUISE_SPIN = 0.0009;
const LIGHT_SPEED_SPIN = 0.03;

/** Far enough to fly through every star. */
const FULL_APPROACH = 1.2;

// Wide screens see it tilted. Phones see it from above, so it fills the height
const WIDE = { span: 0.76, flatness: 0.62 };
const NARROW = { span: 1.3, flatness: 1 };
const NARROW_WIDTH = 640;
const MAX_HEIGHT_USED = 0.92;

/** The logo as a galaxy that turns, scatters under the pointer and rushes past. */
export class Galaxy {
  private readonly wakes = new Wakes();
  private readonly starCount: number;
  private readonly uniforms: Uniforms;

  private angle = 0;
  private lightSpeedStart: number | null = null;
  private lastTime = 0;
  private frame = 0;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly gl: WebGLRenderingContext,
    stars: Float32Array<ArrayBuffer>,
  ) {
    this.starCount = stars.length / VALUES_PER_STAR;
    this.uniforms = setUpProgram(gl, stars);
    this.resize();
  }

  start() {
    this.stop();
    this.lastTime = performance.now();
    this.frame = requestAnimationFrame(this.animate);
  }

  stop() {
    cancelAnimationFrame(this.frame);
  }

  engageLightSpeed() {
    this.lightSpeedStart = performance.now();
  }

  /** Takes a point on the screen, in pixels. */
  touch(clientX: number, clientY: number) {
    const { left, top, width, height } = this.canvas.getBoundingClientRect();

    this.wakes.moveTo({
      x: clientX - left - width / 2,
      y: height / 2 - (clientY - top),
    });
  }

  release() {
    this.wakes.release();
  }

  resize() {
    const { canvas, gl, uniforms } = this;
    const { clientWidth: width, clientHeight: height } = canvas;
    const pixelRatio = Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO);
    const shape = width < NARROW_WIDTH ? NARROW : WIDE;
    const tallestSpan = (height * MAX_HEIGHT_USED) / shape.flatness;

    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uniforms.view, width, height);
    gl.uniform1f(uniforms.pixelRatio, pixelRatio);
    gl.uniform1f(uniforms.span, Math.min(width * shape.span, tallestSpan));
    gl.uniform1f(uniforms.flatness, shape.flatness);

    this.draw(0);
  }

  private readonly animate = (time: number) => {
    // The same speed on every screen, with no jump after a background tab
    const elapsed = Math.max(time - this.lastTime, 0) / FRAME_MS;
    const step = Math.min(elapsed, MAX_STEP);
    const progress = this.getLightSpeedProgress(time);
    const speedUp = progress ** 2;

    this.lastTime = time;
    this.angle += (CRUISE_SPIN + LIGHT_SPEED_SPIN * speedUp) * step;
    this.wakes.update(step);
    this.draw(speedUp * FULL_APPROACH);

    this.frame = requestAnimationFrame(this.animate);
  };

  /** From 0 when it's cruising to 1 when it's flown past. */
  private getLightSpeedProgress(time: number) {
    if (this.lightSpeedStart === null) {
      return 0;
    }

    const progress = (time - this.lightSpeedStart) / LIGHT_SPEED_DURATION;

    return Math.min(Math.max(progress, 0), 1);
  }

  private draw(approach: number) {
    const { gl, uniforms } = this;

    gl.uniform1f(uniforms.angle, this.angle);
    gl.uniform1f(uniforms.approach, approach);
    gl.uniform3fv(uniforms.wakes, this.wakes.values);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, this.starCount);
  }
}
