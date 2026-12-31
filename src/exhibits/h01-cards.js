import { english } from '../i18n/collection.js';
import { coreMemory as coreMemoryActivity } from './activities.js';
// HALL I: The Age of Cards & Iron (1890-1975)
import * as THREE from 'three';
import { M } from '../world/materials.js';
import { put, box, cyl, plane, block, tube, plinth, caseOnPlinth, rbox, keyboard, framedPanel, torus, paperStack } from '../world/props.js';
import { canvasTexture, FONT, drawWrapped, textTexture, rng } from '../world/textures.js';
import { drawPunchCard } from './punchcard.js';

const FORTRAN = '      DO 10 I = 1, 100                                                  HELO0010';

export function build(hall, ctx) {
  giantCard(hall);
  cardDeck(hall);
  hamiltonStack(hall);
  coreMemory(hall);
  flowchartTemplate(hall);
  patchPanel(hall);
  tapeDrive(hall);
  keypunch(hall);
  mainframe(hall);
  tabulator(hall);
}

// ---- The mainframe ------------------------------------------------------------------
function mainframe(hall) {
  const o = new THREE.Group();
  const shell = new THREE.MeshStandardMaterial({ color: 0xd6d2c4, roughness: 0.55 });
  const blue = new THREE.MeshStandardMaterial({ color: 0x2c4a7a, roughness: 0.5 });
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 0.82;
    block(o, 0.8, 1.8, 0.7, shell, x, 0, -0.2);
    block(o, 0.8, 0.12, 0.72, blue, x, 1.8, -0.2);
    block(o, 0.78, 0.06, 0.02, blue, x, 0.08, 0.16);
    put(o, box(0.02, 1.4, 0.005, new THREE.MeshStandardMaterial({ color: 0x9a968a })), x + 0.39, 0.95, 0.152);
  }
  // operator console with a field of lamps
  const con = new THREE.Group();
  block(con, 1.5, 0.72, 0.6, shell, 0, 0, 0);
  const panel = new THREE.Group();
  panel.position.set(0, 0.95, -0.12); panel.rotation.x = -0.35;
  put(panel, box(1.5, 0.5, 0.06, blue), 0, 0, 0);
  const cols = 32, rows = 8;
  const lamps = new THREE.InstancedMesh(new THREE.CircleGeometry(0.009, 8), new THREE.MeshBasicMaterial({ toneMapped: false }), cols * rows);
  const m4 = new THREE.Matrix4(); let k = 0;
  const on = new THREE.Color(0xffd27a), off = new THREE.Color(0x3a3020);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    m4.makeTranslation(-0.66 + c * 0.0426, 0.17 - r * 0.042, 0.031);
    lamps.setMatrixAt(k, m4); lamps.setColorAt(k, Math.random() > 0.5 ? on : off); k++;
  }
  panel.add(lamps);
  for (let c = 0; c < 18; c++) put(panel, box(0.012, 0.035, 0.02, M.whitePlastic), -0.6 + c * 0.07, -0.19, 0.04);
  con.add(panel);
  block(con, 1.5, 0.04, 0.32, shell, 0, 0.72, 0.16);
  put(o, con, 0, 0, 0.95);
  const tag = textTexture('CENTRAL PROCESSING UNIT', { w: 768, h: 64, size: 34, color: '#2c4a7a', font: FONT.sans, weight: '700' });
  put(o, plane(0.72, 0.06, new THREE.MeshBasicMaterial({ map: tag, transparent: true })), 0, 1.6, 0.152);
  let acc = 0;
  hall.add({
    id: 'mainframe', orbit: 'full', object: o, merge: true, pos: [0, -3.12],
    placard: { x: 1.65, z: .85 },
    ...english['mainframe'],
    update(t, dt) {
      acc += dt;
      if (acc < 0.12) return;
      acc = 0;
      for (let i = 0; i < 24; i++) lamps.setColorAt((Math.random() * cols * rows) | 0, Math.random() > 0.5 ? on : off);
      lamps.instanceColor.needsUpdate = true;
    },
  });
}

