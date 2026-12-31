// Small modelling vocabulary shared by every hall: primitives, plinths, vitrines,
// figures, screens, keyboards, books. Everything is built from code.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { M, screenMat, printMat, glow, neon } from './materials.js';
import { radialTexture, beamTexture, textTexture, canvasTexture, FONT, wrapLines } from './textures.js';

// ---- primitives ------------------------------------------------------------------

export function put(parent, obj, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  obj.position.set(x, y, z);
  obj.rotation.set(rx, ry, rz);
  parent.add(obj);
  return obj;
}

export const box = (w, h, d, mat) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
export const rbox = (w, h, d, r, mat, seg = 2) => new THREE.Mesh(new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2, h / 2, d / 2)), mat);
export const cyl = (rt, rb, h, mat, seg = 24, open = false) => new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg, 1, open), mat);
export const sph = (r, mat, ws = 20, hs = 14) => new THREE.Mesh(new THREE.SphereGeometry(r, ws, hs), mat);
export const plane = (w, h, mat) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
export const torus = (r, t, mat, rs = 10, ts = 32, arc = Math.PI * 2) => new THREE.Mesh(new THREE.TorusGeometry(r, t, rs, ts, arc), mat);

// Box whose bottom sits at y (handy for stacking).
export function block(parent, w, h, d, mat, x = 0, y = 0, z = 0) {
  return put(parent, box(w, h, d, mat), x, y + h / 2, z);
}

// A capsule spanning two points: the unit of every limb and cable.
const UP = new THREE.Vector3(0, 1, 0);
export function limb(parent, a, b, r, mat, seg = 10) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const len = A.distanceTo(B);
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, Math.max(0.001, len), 4, seg), mat);
  m.position.copy(A).add(B).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(UP, B.clone().sub(A).normalize());
  parent.add(m);
  return m;
}

export function tube(parent, points, r, mat, seg = 48) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  const m = new THREE.Mesh(new THREE.TubeGeometry(curve, seg, r, 8, false), mat);
  parent.add(m);
  return m;
}

// ---- museum furniture ----------------------------------------------------------

// Glow that is dim until a visitor comes near (museum.js turns userData.aura into a fade).
const proxCache = new Map();
export function proximityGlow(color, k = 1.7, idle = 0.25) {
  const key = `${color}:${k}:${idle}`;
  if (!proxCache.has(key)) {
    const m = glow(color, k).clone();
    m.userData.aura = idle;
    proxCache.set(key, m);
  }
  return proxCache.get(key);
}

// The same, for a saturated hall accent held at a steady luminance (see neon).
export function proximityNeon(color, lum = 1.3, idle = 0.25) {
  const key = `n:${new THREE.Color(color).getHexString()}:${lum}:${idle}`;
  if (!proxCache.has(key)) {
    const m = neon(color, lum).clone();
    m.userData.aura = idle;
    proxCache.set(key, m);
  }
  return proxCache.get(key);
}

// A label cut from a texture atlas of `cols` x `rows` cells: many labels, one material,
// so a whole family of captions merges into a single draw.
export function atlasLabel(w, h, mat, i, cols, rows) {
  const g = new THREE.PlaneGeometry(w, h);
  const uv = g.attributes.uv, c = i % cols, r = (i / cols) | 0;
  for (let k = 0; k < uv.count; k++) uv.setXY(k, (c + uv.getX(k)) / cols, 1 - (r + 1 - uv.getY(k)) / rows);
  return new THREE.Mesh(g, mat);
}

// A graphite plinth with softened edges under a pale stone cap, on a recessed kick that
// lights as you approach, so the plinth seems to hover.
export function plinth(w = 0.7, d = 0.7, h = 1.0, mat = M.plinthBody) {
  const g = new THREE.Group();
  const cap = 0.035, body = h - 0.06 - cap;
  block(g, w - 0.1, 0.06, d - 0.1, M.frame, 0, 0, 0);
  block(g, w - 0.08, 0.012, d - 0.08, proximityGlow(0xcfefff, 1.7, 0.25), 0, 0.044, 0);
  put(g, rbox(w, body, d, 0.014, mat, 2), 0, 0.06 + body / 2, 0);
  put(g, rbox(w + 0.012, cap, d + 0.012, 0.01, M.plinthTop, 2), 0, h - cap / 2, 0);
  g.userData.top = h;
  return g;
}

