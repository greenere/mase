// The archive: an orbital station laid out like a processor. Ten halls (the cores)
// plug into an eleven-sided ring corridor (the ring bus); the Arrival Atrium takes
// the eleventh facet; the Core floats inside the ring, reached by a bridge.
// Also the bookkeeping for halls, exhibits, colliders and inspection targets.
import * as THREE from 'three';
import { strip, deckStrip } from './strips.js';
import { buildHull } from './hull.js';
import { galleryCeiling, ringCeiling, haloCeiling, roof } from './ceilings.js';
import { UPPER, CORE_RADIUS, RING_INNER, bridgeLift } from './decks.js';
import { M, TEX, glow, neon } from './materials.js';
import { put, box, plane, label, lightPool, lightBeam, contactShadow, cyl } from './props.js';
import { hallNumber, hallText, t, tr } from '../i18n/locale.js';
import { canvasTexture, localizedTexture, signTexture, holoPlacardTexture, FONT, drawWrapped, wrapLines, curtainTexture } from './textures.js';
import { furnish, galleryFloor, readingBench, walkingLoop } from './galleries.js';
import { periodRooms } from './period-rooms.js';
import { mountIntroduction } from './introductions.js';
import { mergeStatic } from './merge.js';
import { bakeStation, wallShade } from './bake.js';
import { assignReflectionLayers } from './reflect.js';
import { obb, obbFromRect, inPoly, SIDES, STEP, phi, normal, ngon, halfSide } from './geom.js';

export const PLAN = {
  room: { hw: 8, front: 4, back: -9, h: 6 }, // hall-local frame; the door is in the front wall
  ringIn: RING_INNER, ringOut: 27.25, ringH: 6.2, glassStrip: 0.9,
  core: CORE_RADIUS, coreH: 9.5, coreGlass: [2.4, 5.2],
  bridgeFacet: 0, bridge: { w: 4.0, h: 3.4, c: 0.8, t: 0.26 },
  // each hall docks to the ring through a short tunnel with an octagonal profile:
  // inner width w, height h, top corners chamfered by c; collars of thickness t at both ends
  link: { len: 3.2, w: 5.0, h: 4.0, c: 0.9, t: 0.28 },
  gate: { w: 7, h: 5, c: 1.3, t: 0.32 },
  atrium: { cz: 38, h: 8 },
};
// The atrium's floor plan in its own frame (front facet at z = -10.75).
PLAN.atrium.poly = [[-7.73, -10.58], [-13.94, -0.91], [-13.94, 5], [-8, 11], [8, 11], [13.94, 5], [13.94, -0.91], [7.73, -10.58]];

const WALL_T = 0.3;
// the opening each tunnel cuts in the ring wall and in its hall's front wall
const LINK_OPEN = { w: PLAN.link.w + 2 * PLAN.link.t, h: PLAN.link.h + PLAN.link.t };
const pt = (v) => [v.x, v.z];

