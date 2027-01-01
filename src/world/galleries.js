// Fit each exhibition into the same docking module. Fixtures live in the hall's
// local frame so they are batched and culled together with its collection.
import * as THREE from 'three';
import { strip, deckStrip, lightRing } from './strips.js';
import { M, glow, neon } from './materials.js';
import { box, cyl, put, tube, bench, torus, limb, sph } from './props.js';
import { periodRooms, roomArchitecture } from './period-rooms.js';
import { canvasTexture, rng } from './textures.js';

const mat = (color, roughness = .72) => new THREE.MeshStandardMaterial({ color, roughness });
const sides = [-1, 1];

export function furnish(h) {
  const g = h.group;
  if (periodRooms[h.id]) return periodRooms[h.id](h);
  const panel = mat(0x161e2b);
  const warm = glow(0xffe1af, 1.25);
  const trim = mat(h.accent, .42);
  const ink = neon(h.accent, .62);
  roomArchitecture(h);
  canopy(h);
  const rail = (x, y, z, w, height, depth, m) => put(g, box(w, height, depth, m), x, y, z);
  const pendant = (x, z, y, r, metal) => {
    put(g, cyl(.016, .016, 6 - y, M.frame), x, (6 + y) / 2, z);
    put(g, cyl(.09, r, .29, metal, 32), x, y, z);
    put(g, cyl(r * .93, r * .93, .035, warm, 32), x, y - .15, z);
  };

  // The corner bays frame the end wall. Keep the central six metres free for wall pieces.
  for (const s of sides) {
    const x = 5.55 * s;
    switch (h.id) {
      case 'cards':
      case 'oracles': {
        rail(x, 2.85, -8.76, 4.3, 5.54, .14, M.darkWood);
        for (let i = -11; i <= 11; i++) rail(x + i * .18, 4.25, -8.64, .08, 2.8, .12, M.wood);
        for (const y of [.2, 2.8, 5.56]) rail(x, y, -8.57, 4.3, .045, .08, M.brass);
        put(g, strip(4.12, .037, warm), x, 5.47, -8.49);
        // Card catalogue drawers, or full-height stacks.
        if (h.id === 'cards') {
          for (let i = -3; i <= 3; i++) for (let j = 0; j < 8; j++) {
            const dx = x + i * .59, y = .39 + j * .315;
            rail(dx, y, -8.62, .57, .294, .15, M.wood);
            rail(dx, y, -8.53, .18, .08, .035, M.brass);
            rail(dx, y + .01, -8.51, .14, .04, .01, M.paper);
          }
          for (let i = 0; i < 11; i++) rail(s * (2.7 + .46 * i), 5.8, -2.5, .15, .32, 12.6, M.darkWood);
        } else {
          const random = rng(8);
          const bindings = [M.fabric, M.red, M.beige, M.darkWood, M.blue, M.green];
          for (let j = 0; j < 6; j++) {
            rail(x, .26 + j * .42, -8.52, 4.25, .035, .4, M.wood);
            for (let i = 0; i < 49; i++) {
              const height = .22 + random() * .16;
              rail(x - 1.98 + i * .082, .28 + j * .42 + height / 2, -8.52, .078, height, .23, bindings[Math.floor(random() * bindings.length)]);
            }
          }
        }
        h.localCollider(x, -8.57, 4.3, .55);
        for (const z of [-6.8, -3.3, .2]) pendant(s * 4.55, z, 4.12, .38, M.brass);
        break;
      }
      case 'machines': {
        for (const dx of [-1.42,1.42]) put(g, strip(5.26, .05, ink, 'y'), x + dx, 2.82, -8.62);
        for (const dx of [3.7, 6.65]) {
          const tx = dx * s;
          for (const end of sides) rail(tx + end * .32, 4.52, -2.5, .05, .18, 12.45, M.steel);
          for (let i = 0; i < 25; i++) rail(tx, 4.46, -8.5 + i * .5, .64, .05, .06, M.steel);
          for (let i = 0; i < 5; i++) {
            const u = tx + (i - 2) * .11;
            tube(g, [[u, 1, -8.48], [u, 4.35, -8.48], [u, 4.55, -6], [u, 4.55, 3.8]], .052, [M.red, M.orange, M.blue, M.steel, M.greyPlastic][i]);
          }
        }
        for (let i = -1; i <= 1; i++) {
          const dx = x + i * .86;
          rail(dx, 1.65, -8.5, .8, 3.28, .65, M.frame);
          for (let j = 0; j < 18; j++) {
            rail(dx, .24 + j * .17, -8.15, .72, .14, .08, M.darkMetal);
            rail(dx + .23, .24 + j * .17, -8.1, .065, .03, .02, glow((i + j) % 5 ? 0x84ffbf : 0xffad46, 1.3));
          }
        }
        h.localCollider(x, -8.46, 2.55, .82);
        break;
      }
      default: {
        // A different diagram in relief on either side of the hall title.
        rail(x, 2.92, -8.75, 4.05, 5.44, .13, panel);
        for (const dx of sides) rail(x + dx * 2, 2.92, -8.65, .04, 5.44, .09, trim);
        for (let i = 0; i < 12; i++) {
          const y = .72 + i * .39;
          if (h.id === 'tongues') {
            const ring = torus(1.54, .02, i % 3 ? trim : ink, 5, 64);
            put(g, ring, x, 2.9, -8.62, 0, 0, i * .26);
            ring.scale.y = .49;
          } else if (h.id === 'branching') {
            const dx = x + Math.sin(i * .6) * s;
            if (i) limb(g, [x+Math.sin((i-1)*.6)*s, y-.39, -8.58], [dx,y,-8.58], .017, ink, 6);
            rail(x, y, -8.61, 3.6, .028, .02, M.steel);
            put(g, cyl(.105, .105, .04, i % 3 ? trim : ink), dx, y, -8.56, Math.PI / 2);
          } else if (h.id === 'hunt') {
            rail(x, y, -8.62, 3.6, .016, .02, M.greyPlastic);
            const len = 1.25 + .62 * Math.sin(i * 25.8);
            rail(x - 1.4 + len / 2 + .14 * (i % 4), y, -8.57, len, .12, .04, i === 6 ? warm : i % 4 ? trim : ink);
            if (i === 6) put(g, cyl(.17, .17, .06, neon('#ff3530', 1), 24), x-1.62, y, -8.55, Math.PI/2);
          } else {
            for (let j = -3; j <= 3; j++) rail(x + j * .46, y, -8.6, .35, .24, .09, i === 7 && j === s ? neon(0xff593e, 1.1) : (i + 2 * j) % 5 ? trim : ink);
          }
        }
        for (const z of [-6, -2, 1.25]) pendant(4.35 * s, z, 4.55, .29, M.frame);
      }
    }
  }
}