export function vitrine(w, d, h) {
  const g = new THREE.Group();
  put(g, box(w, h, d, M.glass), 0, h / 2, 0);
  const e = 0.015;
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) block(g, e, h, e, M.darkMetal, (x * w) / 2, 0, (z * d) / 2);
  block(g, w + e, e, e, M.darkMetal, 0, h - e, d / 2);
  block(g, w + e, e, e, M.darkMetal, 0, h - e, -d / 2);
  block(g, e, e, d + e, M.darkMetal, w / 2, h - e, 0);
  block(g, e, e, d + e, M.darkMetal, -w / 2, h - e, 0);
  return g;
}

// Plinth + glass case; returns {group, top} where `top` is a Group sitting on the plinth.
export function caseOnPlinth(w, d, ph = 1.0, ch = 0.5, glass = true) {
  const group = new THREE.Group();
  group.add(plinth(w, d, ph));
  const top = new THREE.Group();
  top.position.y = ph;
  top.name = 'case-contents';
  group.add(top);
  if (glass) put(group, vitrine(w - 0.04, d - 0.04, ch), 0, ph, 0).name = 'case-cover';
  return { group, top };
}

export function plant(g, x, z) {
  const p = new THREE.Group();
  put(p, cyl(0.42, 0.36, 0.62, M.shell, 32), 0, 0.31, 0);
  put(p, cyl(0.43, 0.43, 0.02, glow(0x8fd8ff, 2), 32), 0, 0.05, 0);
  const foliage = [0x38674d, 0x549062, 0x619057].map(color => new THREE.MeshStandardMaterial({ color, roughness: .65 }));
  put(p, cyl(.38, .38, .022, M.darkWood), 0, .62, 0);
  for (let i = 0; i < 19; i++) {
    const a = i * 2.4, reach = .18 + .4 * (i / 19);
    const x = Math.cos(a) * reach, z = Math.sin(a) * reach, y = 1.96 - reach * 1.45 + .12 * Math.cos(i);
    limb(p, [0, .61, 0], [x, y, z], .012, foliage[0]);
    const leaf = put(p, sph(1, foliage[i % 3], 10, 8), x, y, z);
    leaf.scale.set(.13, .41, .034);
    leaf.rotation.set(.25 + reach * 2, Math.PI / 2 - a, 0, 'YXZ');
  }
  p.add(contactShadow(1.4, 1.4, 0.4));
  put(g, p, x, 0, z);
}

// A seat in the archive's style: a white slab on a dark spine with light beneath.
export function bench(len = 2.2) {
  const g = new THREE.Group();
  put(g, rbox(len, 0.1, 0.56, 0.045, M.shell, 3), 0, 0.45, 0);
  put(g, box(len - 0.6, 0.38, 0.26, M.frame), 0, 0.21, 0);
  put(g, box(len - 0.64, 0.012, 0.3, glow(0x8fd8ff, 1.8)), 0, 0.395, 0);
  g.add(contactShadow(len + 0.4, 0.95, 0.3));
  return g;
}

