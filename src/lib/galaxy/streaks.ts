import {
  BufferAttribute,
  DoubleSide,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  InstancedInterleavedBuffer,
  InterleavedBufferAttribute,
  MathUtils,
  Mesh,
  type ShaderMaterial,
} from "three";
import { VALUES_PER_OFFSET } from "./drift";
import { STREAK_FRAGMENT_SHADER, STREAK_VERTEX_SHADER } from "./shaders";
import { createStarMaterial, type GalaxyUniforms } from "./star-material";
import { VALUES_PER_STAR } from "./stars";

/** Lines are a lot more work than dots, so on the way in most stars only show up once they land. */
const ARRIVAL_SHARE = 0.15;

// Lines also take more room, so at light speed fewer and fewer are left
const LAST_SHARE = 0.06;
const THINNING_TIME = 0.4;

// A rectangle, made of two triangles
const CORNERS = new Float32Array([-1, 0, 1, 0, 1, 1, -1, 1]);
const TRIANGLES = [0, 1, 2, 0, 2, 3];

function createGeometry(
  stars: Float32Array,
  offsets: InstancedBufferAttribute,
) {
  const buffer = new InstancedInterleavedBuffer(stars, VALUES_PER_STAR);
  const geometry = new InstancedBufferGeometry();

  geometry
    .setIndex(TRIANGLES)
    .setAttribute("corner", new BufferAttribute(CORNERS, 2))
    .setAttribute("position", new InterleavedBufferAttribute(buffer, 3, 0))
    .setAttribute("color", new InterleavedBufferAttribute(buffer, 3, 3))
    .setAttribute("brightness", new InterleavedBufferAttribute(buffer, 1, 6))
    .setAttribute("offset", offsets);

  return geometry;
}

/** The light that the galaxy's own stars leave behind on the way in, and at light speed. */
export class Streaks extends Mesh<InstancedBufferGeometry, ShaderMaterial> {
  private readonly offsets: InstancedBufferAttribute;
  private readonly starCount: number;

  constructor(
    stars: Float32Array,
    offsetValues: Float32Array,
    uniforms: GalaxyUniforms,
  ) {
    const offsets = new InstancedBufferAttribute(
      offsetValues,
      VALUES_PER_OFFSET,
    );

    super(
      createGeometry(stars, offsets),
      createStarMaterial({
        uniforms: { ...uniforms },
        vertexShader: STREAK_VERTEX_SHADER,
        fragmentShader: STREAK_FRAGMENT_SHADER,
        side: DoubleSide,
      }),
    );

    this.offsets = offsets;
    this.starCount = stars.length / VALUES_PER_STAR;
    this.frustumCulled = false;
    this.visible = false;
  }

  /** Shows as many as the moment needs. Both go from 0 to 1. */
  update(arrival: number, lightSpeed: number) {
    const firstShare = arrival < 1 ? ARRIVAL_SHARE : 1;
    const thinning = MathUtils.smoothstep(lightSpeed, 0, THINNING_TIME);
    const share = MathUtils.lerp(firstShare, LAST_SHARE, thinning);

    this.visible = arrival < 1 || lightSpeed > 0;

    // The stars are in a random order, so the first ones come from all over the galaxy
    this.geometry.instanceCount = Math.round(this.starCount * share);
  }

  /** Keeps the streaks on the stars that the pointer moves. */
  followOffsets() {
    this.offsets.needsUpdate = true;
  }

  dispose() {
    this.geometry.dispose();
    this.material.dispose();
  }
}
