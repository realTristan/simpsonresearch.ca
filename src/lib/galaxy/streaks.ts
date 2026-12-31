import {
  BufferAttribute,
  DoubleSide,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  InstancedInterleavedBuffer,
  InterleavedBufferAttribute,
  Mesh,
  type ShaderMaterial,
} from "three";
import { VALUES_PER_OFFSET } from "./drift";
import { STREAK_FRAGMENT_SHADER, STREAK_VERTEX_SHADER } from "./shaders";
import { createStarMaterial, type GalaxyUniforms } from "./star-material";
import { VALUES_PER_STAR } from "./stars";

/** The share of stars that leave a streak, if they fly. With more, the screen turns white. */
const STREAK_SHARE = 0.08;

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

  // The stars are in a random order, so the first ones come from all over the galaxy
  geometry.instanceCount = Math.round(buffer.count * STREAK_SHARE);

  return geometry;
}

/** The light that the galaxy's own stars leave behind at light speed. */
export class Streaks extends Mesh<InstancedBufferGeometry, ShaderMaterial> {
  private readonly offsets: InstancedBufferAttribute;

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
    this.frustumCulled = false;
    this.visible = false;
  }

  /** Starts at the stars' latest places. */
  show() {
    this.offsets.needsUpdate = true;
    this.visible = true;
  }

  followOffsets() {
    if (this.visible) {
      this.offsets.needsUpdate = true;
    }
  }

  dispose() {
    this.geometry.dispose();
    this.material.dispose();
  }
}