const shadowTex = { t: null };
export function contactShadow(w, d, opacity = 0.45) {
  shadowTex.t ??= radialTexture('rgba(0,0,0,1)', 'rgba(0,0,0,0)');
  const m = plane(w, d, new THREE.MeshBasicMaterial({ map: shadowTex.t, transparent: true, opacity, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.004;
  m.renderOrder = 1;
  return m;
}

const poolTex = { t: null };
export function lightPool(r, color = 0xfff1d6, opacity = 0.35) {
  poolTex.t ??= radialTexture('rgba(255,255,255,1)', 'rgba(255,255,255,0)');
  const m = plane(r * 2, r * 2, new THREE.MeshBasicMaterial({
    map: poolTex.t, color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
  }));
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.006;
  return m;
}

const beamT = { t: null };
export function lightBeam(rTop, rBot, h, color = 0xfff3dc, opacity = 0.07) {
  beamT.t ??= beamTexture();
  const m = new THREE.Mesh(
    new THREE.CylinderGeometry(rTop, rBot, h, 32, 1, true),
    new THREE.MeshBasicMaterial({
      map: beamT.t, color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending, toneMapped: false,
    }),
  );
  m.renderOrder = 2;
  return m;
}

export function label(text, w, h, opts = {}) {
  const tex = textTexture(text, { w: Math.round(512 * (w / h)), h: 512, aspect: w / h, ...opts });
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: !opts.bg, toneMapped: false, ...(opts.matOpts || {}) });
  if (opts.lit) {
    const lm = new THREE.MeshStandardMaterial({ map: tex, transparent: !opts.bg, roughness: 0.8 });
    return plane(w, h, lm);
  }
  return plane(w, h, mat);
}

export function printedPlane(w, h, tex, opts) { return plane(w, h, printMat(tex, opts)); }

// ---- figures (rendered as museum statuary) ----------------------------------------

const POSES = {
  stand: {
    head: [0, 1.62, 0], neck: [0, 1.47, 0], chestTop: [0, 1.36, 0], pelvis: [0, 1.0, 0],
    sh: [0.19, 1.41, 0], el: [0.24, 1.13, -0.02], ha: [0.25, 0.86, 0.04],
    hip: [0.1, 0.95, 0], kn: [0.11, 0.51, 0.02], ft: [0.12, 0.07, 0.0],
  },
  standCup: {
    head: [0, 1.62, 0], neck: [0, 1.47, 0], chestTop: [0, 1.36, 0], pelvis: [0, 1.0, 0],
    sh: [0.19, 1.41, 0], el: [0.24, 1.13, 0.0], ha: [0.21, 1.12, 0.27],
    shL: [-0.19, 1.41, 0], elL: [-0.24, 1.13, -0.02], haL: [-0.25, 0.86, 0.04],
    hip: [0.1, 0.95, 0], kn: [0.11, 0.51, 0.02], ft: [0.12, 0.07, 0.0],
  },
  sitType: {
    head: [0, 1.15, 0.2], neck: [0, 1.03, 0.14], chestTop: [0, 0.97, 0.1], pelvis: [0, 0.56, -0.02],
    sh: [0.19, 0.99, 0.1], el: [0.23, 0.76, 0.24], ha: [0.13, 0.77, 0.5],
    hip: [0.1, 0.52, 0], kn: [0.11, 0.52, 0.44], ft: [0.12, 0.06, 0.5],
  },
};

export function figure(pose = 'stand', mat = M.marble, extra = {}) {
  const p = POSES[pose];
  const g = new THREE.Group();
  const mir = (v) => [-v[0], v[1], v[2]];
  // torso, slightly flattened
  const torso = limb(g, p.pelvis, p.chestTop, 0.155, mat, 12);
  torso.scale.set(1.12, 1, 0.72);
  limb(g, [p.pelvis[0] - 0.1, p.pelvis[1], p.pelvis[2]], [p.pelvis[0] + 0.1, p.pelvis[1], p.pelvis[2]], 0.13, mat);
  limb(g, p.neck, p.chestTop, 0.055, mat);
  const head = put(g, sph(0.105, mat, 24, 18), ...p.head);
  head.scale.set(.92, 1.16, 1);
  // A carved brow, hairline, ears and collar give the marble figures a profile.
  const [x, y, z] = p.head;
  const hair = put(g, sph(.11, mat), x, y + .048, z - .018);
  hair.scale.set(1, .82, 1.02);
  put(g, sph(.023, mat), x, y - .016, z + .097).scale.set(.74, 1.15, 1);
  for (const s of [-1, 1]) {
    put(g, sph(.022, mat), x + s * .094, y - .01, z).scale.set(.57, 1.4, 1);
    limb(g, [s * .09, p.neck[1], p.neck[2]], [0, p.neck[1] - .12, p.neck[2] + .095], .018, mat);
  }
  if (pose === 'sitType' || extra.glasses) {
    for (const s of [-1, 1]) {
      put(g, torus(.038, .005, mat), x + s * .044, y + .004, z + .102);
      limb(g, [s * .082, y + .012, z + .102], [s * .1, y + .01, z], .005, mat);
    }
    limb(g, [-.008, y, z + .105], [.008, y, z + .105], .006, mat);
  }
  if (extra.bun) put(g, sph(.069, mat), 0, y + .09, z - .095);
  limb(g, mir(p.sh), p.sh, 0.07, mat);
  // right arm
  limb(g, p.sh, p.el, 0.052, mat); limb(g, p.el, p.ha, 0.045, mat);
  // left arm (mirrored unless pose overrides)
  limb(g, p.shL || mir(p.sh), p.elL || mir(p.el), 0.052, mat); limb(g, p.elL || mir(p.el), p.haL || mir(p.ha), 0.045, mat);
  // legs
  for (const s of [1, -1]) {
    const f = (v) => [v[0] * s, v[1], v[2]];
    limb(g, f(p.hip), f(p.kn), 0.075, mat);
    limb(g, f(p.kn), f(p.ft), 0.06, mat);
    put(g, rbox(0.1, 0.07, 0.24, 0.03, mat), p.ft[0] * s, 0.035, p.ft[2] + 0.06);
  }
  if (extra.cup) {
    const cup = put(g, cyl(0.04, 0.035, 0.1, extra.cupMat || mat), p.ha[0], p.ha[1] + 0.05, p.ha[2]);
    cup.name = 'cup';
  }
  g.userData.pose = p;
  return g;
}

// ---- computing hardware --------------------------------------------------------

// Cathode-ray terminal. Origin at bottom centre, screen facing +Z.
export function crt({ tex, w = 0.42, body = M.beige, screenIntensity = 1.4, depth = 0.42 } = {}) {
  const g = new THREE.Group();
  const h = w * 0.86;
  put(g, rbox(w, h, 0.07, 0.02, body), 0, h / 2, 0);
  // tapered tube housing
  const bg = new THREE.CylinderGeometry(w * 0.32, w * 0.62, depth, 4, 1);
  bg.rotateY(Math.PI / 4); bg.scale(1, 1, 0.82); bg.rotateX(-Math.PI / 2); bg.computeVertexNormals();
  put(g, new THREE.Mesh(bg, body), 0, h / 2, -depth / 2);
  // screen + recess
  put(g, box(w * 0.84, h * 0.76, 0.01, M.blackPlastic), 0, h * 0.53, 0.032);
  const screen = put(g, plane(w * 0.78, h * 0.68, screenMat(tex, screenIntensity)), 0, h * 0.53, 0.0385);
  // front panel badge & knobs
  put(g, box(w * 0.18, 0.012, 0.004, M.greyPlastic), -w * 0.3, h * 0.07, 0.037);
  put(g, cyl(0.012, 0.012, 0.012, M.greyPlastic, 12), w * 0.36, h * 0.08, 0.04, Math.PI / 2);
  g.userData.screen = screen;
  g.userData.h = h;
  return g;
}

// Flat panel monitor on a stand. Origin at the foot.
export function lcd({ tex, w = 0.56, h = 0.34, intensity = 1.2, body = M.blackPlastic } = {}) {
  const g = new THREE.Group();
  block(g, 0.22, 0.015, 0.16, body, 0, 0, 0);
  put(g, box(0.04, 0.26, 0.025, body), 0, 0.14, -0.02);
  const y = 0.12 + h / 2 + 0.03;
  put(g, rbox(w + 0.02, h + 0.02, 0.025, 0.006, body), 0, y, 0);
  const screen = put(g, plane(w, h, screenMat(tex, intensity)), 0, y, 0.0131);
  g.userData.screen = screen;
  return g;
}

let keyGeo;
// Keyboard with individually instanced keycaps. Origin at bottom centre.
export function keyboard({ w = 0.46, d = 0.17, cols = 15, rows = 5, caseMat = M.beige, keyMat = M.putty, tilt = 0.06 } = {}) {
  const g = new THREE.Group();
  const caseM = put(g, rbox(w, 0.03, d, 0.008, caseMat), 0, 0.015, 0);
  caseM.rotation.x = tilt;
  keyGeo ??= new RoundedBoxGeometry(1, 1, 1, 1, 0.12);
  const kw = (w - 0.03) / cols, kd = (d - 0.03) / rows;
  const inst = new THREE.InstancedMesh(keyGeo, keyMat, cols * rows);
  const mtx = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt, 0, 0)), s = new THREE.Vector3(), p = new THREE.Vector3();
  let i = 0;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    let sx = kw * 0.86;
    if (r === rows - 1 && c > 3 && c < cols - 4) { // space bar
      if (c !== 4) { mtx.makeScale(0, 0, 0); inst.setMatrixAt(i++, mtx); continue; }
      sx = kw * (cols - 8) - kw * 0.14;
      p.set(-w / 2 + 0.015 + kw * 4 + sx / 2 + kw * 0.07, 0, 0);
    } else p.set(-w / 2 + 0.015 + kw * (c + 0.5), 0, 0);
    const z = -d / 2 + 0.015 + kd * (r + 0.5);
    p.y = 0.036 - z * Math.sin(tilt) + 0.006;
    p.z = z;
    s.set(sx, 0.018, kd * 0.84);
    mtx.compose(p, q, s);
    inst.setMatrixAt(i++, mtx);
  }
  g.add(inst);
  return g;
}