export class Museum {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    scene.add(this.root);
    this.upperColliders = [];
    this.lifts = [];
    this.seats = [];
    this.colliders = []; // oriented boxes and circular bases
    this.occluders = []; // walls and solid furnishings that block inspection rays
    this.exhibits = [];
    this.signs = [];
    this.halls = [];
    this.updaters = [];
    this.lightLines = []; // light strips, for the station bake: {kind, a, b, n, color}
    this.spawn = { x: 0, z: 0, yaw: 0 };
  }

  solids(y) { return y >= UPPER / 2 ? this.upperColliders : this.colliders; }

  addCollider(minX, minZ, maxX, maxZ) { this.colliders.push(obbFromRect(minX, minZ, maxX, maxZ)); }
  addOBB(b) { this.colliders.push(b); }

  // A box with UVs scaled so tiling textures keep a constant world size.
  slab(len, h, d, mat, x, y, z, yaw = 0, tile = 4) {
    const geo = new THREE.BoxGeometry(len, h, d);
    const uv = geo.attributes.uv;
    const dims = [[d, h], [d, h], [len, d], [len, d], [len, h], [len, h]];
    for (let f = 0; f < 6; f++) for (let v = 0; v < 4; v++) {
      const i = f * 4 + v;
      uv.setXY(i, uv.getX(i) * dims[f][0] / tile, uv.getY(i) * dims[f][1] / tile);
    }
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.rotation.y = yaw;
    this.root.add(m);
    return m;
  }

  // A wall from point a to point b ([x, z]). Its +z face ("pos") looks along
  // (-dz, dx), i.e. to the left of a->b. `mat` is one material or {pos, neg}.
  // Openings are measured along the wall from a: {c, w, y0 = 0, h, glass, mullion}.
  // `base`/`cove` are {pos, neg} glow materials for strips at the floor / ceiling line.
  wall(a, b, h, openings = [], mat = M.hull, { y0 = 0, collide = true, base = null, cove = null, tile = 4 } = {}) {
    const [ax, az] = a, [bx, bz] = b;
    const len = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / len, uz = (bz - az) / len;
    const yaw = Math.atan2(-(bz - az), bx - ax);
    const nx = -uz, nz = ux;
    const faces = mat.pos ? [mat.pos, mat.pos, mat.pos, mat.pos, mat.pos, mat.neg] : mat;
    const at = (s) => [ax + ux * s, az + uz * s];
    const pieces = [];
    let cur = 0;
    for (const o of [...openings].sort((p, q) => p.c - q.c)) {
      const s = o.c - o.w / 2, e = o.c + o.w / 2, oy0 = o.y0 ?? 0;
      if (s > cur) pieces.push({ s: cur, e: s, ya: y0, yb: h, solid: true });
      if (oy0 > y0) pieces.push({ s, e, ya: y0, yb: oy0, solid: true, sill: true });
      if (o.h < h) pieces.push({ s, e, ya: o.h, yb: h, solid: false });
      if (o.glass) {
        const [gx, gz] = at(o.c), gh = o.h - oy0;
        put(this.root, plane(o.w, gh, M.window), gx, oy0 + gh / 2, gz, 0, yaw, 0);
        const bars = o.mullion ? Math.max(1, Math.round(o.w / o.mullion)) : 1;
        for (let i = 1; i < bars; i++) {
          const [mx, mz] = at(s + (o.w * i) / bars);
          put(this.root, box(0.07, gh, 0.14, M.frame), mx, oy0 + gh / 2, mz, 0, yaw, 0);
        }
        if (collide) this.colliders.push(obb(gx, gz, o.w / 2, WALL_T / 2, yaw));
      }
      cur = e;
    }
    if (cur < len) pieces.push({ s: cur, e: len, ya: y0, yb: h, solid: true });

    for (const p of pieces) {
      const l = p.e - p.s, [cx, cz] = at((p.s + p.e) / 2), hh = p.yb - p.ya;
      if (l < 0.01 || hh < 0.01) continue;
      this.slab(l, hh, WALL_T, faces, cx, p.ya + hh / 2, cz, yaw, tile);
      this.occluders.push(obb(cx, cz, l / 2, WALL_T / 2, yaw, p.ya, p.yb));
      // only pieces that stand above the deck block the way (not the skirt under a doorway)
      if (p.solid && collide && p.ya <= 0.5 && p.yb > 0.3) this.colliders.push(obb(cx, cz, l / 2, WALL_T / 2, yaw));
      // light lines along the floor and under the ceiling
      for (const [spec, y, need] of [[base, 0.09, p.ya <= 0 && p.yb > 0.12 && (p.solid || p.sill)], [cove, h - 0.28, p.yb >= h - 0.01]]) {
        if (!spec || !need) continue;
        for (const [m, sgn] of [[spec.pos, 1], [spec.neg, -1]]) {
          if (!m) continue;
          const off = WALL_T / 2 + 0.012;
          put(this.root, strip(l, .038, m), cx + nx * off * sgn, y, cz + nz * off * sgn, 0, yaw, 0);
          const [sx, sz] = at(p.s), [ex, ez] = at(p.e);
          this.lightLines.push({
            kind: spec === base ? 'base' : 'cove', color: m.color, n: [nx * sgn, nz * sgn],
            a: [sx + nx * off * sgn, sz + nz * off * sgn], b: [ex + nx * off * sgn, ez + nz * off * sgn],
          });
        }
      }
    }
    return { len, yaw, ux, uz, nx, nz, at };
  }

  // Flat polygons for floors (facing up) and ceilings (facing down); holes allowed.
  poly(points, mat, y, up = true, holes = [], tile = 4) {
    const sh = new THREE.Shape(points.map(([x, z]) => new THREE.Vector2(x, up ? -z : z)));
    for (const h of holes) sh.holes.push(new THREE.Path(h.map(([x, z]) => new THREE.Vector2(x, up ? -z : z))));
    const geo = new THREE.ShapeGeometry(sh, 1);
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / tile, uv.getY(i) / tile);
    if (!up) mat = { [M.hullCeiling.uuid]: M.ceilingLit, [M.hullDark.uuid]: M.ceilingDarkLit }[mat.uuid] ?? mat;
    const m = new THREE.Mesh(geo, mat);
    m.rotation.x = up ? -Math.PI / 2 : Math.PI / 2;
    m.position.y = y;
    this.root.add(m);
    return m;
  }

  hall(def) {
    const h = new Hall(this, def);
    this.halls.push(h);
    return h;
  }

  // Called once all exhibits are placed: inspection targets and colliders as oriented boxes.
  finalize() {
    this.root.updateMatrixWorld(true);
    const c = new THREE.Vector3(), sz = new THREE.Vector3();
    this.targets = [...this.exhibits, ...this.signs];
    for (const ex of this.targets) {
      const mw = ex.object.matrixWorld.elements;
      const yaw = Math.atan2(mw[8], mw[0]);
      const lb = ex.localBox;
      lb.getCenter(c).applyMatrix4(ex.object.matrixWorld);
      lb.getSize(sz);
      ex.center = c.clone();
      ex.hit = obb(c.x, c.z, sz.x / 2 + 0.12, sz.z / 2 + 0.12, yaw, c.y - sz.y / 2 - 0.12, c.y + sz.y / 2 + 0.12);
      if (ex.placardMesh) {
        // Keep the label target aligned with its face. An axis-aligned box
        // around an angled caption can intercept a ray aimed at the case.
        const { width, height } = ex.placardMesh.geometry.parameters;
        const m = ex.placardMesh.matrixWorld.elements;
        const dy = height/2 * Math.abs(m[5]) + .04;
        const dz = height/2 * Math.hypot(m[4], m[6]) + .025;
        ex.hitPlacard = obb(m[12], m[14], width/2 + .04, dz, Math.atan2(-m[2], m[0]), m[13] - dy, m[13] + dy);
      }
      if (ex.collide === false) continue;
      const solids = this.solids(ex.hall.level);
      if (ex.collide?.radius) {
        // A round pedestal should let the visitor slide around its rim.
        const { radius } = ex.collide;
        solids.push({ cx: mw[12], cz: mw[14], radius, br: radius });
      } else if (Array.isArray(ex.collide)) {
        const [w, d] = ex.collide;
        const p = new THREE.Vector3().setFromMatrixPosition(ex.object.matrixWorld);
        solids.push(obb(p.x, p.z, w / 2, d / 2, yaw));
      } else if (c.y - sz.y / 2 < ex.hall.level + 1.2) {
        solids.push(obb(c.x, c.z, sz.x / 2 + 0.05, sz.z / 2 + 0.05, yaw));
      }
    }
    bakeStation(this);
    this.batch();
  }

  // Fold static geometry into per-material batches: the building itself, then each hall
  // (so hall culling still works). Exhibits that animate or have widgets keep their own
  // meshes unless they declare `merge: true` (their motion lives in instanced meshes or
  // textures only); `keep` lists extra objects that must stay separate.
  batch() {
    const skip = new Set();
    for (const ex of this.exhibits) {
      // Keep each removable cover as its own batch so its rails never cut
      // across the contents while the reader or viewfinder is open.
      if (ex.caseCover) {
        mergeStatic(ex.caseCover, () => false);
        skip.add(ex.caseCover);
      }
      if ((ex.update || ex.widget) && ex.merge !== true) skip.add(ex.model);
      for (const o of ex.keep || []) skip.add(o);
    }
    for (const o of this.keep || []) skip.add(o);
    const before = this.meshCount();
    const hallGroups = new Set(this.halls.map((h) => h.group));
    mergeStatic(this.root, (o) => hallGroups.has(o) || skip.has(o));
    // Batch the holograms separately. They retract while the reader shows
    // the same information, so even a nearby label can't cover the piece.
    for (const h of this.halls) {
      mergeStatic(h.group, o => o === h.labels || skip.has(o));
      mergeStatic(h.labels, () => false);
    }
    assignReflectionLayers(this.root);
    this.stats = { meshesBefore: before, meshesAfter: this.meshCount() };
  }

  meshCount() {
    let n = 0;
    this.root.traverse((o) => { if (o.isMesh) n++; });
    return n;
  }

  hallAt(x, z, y = 0) {
    if (y >= UPPER / 2) return this.halls.find(h => h.level && h.contains(x, z)) || null;
    for (const h of this.halls) if (!h.custom && h.contains(x, z)) return h;
    for (const h of this.halls) if (h.custom && !h.level && h.contains(x, z)) return h;
    return null;
  }
}

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'N1', 'N2', 'N3'];

export class Hall {
  constructor(museum, def) {
    this.musicZone = def.id; // A gallery may share a score or explicitly request silence.
    Object.assign(this, def);
    this.museum = museum;
    this.level = def.level || 0;
    this.roman = ROMAN[def.num] || '';
    this.group = new THREE.Group();
    this.labels = new THREE.Group();
    this.group.add(this.labels);
    museum.root.add(this.group);
    this.count = 0;
    this.polys = [];
    if (def.custom) {
      this.group.position.set(def.cx || 0, this.level, def.cz || 0);
      this.group.rotation.y = def.rotY || 0;
      this.group.updateMatrixWorld(true);
    } else {
      // rooms plug into facet `slot` of the ring, door (local +z) facing the centre
      const [nx, nz] = normal(def.slot), d = PLAN.ringOut + PLAN.link.len + PLAN.room.front;
      this.group.position.set(nx * d, 0, nz * d);
      this.group.rotation.y = phi(def.slot) + Math.PI;
      this.group.updateMatrixWorld(true);
      const R = PLAN.room;
      this.polys.push([[-R.hw, R.front], [R.hw, R.front], [R.hw, R.back], [-R.hw, R.back]].map(([x, z]) => pt(this.toWorld(x, z))));
      // the docking tunnel belongs to its hall (for the map, the banner and culling)
      const L = PLAN.link, ow = LINK_OPEN.w / 2;
      this.polys.push([[-ow, R.front + L.len], [ow, R.front + L.len], [ow, R.front], [-ow, R.front]].map(([x, z]) => pt(this.toWorld(x, z))));
      const span = Math.max(LINK_OPEN.w, L.len + 0.6);
      this.doorBox = new THREE.Box3().setFromCenterAndSize(this.toWorld(0, R.front + L.len / 2, LINK_OPEN.h / 2), new THREE.Vector3(span, LINK_OPEN.h, span));
      this.decorateRoom();
    }
  }

