import {
  BufferAttribute,
  BufferGeometry,
  InterleavedBuffer,
  InterleavedBufferAttribute,
  Points,
  type ShaderMaterial,
} from "three";
import { LIGHT_SPEED_DURATION, type PeeledStar } from "@/lib/light-speed";
import { Drift, VALUES_PER_OFFSET } from "./drift";
import { getAge } from "./escape";
import { peelStars } from "./peel";
import { STAR_FRAGMENT_SHADER, STAR_VERTEX_SHADER } from "./shaders";
import { getShape, type Shape } from "./shape";
import {
  createStarMaterial,
  createUniforms,
  type GalaxyUniforms,
} from "./star-material";
import { VALUES_PER_STAR } from "./stars";
import { Streaks } from "./streaks";

const FRAMES_PER_SECOND = 60;
const MAX_STEP = 3;

// Radians per 1/60 of a second
const CRUISE_SPIN = 0.0009;

// At light speed it builds up, then eases off again. With much more, it's dizzying
const LIGHT_SPEED_SPIN = 0.036;

/** How long the galaxy takes to come together, in milliseconds. */
const ARRIVAL_DURATION = 1800;

function createGeometry(stars: Float32Array, offsets: BufferAttribute) {
  const buffer = new InterleavedBuffer(stars, VALUES_PER_STAR);

  return new BufferGeometry()
    .setAttribute("position", new InterleavedBufferAttribute(buffer, 3, 0))
    .setAttribute("color", new InterleavedBufferAttribute(buffer, 3, 3))
    .setAttribute("brightness", new InterleavedBufferAttribute(buffer, 1, 6))
    .setAttribute("offset", offsets);
}

interface GalaxyOptions {
  /** Whether to skip the way in. */
  hasArrived: boolean;
}

/** The logo as a galaxy that turns, flows with the pointer and throws stars at the viewer. */
export class Galaxy extends Points<BufferGeometry, ShaderMaterial> {
  private readonly drift: Drift;
  private readonly uniforms: GalaxyUniforms;
  private readonly streaks: Streaks;
  private readonly offsets: BufferAttribute;
  private shape: Shape = { span: 0, flatness: 1 };
  private arrivalStart: number | null = null;
  private lightSpeedStart: number | null = null;

  constructor(
    private readonly stars: Float32Array,
    private readonly options: GalaxyOptions,
  ) {
    const drift = new Drift(stars);
    const offsets = new BufferAttribute(drift.offsets, VALUES_PER_OFFSET);

    const uniforms = createUniforms();

    super(
      createGeometry(stars, offsets),
      createStarMaterial({
        uniforms: { ...uniforms },
        vertexShader: STAR_VERTEX_SHADER,
        fragmentShader: STAR_FRAGMENT_SHADER,
      }),
    );

    this.drift = drift;
    this.uniforms = uniforms;
    this.streaks = new Streaks(stars, drift.offsets, uniforms);
    this.add(this.streaks);
    this.offsets = offsets;

    // The shader places the stars, so three.js can't tell what's on screen
    this.frustumCulled = false;
  }

  resize(width: number, height: number, pixelRatio: number) {
    const { uniforms } = this;

    this.shape = getShape(width, height);
    this.drift.resize(width, height);

    uniforms.view.value.set(width, height);
    uniforms.pixelRatio.value = pixelRatio;
    uniforms.span.value = this.shape.span;
    uniforms.flatness.value = this.shape.flatness;
  }

  /** Takes stars out of the galaxy. There are none until it's all there. */
  peel(count: number): PeeledStar[] {
    const { stars, uniforms, shape } = this;

    if (uniforms.arrival.value < 1) {
      return [];
    }

    this.geometry.setDrawRange(0, stars.length / VALUES_PER_STAR - count);

    return peelStars(count, {
      stars,
      offsets: this.drift.offsets,
      shape,
      angle: uniforms.angle.value,
      age: uniforms.age.value,
    });
  }

  engageLightSpeed() {
    this.lightSpeedStart = performance.now();
    this.streaks.followOffsets();
  }

  /** Takes a point in pixels, from the middle of the screen and up. */
  movePointer(x: number, y: number) {
    this.drift.movePointer({ x, y });
  }

  releasePointer() {
    this.drift.releasePointer();
  }

  /** Moves everything on by this many seconds. */
  update(seconds: number) {
    const { uniforms } = this;
    const step = Math.min(seconds * FRAMES_PER_SECOND, MAX_STEP);
    const now = performance.now();
    const lightSpeed = this.getLightSpeedProgress(now);
    const extraSpin = LIGHT_SPEED_SPIN * lightSpeed * (1 - lightSpeed);

    uniforms.angle.value += (CRUISE_SPIN + extraSpin) * step;
    uniforms.lightSpeed.value = lightSpeed;
    uniforms.arrival.value = this.getArrivalProgress(now);
    this.streaks.visible = uniforms.arrival.value < 1 || lightSpeed > 0;
    uniforms.age.value = getAge(now);

    if (this.drift.update(step, uniforms.angle.value, this.shape)) {
      this.offsets.needsUpdate = true;
      this.streaks.followOffsets();
    }
  }

  dispose() {
    this.geometry.dispose();
    this.material.dispose();
    this.streaks.dispose();
  }

  /** From 0 on the first frame to 1 when every star is in its place. */
  private getArrivalProgress(now: number) {
    if (this.options.hasArrived) {
      return 1;
    }

    this.arrivalStart ??= now;

    return Math.min((now - this.arrivalStart) / ARRIVAL_DURATION, 1);
  }

  /** From 0 when it's cruising to 1 when the next page opens. */
  private getLightSpeedProgress(now: number) {
    if (this.lightSpeedStart === null) {
      return 0;
    }

    return Math.min((now - this.lightSpeedStart) / LIGHT_SPEED_DURATION, 1);
  }
}
