// The guide and reader share a walkable starting pose. Only the inspection
// camera is allowed to rise above eye height or move in for a closer look.
import * as THREE from 'three';
import { EYE_HEIGHT } from './player/player.js';
import { pushCircle, rayBox } from './world/geom.js';

const { clamp } = THREE.MathUtils;

// Keep the base in the room, but concentrate the reader on the object above
// a low plinth. Tall exhibits, wall panels and furniture use their full height.
function subject(ex) {
  const box = ex.localBox.clone();
  const { min, max } = box;
  if (ex.detail) {
    min.fromArray(ex.detail[0]);
    max.fromArray(ex.detail[1]);
  } else if (!ex.wall && !ex.sign && min.y < .1 && max.y > 1 && max.y < 1.9) {
    min.y = Math.min(.79, max.y * .56);
  }
  return box;
}

function points(ex, box, steps) {
  const samples = [];
  const { min, max } = box;
  for (let i = 0; i <= steps; i++) {
    for (let j = 0; j <= steps; j++) {
      const x = min.x + (max.x - min.x) * i / steps;
      const y = min.y + (max.y - min.y) * j / steps;
      for (const z of [min.z, max.z]) {
        samples.push(new THREE.Vector3(x, y, z).applyMatrix4(ex.object.matrixWorld));
      }
    }
  }
  return samples;
}

function obstacles(ex, museum, focus) {
  const blockers = museum.occluders.slice();
  for (const other of museum.targets) {
    if (other !== ex) blockers.push(other.hit);
    if (other.hall !== ex.hall && other.hitPlacard) blockers.push(other.hitPlacard);
  }
  return blockers.filter(b => Math.hypot(b.cx - focus.x, b.cz - focus.z) < b.br + ex.hit.br + 5);
}

export function viewingSpot(ex, { museum, player, findTarget }) {
  const box = subject(ex);
  const focus = box.getCenter(new THREE.Vector3()).applyMatrix4(ex.object.matrixWorld);
  const { x: width, y: height, z: depth } = box.getSize(new THREE.Vector3());
  const front = Math.atan2(ex.hit.s, ex.hit.c);
  const samples = points(ex, box, 4);
  const nearby = obstacles(ex, museum, focus);
  const ray = new THREE.Vector3();
  const step = clamp(1.25 + Math.max(width, height) * .6, 1.7, 3.8);
  let best, leastBlocked = Infinity;
  // Prefer a straight-on view, even if it means standing a little closer.
  for (const offset of [0, .16, -.16, .32, -.32, .55, -.55, .85, -.85, 1.2, -1.2]) {
    for (const distance of [step, step * .82, step * .65, step * .51, 1.05, 3.8]) {
      const yaw = front + offset;
      const r = depth / 2 + distance;
      const eye = new THREE.Vector3(focus.x + Math.sin(yaw) * r, ex.hall.level + EYE_HEIGHT, focus.z + Math.cos(yaw) * r);
      if (!ex.hall.contains(eye.x, eye.z) || museum.solids(ex.hall.level).some(b => pushCircle(b, eye.x, eye.z, player.radius + .1))) continue;
      if (findTarget(eye, ray.subVectors(focus, eye).normalize()) !== ex) continue;
      // A clear centre ray alone can leave a sign across the edge of a board.
      // Test a grid across both faces, including the corners.
      let blocked = 0;
      for (const p of samples) {
        const end = ray.subVectors(p, eye).length() - .01;
        ray.normalize();
        if (nearby.some(b => rayBox(b, eye, ray, end) >= 0)) blocked++;
        if (blocked >= leastBlocked) break;
      }
      if (blocked < leastBlocked) {
        best = { x: eye.x, z: eye.z, yaw, pitch: Math.atan2(focus.y - eye.y, r) };
        if (!blocked) return best;
        leastBlocked = blocked;
      }
    }
  }
  return best;
}

