import {
  CustomBlending,
  OneFactor,
  ShaderMaterial,
  Vector2,
  type ShaderMaterialParameters,
} from "three";

/** What the shaders know about the galaxy. The stars and their streaks share it. */
export function createUniforms() {
  return {
    view: { value: new Vector2() },
    pixelRatio: { value: 1 },
    span: { value: 0 },
    flatness: { value: 1 },
    angle: { value: 0 },
    approach: { value: 0 },
    arrival: { value: 0 },
    age: { value: 0 },
    lightSpeed: { value: 0 },
  };
}

export type GalaxyUniforms = ReturnType<typeof createUniforms>;

/** Light on a dark sky, so anything that overlaps adds up and glows. */
export function createStarMaterial(shaders: ShaderMaterialParameters) {
  return new ShaderMaterial({
    ...shaders,
    blending: CustomBlending,
    blendSrc: OneFactor,
    blendDst: OneFactor,
    transparent: true,
    depthTest: false,
  });
}
