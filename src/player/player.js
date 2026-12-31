// First-person body: a floor-level rig (position + yaw) carrying the camera
// (pitch). Desktop, touch and VR all drive the same rig, so collision and
// hall detection work identically everywhere.
import * as THREE from 'three';
import { pushCircle } from '../world/geom.js';

export const EYE_HEIGHT = 1.65;

export class Player {
  constructor(camera, museum) {
    this.museum = museum;
    this.camera = camera;
    this.rig = new THREE.Group();
    this.rig.add(camera);
    camera.position.set(0, EYE_HEIGHT, 0);
    this.yaw = 0;
    this.pitch = 0;
    this.radius = 0.3;
    this.vel = new THREE.Vector2();
    this.bobPhase = 0;
    this.stepAcc = 0;
    this.onStep = null;
    this.xr = false;
    this.seated = null;
  }

  place(x, z, yaw = 0, level = 0) {
    this.rig.position.set(x, level, z);
    this.yaw = yaw; this.pitch = 0;
    this.applyLook();
  }

  sit(seat) {
    if (this.seated) return;
    const { x, y, z } = this.rig.position;
    this.seated = { x, level: y, z, yaw: this.yaw, pitch: this.pitch };
    this.vel.set(0, 0);
    this.place(seat.x, seat.z, seat.yaw, seat.level);
    this.look(0, -seat.pitch);
    // Keep the tracked headset free to move relative to the seated pose.
    if (this.xr) this.rig.position.y += 1.19 - this.camera.position.y;
    else this.camera.position.y = 1.19;
  }

  stand() {
    const pose = this.seated;
    if (!pose) return;
    this.seated = null;
    this.place(pose.x, pose.z, pose.yaw, pose.level);
    this.look(0, -pose.pitch);
    if (!this.xr) this.camera.position.y = EYE_HEIGHT;
  }

  look(dx, dy) {
    this.yaw -= dx;
    this.pitch = THREE.MathUtils.clamp(this.pitch - dy, -1.45, 1.45);
    this.applyLook();
  }

  applyLook() {
    this.rig.rotation.y = this.yaw;
    if (!this.xr) this.camera.rotation.set(this.pitch, 0, 0, 'YXZ');
  }

  // input: {x: strafe -1..1, z: forward -1..1}; heading: yaw to move relative to.
  update(dt, input, run = false, heading = this.yaw) {
    if (this.seated) {
      if (input.x || input.z) this.stand();
      return;
    }
    const speed = run ? 4.2 : 2.2;
    const sin = Math.sin(heading), cos = Math.cos(heading);
    // forward is -Z at yaw 0
    const tx = (input.x * cos - input.z * sin) * speed;
    const tz = (-input.x * sin - input.z * cos) * speed;
    const k = 1 - Math.exp(-dt * 10);
    this.vel.x += (tx - this.vel.x) * k;
    this.vel.y += (tz - this.vel.y) * k;
    const moving = this.vel.lengthSq() > 0.02;
    if (moving) this.move(this.vel.x * dt, this.vel.y * dt);

    // gentle head bob + footsteps (desktop only; XR heads bob on their own)
    const v = this.vel.length();
    if (!this.xr) {
      this.bobPhase += dt * v * 2.6;
      this.camera.position.y = this.reduceMotion ? EYE_HEIGHT : EYE_HEIGHT + Math.sin(this.bobPhase * 2) * 0.009 * Math.min(1, v / 2);
    }
    this.stepAcc += v * dt;
    const stride = run ? 0.95 : 0.75;
    if (this.stepAcc > stride) { this.stepAcc = 0; this.onStep?.(v); }
  }

  move(dx, dz) {
    const p = this.rig.position;
    let x = p.x + dx, z = p.z + dz;
    const r = this.radius;
    // Resolve both oriented walls and curved pedestal edges.
    for (let it = 0; it < 3; it++) {
      let hit = false;
      for (const c of this.museum.solids(p.y)) {
        const out = pushCircle(c, x, z, r);
        if (out) { x = out[0]; z = out[1]; hit = true; }
      }
      if (!hit) break;
    }
    p.x = x; p.z = z;
  }

  // World-space eye position and look direction.
  eye(out = new THREE.Vector3()) { return this.camera.getWorldPosition(out); }
  dir(out = new THREE.Vector3()) { return this.camera.getWorldDirection(out); }
}