// Orbit the subject in its own gallery. A lectern has a narrow reading arc,
// front-facing hardware a wider one, and island exhibits have no yaw stops.
export class ArtifactOrbit {
  constructor(ex, spot, museum) {
    const box = subject(ex);
    this.hall = ex.hall;
    this.focus = box.getCenter(new THREE.Vector3()).applyMatrix4(ex.object.matrixWorld);
    this.start = new THREE.Vector3(spot.x, ex.hall.level + EYE_HEIGHT, spot.z);
    this.eye = this.start.clone();
    this.radius = this.start.distanceTo(this.focus);
    this.homeYaw = spot.yaw;
    this.homePitch = ex.wall && !ex.detail ? 0 : spot.pitch || 0;
    this.reset();
    this.fixed = ex.wall || ex.sign || ex.orbit === 'fixed';
    if (this.fixed) return;
    this.solids = museum.solids(ex.hall.level).filter(b =>
      Math.hypot(b.cx - this.focus.x, b.cz - this.focus.z) < b.br + this.radius + .2);
    this.blockers = obstacles(ex, museum, this.focus);
    this.samples = points(ex, box, 2);
    this.samples.push(this.focus);
    this.candidate = new THREE.Vector3();
    this.ray = new THREE.Vector3();
    const page = ex.orbit === 'page';
    const height = box.max.y - box.min.y;
    const tall = height > 2.5;
    // Flat objects inside cases are easier to read from above. Keep the walkable
    // pose for the guide, and check the elevated angle before adopting it.
    if (ex.caseCover && height < .28 && this.move(this.homeYaw, page ? -1.07 : -.79)) {
      this.homePitch = this.pitch;
      this.start.copy(this.eye);
      this.radius = this.eye.distanceTo(this.focus);
    }
    this.arc = ex.orbit === 'full' ? Infinity : page ? .35 : Math.PI / 3;
    this.minPitch = Math.max(-1.35, this.pitch - (page ? .18 : tall ? .95 : .55));
    const floor = (this.focus.y - ex.hall.level - .45) / this.radius;
    this.maxPitch = Math.min(this.pitch + (page ? .16 : .4), Math.asin(Math.min(1, floor)), tall ? .6 : 0);
  }

  reset() {
    this.eye.copy(this.start);
    this.yaw = this.homeYaw;
    this.pitch = this.homePitch;
  }

  clear(eye) {
    if (!this.hall.contains(eye.x, eye.z) ||
        eye.y > this.hall.level + (this.hall.ceilingH || 6) - .5 ||
        this.solids.some(b => pushCircle(b, eye.x, eye.z, .18))) return false;
    for (const p of this.samples) {
      const end = this.ray.subVectors(p, eye).length() - .01;
      this.ray.normalize();
      if (this.blockers.some(b => rayBox(b, eye, this.ray, end) >= 0)) return false;
    }
    return true;
  }

  move(yaw, pitch) {
    // Shorten the boom in tight aisles before stopping at a wall or a case.
    // The lens compensates for distance when fitting the new projection.
    for (let r = this.radius; r >= this.radius * .68; r -= .1) {
      const d = Math.cos(pitch) * r;
      this.candidate.set(Math.sin(yaw)*d, -Math.sin(pitch)*r, Math.cos(yaw)*d).add(this.focus);
      if (!this.clear(this.candidate)) continue;
      this.eye.copy(this.candidate);
      this.yaw = yaw;
      this.pitch = pitch;
      return true;
    }
    return false;
  }

  turn(dx, dy) {
    if (this.fixed) return;
    // Subdivide fast swipes so they cannot jump through a neighbouring case.
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / .05));
    for (let i = 0; i < n; i++) {
      const yaw = clamp(this.yaw + dx/n, this.homeYaw - this.arc, this.homeYaw + this.arc);
      const pitch = clamp(this.pitch + dy/n, this.minPitch, this.maxPitch);
      if (this.move(yaw, pitch)) continue;
      if (dx && dy && (this.move(yaw, this.pitch) || this.move(this.yaw, pitch))) continue;
      break;
    }
  }
}

// Project all eight corners onto the actual space left by the reader and
// the lens controls. This works for tall scrolls, wide boards and deep cases.
export function frameSubject(ex, camera, panel, lens, zoom, pan, previous) {
  const w = innerWidth, h = innerHeight;
  const below = panel.top > 0;
  const width = below ? w : panel.left;
  const top = below ? lens.bottom + 4 : 0;
  const height = (below ? panel.top : lens.top - 4) - top;
  camera.clearViewOffset();
  camera.zoom = 1;
  camera.updateProjectionMatrix();
  camera.updateWorldMatrix(true, false);
  const bounds = new THREE.Box2();
  for (const p of points(ex, subject(ex), 1)) {
    p.project(camera);
    bounds.expandByPoint(new THREE.Vector2(p.x * w / 2, -p.y * h / 2));
  }
  const size = bounds.getSize(new THREE.Vector2());
  const mid = bounds.getCenter(new THREE.Vector2());
  const scale = .86 * Math.min(width / size.x, height / size.y) * zoom;
  // Keep the same detail in view when the reader moves below the picture.
  const fit = h * scale / zoom;
  if (previous && (width !== previous.width || height !== previous.height)) {
    pan.multiplyScalar(fit / previous.fit);
  }
  const limitX = Math.max(0, (size.x * scale - width * .86) / 2);
  const limitY = Math.max(0, (size.y * scale - height * .86) / 2);
  pan.x = clamp(pan.x, -limitX, limitX);
  pan.y = clamp(pan.y, -limitY, limitY);
  camera.zoom = scale;
  const x = mid.x*scale + pan.x, y = mid.y*scale + pan.y;
  camera.setViewOffset(w, h, (w - width)/2 + x, (h - height)/2 - top + y, w, h);
  return { width, height, top, x, y, fit };
}