  contains(x, z) {
    if (this.hole && inPoly(this.hole, x, z)) return false;
    return this.polys.some((p) => inPoly(p, x, z));
  }

  decorateRoom() {
    const g = this.group, R = PLAN.room;
    const accent = this.accent || '#7fe3ff';
    const glowA = neon(accent, .57);
    // Hall title as light on the back wall.
    const highTitle = this.id === 'tongues';
    const titleW = 7.55, titleH = highTitle ? 1.55 : 1.78;
    const title = signTexture(2048, 400, titleW / titleH, (c, w) => {
      c.textAlign = 'center';
      c.fillStyle = accent;
      c.font = `500 60px ${FONT.display}`;
      c.letterSpacing = '22px';
      c.fillText(hallNumber(this.roman).toUpperCase(), w / 2, 88);
      c.letterSpacing = '4px';
      c.fillStyle = '#f2f7fa';
      c.font = `500 146px ${FONT.title}`;
      c.fillText(hallText(this).title, w / 2, 248, 1720);
      c.letterSpacing = '3px';
      c.font = `400 50px ${FONT.display}`;
      c.fillStyle = 'rgba(190,214,226,0.85)';
      c.fillText(hallText(this).subtitle, w / 2, 350, w - 60);
    });
    const tm = new THREE.MeshBasicMaterial({ map: title, transparent: true, depthWrite: false, color: new THREE.Color(1, .98, .95) });
    // Retract distant lettering with the placards when the reader frames
    // a transparent sculpture against this wall.
    put(this.labels, plane(titleW, titleH, tm), 0, highTitle ? 5.02 : 4.67, R.back + 0.65);
    put(this.labels, strip(6.25, .02, glowA), 0, highTitle ? 4.1 : 3.58, R.back + 0.65);

    // A ring of light set into the ceiling.
    const H = R.h - 0.02, lm = glow(0xfff4e4, periodRooms[this.id] ? .25 : .88);
    const [x0, x1, z0, z1] = [-6.2, 6.2, -7.4, 2.2];
    put(g, strip(x1 - x0, .05, lm), 0, H, z0);
    put(g, strip(x1 - x0, .05, lm), 0, H, z1);
    put(g, strip(z1 - z0, .05, lm, 'z'), x0, H, (z0 + z1) / 2);
    put(g, strip(z1 - z0, .05, lm, 'z'), x1, H, (z0 + z1) / 2);

    // A line in light high on the right-hand wall, above the exhibits.
    if (this.quote) {
      const qt = localizedTexture(2560, 640, (c, w, h) => {
        const [text, who] = t(this.quote, this.quoteZh);
        c.textAlign = 'center'; c.textBaseline = 'middle';
        c.font = `400 82px ${FONT.display}`;
        const lines = wrapLines(c, `“${text}”`, w - 260);
        const lh = 96, top = h / 2 - ((lines.length - 1) * lh) / 2 - 40;
        c.fillStyle = '#e6edf2';
        lines.forEach((l, i) => c.fillText(l, w / 2, top + i * lh));
        const y = top + (lines.length - 1) * lh + 104;
        c.fillStyle = accent; c.fillRect(w / 2 - 60, y - 34, 120, 3);
        c.font = `500 42px ${FONT.display}`; c.letterSpacing = '6px';
        c.fillText(who.toUpperCase(), w / 2, y + 12);
      });
      const qm = new THREE.MeshBasicMaterial({ map: qt, transparent: true, depthWrite: false, color: new THREE.Color(0.82, 0.82, 0.82) });
      // Drop the lettering below low beams and pendants. In the terminal
      // lab, move it along the wall to clear the Emacs banner on entry.
      const lowTrim = ['glass', 'tongues', 'branching', 'ceremonies', 'oracles'].includes(this.id);
      const quoteZ = this.id === 'glass' ? -3.45 : -2.6;
      put(g, plane(8.8, 2.2, qm), R.hw - 0.16, lowTrim ? 3.7 : 4.2, quoteZ, 0, -Math.PI / 2, 0);
    }
  }

  // Register an oriented collider given in hall-local coordinates.
  localCollider(x, z, w, d, height = 3) {
    const c = this.toWorld(x, z);
    const box = obb(c.x, c.z, w / 2, d / 2, this.group.rotation.y, this.level, this.level + height);
    this.museum.solids(this.level).push(box);
    this.museum.occluders.push(box);
  }

  // Record the world pose before static meshes are batched. Some seats
  // are part of a larger exhibit which already has a collision footprint.
  seat(object, width, depth, { yaw = 0, pitch = 0, height = .82, title = 'Sit down', host = null } = {}) {
    object.updateWorldMatrix(true, false);
    const m = object.matrixWorld.elements;
    const x = m[12], z = m[14], angle = Math.atan2(m[8], m[0]);
    const hit = obb(x, z, width/2, depth/2, angle, this.level, this.level + height);
    const seat = { seat: true, title, x, z, yaw: angle+yaw, pitch, level: this.level, hit, host };
    this.museum.seats.push(seat);
    if (host) host.seatOption = seat;
    else {
      this.museum.solids(this.level).push(hit);
      this.museum.occluders.push(hit);
    }
    return seat;
  }

  // Convert local (x,z) to world.
  toWorld(x, z, y = 0) {
    this.group.updateMatrixWorld(true);
    return new THREE.Vector3(x, y, z).applyMatrix4(this.group.matrixWorld);
  }