// ---- The Punched Card -------------------------------------------------------------
function giantCard(hall) {
  const tex = canvasTexture(2048, 902, (g, w, h) => drawPunchCard(g, w, h, FORTRAN));
  const o = new THREE.Group();
  put(o, box(3.0, 1.36, 0.05, M.trim), 0, 2.15, 0.025);
  put(o, plane(2.9, 1.277, new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.85 })), 0, 2.15, 0.052);
  hall.add({
    id: 'punched-card', object: o, pos: [0, -8.84], wall: true, collide: false,
    placard: { wall: true, x: 1.85, y: 1.2, z: 0.03 },
    ...english['punched-card'],
    action: 'Punch a card', widget: punchWidget,
  });
}

function punchWidget(el, ctx) {
  el.innerHTML = '<h3>Keypunch your own card</h3><input id="pc-in" aria-label="Card text" maxlength="80" spellcheck="false" value="HELLO, WORLD" /><canvas id="pc-cv" width="1400" height="616"></canvas><p class="small">Letters, digits and most punctuation encode exactly as on an IBM 029. Lowercase did not exist.</p>';
  const inp = el.querySelector('#pc-in'), cv = el.querySelector('#pc-cv');
  const draw = () => { const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); drawPunchCard(g, cv.width, cv.height, inp.value, { holeColor: '#121316' }); };
  inp.addEventListener('input', () => { inp.value = inp.value.toUpperCase(); draw(); ctx.audio.play('click'); });
  draw();
}

// ---- A program in a box ---------------------------------------------------------
function cardDeck(hall) {
  const { group, top } = caseOnPlinth(0.8, 0.6, 1.0, 0.32);
  // open tray
  const tray = new THREE.Group();
  block(tray, 0.24, 0.012, 0.5, M.wood, 0, 0, 0);
  for (const x of [-0.115, 0.115]) block(tray, 0.012, 0.07, 0.5, M.wood, x, 0, 0);
  for (const z of [-0.245, 0.245]) block(tray, 0.24, 0.07, 0.012, M.wood, 0, 0, z);
  const edge = canvasTexture(256, 512, (g, w, h) => {
    g.fillStyle = '#e8dbb4'; g.fillRect(0, 0, w, h);
    const r = rng(3);
    for (let y = 0; y < h; y += 2) { g.fillStyle = `rgba(120,100,60,${r() * 0.18})`; g.fillRect(0, y, w, 1); }
    // the diagonal marker stripe: if the deck falls, the line puts it back in order
    g.strokeStyle = '#b3262a'; g.lineWidth = 16;
    g.beginPath(); g.moveTo(10, 10); g.lineTo(w - 10, h - 10); g.stroke();
    g.strokeStyle = '#1f4fa0'; g.lineWidth = 10;
    g.beginPath(); g.moveTo(w - 20, 10); g.lineTo(20, h - 10); g.stroke();
  });
  const stock = new THREE.MeshStandardMaterial({ color: 0xe8dbb4, roughness: 0.9 });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(0.187, 0.083, 0.42), [stock, stock, new THREE.MeshStandardMaterial({ map: edge, roughness: 0.9 }), stock, stock, stock]);
  put(tray, deck, 0, 0.012 + 0.0415, -0.02);
  // a few stray cards poking up
  for (const [z, dy] of [[-0.12, 0.02], [0.06, 0.012]]) put(tray, box(0.187, 0.083, 0.002, stock), 0, 0.054 + dy, z);
  // rubber band around a smaller loose deck
  const loose = new THREE.Group();
  put(loose, box(0.187, 0.04, 0.083, stock), 0, 0.02, 0);
  put(loose, box(0.19, 0.042, 0.006, new THREE.MeshStandardMaterial({ color: 0xa0522d, roughness: 0.6 })), 0, 0.02, 0.0);
  put(top, tray, -0.12, 0, 0, 0, 0.25, 0);
  put(top, loose, 0.22, 0, 0.1, 0, -0.4, 0);
  hall.add({
    id: 'card-deck', object: group, pos: [-4.65, -5.05], rot: 1.04,
    placard: { left: true },
    ...english['card-deck'],
  });
}

