import {
  BufferAttribute,
  BufferGeometry,
  CustomBlending,
  InterleavedBuffer,
  InterleavedBufferAttribute,
  OneFactor,
  Points,
  ShaderMaterial,
  Vector2,
} from "three";
import { LIGHT_SPEED_DURATION } from "@/lib/light-speed";
import { Drift, VALUES_PER_OFFSET } from "./drift";
import { getAge } from "./escape";
import { FRAGMENT_SHADER, VERTEX_SHADER } from "./shaders";
import { getShape, type Shape } from "./shape";
import { VALUES_PER_STAR } from "./stars";

const FRAMES_PER_SECOND = 60;
const MAX_STEP = 3;

// Radians per 1/60 of a second
const CRUISE_SPIN = 0.0009;
const LIGHT_SPEED_SPIN = 0.03;

/** Far enough to fly through every star. */
const FULL_APPROACH = 1.2;

function createGeometry(stars: Float32Array, offsets: BufferAttribute) {
  const buffer = new InterleavedBuffer(stars, VALUES_PER_STAR);

  return new BufferGeometry()
    .setAttribute("position", new InterleavedBufferAttribute(buffer, 3, 0))
    .setAttribute("color", new InterleavedBufferAttribute(buffer, 3, 3))
    .setAttribute("brightness", new InterleavedBufferAttribute(buffer, 1, 6))
    .setAttribute("offset", offsets);
}

function createMaterial() {
  return new ShaderMaterial({
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    uniforms: {
      view: { value: new Vector2() },
      pixelRatio: { value: 1 },
      span: { value: 0 },
      flatness: { value: 1 },
      angle: { value: 0 },
      approach: { value: 0 },
      age: { value: 0 },
    },
    // Overlapping stars add up and glow
    blending: CustomBlending,
    blendSrc: OneFactor,
    blendDst: OneFactor,
    transparent: true,
    depthTest: false,
  });
}

/** The logo as a galaxy that turns, flows with the pointer and throws stars at the viewer. */
export class Galaxy extends Points<BufferGeometry, ShaderMaterial> {
  private readonly drift: Drift;
  private readonly offsets: BufferAttribute;
  private shape: Shape = { span: 0, flatness: 1 };
  private lightSpeedStart: number | null = null;

  constructor(stars: Float32Array) {
    const drift = new Drift(stars);
    const offsets = new BufferAttribute(drift.offsets, VALUES_PER_OFFSET);

    super(createGeometry(stars, offsets), createMaterial());

    this.drift = drift;
    this.offsets = offsets;

    // The shader places the stars, so three.js can't tell what's on screen
    this.frustumCulled = false;
  }

  resize(width: number, height: number, pixelRatio: number) {
    const { uniforms } = this.material;

    this.shape = getShape(width, height);
    this.drift.resize(width, height);

    uniforms.view.value.set(width, height);
    uniforms.pixelRatio.value = pixelRatio;
    uniforms.span.value = this.shape.span;
    uniforms.flatness.value = this.shape.flatness;
  }

  engageLightSpeed() {
    this.lightSpeedStart = performance.now();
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
    const { uniforms } = this.material;
    const step = Math.min(seconds * FRAMES_PER_SECOND, MAX_STEP);
    const now = performance.now();
    const speedUp = this.getLightSpeedProgress(now) ** 2;

    uniforms.angle.value += (CRUISE_SPIN + LIGHT_SPEED_SPIN * speedUp) * step;
    uniforms.approach.value = speedUp * FULL_APPROACH;
    uniforms.age.value = getAge(now);

    if (this.drift.update(step, uniforms.angle.value, this.shape)) {
      this.offsets.needsUpdate = true;
    }
  }

  dispose() {
    this.geometry.dispose();
    this.material.dispose();
  }

  /** From 0 when it's cruising to 1 when it's flown past. */
  private getLightSpeedProgress(now: number) {
    if (this.lightSpeedStart === null) {
      return 0;
    }

    return Math.min((now - this.lightSpeedStart) / LIGHT_SPEED_DURATION, 1);
  }
}
