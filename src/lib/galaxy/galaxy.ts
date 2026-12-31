import { LIGHT_SPEED_DURATION } from "@/lib/light-speed";
import { Drift } from "./drift";
import { getAge } from "./escape";
import { setUpProgram, type Program } from "./program";
import { getShape, type Shape } from "./shape";
import { VALUES_PER_STAR } from "./stars";

const FRAME_MS = 1000 / 60;
const MAX_STEP = 3;
const MAX_PIXEL_RATIO = 2;

// Radians per 1/60 of a second
const CRUISE_SPIN = 0.0009;
const LIGHT_SPEED_SPIN = 0.03;

/** Far enough to fly through every star. */
const FULL_APPROACH = 1.2;

/** The logo as a galaxy that turns, flows with the pointer and throws stars at the viewer. */
export class Galaxy {
  private readonly drift: Drift;
  private readonly starCount: number;
  private readonly program: Program;

  private shape: Shape = { span: 0, flatness: 1 };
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
    this.drift = new Drift(stars);
    this.program = setUpProgram(gl, stars);
    this.program.uploadOffsets(this.drift.offsets);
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
  movePointer(clientX: number, clientY: number) {
    const { left, top, width, height } = this.canvas.getBoundingClientRect();

    this.drift.movePointer({
      x: clientX - left - width / 2,
      y: height / 2 - (clientY - top),
    });
  }

  releasePointer() {
    this.drift.releasePointer();
  }

  resize() {
    const { canvas, gl } = this;
    const { uniforms } = this.program;
    const { clientWidth: width, clientHeight: height } = canvas;
    const pixelRatio = Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO);

    this.shape = getShape(width, height);
    this.drift.resize(width, height);

    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uniforms.view, width, height);
    gl.uniform1f(uniforms.pixelRatio, pixelRatio);
    gl.uniform1f(uniforms.span, this.shape.span);
    gl.uniform1f(uniforms.flatness, this.shape.flatness);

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
    this.flow(step);
    this.draw(speedUp * FULL_APPROACH);

    this.frame = requestAnimationFrame(this.animate);
  };

  private flow(step: number) {
    const hasMoved = this.drift.update(step, this.angle, this.shape);

    if (hasMoved) {
      this.program.uploadOffsets(this.drift.offsets);
    }
  }

  /** From 0 when it's cruising to 1 when it's flown past. */
  private getLightSpeedProgress(time: number) {
    if (this.lightSpeedStart === null) {
      return 0;
    }

    const progress = (time - this.lightSpeedStart) / LIGHT_SPEED_DURATION;

    return Math.min(Math.max(progress, 0), 1);
  }

  private draw(approach: number) {
    const { gl } = this;
    const { uniforms } = this.program;

    gl.uniform1f(uniforms.angle, this.angle);
    gl.uniform1f(uniforms.approach, approach);
    gl.uniform1f(uniforms.age, getAge(this.lastTime));
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, this.starCount);
  }
}