export function mouse(mat = M.beige) {
  const m = sph(0.03, mat, 16, 10);
  m.scale.set(1, 0.55, 1.6);
  m.position.y = 0.012;
  const g = new THREE.Group(); g.add(m);
  return g;
}

export function mug(mat = M.whitePlastic, text) {
  const g = new THREE.Group();
  put(g, cyl(0.042, 0.038, 0.1, mat, 20), 0, 0.05, 0);
  put(g, cyl(0.036, 0.036, 0.004, new THREE.MeshStandardMaterial({ color: 0x2a1408, roughness: 0.2 }), 20), 0, 0.088, 0);
  put(g, torus(0.026, 0.008, mat, 8, 16, Math.PI), 0.044, 0.05, 0, 0, 0, -Math.PI / 2);
  if (text) {
    const tex = textTexture(text, { w: 256, h: 128, size: 34, color: '#333', font: FONT.sans, weight: '700' });
    const lab = new THREE.Mesh(new THREE.CylinderGeometry(0.0425, 0.0385, 0.05, 20, 1, true, -0.8, 1.6), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.4 }));
    put(g, lab, 0, 0.055, 0);
  }
  return g;
}

export function can(color = 0x1a7f3c) {
  const g = new THREE.Group();
  put(g, cyl(0.033, 0.033, 0.12, new THREE.MeshStandardMaterial({ color, metalness: 0.7, roughness: 0.3 }), 18), 0, 0.06, 0);
  put(g, cyl(0.03, 0.033, 0.006, M.steel, 18), 0, 0.123, 0);
  return g;
}

