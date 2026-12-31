// Floor reflections of light. The decks are polished, so every strip of light is mirrored
// in them, softened by their roughness. This is a second, cheap render through a camera
// mirrored in the deck plane, at half the screen's resolution: first the building
// as depth only (so walls still hide what they should), then only the light strips. The
// deck materials sample the result (see reflectiveFloor). Flat screens only: in VR the
// floors keep their baked light.
import * as THREE from 'three';

export const LAYER_GLOW = 1, LAYER_OCCLUDER = 2;

export const REFLECT = {
  texture: { value: null },
  matrix: { value: new THREE.Matrix4() },
  strength: { value: 0 },
};

// Let a floor material pick up the reflections (k scales their strength, lod their blur).
export function reflectiveFloor(mat, k = 1, lod = 2.0) {
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => {
    prev?.call(mat, sh, r);
    sh.uniforms.tReflect = REFLECT.texture;
    sh.uniforms.uReflectMatrix = REFLECT.matrix;
    sh.uniforms.uReflect = REFLECT.strength;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform mat4 uReflectMatrix;\nvarying vec4 vReflUv;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvReflUv = uReflectMatrix * modelMatrix * vec4(transformed, 1.0);');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D tReflect;\nuniform float uReflect;\nvarying vec4 vReflUv;')
      .replace('#include <aomap_fragment>', `#include <aomap_fragment>
        if (uReflect > 0.0) {
          vec2 ruv = vReflUv.xy / vReflUv.w;
          #ifdef USE_NORMALMAP_TANGENTSPACE
            ruv += mapN.xy * 0.006;
          #endif
          float fres = 0.18 + 0.82 * pow(1.0 - saturate(dot(geometryNormal, geometryViewDir)), 3.0);
          // a soft disc of taps, stretched vertically: a polished floor smears light into streaks
          const vec2 taps[8] = vec2[](
            vec2(-0.326, -0.406), vec2(-0.840, -0.074), vec2(-0.696, 0.457), vec2(-0.203, 0.621),
            vec2(0.962, -0.195), vec2(0.473, -0.480), vec2(0.519, 0.767), vec2(0.185, -0.893));
          vec3 refl = textureLod(tReflect, ruv, ${lod.toFixed(2)}).rgb;
          for (int i = 0; i < 8; i++) refl += textureLod(tReflect, ruv + taps[i] * vec2(0.008, 0.022), ${lod.toFixed(2)}).rgb;
          reflectedLight.indirectSpecular += refl / 9.0 * fres * uReflect * ${k.toFixed(3)};
        }`);
  };
  mat.customProgramCacheKey = () => `reflectiveFloor:${k}:${lod}`;
  return mat;
}

export class FloorReflections {
  constructor(renderer, scene) {
    this.renderer = renderer;
    this.scene = scene;
    this.rt = new THREE.WebGLRenderTarget(2, 2, {
      type: THREE.HalfFloatType, generateMipmaps: true,
      minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter,
    });
    REFLECT.texture.value = this.rt.texture;
    this.cam = new THREE.PerspectiveCamera();
    this.depthOnly = new THREE.MeshBasicMaterial({ colorWrite: false });
    this.enabled = true;
    this.lastWorld = new THREE.Matrix4();
    this.lastProjection = new THREE.Matrix4();
    this.lastUpdate = -Infinity;
    this._v = { pos: new THREE.Vector3(), look: new THREE.Vector3(), rot: new THREE.Matrix4(), plane: new THREE.Plane(), q: new THREE.Vector4(), clip: new THREE.Vector4() };
  }

  setSize(w, h) {
    this.suspend();
    this.rt.setSize(Math.max(2, Math.round(w / 2)), Math.max(2, Math.round(h / 2)));
  }

  suspend() {
    REFLECT.strength.value = 0;
    this.lastUpdate = -Infinity;
  }

