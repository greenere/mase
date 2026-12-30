// The lower deck is a pressure hull. Expose the joints, service channels
// and light wells so there is some depth even in the unlit centre of a room.
import * as THREE from 'three';
import { strip } from './strips.js';
import { box, cyl, put, torus } from './props.js';
import { M, glow } from './materials.js';
import { phi, SIDES } from './geom.js';

export function galleryCeiling(hall, height) {
  const g = hall.group;
  const warm = ['cards', 'oracles'].includes(hall.id);
  const trim = warm ? M.brass : M.steel;
  const lamp = glow(warm ? '#ffdc9a' : '#d2efff', .84);
  for (const s of [-1, 1]) {
    const x = s * 1.92;
    put(g, box(.34, .105, 9.54, M.frame), x, height-.055, -2.6);
    put(g, box(.035, .12, 9.54, trim), x+s*.19, height-.06, -2.6);
    for (let i = 0; i < 4; i++) {
      const z = 1 - 2.4*i;
      put(g, box(.134, .02, 1.36, lamp), x, height-.11, z);
      for (let j = 0; j < 5; j++) put(g, box(.22, .021, .032, trim), x, height-.11, z-.82-.069*j);
    }
  }
  for (const z of [-5, -2.6, -.2]) {
    put(g, box(12.33, .05, .083, M.frame), 0, height-.026, z);
    put(g, box(3.5, .012, .025, trim), 0, height-.055, z);
  }
}

export function ringCeiling(root, height, radius) {
  const light = glow('#cdf1ff', 1.02);
  for (let i = 0; i < SIDES; i++) {
    const a = phi(i);
    const g = put(root, new THREE.Group(), radius*Math.sin(a), height, radius*Math.cos(a), 0, a);
    // Exterior expansion joints run across the ring between pressure bays.
    for (const x of [-4.58, 0, 4.58]) {
      put(g, box(.14,.08,5.81,M.frame), x,.056);
      for (const s of [-1,1]) {
        put(g, box(.29,.14,.71,M.shell), x,.102,2.2*s);
        put(g, box(.11,.034,.33,light), x,.171,2.2*s);
      }
    }
    for (const s of [-1, 1]) {
      const z = 1.28*s, width = 13.96 + .75*s;
      put(g, box(width,.17,.48,M.frame), 0,-.083,z);
      put(g, box(width,.18,.037,M.steel), 0,-.096,z+s*.25);
      for (let j = -2; j <= 2; j++) {
        put(g, strip(width/5-.48,.104,light), j*width/5,-.207,z);
      }
    }
    for (let j = -2; j <= 2; j++) {
      put(g, box(.105,.089,5.97,M.shell), j*2.76,-.045);
      put(g, box(.24,.10,.42,M.frame), j*2.76,-.054);
    }
  }
}

// Layered metal reflectors over the armillary and the last line.
export function haloCeiling(parent, height, radius, warm) {
  const g = put(parent, new THREE.Group(), 0, height);
  const trim = warm ? M.brass : M.steel;
  const lamp = glow(warm ? '#ffe2ac' : '#d5f4ff', 1.05);
  const ring = (r, y, t, m) => put(g, torus(r, t, m, 8, 96), 0, y, 0, Math.PI/2);
  put(g, cyl(radius, radius, .094, M.frame, 96), 0, -.05);
  put(g, cyl(2.57, 2.38, .13, M.shell, 96), 0, -.13);
  put(g, cyl(1.93, 1.93, .08, M.frame, 96), 0, -.202);
  put(g, cyl(1.42, 1.42, .048, glow(warm ? '#ffdfac' : '#c6eaff', .58), 96), 0, -.246);
  ring(1.44,-.266,.055,trim);
  ring(1.92,-.236,.032,lamp);
  ring(2.43,-.178,.047,trim);
  ring(radius-.08,-.094,.035,trim);
  for (let i = 0; i < 72; i++) {
    const a = i*Math.PI/36, r = (radius+2.56)/2;
    put(g, box(.044,.036,radius-2.73,i%6 ? trim : lamp), r*Math.sin(a),-.11,r*Math.cos(a),0,a);
  }
  for (let i = 0; i < (warm ? SIDES : 12); i++) {
    const a = warm ? phi(i) : i*Math.PI/6, len = warm ? 5.63 : 3.9;
    const r = radius+.09+len/2;
    put(g, box(.15,.095,len,M.frame), r*Math.sin(a),-.05,r*Math.cos(a),0,a);
    put(g, box(.033,.03,len-.18,trim), r*Math.sin(a),-.096,r*Math.cos(a),0,a);
  }
}

// The ceiling's underside carries the interior light bake. Give the exterior
// its own opaque, upward-facing skin and a raised rim seen from the Glass Walk.
export function roof(museum, points, y, holes, edge) {
  museum.poly(points, M.roof, y+.025, true, holes);
  // The Ring also has an inner perimeter around the Core.
  const loops = [points, ...holes.filter(loop => loop.length === SIDES)];
  for (const loop of loops) {
    loop.forEach(([x,z],i) => {
      const [u,v] = loop[(i+1)%loop.length];
      const len = Math.hypot(u-x, v-z), a = Math.atan2(z-v, u-x);
      put(museum.root, box(len+.08,.16,.28,M.frame), (x+u)/2, y+.044, (z+v)/2, 0, a);
      put(museum.root, box(len-.26,.034,.082,edge), (x+u)/2, y+.146, (z+v)/2, 0, a);
    });
  }
}
