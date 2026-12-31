import { getShape } from "@/lib/galaxy/shape";
import { linkProgram, loadAttributes } from "@/lib/webgl";
import { FRAGMENT_SHADER, VERTEX_SHADER } from "./shaders";
import { ATTRIBUTES, createSpecks } from "./specks";

const MAX_PIXEL_RATIO = 2;

/** Turns the text and the button into stars that flow into the galaxy. */
export class Stardust {
  private readonly pointCount: number;
  private readonly progress: WebGLUniformLocation | null;
  private readonly isLine: WebGLUniformLocation | null;
  private startTime: number | null = null;
  private frame = 0;

  constructor(
    canvas: HTMLCanvasElement,
    private readonly gl: WebGLRenderingContext,
    texts: Element[],
    button: Element,
    private readonly duration: number,
  ) {
    const { clientWidth: width, clientHeight: height } = canvas;
    const pixelRatio = Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO);
    const program = linkProgram(gl, VERTEX_SHADER, FRAGMENT_SHADER);
    const find = (name: string) => gl.getUniformLocation(program, name);
    const { points, pointCount } = createSpecks(texts, button);
    const { left, top, width: buttonWidth } = button.getBoundingClientRect();
    const unit = Math.max(...texts.map((text) => text.clientWidth)) / 2;

    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(program);
    loadAttributes(gl, program, ATTRIBUTES, points);

    // Overlapping stars add up and glow
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);

    gl.uniform2f(find("view"), width, height);
    gl.uniform1f(find("pixelRatio"), pixelRatio);
    gl.uniform1f(find("unit"), unit);
    gl.uniform1f(find("flatness"), getShape(width, height).flatness);
    gl.uniform2f(
      find("origin"),
      (left + buttonWidth / 2 - width / 2) / unit,
      (height / 2 - top) / unit,
    );

    this.pointCount = pointCount;
    this.progress = find("progress");
    this.isLine = find("isLine");
    this.draw(0);
  }

  start() {
    this.frame = requestAnimationFrame(this.animate);
  }

  stop() {
    cancelAnimationFrame(this.frame);
  }

  private readonly animate = (time: number) => {
    this.startTime ??= time;

    const progress = Math.min((time - this.startTime) / this.duration, 1);

    this.draw(progress);

    if (progress < 1) {
      this.frame = requestAnimationFrame(this.animate);
    }
  };

  private draw(progress: number) {
    const { gl } = this;

    gl.uniform1f(this.progress, progress);
    gl.clear(gl.COLOR_BUFFER_BIT);
    this.drawPoints(gl.LINES);
    this.drawPoints(gl.POINTS);
  }

  private drawPoints(mode: number) {
    const { gl } = this;

    gl.uniform1f(this.isLine, mode === gl.LINES ? 1 : 0);
    gl.drawArrays(mode, 0, this.pointCount);
  }
}