// ---- paper goods ---------------------------------------------------------------

export function book(w, h, d, color, spineText = '', opts = {}) {
  const g = new THREE.Group();
  const cover = new THREE.MeshStandardMaterial({ color, roughness: 0.7 });
  const pages = new THREE.MeshStandardMaterial({ color: 0xeee6d0, roughness: 0.95 });
  const tex = canvasTexture(128, Math.round(128 * (h / d)), (gx, cw, ch) => {
    gx.fillStyle = '#' + new THREE.Color(color).getHexString(); gx.fillRect(0, 0, cw, ch);
    gx.fillStyle = opts.bandColor || 'rgba(255,255,255,0.15)';
    gx.fillRect(0, ch * 0.08, cw, 6); gx.fillRect(0, ch * 0.9, cw, 6);
    gx.save(); gx.translate(cw / 2, ch / 2); gx.rotate(-Math.PI / 2);
    gx.fillStyle = opts.textColor || '#f3ead2';
    gx.textAlign = 'center'; gx.textBaseline = 'middle';
    let size = Math.min(cw * 0.5, 40);
    gx.font = `600 ${size}px ${FONT.serif}`;
    while (gx.measureText(spineText).width > ch * 0.78 && size > 10) { size -= 2; gx.font = `600 ${size}px ${FONT.serif}`; }
    gx.fillText(spineText, 0, 0);
    gx.restore();
  });
  const spine = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 });
  // material order: +x, -x, +y, -y, +z (spine faces viewer), -z
  const m = new THREE.Mesh(new THREE.BoxGeometry(d, h, w), [cover, cover, pages, pages, spine, pages]);
  m.position.y = h / 2;
  g.add(m);
  return g;
}

export function stickyNote(text, color = '#ffe66b', s = 0.076, fontScale = 1) {
  const tex = canvasTexture(128, 128, (g, w, h) => {
    g.fillStyle = color; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(0,0,0,0.06)'; g.fillRect(0, 0, w, 18);
    g.fillStyle = '#20232a';
    g.font = `${Math.round(19 * fontScale)}px ${FONT.hand}`;
    g.textAlign = 'center';
    const lines = wrapLines(g, text, w - 14);
    let y = h / 2 - (lines.length - 1) * 11 + 6;
    for (const l of lines) { g.fillText(l, w / 2, y); y += 22 * fontScale; }
  });
  return plane(s, s, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, side: THREE.DoubleSide }));
}

export function paperStack(w, d, h, mat = M.paper) {
  const g = new THREE.Group();
  const n = Math.max(1, Math.round(h / 0.03));
  for (let i = 0; i < n; i++) {
    const m = put(g, box(w, h / n * 0.96, d, mat), (Math.random() - 0.5) * 0.01, (i + 0.5) * (h / n), (Math.random() - 0.5) * 0.01);
    m.rotation.y = (Math.random() - 0.5) * 0.04;
  }
  return g;
}

// Framed panel hung on a wall: origin at its centre, front at +Z.
export function framedPanel(w, h, tex, { frame = M.trim, depth = 0.04, emissive = false, intensity = 1 } = {}) {
  const g = new THREE.Group();
  put(g, box(w + 0.06, h + 0.06, depth, frame), 0, 0, 0);
  const mat = emissive ? screenMat(tex, intensity) : printMat(tex);
  put(g, plane(w, h, mat), 0, 0, depth / 2 + 0.001);
  return g;
}