  render(camera, strength) {
    const { renderer, scene, cam } = this, v = this._v;
    if (!this.enabled || renderer.xr.isPresenting) return this.suspend();
    camera.updateMatrixWorld();
    // Reproject immediately while walking, turning or zooming. At rest only
    // animated lights change the soft reflection, so reuse it between pulses.
    const now = performance.now();
    if (now - this.lastUpdate < 100 && this.lastWorld.equals(camera.matrixWorld) &&
        this.lastProjection.equals(camera.projectionMatrix)) return;
    v.pos.setFromMatrixPosition(camera.matrixWorld);
    if (v.pos.y <= 0.01) return this.suspend();
    this.lastWorld.copy(camera.matrixWorld);
    this.lastProjection.copy(camera.projectionMatrix);
    this.lastUpdate = now;
    // the camera mirrored in y = 0
    v.rot.extractRotation(camera.matrixWorld);
    v.look.set(0, 0, -1).applyMatrix4(v.rot).add(v.pos);
    cam.position.set(v.pos.x, -v.pos.y, v.pos.z);
    cam.up.set(0, 1, 0).applyMatrix4(v.rot);
    cam.up.y *= -1;
    cam.lookAt(v.look.x, -v.look.y, v.look.z);
    cam.near = camera.near; cam.far = camera.far;
    cam.updateMatrixWorld();
    cam.projectionMatrix.copy(camera.projectionMatrix);
    // texture matrix: world -> the mirror image's uv
    REFLECT.matrix.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
      .multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
    // oblique near plane on the deck, so nothing below it is drawn
    v.plane.setComponents(0, 1, 0, 0).applyMatrix4(cam.matrixWorldInverse);
    v.clip.set(v.plane.normal.x, v.plane.normal.y, v.plane.normal.z, v.plane.constant);
    const e = cam.projectionMatrix.elements;
    v.q.set((Math.sign(v.clip.x) + e[8]) / e[0], (Math.sign(v.clip.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]);
    v.clip.multiplyScalar(2 / v.clip.dot(v.q));
    e[2] = v.clip.x; e[6] = v.clip.y; e[10] = v.clip.z + 1 - 0.003; e[14] = v.clip.w;

    const prevTarget = renderer.getRenderTarget(), prevAuto = renderer.autoClear;
    const shadows = renderer.shadowMap.autoUpdate;
    renderer.shadowMap.autoUpdate = false; // the depth and strip passes need no shadows
    const prevBg = scene.background, prevOverride = scene.overrideMaterial, prevAutoMat = scene.matrixWorldAutoUpdate;
    scene.background = null;
    scene.matrixWorldAutoUpdate = false; // the main render updates them; last frame's are close enough
    renderer.setRenderTarget(this.rt);
    renderer.setClearColor(0x000000, 1);
    renderer.clear();
    renderer.autoClear = false;
    // the building, depth only
    cam.layers.set(LAYER_OCCLUDER);
    scene.overrideMaterial = this.depthOnly;
    renderer.render(scene, cam);
    // then the light
    scene.overrideMaterial = prevOverride;
    cam.layers.set(LAYER_GLOW);
    renderer.render(scene, cam);
    renderer.autoClear = prevAuto;
    renderer.shadowMap.autoUpdate = shadows;
    renderer.setRenderTarget(prevTarget);
    scene.background = prevBg;
    scene.matrixWorldAutoUpdate = prevAutoMat;
    REFLECT.strength.value = strength;
  }
}

// After batching: light strips join the glow layer, the building's opaque batches the
// occluder layer.
export function assignReflectionLayers(root) {
  const lum = (c) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
  root.traverse((o) => {
    if (!o.isMesh || Array.isArray(o.material)) return;
    const m = o.material;
    if (m.userData.reflectStrip || (m.isMeshBasicMaterial && !m.transparent && !m.map && lum(m.color) > 0.9 && !m.userData.noReflect)) o.layers.enable(LAYER_GLOW);
    else if (o.name === 'static-batch' && m.isMeshStandardMaterial && !m.transparent) o.layers.enable(LAYER_OCCLUDER);
  });
}