// Finish materials use the station's existing world-space light and occlusion maps.
export function galleryFloor(h) {
  const library = ['cards', 'oracles'].includes(h.id);
  const office = h.id === 'habitat';
  if (h.id === 'ceremonies') {
    const stone = M.marble.clone();
    stone.color.set(0x6c5750);
    stone.roughness = .49;
    return stone;
  }
  if (!library && !office && h.id !== 'glass' && h.id !== 'machines') return M.deckDark;
  const surface = mat(0xffffff, office ? .98 : .56);
  surface.map = canvasTexture(512, 512, (c, w, height) => {
    const rand = rng(h.num), rows = library ? 16 : 4;
    const base = library ? [76, 49, 32] : office ? [77, 60, 55] : h.id === 'glass' ? [17, 28, 31] : [56, 66, 74];
    c.fillStyle = '#161b21';
    c.fillRect(0, 0, w, height);
    for (let j = 0; j < rows; j++) for (let i = -1; i < 4; i++) {
      const x = i * (library ? 256 : 128) + (library ? (j % 3) * 85 : 0);
      const tone = rand() * 16;
      c.fillStyle = 'rgb(' + base.map(v => v + tone).join(',') + ')';
      c.fillRect(x, j * height / rows, (library ? 256 : 128) - 1, height / rows - 1);
    }
    for (let i = 0; i < 4800; i++) {
      c.fillStyle = i % 2 ? '#fff1' : '#0001';
      c.fillRect(rand() * w, rand() * height, library ? 45 : 1, office ? 5 : 1);
    }
  }, { repeat: [1, 1] });
  return surface;
}

export function readingBench(h) {
  const x = -5.92, z = 3.23;
  h.seat(put(h.group, bench(2.25), x, 0, z), 2.25, .6, { yaw: -.76, pitch: .06 });
}

// Continue the docking light around each island. Anyone following the inlay
// can circle the collection and return to the same doorway in either direction.
export function walkingLoop(h, side) {
  const route = h.route = [...side, ...side.slice().reverse().map(([x, z]) => [-x, z])];
  const inlay = neon(h.accent, .44), dot = neon(h.accent, .92);
  for (let i = 1; i < route.length; i++) {
    const [ax, az] = route[i - 1], [bx, bz] = route[i];
    const dx = bx - ax, dz = bz - az;
    const length = Math.hypot(dx, dz), yaw = Math.atan2(dx, dz);
    put(h.group, box(.075, .006, length, M.frame), ax + dx/2, .005, az + dz/2, 0, yaw);
    put(h.group, deckStrip(length, .037, inlay, 'z'), ax + dx/2, .01, az + dz/2, 0, yaw);
    put(h.group, cyl(.057, .057, .008, dot, 24), ax, .014, az);
  }
}

