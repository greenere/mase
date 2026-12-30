// Scenic installations. The orrery hangs outside the south pane, and the
// fountain in the Core starts above eye level so the Last Line remains legible.
import * as THREE from 'three';
import { put, torus, box, sph, limb } from './props.js';
import { M, neon } from './materials.js';
import { mergeStatic } from './merge.js';
import { rng } from './textures.js';

const turn = Math.PI * 2;

export function armillary(hall) {
  const mount = put(hall.group, new THREE.Group(), 0, 3.9, 12.05);
  const amber = neon(0xffbf60, 1.68), ice = neon(0x87eaff, 1.65);
  for (const [r, t, mat] of [[3.42,.095,M.frame],[3.53,.028,amber],[3.26,.028,M.gold],[3.07,.009,amber]]) {
    mount.add(torus(r, t, mat, 12, 180));
  }
  for (let j = 0; j < 144; j++) {
    const a = j/144*turn;
    const long = j%12 === 0;
    put(mount, box(long ? .035 : .014, long ? .25 : .08, .03, j%3 ? M.gold : amber),
      3.22*Math.sin(a), 3.22*Math.cos(a), -.04, 0,0,-a);
  }
  for (const side of [-1,1]) {
    for (const y of [-1,1]) {
      limb(mount,[side*3.16,y*1.33,.06],[side*7.8,y*3.31,.06],.069,M.frame);
      limb(mount,[side*3.16,y*1.33,-.015],[side*7.8,y*3.31,-.015],.012,ice);
    }
    put(mount, sph(.11,M.gold),side*3.42);
  }
  // Long, thin tilted orbits in front of the planetary limb.
  for (const [i, tilt, r, phase] of [[0,-.34,4.95,3.58],[1,.43,4.22,.42]]) {
    const orbit = put(mount,new THREE.Group(),0,0,.23,0,0,tilt);
    const ring = torus(r,.032,i ? ice : amber,8,160);
    ring.scale.y = i ? .36 : .22;
    orbit.add(ring);
    const body = put(orbit,new THREE.Group(), r*Math.cos(phase), r*ring.scale.y*Math.sin(phase));
    body.add(sph(i ? .23 : .32,M.brass,36,24));
    body.add(torus(i ? .28 : .37,.016,i ? ice : amber,8,60));
    (hall.museum.keep ??= []).push(body);
    hall.museum.updaters.push({
      hall, center: hall.toWorld(0,12,4),
      update(t) {
        const angle = phase + t*(i ? .16 : .068);
        body.position.set(r*Math.cos(angle), r*ring.scale.y*Math.sin(angle), 0);
      },
    });
  }
}

export function cascade(hall) {
  const random = rng(2031);
  const gold = neon('#ffb84b',1.35), white = neon('#ffebbd',2.35);
  // Scatter short strokes along eight spirals. The strokes become sparser
  // and smaller as the column fans out toward the dedication.
  const cloud = new THREE.Group();
  for (let j = 0; j < 8; j++) {
    for (let i = 0; i < 96; i++) {
      const f = (i + random()) / 96;
      const r = .07 + 2.88*f*f + (.15 + .7*f) * random();
      const angle = j*turn/8 + 5.5*f + random()*.32;
      const l = (.04 + .21*random())*(1.05-f*.67);
      put(cloud, box(l, .013, .012, random() < .21 ? white : gold),
        Math.sin(angle)*r,1.82+f*4.9,Math.cos(angle)*r,0,angle, .5*(1-f));
    }
  }
  // Batch the moving installation separately from the building.
  hall.group.add(cloud);
  hall.museum.keep ??= [];
  hall.museum.keep.push(cloud);
  cloud.updateMatrixWorld(true);
  mergeStatic(cloud, () => false);
  hall.museum.updaters.push({
    center: new THREE.Vector3(0,4,0),
    update(t,dt,ex,{player}) { if (!player.reduceMotion) cloud.rotation.y += dt*.075; },
  });
}