// ---- The Stack of Hamilton -------------------------------------------------------
function hamiltonStack(hall) {
  const o = new THREE.Group();
  block(o, 1.1, 0.12, 0.75, M.plinthDark, 0, 0, 0);
  const r = rng(12);
  let y = 0.12;
  const papers = [M.paper, M.paperGreenbar, new THREE.MeshStandardMaterial({ color: 0xdcd3bd, roughness: 0.95 })];
  const binder = new THREE.MeshStandardMaterial({ color: 0x23375e, roughness: 0.6 });
  while (y < 1.77) {
    const h = 0.025 + r() * 0.06;
    const isBinder = r() < 0.18;
    const m = put(o, box(0.38 + r() * 0.03, h, 0.29 + r() * 0.02, isBinder ? binder : papers[(r() * 3) | 0]), (r() - 0.5) * 0.025 - 0.15, y + h / 2, (r() - 0.5) * 0.02);
    m.rotation.y = (r() - 0.5) * 0.08;
    y += h;
  }
  // measuring rod
  put(o, box(0.03, 1.65, 0.03, M.brass), 0.28, 0.12 + 0.825, 0);
  for (let i = 0; i <= 16; i++) put(o, box(i % 5 === 0 ? 0.08 : 0.05, 0.004, 0.032, M.brass), 0.28 + 0.02, 0.12 + i * 0.1, 0);
  const tag = textTexture('1.65 m', { w: 256, h: 96, size: 52, color: '#e3c07a', font: FONT.serif });
  put(o, plane(0.22, 0.08, new THREE.MeshBasicMaterial({ map: tag, transparent: true })), 0.42, 1.74, 0.0);
  hall.add({
    id: 'hamilton-stack', object: o, pos: [6.08, -6.8], rot: -0.74,
    ...english['hamilton-stack'],
  });
}

// ---- Magnetic core memory -------------------------------------------------------
function coreMemory(hall) {
  const { group, top } = caseOnPlinth(0.75, 0.6, 1.0, 0.6);
  const frame = new THREE.Group();
  const n = 24, sp = 0.011, size = n * sp;
  const fm = M.darkWood;
  for (const s of [-1, 1]) {
    put(frame, box(size + 0.04, 0.02, 0.012, fm), 0, s * (size / 2 + 0.01), 0);
    put(frame, box(0.02, size + 0.04, 0.012, fm), s * (size / 2 + 0.01), 0, 0);
  }
  const geo = new THREE.TorusGeometry(0.0032, 0.0012, 5, 10);
  const cores = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: 0x2a221c, roughness: 0.5, metalness: 0.3 }), n * n);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  let k = 0;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    e.set(0, Math.PI / 2, ((i + j) % 2 ? 1 : -1) * Math.PI / 4);
    q.setFromEuler(e);
    m4.compose(new THREE.Vector3(-size / 2 + (i + 0.5) * sp, -size / 2 + (j + 0.5) * sp, 0), q, new THREE.Vector3(1, 1, 1));
    cores.setMatrixAt(k++, m4);
  }
  frame.add(cores);
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const c = -size / 2 + i * sp;
    pts.push(-size / 2, c - sp / 2, 0, size / 2, c - sp / 2, 0, c - sp / 2, -size / 2, 0, c - sp / 2, size / 2, 0);
    pts.push(-size / 2, c - sp / 2 + 0.002, 0.001, size / 2, c + sp / 2 - 0.002, 0.001);
  }
  const lg = new THREE.BufferGeometry();
  lg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  frame.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0xc9874a })));
  // easel stand
  put(top, box(0.04, 0.28, 0.04, M.darkMetal), 0, 0.14, -0.08, -0.25);
  put(top, frame, 0, 0.24, 0.0, -0.25);
  hall.add({
    action: 'Write a byte', widget: coreMemoryActivity, merge: true,
    id: 'core-memory', object: group, pos: [-4.9, 0.43], rot: 1.3,
    ...english['core-memory'],
  });
}

