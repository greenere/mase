// The curator's light: one soft spotlight that finds the exhibit you approach, fades up on
// it from above and in front, and lays a real shadow under it. As you walk on it fades
// out and finds the next one. One light, always present, so shaders never recompile.
import * as THREE from 'three';
import { graphics } from './quality.js';

// The shared depth shader can retain its last map uniform when the next
// caster has no map. Keep temporary inspection canvases out of that pass.
// Only cutouts need a colour map to determine their shadow silhouette.
function opaqueShadow(renderer, object, camera, shadowCamera, geometry, depth) {
  if (!depth.alphaTest && !depth.alphaHash) depth.map = null;
}

export class CuratorLight {
  constructor(scene, renderer) {
    renderer.shadowMap.enabled = !graphics.low;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    const s = new THREE.SpotLight(0xfff0dc, 0, 8, 0.36, 0.85, 1.3);
    s.castShadow = true;
    s.shadow.mapSize.setScalar(graphics.mobile ? 512 : 1024);
    s.shadow.bias = -0.0005;
    s.shadow.normalBias = 0.025;
    s.shadow.camera.near = 0.5;
    s.shadow.camera.far = 9;
    s.shadow.autoUpdate = false;
    this.shadowAge = 0;
    scene.add(s, s.target);
    this.light = s;
    this.current = null;
    this.level = 0; // 0..1
    this.peak = 11;
  }

  // Exhibits cast shadows and everything receives them; glows and glass do neither.
  static prepare(museum) {
    for (const h of museum.halls) {
      h.group.traverse((o) => {
        if (!o.isMesh || Array.isArray(o.material)) return;
        const m = o.material;
        const solid = m.isMeshStandardMaterial && !m.transparent;
        o.castShadow = solid;
        o.receiveShadow = solid;
        if (solid && m.map) o.onBeforeShadow = opaqueShadow;
      });
    }
    museum.root.traverse((o) => {
      if (o.isMesh && o.name === 'static-batch' && o.material.isMeshStandardMaterial && !o.material.transparent) o.receiveShadow = true;
    });
  }

  update(dt, eye, museum, looked) {
    // the exhibit to light: the one being looked at, else the nearest within reach
    let pick = looked && looked.center && looked.center.distanceTo(eye) < 5 ? looked : null;
    if (!pick) {
      let best = 4.2 * 4.2;
      for (const ex of museum.exhibits) {
        if (!ex.center) continue;
        if (Math.abs(ex.hall.level - eye.y) > 6) continue;
        const dx = ex.center.x - eye.x, dz = ex.center.z - eye.z, d = dx * dx + dz * dz;
        if (d < best) { best = d; pick = ex; }
      }
    }
    // From the threshold, light the centrepiece before the visitor approaches it.
    if (!pick) {
      const here = museum.hallAt(eye.x, eye.z, eye.y);
      if (here?.id === 'lobby') pick = museum.exhibits.find(ex => ex.id === 'statue');
      else if (here && !here.custom) {
        pick = museum.exhibits.find(e => e.hall === here && !e.wall && e.object.position.x === 0) || null;
      }
    }
    if (pick !== this.current) {
      // fade out, then move to the new one
      this.level = Math.max(0, this.level - dt * 3);
      if (this.level === 0) { this.current = pick; if (pick) this.aim(pick, eye); }
    } else if (pick) {
      this.level = Math.min(1, this.level + dt * 1.4);
    }
    const e = this.level * this.level * (3 - 2 * this.level);
    this.light.intensity = this.peak * e;
    // Removing a light makes WebGL compile another variant of every lit
    // material. Keep the light count stable and skip only the unused shadow pass.
    const shadow = this.light.shadow;
    this.shadowAge += dt;
    // The spot stays put once aimed. Refresh moving displays smoothly and
    // occasionally pick up changes from neighbouring cases on a static one.
    const interval = this.current?.update ? (graphics.mobile ? 1/30 : 0) : .25;
    if (!shadow.map || (e > .002 && this.shadowAge >= interval)) {
      shadow.needsUpdate = true;
      this.shadowAge = 0;
    }
  }

  aim(ex, eye) {
    this.light.shadow.needsUpdate = true;
    this.shadowAge = 0;
    const c = ex.center;
    const toEye = new THREE.Vector3(eye.x - c.x, 0, eye.z - c.z);
    if (toEye.lengthSq() < 1e-4) toEye.set(0, 0, 1);
    toEye.normalize();
    this.light.position.set(c.x + toEye.x * 1.3, Math.max(c.y + 2.9, ex.hall.level + 3.4), c.z + toEye.z * 1.3);
    this.light.target.position.set(c.x, Math.max(0.2, c.y - 0.15), c.z);
    this.light.target.updateMatrixWorld();
  }
}