  add(def) {
    const museum = this.museum;
    const obj = def.object;
    // local bounds of the object before placement
    obj.updateMatrixWorld(true);
    const lb = new THREE.Box3().setFromObject(obj);
    const size = lb.getSize(new THREE.Vector3());
    const ctr = lb.getCenter(new THREE.Vector3());
    const caseCover = !def.keepCase && obj.getObjectByName('case-cover');
    let detail = def.detail;
    if (caseCover && !detail) {
      // Measure before placement and batching, in the same frame as localBox.
      const contents = new THREE.Box3().setFromObject(obj.getObjectByName('case-contents'));
      contents.expandByScalar(.05);
      detail = [contents.min.toArray(), contents.max.toArray()];
    }
    const holder = new THREE.Group();
    holder.add(obj);
    const [x, z] = def.pos;
    holder.position.set(x, def.y || 0, z);
    holder.rotation.y = def.rot || 0;
    this.group.add(holder);
    holder.updateMatrixWorld(true);
    const wc = holder.localToWorld(ctr.clone()); // where this exhibit's light gathers
    const idle = def.idleGlow ?? (this.id === 'ai' && def.id !== 'attention-loom' ? .26 : undefined);
    // glow materials flagged with userData.aura (plinth strips, capsule rings) wake with the rest
    obj.traverse((o) => {
      if (!o.isMesh || Array.isArray(o.material)) return;
      const m = o.material;
      const lamp = m.userData.reflectStrip !== undefined || (m.isMeshBasicMaterial && !m.map && !m.transparent);
      const a = m.userData.aura ?? (lamp ? idle : undefined);
      if (a !== undefined && !o.geometry.attributes.aCenter) aura(o, wc, a);
    });

    if (!def.sign) this.count++;
    const ex = {
      ...def,
      caseCover, detail,
      chapter: this.chapter,
      hall: this,
      object: holder,
      model: obj,
      localBox: lb.clone(),
      cat: def.cat || `MASE ${this.num ? this.roman : '0'}.${String(this.count).padStart(2, '0')}`,
    };
    const accent = def.accent || this.chapter?.color || this.accent || '#7fe3ff';
    if (def.seating) {
      const { object, width, depth, ...pose } = def.seating;
      this.seat(object, width, depth, { ...pose, host: ex });
    }
    ex.accent = accent;
    const glowA = neon(accent, .55);

    // Holographic caption
    if (def.placard !== 'none') {
      const tex = holoPlacardTexture(ex);
      const mat = new THREE.MeshBasicMaterial({ map: tex });
      const p = typeof def.placard === 'object' ? def.placard : {};
      const wallMount = def.wall || p.wall;
      const pg = new THREE.Group();
      const W = 0.6, Hh = 0.4;
      const frame = (parent, z) => {
        put(parent, box(W, .007, .01, glowA), 0, Hh / 2, z);
      };
      if (wallMount) {
        put(pg, box(W + 0.04, Hh + 0.04, 0.02, M.frame), 0, 0, 0);
        ex.placardMesh = put(pg, plane(W, Hh, mat), 0, 0, 0.011);
        frame(pg, 0.012);
        pg.position.set(p.x ?? (lb.max.x + 0.45), p.y ?? 1.45, p.z ?? (lb.max.z + 0.02));
      } else {
        // floor emitter projecting a floating caption
        put(pg, cyl(0.15, 0.18, 0.06, M.plinthBody, 28), 0, 0.03, 0);
        put(pg, new THREE.Mesh(new THREE.RingGeometry(0.095, 0.115, 32), glowA), 0, 0.0615, 0, -Math.PI / 2, 0, 0);
        const lens = lightPool(0.1, new THREE.Color(accent), 0.4);
        lens.position.y = 0.062;
        pg.add(lens);
        put(pg, aura(lightBeam(0.11, 0.03, 0.88, new THREE.Color(accent), 0.12), wc, 0.25), 0, 0.51, 0);
        const plate = new THREE.Group();
        put(plate, box(W + 0.02, Hh + 0.02, 0.012, M.frame), 0, 0, -0.008);
        ex.placardMesh = put(plate, plane(W, Hh, mat), 0, 0, 0.0);
        frame(plate, 0.002);
        plate.position.set(0, 1.12, 0.0);
        plate.rotation.x = -0.55;
        pg.add(plate);
        // Stand alongside the object. Keep its front clear even at an angle.
        const side = p.left ? lb.min.x - .54 : lb.max.x + .54;
        pg.position.set(p.x ?? side, 0, p.z ?? .12);
      }
      pg.rotation.y = p.rot || 0;
      pg.applyMatrix4(holder.matrix);
      this.labels.add(pg);
    }

    // Floor-standing work sits in a field of light: outline, rising curtain, pool, beam.
    if (!def.wall && def.spot !== false) {
      const w = size.x + 0.5, d = size.z + 0.5, cx = ctr.x, cz = ctr.z;
      const r = Math.max(size.x, size.z) * 0.6 + 0.35;
      // light pool, outline and curtain sleep until a visitor comes near (see AURA)
      const pool = aura(lightPool(r, new THREE.Color(accent).lerp(new THREE.Color(0xffffff), 0.45), 0.045), wc, 0);
      pool.position.set(cx, 0.006, cz);
      holder.add(pool);
      if (def.field !== false) {
        const fy = 0.008;
        put(holder, aura(box(w, .005, .013, glowA), wc, 0.18), cx, fy, cz - d / 2);
        put(holder, aura(box(w, .005, .013, glowA), wc, 0.18), cx, fy, cz + d / 2);
        put(holder, aura(box(.013, .005, d, glowA), wc, 0.18), cx - w / 2, fy, cz);
        put(holder, aura(box(.013, .005, d, glowA), wc, 0.18), cx + w / 2, fy, cz);
        const cm = curtainMat(accent);
        const ch = 0.3;
        put(holder, aura(plane(w, ch, cm), wc), cx, ch / 2, cz - d / 2);
        put(holder, aura(plane(w, ch, cm), wc), cx, ch / 2, cz + d / 2);
        put(holder, aura(plane(d, ch, cm), wc), cx - w / 2, ch / 2, cz, 0, Math.PI / 2, 0);
        put(holder, aura(plane(d, ch, cm), wc), cx + w / 2, ch / 2, cz, 0, Math.PI / 2, 0);
      }
      // a small emitter in the ceiling marks every floor piece; a visible beam is opt-in
      const topY = (this.ceilingH || PLAN.room.h) - 0.05;
      if (!this.custom && def.emitter !== false) {
        const em = aura(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.03, 20), glow(0xeaf6ff, 1.8)), wc, 0.3);
        em.material.userData.noReflect = true; // a hot spot in the deck, 6 m below it
        put(holder, em, cx, topY + 0.02, cz);
      }
      if (def.beam) {
        const beam = lightBeam(0.1, r * 0.85, topY, 0xeaf4ff, 0.03);
        beam.position.set(cx, topY / 2, cz);
        holder.add(beam);
      }
      if (def.shadow !== false) {
        const cs = contactShadow(size.x + 0.5, size.z + 0.5, 0.35);
        cs.position.x = cx; cs.position.z = cz;
        holder.add(cs);
      }
    }

    if (def.sign) museum.signs.push(ex);
    else museum.exhibits.push(ex);
    if (def.update) museum.updaters.push(ex);
    return ex;
  }
}