// ---- Flowchart template ------------------------------------------------------------
function flowchartTemplate(hall) {
  const { group, top } = caseOnPlinth(0.8, 0.6, 1.0, 0.25);
  const sheet = canvasTexture(700, 900, (g, w, h) => {
    g.fillStyle = '#f4efe3'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(60,60,70,0.75)'; g.fillStyle = 'rgba(50,50,60,0.85)'; g.lineWidth = 3;
    g.font = `26px ${FONT.hand}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    const node = (shape, x, y, t) => {
      g.beginPath();
      if (shape === 'oval') g.ellipse(x, y, 110, 40, 0, 0, Math.PI * 2);
      else if (shape === 'rect') g.rect(x - 120, y - 40, 240, 80);
      else if (shape === 'dia') { g.moveTo(x, y - 70); g.lineTo(x + 140, y); g.lineTo(x, y + 70); g.lineTo(x - 140, y); g.closePath(); }
      else if (shape === 'para') { g.moveTo(x - 100, y - 40); g.lineTo(x + 130, y - 40); g.lineTo(x + 100, y + 40); g.lineTo(x - 130, y + 40); g.closePath(); }
      g.stroke(); g.fillText(t, x, y);
    };
    const arrow = (x1, y1, x2, y2) => { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 - 8, y2 - 14); g.lineTo(x2 + 8, y2 - 14); g.closePath(); g.fill(); };
    node('oval', 330, 80, 'START'); arrow(330, 120, 330, 175);
    node('para', 330, 215, 'READ CARD'); arrow(330, 255, 330, 320);
    node('dia', 330, 390, 'X > 100 ?'); arrow(330, 460, 330, 525);
    g.fillText('NO', 300, 490); g.fillText('YES', 520, 360);
    g.beginPath(); g.moveTo(470, 390); g.lineTo(600, 390); g.lineTo(600, 215); g.lineTo(460, 215); g.stroke();
    node('rect', 330, 565, 'X = X * 2'); arrow(330, 605, 330, 680);
    node('para', 330, 720, 'PRINT X'); arrow(330, 760, 330, 800);
    node('oval', 330, 840, 'STOP');
  });
  put(top, plane(0.28, 0.36, new THREE.MeshStandardMaterial({ map: sheet, roughness: 0.95 })), -0.12, 0.006, 0, -Math.PI / 2, 0, 0.08);
  const tmpl = canvasTexture(1024, 400, (g, w, h) => {
    g.fillStyle = 'rgba(60,170,120,0.82)'; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = '#000';
    const cut = (f) => { g.beginPath(); f(); g.fill(); };
    cut(() => g.rect(40, 60, 150, 80));
    cut(() => { g.moveTo(320, 40); g.lineTo(400, 100); g.lineTo(320, 160); g.lineTo(240, 100); g.closePath(); });
    cut(() => g.ellipse(520, 100, 80, 40, 0, 0, Math.PI * 2));
    cut(() => { g.moveTo(660, 60); g.lineTo(820, 60); g.lineTo(790, 140); g.lineTo(630, 140); g.closePath(); });
    cut(() => g.arc(920, 100, 45, 0, Math.PI * 2));
    cut(() => g.rect(60, 230, 120, 60));
    cut(() => { g.moveTo(260, 220); g.lineTo(400, 220); g.lineTo(400, 300); g.quadraticCurveTo(330, 270, 260, 300); g.closePath(); });
    cut(() => g.arc(520, 260, 28, 0, Math.PI * 2));
    cut(() => { g.moveTo(640, 220); g.lineTo(820, 220); g.lineTo(840, 260); g.lineTo(820, 300); g.lineTo(640, 300); g.lineTo(620, 260); g.closePath(); });
    for (let x = 30; x < w - 20; x += 10) cut(() => g.rect(x, 360, 2, x % 50 === 30 ? 26 : 14));
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = 'rgba(10,40,25,0.9)';
    g.font = `600 22px ${FONT.sans}`;
    g.fillText('FLOWCHARTING TEMPLATE', 600, 335);
    g.font = `16px ${FONT.sans}`;
    ['PROCESS', 'DECISION', 'TERMINAL', 'INPUT/OUTPUT', 'CONNECTOR'].forEach((t, i) => g.fillText(t, [60, 270, 470, 660, 880][i], 190));
  });
  put(top, plane(0.42, 0.164, new THREE.MeshStandardMaterial({ map: tmpl, transparent: true, roughness: 0.25, side: THREE.DoubleSide })), 0.14, 0.012, 0.09, -Math.PI / 2, 0, -0.35);
  const pencil = new THREE.Group();
  put(pencil, cyl(0.004, 0.004, 0.17, new THREE.MeshStandardMaterial({ color: 0xe8b923, roughness: 0.5 }), 6), 0, 0, 0, 0, 0, Math.PI / 2);
  put(pencil, cyl(0.0005, 0.004, 0.02, M.wood, 6), 0.095, 0, 0, 0, 0, Math.PI / 2);
  put(top, pencil, 0.1, 0.008, -0.17, 0, 0.5, 0);
  hall.add({
    id: 'flowchart', orbit: 'page', object: group, pos: [4.75, 0.43], rot: -1.28,
    placard: { left: true },
    ...english['flowchart'],
  });
}

// ---- The patch panel -------------------------------------------------------------
function patchPanel(hall) {
  const o = new THREE.Group();
  const W = 3.4, H = 2.3, cy = 1.65;
  put(o, box(W, H, 0.12, new THREE.MeshStandardMaterial({ color: 0x17181a, roughness: 0.6 })), 0, cy, 0.06);
  put(o, box(W + 0.08, 0.1, 0.16, M.darkMetal), 0, cy + H / 2, 0.08);
  put(o, box(W + 0.08, 0.1, 0.16, M.darkMetal), 0, cy - H / 2, 0.08);
  const cols = 22, rows = 12;
  const jacks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.018, 0.018, 0.02, 10), M.steel, cols * rows);
  const holes = new THREE.InstancedMesh(new THREE.CircleGeometry(0.009, 10), M.black, cols * rows);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0));
  const pos = [];
  let i = 0;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = -W / 2 + 0.25 + c * ((W - 0.5) / (cols - 1));
    const y = cy - H / 2 + 0.3 + r * ((H - 0.75) / (rows - 1));
    pos.push([x, y]);
    m4.compose(new THREE.Vector3(x, y, 0.13), q, new THREE.Vector3(1, 1, 1));
    jacks.setMatrixAt(i, m4);
    m4.makeTranslation(x, y, 0.141);
    holes.setMatrixAt(i, m4);
    i++;
  }
  o.add(jacks, holes);
  // a row of rotary switches along the top
  for (let c = 0; c < 10; c++) {
    const x = -W / 2 + 0.3 + c * 0.31;
    put(o, cyl(0.05, 0.05, 0.03, M.darkMetal, 20), x, cy + H / 2 - 0.2, 0.13, Math.PI / 2);
    put(o, box(0.012, 0.07, 0.02, M.whitePlastic), x, cy + H / 2 - 0.2, 0.15);
  }
  // the cables
  const r = rng(45);
  const colors = [0xc62f2f, 0x2f5fa8, 0xe8b923, 0x2f8f4e, 0x1b1b1d, 0xe8743b, 0xd9d4c4];
  for (let k = 0; k < 26; k++) {
    const a = pos[(r() * pos.length) | 0], b = pos[(r() * pos.length) | 0];
    if (Math.abs(a[0] - b[0]) < 0.3) continue;
    const sag = 0.25 + r() * 0.5;
    const midY = Math.min(a[1], b[1]) - sag;
    const mat = new THREE.MeshStandardMaterial({ color: colors[k % colors.length], roughness: 0.45 });
    tube(o, [[a[0], a[1], 0.15], [a[0], a[1] - 0.05, 0.2], [(a[0] + b[0]) / 2, midY, 0.24 + r() * 0.08], [b[0], b[1] - 0.05, 0.2], [b[0], b[1], 0.15]], 0.011, mat, 40);
    put(o, cyl(0.016, 0.016, 0.04, M.steel, 8), a[0], a[1], 0.16, Math.PI / 2);
    put(o, cyl(0.016, 0.016, 0.04, M.steel, 8), b[0], b[1], 0.16, Math.PI / 2);
  }
  hall.add({
    id: 'patch-panel', object: o, pos: [-7.84, -2.2], rot: Math.PI / 2, wall: true, collide: false,
    placard: { wall: true, x: 2.15, y: 1.45, z: 0.03 },
    ...english['patch-panel'],
  });
}

// ---- Tape drive -------------------------------------------------------------------
function tapeDrive(hall) {
  const o = new THREE.Group();
  const body = new THREE.MeshStandardMaterial({ color: 0x8fa0ae, roughness: 0.55 });
  const trim = new THREE.MeshStandardMaterial({ color: 0x2d3a46, roughness: 0.5 });
  block(o, 0.82, 1.9, 0.72, body, 0, 0, 0);
  block(o, 0.84, 0.06, 0.74, trim, 0, 1.9, 0);
  // window
  put(o, box(0.72, 0.82, 0.01, new THREE.MeshStandardMaterial({ color: 0x0f1216, roughness: 0.3 })), 0, 1.4, 0.361);
  put(o, box(0.72, 0.82, 0.01, M.glass), 0, 1.4, 0.375);
  const reels = [];
  for (const x of [-0.18, 0.18]) {
    const reel = new THREE.Group();
    put(reel, cyl(0.155, 0.155, 0.004, new THREE.MeshStandardMaterial({ color: 0xdfe6ee, transparent: true, opacity: 0.55, roughness: 0.2 }), 40), 0, 0.012, 0);
    put(reel, cyl(0.11 + (x > 0 ? 0.02 : -0.02), 0.11 + (x > 0 ? 0.02 : -0.02), 0.02, new THREE.MeshStandardMaterial({ color: 0x3b2a1e, roughness: 0.5 }), 40), 0, 0, 0);
    put(reel, cyl(0.05, 0.05, 0.026, M.steel, 20), 0, 0, 0);
    for (let s = 0; s < 3; s++) put(reel, box(0.12, 0.028, 0.012, M.steel), Math.cos(s * 2.09) * 0.0, 0, 0).rotation.y = s * 2.09;
    reel.rotation.x = Math.PI / 2;
    reel.position.set(x, 1.55, 0.38);
    o.add(reel);
    reels.push(reel);
  }
  // tape path between reels
  put(o, box(0.36, 0.006, 0.004, new THREE.MeshStandardMaterial({ color: 0x3b2a1e })), 0, 1.25, 0.385);
  put(o, cyl(0.025, 0.025, 0.02, M.steel, 12), 0, 1.25, 0.38, Math.PI / 2);
  // vacuum columns
  for (const x of [-0.18, 0.18]) put(o, box(0.06, 0.5, 0.01, new THREE.MeshStandardMaterial({ color: 0x1a1d22, roughness: 0.4 })), x, 0.65, 0.362);
  // buttons
  const btnCols = [0xe8e0d0, 0xc62f2f, 0x2f8f4e, 0xe8b923, 0xe8e0d0];
  btnCols.forEach((c, i) => put(o, box(0.07, 0.04, 0.02, new THREE.MeshStandardMaterial({ color: c, emissive: i === 2 ? 0x2f8f4e : 0x000000, emissiveIntensity: 0.8 })), -0.24 + i * 0.12, 0.98, 0.37));
  const name = textTexture('MAGNETIC TAPE UNIT', { w: 512, h: 64, size: 34, color: '#e8eef2', font: FONT.sans, weight: '600' });
  put(o, plane(0.45, 0.056, new THREE.MeshBasicMaterial({ map: name, transparent: true })), 0, 1.86, 0.362);
  hall.add({
    id: 'tape-drive', object: o, pos: [7.25, -3], rot: -Math.PI / 2,
    ...english['tape-drive'],
    update(t, dt) {
      const s = Math.sin(t * 0.7) > 0.2 ? 1 : Math.sin(t * 2.3) * 0.4;
      reels[0].rotation.y += dt * 3 * s;
      reels[1].rotation.y += dt * 2.6 * s;
    },
  });
}

// ---- The keypunch ---------------------------------------------------------------
function keypunch(hall) {
  const o = new THREE.Group();
  const body = new THREE.MeshStandardMaterial({ color: 0x9aa7b0, roughness: 0.6 });
  const top = new THREE.MeshStandardMaterial({ color: 0xc9cdc8, roughness: 0.5 });
  // desk and legs
  block(o, 1.25, 0.05, 0.72, top, 0, 0.74, 0);
  block(o, 0.45, 0.74, 0.65, body, 0.38, 0, 0);
  for (const [x, z] of [[-0.58, -0.3], [-0.58, 0.3]]) block(o, 0.04, 0.74, 0.04, M.darkMetal, x, 0, z);
  // console on top: punch station
  block(o, 1.0, 0.28, 0.26, body, 0.05, 0.79, -0.2);
  put(o, box(0.95, 0.012, 0.03, M.black), 0.05, 1.07, -0.12); // card channel
  // hopper (tilted)
  const hop = new THREE.Group();
  block(hop, 0.2, 0.16, 0.1, top, 0, 0, 0);
  block(hop, 0.187, 0.083, 0.08, new THREE.MeshStandardMaterial({ color: 0xe8dbb4 }), 0, 0.12, 0);
  hop.position.set(0.42, 1.07, -0.2); hop.rotation.z = -0.35;
  o.add(hop);
  const stk = hop.clone(); stk.position.set(-0.36, 1.07, -0.2); stk.rotation.z = 0.35; o.add(stk);
  // program drum window
  put(o, cyl(0.05, 0.05, 0.02, M.glass, 20), 0.0, 1.0, -0.068, Math.PI / 2);
  put(o, cyl(0.045, 0.045, 0.012, new THREE.MeshStandardMaterial({ color: 0xe8dbb4 }), 20), 0.0, 1.0, -0.075, Math.PI / 2);
  // keyboard
  const kb = keyboard({ w: 0.34, d: 0.17, cols: 9, rows: 4, caseMat: body, keyMat: new THREE.MeshStandardMaterial({ color: 0x3a3f46, roughness: 0.5 }), tilt: 0.12 });
  put(o, kb, -0.05, 0.79, 0.16);
  // card bed with a card mid-punch
  put(o, box(0.187, 0.002, 0.083, new THREE.MeshStandardMaterial({ color: 0xe8dbb4 })), -0.15, 1.075, -0.13);
  // stool
  const stool = new THREE.Group();
  put(stool, cyl(0.18, 0.18, 0.05, M.fabric, 20), 0, 0.5, 0);
  put(stool, cyl(0.025, 0.025, 0.48, M.darkMetal, 10), 0, 0.25, 0);
  put(stool, cyl(0.22, 0.24, 0.03, M.darkMetal, 20), 0, 0.015, 0);
  put(o, stool, -0.05, 0, 0.75);
  hall.add({
    seating: { object: stool, width: .49, depth: .46, pitch: -.36, title: 'Sit at the keypunch' },
    id: 'keypunch', object: o, pos: [6.52, 2.42], rot: -2.58,
    ...english['keypunch'],
    sound: 'typing',
  });
}

// ---- The tabulator ------------------------------------------------------------------
function tabulator(hall) {
  const o = new THREE.Group();
  const iron = new THREE.MeshStandardMaterial({ color: 0x24272b, roughness: 0.45, metalness: 0.6 });
  const manila = new THREE.MeshStandardMaterial({ color: 0xe8dbb4, roughness: 0.8 });
  const dx = -0.3;
  // the desk
  block(o, 1.15, 0.05, 0.7, M.wood, dx, 0.74, 0);
  block(o, 1.06, 0.12, 0.62, M.darkWood, dx, 0.62, 0);
  for (const [x, z] of [[-0.52, -0.29], [0.52, -0.29], [-0.52, 0.29], [0.52, 0.29]]) put(o, cyl(0.028, 0.02, 0.62, M.darkWood, 10), dx + x, 0.31, z);
  // the counting cabinet: forty dials, each a running total of one fact about the population
  const r = rng(1890);
  const dials = canvasTexture(1280, 560, (c, w, h) => {
    c.fillStyle = '#2a1a0e'; c.fillRect(0, 0, w, h);
    const R = 46;
    for (let j = 0; j < 4; j++) for (let i = 0; i < 10; i++) {
      const x = 64 + i * 128, y = 70 + j * 140;
      c.fillStyle = '#a8843e'; c.beginPath(); c.arc(x, y, R + 7, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#efe7d2'; c.beginPath(); c.arc(x, y, R, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#3a3028';
      for (let k = 0; k < 100; k++) {
        const a = (k / 100) * Math.PI * 2, l = k % 10 ? 5 : 11;
        c.lineWidth = k % 10 ? 1.2 : 2.2;
        c.beginPath();
        c.moveTo(x + Math.sin(a) * (R - 3), y - Math.cos(a) * (R - 3));
        c.lineTo(x + Math.sin(a) * (R - 3 - l), y - Math.cos(a) * (R - 3 - l));
        c.stroke();
      }
      for (const [len, lw] of [[R - 10, 2.2], [R - 24, 4]]) {
        const a = r() * Math.PI * 2;
        c.lineWidth = lw; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(a) * len, y - Math.cos(a) * len); c.stroke();
      }
      c.fillStyle = '#3a3028'; c.beginPath(); c.arc(x, y, 4, 0, Math.PI * 2); c.fill();
    }
  });
  block(o, 1.12, 0.64, 0.16, M.darkWood, dx, 0.79, -0.26);
  block(o, 1.18, 0.045, 0.2, M.wood, dx, 1.43, -0.26);
  put(o, plane(1.02, 0.446, new THREE.MeshStandardMaterial({ map: dials, roughness: 0.4 })), dx, 1.09, -0.179);
  put(o, plane(1.02, 0.446, M.glass), dx, 1.09, -0.172);
  const name = textTexture('ELECTRIC TABULATING SYSTEM · H. HOLLERITH', { w: 1024, h: 64, size: 30, color: '#d8b46a', font: FONT.sans, weight: '600' });
  put(o, plane(0.74, 0.046, new THREE.MeshBasicMaterial({ map: name, transparent: true })), dx, 1.375, -0.179);
  // the card press: a pin box hinged over a bed of mercury cups, lifted, a card waiting
  const px = dx + 0.24, pz = 0.12;
  block(o, 0.3, 0.035, 0.2, iron, px, 0.79, pz);
  put(o, box(0.187, 0.002, 0.083, manila), px, 0.827, pz + 0.01);
  for (const x of [-0.12, 0.12]) block(o, 0.03, 0.12, 0.03, iron, px + x, 0.79, pz - 0.085);
  const lid = new THREE.Group();
  lid.position.set(px, 0.905, pz - 0.085);
  lid.rotation.x = -0.42;
  block(lid, 0.28, 0.045, 0.19, iron, 0, -0.03, 0.095);
  put(lid, cyl(0.011, 0.011, 0.26, M.steel, 10), 0, -0.005, 0.32, Math.PI / 2);
  put(lid, cyl(0.026, 0.022, 0.07, M.darkWood, 14), 0, -0.005, 0.46, Math.PI / 2);
  o.add(lid);
  // a stack of the census cards, waiting
  put(o, box(0.187, 0.05, 0.083, manila), dx - 0.3, 0.79 + 0.025, 0.14, 0, 0.12, 0);
  // the sorting box: a lid sprang open to tell the clerk where each card belonged
  const sx = 0.62;
  block(o, 0.5, 0.36, 0.42, M.wood, sx, 0.56, 0);
  block(o, 0.52, 0.03, 0.44, M.darkWood, sx, 0.53, 0);
  for (const [x, z] of [[-0.22, -0.18], [0.22, -0.18], [-0.22, 0.18], [0.22, 0.18]]) block(o, 0.035, 0.53, 0.035, M.darkWood, sx + x, 0, z);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) {
    const x = sx - 0.2 + i * 0.08, z = -0.13 + j * 0.13;
    if (i === 4 && j === 1) {
      put(o, box(0.066, 0.002, 0.11, M.black), x, 0.921, z);
      const open = new THREE.Group();
      open.position.set(x, 0.925, z - 0.058);
      open.rotation.x = -1.2;
      block(open, 0.07, 0.01, 0.116, M.darkWood, 0, 0, 0.058);
      o.add(open);
    } else block(o, 0.07, 0.01, 0.116, M.darkWood, x, 0.92, z);
  }
  hall.add({
    id: 'tabulator', object: o, pos: [-6.15, -7.02], rot: 0.53,
    ...english['tabulator'],
    sound: 'bell',
  });
}