// Treat the unoccupied volume above each collection as part of the exhibition.
// Keep the sightline from the doorway to the lettering on the end wall clear.
function canopy(hall) {
  const g = hall.group;
  const light = neon(hall.accent, 1.16), soft = neon(hall.accent, .36);
  const ivory = glow(0xffe7b7, 1.5);
  const suspend = (x, y, z) => put(g, cyl(.014,.014, 6-y, M.steel, 6), x, 3+y/2, z);
  const ring = (r, y, z, mat, thickness = .024) => put(g, mat.isMeshBasicMaterial ? lightRing(r, thickness, mat, 80) : torus(r,thickness,mat,6,80),0,y,z,Math.PI/2);
  switch (hall.id) {
    case 'cards': {
      // Light falls through the holes of a punched brass tape.
      for (const z of [-5.4, -3.75, -2.1, -.45]) {
        for (const s of sides) suspend(s*2.51, 5.08, z);
        put(g, box(5.3,.72,.085,M.darkWood),0,5.12,z);
        for (const s of sides) put(g, box(5.33,.032,.12,M.brass),0,5.12+s*.36,z);
        for (let i = -22; i <= 22; i++) {
          put(g, box(.059,.043,.1,light),i*.11,4.86,z);
          put(g, box(.056,.127,.1,ivory),i*.11,5.03+((i+22)*7%3)*.16,z);
        }
      }
      break;
    }
    case 'tongues': {
      // Two intersecting halos above the language family tree.
      for (const s of sides) {
        for (const [r,m] of [[2.58,light],[2.5,M.frame],[2.39,soft]]) {
          ring(r,4.87,-2.78,m).rotation.y = s*.31;
        }
        suspend(s*2.53,4.87,-2.78);
      }
      break;
    }
    case 'hunt': {
      // A suspended magnifier picks out the duck.
      for (const s of sides) suspend(1.28*s, 4.32, -2.72);
      ring(1.28,4.32,-2.72,M.brass,.091);
      ring(1.19,4.28,-2.72,ivory,.036);
      for (const r of [1.66, 2.08]) ring(r,4.32+(r-1.28)*1.35,-2.72,soft);
      limb(g,[1.28,4.32,-2.72],[3.95,5.98,-2.72],.107,M.darkWood);
      break;
    }
    case 'branching': {
      // Follow the overhead rails towards the branches on the far wall.
      for (const s of sides) {
        const points = [[.64,5.36,2.2],[.64,5.36,.86],[2.4,5.05,-.9],[2.4,5.05,-3.84],[.64,5.36,-5.6],[.64,5.36,-7.25]];
        points.forEach(([x,y,z], i) => {
          suspend(s*x,y,z);
          put(g,sph(.104,ivory,12,8),s*x,y,z);
          if (i) {
            const [u,v,w] = points[i-1];
            limb(g,[s*u,v,w],[s*x,y,z],.039,s < 0 ? light : neon('#63dfff',1.14));
          }
        });
      }
      break;
    }
    case 'trials': {
      for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) {
        const y = 4.68 + .13*(i*i+j*j), z = -2.8+j*.92;
        suspend(i*.92,y,z);
        put(g, box(.82,.14,.82,M.frame),i*.92,y,z);
        put(g, box(.68,.055,.68,i === 1 && j === 0 ? neon(0xff6243,1.4) : (i+j)%2 ? soft : light),i*.92,y-.08,z);
      }
      break;
    }
    case 'oracles': {
      // Brass ribs over the stacks, with a strip of warm reading light.
      for (const z of [-6.45,-4.05,-1.65,.75]) {
        for (const s of sides) {
          for (const [dy,mat,r] of [[0,M.darkWood,.125],[-.12,ivory,.024]]) {
            limb(g,[s*7.95,4.52+dy,z],[s*3.7,5.24+dy,z],r,mat);
            limb(g,[s*3.7,5.24+dy,z],[0,5.7+dy,z],r,mat);
          }
          suspend(s*3.7,5.24,z);
        }
      }
      break;
    }
    case 'machines': {
      // Service traces hang from the cable trays.
      for (const s of sides) {
        const points = [[-2,0],[-1,0],[-.75,.25],[-.42,-.1],[-.2,.74],[.12,-.56],[.5,0],[2,0]];
        for (let i = 1; i < points.length; i++) {
          const [x,y] = points[i], [u,v] = points[i-1];
          limb(g,[s*5.55+u,4.42+v,-8],[s*5.55+x,4.42+y,-8],.046,light);
        }
      }
      break;
    }
  }
}