// ---- proximity light ----------------------------------------------------------------
// Glows around an exhibit wake as a visitor approaches. Each glow mesh carries its
// exhibit's world position as a vertex attribute (so it survives static batching) and
// the shader fades it by distance to the eye, shared through one uniform.
export const AURA = { eye: { value: new THREE.Vector3(0, -999, 0) }, near: 2.0, far: 4.8 };
const auraCache = new Map();
function auraMat(base, idle) {
  const key = `${base.uuid}:${idle}`;
  let m = auraCache.get(key);
  if (!m) {
    m = base.clone();
    // Ribbons carry light in vertex colours. Preserve pixel-width filtering
    // and give every point on one sculpture the same proximity response.
    if (base.userData.reflectStrip !== undefined) {
      m.onBeforeRender = renderer => renderer.getCurrentViewport(m.uniforms.viewport.value);
      m.uniforms.uEye = AURA.eye;
      m.vertexShader = 'attribute vec2 aCenter; uniform vec3 uEye;\n' + m.vertexShader.replace(
        'radiance = color;', `radiance = color * mix(1.0, ${idle.toFixed(3)}, smoothstep(${AURA.near.toFixed(2)}, ${AURA.far.toFixed(2)}, distance(aCenter, uEye.xz)));`);
      auraCache.set(key, m);
      return m;
    }
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uEye = AURA.eye;
      sh.vertexShader = 'attribute vec2 aCenter;\nuniform vec3 uEye;\nvarying float vAura;\n' + sh.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>\n  vAura = mix(${idle.toFixed(3)}, 1.0, 1.0 - smoothstep(${AURA.near.toFixed(2)}, ${AURA.far.toFixed(2)}, distance(aCenter, uEye.xz)));`,
      );
      sh.fragmentShader = 'varying float vAura;\n' + sh.fragmentShader.replace(
        'vec4 diffuseColor = vec4( diffuse, opacity );',
        'vec4 diffuseColor = vec4( diffuse * vAura, opacity );',
      );
    };
    m.customProgramCacheKey = () => `aura${idle}`;
    auraCache.set(key, m);
  }
  return m;
}
function aura(mesh, c, idle = 0) {
  const g = mesh.geometry, n = g.attributes.position.count, a = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { a[i * 2] = c.x; a[i * 2 + 1] = c.z; }
  g.setAttribute('aCenter', new THREE.BufferAttribute(a, 2));
  mesh.material = auraMat(mesh.material, idle);
  return mesh;
}

const curtains = new Map();
let curtainTex = null;
function curtainMat(accent) {
  if (!curtains.has(accent)) {
    curtainTex ??= curtainTexture();
    curtains.set(accent, new THREE.MeshBasicMaterial({
      map: curtainTex, color: new THREE.Color(accent), transparent: true, opacity: 0.24, depthWrite: false,
      side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    }));
  }
  return curtains.get(accent);
}

// ---- the station ---------------------------------------------------------------------

export function buildArchitecture(museum) {
  const rooms = museum.halls.filter((h) => !h.custom);
  const byId = Object.fromEntries(museum.halls.map((h) => [h.id, h]));
  for (const h of rooms) {
    h.wallMat = new THREE.MeshStandardMaterial({
      map: TEX.panel, normalMap: TEX.panelN, normalScale: new THREE.Vector2(0.8, 0.8),
      color: new THREE.Color(0x3e434c).lerp(new THREE.Color(h.accent), 0.08), roughness: 0.5, metalness: 0.2,
    });
    h.glowMat = neon(h.accent, .6);
    if (h.id === 'glass') h.wallMat.color.set(0x102420);
    if (h.id === 'ceremonies') h.wallMat.color.set(0x4d3536);
    if (h.id === 'habitat') h.wallMat.color.set(0x6b5141);
    wallShade(h.wallMat, { spill: new THREE.Color(h.accent), cove: PLAN.room.h - 0.28 });
  }
  wallShade(M.hull);
  wallShade(M.shell);
  buildRing(museum, rooms, byId);
  for (const h of rooms) { buildRoom(museum, h); buildLink(museum, h); }
  buildAtrium(museum, byId.lobby);
  buildCore(museum, byId.finale);
  buildTimeline(museum);
  buildSigns(museum, rooms);
  museum.hull = buildHull(museum, PLAN);
}

function buildRing(museum, rooms, byId) {
  const P = PLAN, H = P.ringH;
  const outer = ngon(P.ringOut), inner = ngon(P.ringIn);
  const ring = byId.corridor;
  ring.polys = [outer];
  ring.hole = inner;
  const white = M.glow, cyan = glow(0x7fe3ff, 2.2);

  // floor: solid deck from wall to wall
  museum.poly(outer, M.deck, 0, true, [inner]);
  museum.poly(outer, M.hullCeiling, H, false, [inner]);
  roof(museum, outer, H, [inner], glow('#92dfff', .82));
  ringCeiling(museum.root, H, (P.ringIn + P.ringOut)/2);

  // outer wall: one facet per hall, the Atrium gate on facet 0
  for (let k = 0; k < SIDES; k++) {
    const a = outer[(k + SIDES - 1) % SIDES], b = outer[k];
    const room = rooms.find((r) => r.slot === k);
    if (k === 0) {
      const G = openingOf(P.gate);
      const w = museum.wall(a, b, P.atrium.h, [{ c: 8, w: G.w, h: G.h }], { pos: M.hull, neg: M.hull }, { base: { pos: white, neg: white }, cove: { neg: white } });
      byId.lobby.gateWall = w;
      // the Atrium's gate: a deep docking collar, as wide as a hangar door
      const lobby = byId.lobby, gf = frameOf(museum, lobby.group);
      dockCollar(museum, gf, P.gate, -(P.atrium.cz - P.ringOut), WALL_T + 0.7, white);
    } else if (room) {
      const w = museum.wall(a, b, H, [{ c: 8, w: LINK_OPEN.w, h: LINK_OPEN.h }], { pos: M.hull, neg: M.hull }, { base: { pos: white }, cove: { pos: cyan } });
      room.doorWall = w;
    }
  }

  // inner wall: glass from deck to ceiling, a hull skirt below and fascia above
  for (let k = 0; k < SIDES; k++) {
    const a = inner[(k + SIDES - 1) % SIDES], b = inner[k];
    const L = halfSide(P.ringIn) * 2;
    let ops = [{ c: L / 2, w: L - 1.0, y0: 0.15, h: 5.4, glass: true, mullion: 2.3 }];
    if (k === P.bridgeFacet) {
      const bw = openingOf(P.bridge).w, bh = openingOf(P.bridge).h;
      ops = [
        { c: (0.5 + L / 2 - bw / 2 - 0.5) / 2, w: L / 2 - bw / 2 - 1.0, y0: 0.15, h: 5.4, glass: true },
        { c: L / 2, w: bw, h: bh },
        { c: L - (0.5 + L / 2 - bw / 2 - 0.5) / 2, w: L / 2 - bw / 2 - 1.0, y0: 0.15, h: 5.4, glass: true },
      ];
    }
    const w = museum.wall(a, b, H, ops, { pos: M.hull, neg: M.hull }, { y0: -2.2, base: { neg: white }, cove: { neg: cyan } });
    if (k === P.bridgeFacet) museum.bridgeWall = w;
  }

  // ribs at every corner: pillars against both walls joined by a lit ceiling beam
  const Rv = (ap) => ap / Math.cos(STEP / 2);
  for (let i = 0; i < SIDES; i++) {
    const a = phi(i) - STEP / 2, sx = Math.sin(a), sz = Math.cos(a);
    const r0 = Rv(P.ringIn) + 0.3, r1 = Rv(P.ringOut) - 0.3;
    for (const [r, face] of [[r0, 1], [r1, -1]]) {
      put(museum.root, box(0.62, H, 0.5, M.shell), sx * r, H / 2, sz * r, 0, a, 0);
      put(museum.root, strip(H - .9, .05, cyan, 'y'), sx * (r + face * 0.26), H / 2, sz * (r + face * 0.26), 0, a, 0);
      museum.addOBB(obb(sx * r, sz * r, 0.31, 0.25, a));
    }
    const mid = (r0 + r1) / 2, len = r1 - r0 + 0.5;
    put(museum.root, box(0.5, 0.4, len, M.shell), sx * mid, H - 0.2, sz * mid, 0, a, 0);
    put(museum.root, strip(len - .6, .06, cyan, 'z'), sx * mid, H - 0.41, sz * mid, 0, a, 0);
  }

  // the bus line: a lit track around the ring with data pulses flowing clockwise
  const track = ngon((P.ringIn + P.glassStrip + P.ringOut) / 2);
  const pulseTex = canvasTexture(512, 16, (g, w, h) => {
    for (const [x, len] of [[30, 60], [190, 26], [300, 90]]) {
      const gr = g.createLinearGradient(x, 0, x + len, 0);
      gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.8, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(x, 3, len, h - 6);
    }
  }, { repeat: [1, 1] });
  PULSE.tex = pulseTex;
  const pulseMat = new THREE.MeshBasicMaterial({ map: pulseTex, color: new THREE.Color(0.6, 2.2, 3.0), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const lineMat = glow(0x3fb8ff, 0.9);
  let u = 0;
  for (let k = 0; k < SIDES; k++) {
    const a = track[(k + SIDES - 1) % SIDES], b = track[k];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]), yaw = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
    const cx = (a[0] + b[0]) / 2, cz = (a[1] + b[1]) / 2;
    put(museum.root, deckStrip(len + .05, .05, lineMat), cx, 0.004, cz, 0, yaw, 0);
    museum.lightLines.push({ kind: 'floor', a, b, n: [-(b[1] - a[1]) / len, (b[0] - a[0]) / len], color: lineMat.color });
    const geo = new THREE.PlaneGeometry(len, 0.16);
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setX(i, u + uv.getX(i) * (len / 7));
    u += len / 7;
    const strip = new THREE.Mesh(geo, pulseMat);
    strip.rotation.x = -Math.PI / 2;
    const holder = new THREE.Group();
    holder.position.set(cx, 0.009, cz);
    holder.rotation.y = yaw;
    holder.add(strip);
    museum.root.add(holder);
  }
  museum.updaters.push({ always: true, update(t, dt) { pulseTex.offset.x -= dt * 0.22; } });
}

function buildRoom(museum, h) {
  const R = PLAN.room;
  const W = (x, z) => pt(h.toWorld(x, z));
  const walls = { pos: h.wallMat, neg: M.hull };
  const lines = { base: { pos: h.glowMat }, cove: { pos: h.glowMat } };
  // side walls run from the ring facet to the back; their +z faces look inward
  museum.wall(W(-R.hw, R.front), W(-R.hw, R.back), R.h, [], walls, lines);
  museum.wall(W(R.hw, R.back), W(R.hw, R.front), R.h, [], walls, lines);
  museum.wall(W(-R.hw, R.back), W(R.hw, R.back), R.h, [], walls, lines);
  // front wall, pierced by the docking tunnel
  museum.wall(W(R.hw, R.front), W(-R.hw, R.front), R.h, [{ c: R.hw, w: LINK_OPEN.w, h: LINK_OPEN.h }], walls, lines);
  h.floor = galleryFloor(h);
  museum.poly(h.polys[0], h.floor, 0);
  furnish(h);
  readingBench(h);
  const back = h.id === 'branching' ? -5.15 : -6.05;
  const x = ['tongues', 'ceremonies', 'machines'].includes(h.id) ? 2.96 : 2.7;
  walkingLoop(h, [[0, 1.65], [-1.85, 1.65], [-x, .8], [-x, back + .85], [-1.85, back]]);
  museum.poly(h.polys[0], M.hullDark, R.h, false);
  roof(museum, h.polys[0], R.h, [], neon(h.accent, .74));
  if (!periodRooms[h.id]) galleryCeiling(h, R.h);
}

// ---- docking passages ----------------------------------------------------------------
// Every join in the station (hall to ring, ring to Core, ring to Atrium) is a docking
// passage with the same octagonal profile P: inner width w, height h, top corners
// chamfered by c, collar thickness t. A collar's opening is a few centimetres narrower
// than the passage behind it, so no two surfaces ever share a plane (they would flicker).
const LIP = 0.06;
const openingOf = (P) => ({ w: P.w + 2 * P.t, h: P.h + P.t }); // the hole it cuts in a wall
const busApothem = () => (PLAN.ringIn + PLAN.glassStrip + PLAN.ringOut) / 2;

// The profile (x across, y up), as the open arch above the floor.
function linkArch(w, h, c) {
  return [[-w / 2, 0], [-w / 2, h - c], [-w / 2 + c, h], [w / 2 - c, h], [w / 2, h - c], [w / 2, 0]];
}

// A collar: a thick ∩-shaped frame, rectangular outside, the arch inside.
export function collarGeometry(ow, oh, w, h, c, depth) {
  const outline = [[-ow / 2, 0], [-ow / 2, oh], [ow / 2, oh], [ow / 2, 0], ...linkArch(w, h, c).reverse()];
  const shape = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)));
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
  g.translate(0, 0, -depth / 2);
  return g;
}

// Thin bars along the arch's edges, pushed `out` away from the passage's axis
// (negative values stand them proud of the walls, into the passage).
export function archBars(parent, w, h, c, mat, z, thick = 0.05, out = 0) {
  const pts = linkArch(w, h, c);
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
    const len = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0);
    const nx = -Math.sin(a), ny = Math.cos(a); // left of the edge: away from the axis
    // Let the two outer edges meet at each 45-degree corner.
    const extra = Math.max(0, out + thick / 2) * Math.tan(Math.PI / 8);
    const from = i === 0 ? 0 : extra, to = i === pts.length - 2 ? 0 : extra;
    const shift = (to - from) / 2;
    put(parent, strip(len + from + to, thick, mat), (x0 + x1) / 2 + nx * out + ny * shift,
      (y0 + y1) / 2 + ny * out - nx * shift, z, 0, 0, a);
  }
}

// A group in another object's pose, parented to the building (never culled with a hall).
function frameOf(museum, obj) {
  const g = new THREE.Group();
  g.position.copy(obj.position);
  g.rotation.copy(obj.rotation);
  museum.root.add(g);
  g.updateMatrixWorld(true);
  return g;
}

// A collar through a wall at local z, with light around its mouth on both faces
// and a plate over the floor seam beneath it.
function dockCollar(museum, g, P, z, depth, trim) {
  const O = openingOf(P), w = P.w - 2 * LIP, h = P.h - LIP, ow = O.w + 0.5;
  put(g, new THREE.Mesh(collarGeometry(ow, O.h + 0.28, w, h, P.c, depth), M.frame), 0, 0, z);
  for (const s of [-1, 1]) {
    const v = g.localToWorld(new THREE.Vector3(s * (w + ow) / 4, 0, z));
    museum.addOBB(obb(v.x, v.z, (ow - w) / 4, depth / 2, g.rotation.y));
  }
  for (const f of [-1, 1]) archBars(g, w, h, P.c, trim, z + f * (depth / 2 + 0.012), 0.03, 0.045);
  put(g, box(w, 0.02, depth + 0.1, M.frame), 0, 0.01, z);
}

// A passage along local z from z0 to z1 (both inside walls), in frame g; W maps local
// (x, z) to world for the walls. A gallery uses the left window bay for its introduction.
function dockTube(museum, g, W, P, z0, z1, { trim, ring, glassSides = false, ribs = 2, gallery = null }) {
  const len = z1 - z0, mid = (z0 + z1) / 2, sideH = P.h - P.c;
  const win = glassSides
    ? [{ c: len / 2, w: len - 0.9, y0: 0.14, h: sideH - 0.12, glass: true, mullion: 2.4 }]
    : [{ c: len / 2, w: len - 1.0, y0: 0.75, h: sideH - 0.35, glass: true }];
  const X = P.w / 2 + WALL_T / 2, side = { pos: M.hull, neg: M.hull }, lines = { base: { pos: trim } };
  museum.wall(W(-X, z1), W(-X, z0), sideH, gallery ? [] : win, side, lines);
  if (gallery) mountIntroduction(gallery, -P.w / 2, mid);
  museum.wall(W(X, z0), W(X, z1), sideH, win, side, lines);
  // chamfers and ceiling, with a light strip down the middle
  const th = 0.16;
  for (const sg of [-1, 1]) {
    const cx = sg * (P.w / 2 - P.c / 2), cy = P.h - P.c / 2;
    put(g, box(P.c * Math.SQRT2 + 0.12, th, len, M.hull), cx + sg * 0.707 * th / 2, cy + 0.707 * th / 2, mid, 0, 0, -sg * Math.PI / 4);
  }
  put(g, box(P.w - 2 * P.c + 0.1, th, len, M.hull), 0, P.h + th / 2, mid);
  put(g, strip(len - .8, .08, glow(0xfff4e4, .88), 'z'), 0, P.h - 0.012, mid);
  // floor, with a belly of hull beneath it
  const O = openingOf(P);
  put(g, box(O.w, 0.1, len, M.deckDark), 0, -0.05, mid);
  put(g, box(O.w + 0.3, 0.55, len - 0.2, M.hullDark), 0, -0.38, mid);
  // Keep architectural lighting steady as visitors cross each threshold.
  for (let i = 1; i <= ribs; i++) {
    const z = gallery ? mid + (i === 1 ? -1 : 1) * win[0].w / 2 : z0 + (len * i) / (ribs + 1);
    archBars(g, P.w, P.h, P.c, ring, z, .06, -.04);
  }
}

// A trace of light on the floor from local z `from` to `to` (from > to), pulses flowing along it.
function dockTrace(museum, g, from, to, accent, lineMat) {
  const tl = from - to, tm = (from + to) / 2;
  const a = g.localToWorld(new THREE.Vector3(0, 0, from)), b = g.localToWorld(new THREE.Vector3(0, 0, to));
  const n = new THREE.Vector3(1, 0, 0).transformDirection(g.matrixWorld);
  museum.lightLines.push({ kind: 'floor', a: [a.x, a.z], b: [b.x, b.z], n: [n.x, n.z], color: lineMat.color });
  put(g, deckStrip(tl, .05, lineMat, 'z'), 0, 0.025, tm);
  const geo = new THREE.PlaneGeometry(0.14, tl);
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i) * (tl / 7), uv.getX(i)); // u runs from -> to
  put(g, new THREE.Mesh(geo, linkPulseMat(accent)), 0, 0.03, tm, -Math.PI / 2, 0, 0);
}

// Hall h docks to the ring: a tunnel from its front wall to the ring's outer wall.
function buildLink(museum, h) {
  const R = PLAN.room, L = PLAN.link;
  const g = frameOf(museum, h.group);
  const W = (x, z) => pt(h.toWorld(x, z));
  const z0 = R.front, z1 = R.front + L.len;
  dockTube(museum, g, W, L, z0, z1, { trim: h.glowMat, ring: neon(h.accent, 1.0), gallery: h });
  const trim = neon(h.accent, 1.05), depth = WALL_T + 0.28;
  dockCollar(museum, g, L, z0, depth, trim);
  dockCollar(museum, g, L, z1, depth, trim);
  // the hall's trace leaves the ring's bus line (local +z points at the centre)
  dockTrace(museum, g, PLAN.ringOut + L.len + R.front - (busApothem() + 0.12), h.route[0][1], h.accent, h.glowMat);
}

const linkPulses = new Map();
function linkPulseMat(accent) {
  if (!linkPulses.has(accent)) {
    linkPulses.set(accent, new THREE.MeshBasicMaterial({
      map: PULSE.tex, color: new THREE.Color(accent).multiplyScalar(2.4), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
  }
  return linkPulses.get(accent);
}
const PULSE = { tex: null };

function buildAtrium(museum, hall) {
  const A = PLAN.atrium;
  const g = hall.group;
  const P = A.poly.map(([x, z]) => pt(hall.toWorld(x, z)));
  // The floor continues across the thickness of the gate wall.
  hall.polys = [P.map(([x,z],i)=>[x, i===0 || i===P.length-1 ? PLAN.ringOut : z])];
  const white = M.glow;
  const win = (len) => [{ c: len / 2, w: len - 0.8, y0: 0.5, h: A.h - 1.0, glass: true, mullion: 2.2 }];
  // walls, from the front-left round the back to the front-right
  const n = P.length;
  for (let i = 0; i < n; i++) {
    if (i === n - 1) continue; // the front is the ring's facet 0
    const a = P[i], b = P[(i + 1) % n];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const glassy = i >= 2 && i <= 4; // the south faces: the limb of Mars and Phobos
    // the polygon winds the other way, so walk each edge backwards to keep +z inside
    const openings = glassy ? win(len) : [];
    if (i === 3) openings[0].mullion = 0; // the armillary frames a continuous pane
    museum.wall(b, a, A.h, openings, { pos: M.hull, neg: M.hull }, { base: { pos: white }, cove: { pos: white } });
  }
  // A recessed reflector over the statue and a sealed roof around the shaft.
  museum.poly(hall.polys[0], M.deck, 0);
  museum.poly(hall.polys[0], M.hullCeiling, A.h, false);
  roof(museum, hall.polys[0], A.h, [], glow('#92dfff', .82));
  haloCeiling(g, A.h, 3.45, false);
  const c = hall.toWorld(0, 0);
  const ringG = new THREE.Mesh(new THREE.TorusGeometry(3.45, 0.05, 8, 96), glow(0xd8f4ff, 2.4));
  put(museum.root, ringG, c.x, A.h - 0.05, c.z, Math.PI / 2, 0, 0);
}

function buildCore(museum, hall) {
  const P = PLAN;
  const poly = ngon(P.core);
  // the bridge: a glass docking tube from the ring's inner wall to the Core. The Core's
  // frame has local +z pointing along the bridge facet's normal, out towards the ring.
  const k = P.bridgeFacet, B = P.bridge, BO = openingOf(B);
  const W = (x, z) => pt(hall.toWorld(x, z));
  const z0 = P.core, z1 = P.ringIn;
  hall.polys = [poly, [[-BO.w / 2, z0], [BO.w / 2, z0], [BO.w / 2, z1], [-BO.w / 2, z1]].map(([x, z]) => W(x, z))];
  const gf = frameOf(museum, hall.group);
  const gold = neon('#f2c46d', 0.8);
  // The open landing between the two tubes is also the through route to the Core.
  put(gf,label('THE CORE', 3.72,.74,{localized:true,w:1280,h:240,font:FONT.title,size:164,letterSpacing:12,color:'#ffdb9e'}),0,4.64,z1+.19);
  const gap = 2.2;
  for (const [a,b] of [[z0,bridgeLift.z-gap],[bridgeLift.z+gap,z1]]) {
    dockTube(museum, gf, W, B, a, b, { trim: gold, ring: neon('#f2c46d', .9), glassSides: true, ribs: 1 });
  }
  dockCollar(museum, gf, B, z0, WALL_T + 0.28, gold);
  dockCollar(museum, gf, B, z1, WALL_T + 0.28, gold);
  for (const [a,b] of [[busApothem()-.12,bridgeLift.z+1.72],[bridgeLift.z-1.72,P.coreGlass[1]+.3]]) {
    dockTrace(museum, gf, a, b, '#f2c46d', glow(0xf2c46d, 1.2));
  }

  // The Core retains its glass perimeter and annular floor.
  const L = halfSide(P.core) * 2;
  const white = M.glow, warm = glow(0xf0d9a8, 2.4);
  for (let i = 0; i < SIDES; i++) {
    const a = poly[(i + SIDES - 1) % SIDES], b = poly[i];
    let ops = [{ c: L / 2, w: L - 0.5, y0: 0.15, h: 7.9, glass: true }];
    if (i === k) ops = [{ c: L / 2, w: BO.w, h: BO.h }];
    museum.wall(a, b, P.coreH, ops, { pos: M.hull, neg: M.hull }, { y0: -1.2, cove: { pos: warm } });
  }
  const circle = (r, n = 64) => Array.from({ length: n }, (_, i) => { const t = (i / n) * Math.PI * 2; return [Math.cos(t) * r, Math.sin(t) * r]; });
  const [g0, g1] = P.coreGlass;
  museum.poly(poly, M.deckDark, 0, true, [circle(g1)]);
  museum.poly(circle(g1), M.window, -0.02, true, [circle(g0)]);
  museum.poly(circle(g0, 48), M.deck, 0);
  put(museum.root, new THREE.Mesh(new THREE.TorusGeometry(g1, 0.03, 6, 96), warm), 0, 0.01, 0, Math.PI / 2, 0, 0);
  put(museum.root, new THREE.Mesh(new THREE.TorusGeometry(g0, 0.03, 6, 96), warm), 0, 0.01, 0, Math.PI / 2, 0, 0);
  museum.poly(poly, M.hullCeiling, P.coreH, false);
  roof(museum, poly, P.coreH, [], gold);
  haloCeiling(museum.root, P.coreH, 3.25, true);
  for (const r of [3.25, 3.55, 7.8]) {
    put(museum.root, new THREE.Mesh(new THREE.TorusGeometry(r, .043, 6, 96), gold), 0, P.coreH+.11, 0, Math.PI/2);
  }
  put(museum.root, new THREE.Mesh(new THREE.TorusGeometry(3.25, 0.05, 8, 96), warm), 0, P.coreH - 0.05, 0, Math.PI / 2, 0, 0);
  // hull below the deck: a faceted keel, lit at the rim
  const keel = new THREE.Mesh(new THREE.CylinderGeometry(P.core / Math.cos(STEP / 2) + 0.2, 1.6, 6, SIDES, 1), M.hull);
  put(museum.root, keel, 0, -1.2 - 3, 0, 0, STEP / 2, 0);
  put(museum.root, new THREE.Mesh(new THREE.TorusGeometry(P.core + 0.3, 0.06, 6, 66), warm), 0, -1.2, 0, Math.PI / 2, 0, 0);
}

// ---- the timeline: twenty dated plates set into the deck along the inner edge --------
const TIMELINE = [
  [1843, 'Ada Lovelace publishes Note G, the first published program'],
  [1890, 'Hollerith punched cards tabulate the U.S. census'],
  [1936, 'Turing describes the universal machine'],
  [1945, 'ENIAC is switched on; it is programmed by hand with cables'],
  [1947, 'A moth is found in the Harvard Mark II: "first actual case of bug"'],
  [1952, 'Grace Hopper\'s A-0 system, an early compiler'],
  [1957, 'FORTRAN: humans write formulas, machines write machine code'],
  [1968, 'NATO conference coins the discipline "software engineering"'],
  [1969, 'Apollo guidance code lands humans on the Moon; UNIX begins'],
  [1972, 'The C language'],
  [1975, 'The Mythical Man-Month: adding people to a late project makes it later'],
  [1983, 'The GNU Project; free software takes shape'],
  [1991, 'Linux, Python and the first web page'],
  [1995, 'Java and JavaScript (the latter written in ten days)'],
  [2001, 'The Agile Manifesto is signed at a ski resort in Utah'],
  [2005, 'Git is written in about two weeks'],
  [2008, 'The great question-and-answer oracles rise'],
  [2014, 'Containers and their orchestrators fill the server halls'],
  [2021, 'The first machine pair-programmers suggest whole lines'],
  [2031, 'Approximate date of the last hand-written line of production code'],
];

function buildTimeline(museum) {
  // one atlas for all twenty plates, so they draw as a single batch
  const cw = 768, chh = 256, cols = 4, rows = 5;
  const atlas = localizedTexture(cw * cols, chh * rows, (g) => {
    TIMELINE.forEach(([year, text], i) => {
      const x = (i % cols) * cw, y = ((i / cols) | 0) * chh;
      g.save(); g.translate(x, y);
      g.fillStyle = '#050c14'; g.fillRect(0, 0, cw, chh);
      g.strokeStyle = 'rgba(127,227,255,0.8)'; g.lineWidth = 4; g.strokeRect(10, 10, cw - 20, chh - 20);
      g.fillStyle = '#9feaff'; g.font = `500 88px ${FONT.display}`; g.letterSpacing = '6px';
      g.fillText(year === 2031 ? t('c. 2031', '约 2031') : String(year), 40, 112);
      g.letterSpacing = '0px';
      g.fillStyle = '#dcebf2'; g.font = `29px ${FONT.display}`;
      drawWrapped(g, tr(text), 40, 166, cw - 80, 36);
      g.restore();
    });
  });
  const mat = new THREE.MeshBasicMaterial({ map: atlas, color: new THREE.Color(1.1, 1.1, 1.1) });
  const ap = PLAN.ringIn + PLAN.glassStrip + 0.75;
  TIMELINE.forEach((_, i) => {
    const k = 1 + (i >> 1), [nx, nz] = normal(k);
    const along = (i % 2 === 0 ? -1 : 1) * 3.4;
    const tx = -Math.cos(phi(k)), tz = Math.sin(phi(k)); // clockwise tangent
    const geo = new THREE.PlaneGeometry(1.5, 0.5);
    const uv = geo.attributes.uv, u0 = (i % cols) / cols, v0 = 1 - (((i / cols) | 0) + 1) / rows;
    for (let j = 0; j < uv.count; j++) uv.setXY(j, u0 + uv.getX(j) / cols, v0 + uv.getY(j) / rows);
    const m = new THREE.Mesh(geo, mat);
    m.rotation.x = -Math.PI / 2;
    const holder = new THREE.Group();
    holder.position.set(nx * ap + tx * along, 0.006, nz * ap + tz * along);
    holder.rotation.y = Math.atan2(Math.cos(phi(k)), -Math.sin(phi(k)));
    holder.add(m);
    museum.root.add(holder);
  });
}

// Hall names over each door, on the ring side, as one atlas.
function buildSigns(museum, rooms) {
  const cw = 1280, chh = 320, cols = 2, rows = Math.ceil(rooms.length / 2);
  const atlas = localizedTexture(cw * cols, chh * rows, (g) => {
    rooms.forEach((h, i) => {
      const x = (i % cols) * cw, y = ((i / cols) | 0) * chh;
      g.save(); g.translate(x, y);
      g.textAlign = 'center';
      g.fillStyle = h.accent; g.font = `500 52px ${FONT.display}`; g.letterSpacing = '18px';
      g.fillText(hallNumber(h.roman).toUpperCase(), cw / 2, 78);
      g.letterSpacing = '2px'; g.fillStyle = '#f2f7fa'; g.font = `500 100px ${FONT.title}`;
      g.fillText(hallText(h).title, cw / 2, 196, cw - 64);
      g.font = `400 40px ${FONT.display}`; g.fillStyle = 'rgba(190,214,226,0.85)';
      g.fillText(hallText(h).era, cw / 2, 270);
      g.restore();
    });
  });
  const mat = new THREE.MeshBasicMaterial({ map: atlas, transparent: true, depthWrite: false, color: new THREE.Color(1.3, 1.3, 1.3) });
  rooms.forEach((h, i) => {
    const geo = new THREE.PlaneGeometry(4.2, 1.05);
    const uv = geo.attributes.uv, u0 = (i % cols) / cols, v0 = 1 - (((i / cols) | 0) + 1) / rows;
    for (let j = 0; j < uv.count; j++) uv.setXY(j, u0 + uv.getX(j) / cols, v0 + uv.getY(j) / rows);
    const [nx, nz] = normal(h.slot), ap = PLAN.ringOut - WALL_T / 2 - 0.03;
    put(museum.root, new THREE.Mesh(geo, mat), nx * ap - Math.sin(phi(h.slot)) * 0.25, LINK_OPEN.h + 0.25 + 0.72, nz * ap - Math.cos(phi(h.slot)) * 0.25, 0, phi(h.slot) + Math.PI, 0);
  });
}
