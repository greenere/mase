import { english } from '../i18n/collection.js';
import { kanban as kanbanActivity } from './activities.js';
// HALL VII: Ceremonies of the Sprint (process, meetings, estimation)
import * as THREE from 'three';
import { M, glow } from '../world/materials.js';
import { put, box, cyl, sph, plane, block, plinth, caseOnPlinth, rbox, framedPanel, stickyNote, figure, mug, tube, paperStack } from '../world/props.js';
import { canvasTexture, FONT, textTexture, carvedTexture, drawWrapped, rng } from '../world/textures.js';

export function build(hall) {
  kanban(hall);
  standup(hall);
  waterfall(hall);
  manifesto(hall);
  planningPoker(hall);
  gantt(hall);
  burndown(hall);
  backlog(hall);
  speakerphone(hall);
}

// ---- Kanban board --------------------------------------------------------------------
function kanban(hall) {
  const o = new THREE.Group();
  const W = 4.6, H = 2.2, cy = 2.0;
  put(o, box(W + 0.08, H + 0.08, 0.05, M.steel), 0, cy, 0.025);
  const board = canvasTexture(2048, 980, (g, w, h) => {
    g.fillStyle = '#fbfbf8'; g.fillRect(0, 0, w, h);
    const cols = ['TO DO', 'IN PROGRESS', 'CODE REVIEW', 'DONE'];
    g.strokeStyle = '#2a2a2a'; g.lineWidth = 6; g.lineCap = 'round';
    g.font = `46px ${FONT.hand}`; g.fillStyle = '#1f3f8f'; g.textAlign = 'center';
    cols.forEach((c, i) => {
      g.fillText(c, (i + 0.5) * (w / 4), 70);
      if (i) { g.beginPath(); g.moveTo(i * (w / 4), 20); g.lineTo(i * (w / 4) + 6, h - 20); g.stroke(); }
    });
    g.beginPath(); g.moveTo(20, 100); g.lineTo(w - 20, 104); g.stroke();
    g.fillStyle = '#b3261e'; g.font = `34px ${FONT.hand}`;
    g.fillText('WIP LIMIT: 3', 1.5 * (w / 4), 130);
    g.fillStyle = '#555'; g.fillText('sprint 47  ·  ends Friday', w / 2, h - 30);
  });
  put(o, plane(W, H, new THREE.MeshStandardMaterial({ map: board, roughness: 0.35 })), 0, cy, 0.051);
  // sticky notes per column: note how many are "in progress"
  const cards = [
    [0, ['Update docs', 'Tech debt', 'Fix flaky test', 'Upgrade framework', 'Refactor auth']],
    [1, ['Login page', 'Payment retry', 'Fix CSS on Safari', 'Dark mode', 'Investigate prod bug', 'Migrate DB', 'Spike: new queue', 'Fix the build', 'Dark mode (again)']],
    [2, ['Search API', 'Rename userId', 'Remove feature flag']],
    [3, ['Set up repo']],
  ];
  const colors = ['#ffe66b', '#ff9ecb', '#8fd3ff', '#b6f29a', '#ffc27a'];
  const r = rng(17);
  for (const [c, items] of cards) {
    items.forEach((t, i) => {
      const n = stickyNote(t, colors[(i + c) % colors.length], 0.3, 1.25);
      const col = i % 2, row = (i / 2) | 0;
      put(o, n, -W / 2 + (c + 0.5) * (W / 4) + (col - 0.5) * 0.4 + (r() - 0.5) * 0.06, cy + H / 2 - 0.55 - row * 0.36 + (r() - 0.5) * 0.04, 0.056 + i * 0.001, 0, 0, (r() - 0.5) * 0.12);
    });
  }
  const blocked = stickyNote('BLOCKED', '#ff5a4f', 0.22, 1.4);
  put(o, blocked, -W / 2 + 1.5 * (W / 4) + 0.55, cy - 0.6, 0.07, 0, 0, 0.3);
  // marker tray
  put(o, box(1.2, 0.04, 0.08, M.steel), 0, cy - H / 2 - 0.05, 0.08);
  for (const [x, c] of [[-0.3, 0x1f3f8f], [-0.1, 0xb3261e], [0.12, 0x222222]]) put(o, cyl(0.012, 0.012, 0.13, new THREE.MeshStandardMaterial({ color: c }), 10), x, cy - H / 2 - 0.02, 0.08, 0, 0, Math.PI / 2);
  hall.add({
    action: 'Move the notes', widget: kanbanActivity, merge: true,
    id: 'kanban', object: o, pos: [0, -8.84], wall: true, collide: false,
    placard: { wall: true, x: 2.85, y: 0.95, z: 0.03 },
    ...english['kanban'],
  });
}

// ---- The daily standup ---------------------------------------------------------------
function standup(hall) {
  const o = new THREE.Group();
  put(o, cyl(1.6, 1.65, 0.12, M.marble, 48), 0, 0.06, 0);
  const appointment = canvasTexture(768, 320, (c,w,h) => {
    c.fillStyle = '#fff3d8'; c.fillRect(0,0,w,h);
    c.fillStyle = '#4b2933'; c.fillRect(0,0,w,78);
    c.fillStyle = '#fff4dc'; c.font = '500 44px ' + FONT.display;
    c.fillText('09:30     /     DAILY STANDUP',36,54);
    c.fillStyle = '#2e2931'; c.font = 'bold 146px ' + FONT.serif;
    c.fillText('15',58,249);
    c.font = '600 73px ' + FONT.display;
    c.fillText('MINUTES',405,237);
    c.strokeStyle = c.fillStyle = '#a62829'; c.lineWidth = 13;
    c.beginPath(); c.moveTo(38,233); c.lineTo(222,148); c.stroke();
    c.translate(237,256); c.rotate(-.14); c.font = '144px ' + FONT.hand;
    c.fillText('40',0,0,153);
  });
  put(o, framedPanel(.68,.284,appointment,{frame:M.brass,depth:.022}),-.19,.269,1.434,-.49);
  put(o, box(.39,.103,.148,M.brass),-.19,.174,1.399);
  const n = 6, R = 1.05;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + 0.3;
    const cup = i % 2 === 0;
    const f = figure(cup ? 'standCup' : 'stand', M.marble, { cup, glasses: i % 3 === 0, bun: i % 3 === 1 });
    f.position.set(Math.cos(a) * R, 0.12, Math.sin(a) * R);
    f.lookAt(0, 0.12, 0);
    f.scale.set(.89 + .06 * (i % 4), .9 + .065 * (i % 3), 1);
    f.rotation.y += Math.sin(i * 1.6) * .35;
    o.add(f);
  }
  hall.add({
    id: 'standup', orbit: 'full', object: o, pos: [0, -2.73], collide: { radius: 1.65 },
    placard: { x: 2.0, z: 1.3 },
    ...english['standup'],
  });
}

// ---- The waterfall --------------------------------------------------------------------
function waterfall(hall) {
  const o = new THREE.Group();
  const stages = ['REQUIREMENTS', 'DESIGN', 'IMPLEMENTATION', 'VERIFICATION', 'MAINTENANCE'];
  const waterTex = canvasTexture(64, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#9fd6ff'); gr.addColorStop(1, '#4f9fe0');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,0.45)';
    for (let i = 0; i < 40; i++) g.fillRect(Math.random() * w, Math.random() * h, 2, 18 + Math.random() * 30);
  }, { repeat: [3, 2] });
  const water = new THREE.MeshStandardMaterial({ map: waterTex, transparent: true, opacity: 0.85, roughness: 0.1, emissive: 0x1d4f7a, emissiveIntensity: 0.3 });
  stages.forEach((s, i) => {
    const h = 1.5 - i * 0.3, x = -0.9 + i * 0.45;
    block(o, 0.45, h, 0.7, M.marble, x, 0, 0);
    const t = textTexture(s, { w: 512, h: 64, size: 40, color: '#2a2622', font: FONT.sans, weight: '700', letterSpacing: 3 });
    put(o, plane(0.42, 0.052, new THREE.MeshStandardMaterial({ map: t, transparent: true })), x, h - 0.12, 0.351);
    if (i < stages.length - 1) put(o, plane(0.5, 0.3, water), x + 0.225 + 0.002, h - 0.15, 0, 0, Math.PI / 2, 0);
    put(o, plane(0.43, 0.68, water), x, h + 0.003, 0, -Math.PI / 2, 0, 0);
  });
  block(o, 0.5, 0.04, 0.8, water, 1.35, 0, 0);
  hall.add({
    id: 'waterfall', object: o, pos: [-5.05, 0.5], rot: 1.32,
    ...english['waterfall'],
    update(t) { waterTex.offset.y = -t * 0.6; },
  });
}

// ---- The Agile Manifesto ------------------------------------------------------------------
function manifesto(hall) {
  const o = new THREE.Group();
  block(o, 1.6, 0.3, 0.6, M.plinthDark, 0, 0, 0);
  const tablet = (lines, seed) => {
    const tex = carvedTexture(lines, { w: 600, h: 900, base: [214, 206, 190], seed, size: 34, lineH: 46 });
    const shape = new THREE.Shape();
    shape.moveTo(-0.32, 0); shape.lineTo(0.32, 0); shape.lineTo(0.32, 0.72);
    shape.absarc(0, 0.72, 0.32, 0, Math.PI, false);
    shape.lineTo(-0.32, 0);
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.1, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 });
    // planar UVs for the front face
    const pos = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + 0.33) / 0.66, pos.getY(i) / 1.05);
    return new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }));
  };
  const L = tablet([
    { t: 'We value', size: 40, font: FONT.serif, weight: 'italic 400', lh: 80 },
    'Individuals', 'and interactions', { t: 'over processes and tools', size: 26, weight: 'italic 400', lh: 80 },
    'Working software', { t: 'over comprehensive', size: 26, weight: 'italic 400' }, { t: 'documentation', size: 26, weight: 'italic 400' },
  ], 91);
  const R = tablet([
    { t: '', lh: 80 },
    'Customer', 'collaboration', { t: 'over contract negotiation', size: 26, weight: 'italic 400', lh: 80 },
    'Responding', 'to change', { t: 'over following a plan', size: 26, weight: 'italic 400' },
  ], 92);
  put(o, L, -0.36, 0.3, -0.05, 0, 0.08, 0);
  put(o, R, 0.36, 0.3, -0.05, 0, -0.08, 0);
  hall.add({
    id: 'manifesto', orbit: 'page', object: o, pos: [4.9, 0.42], rot: -1.31,
    placard: { left: true },
    ...english['manifesto'],
  });
}

// ---- Planning poker -------------------------------------------------------------------------
function planningPoker(hall) {
  const { group, top } = caseOnPlinth(1.0, 0.6, 0.95, 0.3);
  const values = ['0', '½', '1', '2', '3', '5', '8', '13', '20', '40', '100', '?', '☕'];
  values.forEach((v, i) => {
    const tex = canvasTexture(200, 300, (g, w, h) => {
      g.fillStyle = '#fbfaf5'; g.beginPath(); g.roundRect(0, 0, w, h, 16); g.fill();
      g.strokeStyle = '#2f6fd1'; g.lineWidth = 6; g.beginPath(); g.roundRect(10, 10, w - 20, h - 20, 12); g.stroke();
      g.fillStyle = '#1f3f8f'; g.font = `700 ${v.length > 2 ? 70 : 100}px ${FONT.sans}`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(v, w / 2, h / 2 + 4);
      g.font = `600 28px ${FONT.sans}`; g.fillText(v, 30, 36);
    });
    const a = -0.9 + (i / (values.length - 1)) * 1.8;
    const card = plane(0.06, 0.09, new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.6 }));
    card.rotation.set(-Math.PI / 2, 0, -a * 0.6);
    card.position.set(Math.sin(a) * 0.22, 0.003 + i * 0.0006, -Math.cos(a) * 0.12 + 0.12);
    top.add(card);
  });
  hall.add({
    id: 'planning-poker', object: group, pos: [5.5, -5.86], rot: -0.84,
    ...english['planning-poker'],
  });
}

// ---- Gantt chart -----------------------------------------------------------------------------
function gantt(hall) {
  const tex = canvasTexture(2000, 900, (g, w, h) => {
    g.fillStyle = '#fbfaf5'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#222'; g.font = `600 44px ${FONT.sans}`; g.fillText('PROJECT PHOENIX: MASTER PLAN (v14)', 40, 70);
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    g.font = `26px ${FONT.sans}`; g.fillStyle = '#666';
    months.forEach((m, i) => { g.fillText(m, 420 + i * 125, 130); g.fillStyle = 'rgba(0,0,0,0.06)'; g.fillRect(410 + i * 125, 140, 2, h - 180); g.fillStyle = '#666'; });
    const tasks = [['Requirements', 0, 2], ['Architecture', 1.5, 2], ['Backend', 3, 4], ['Frontend', 4, 3.5], ['Integration', 7, 1.5], ['Testing', 8, 1.5], ['Launch 🎉', 9.5, 0.4], ['Buffer', 10, 1]];
    tasks.forEach(([t, s, d], i) => {
      const y = 180 + i * 82;
      g.fillStyle = '#333'; g.font = `30px ${FONT.sans}`; g.fillText(t, 40, y + 38);
      g.fillStyle = ['#5b8fd9', '#3fa7a0', '#d9a72e', '#e07b39', '#8f7fd6', '#d4574a', '#2b8a3e', '#aaa'][i];
      g.fillRect(410 + s * 125, y + 8, d * 125, 44);
    });
    // TODAY is far to the right of everything
    g.strokeStyle = '#c92a2a'; g.lineWidth = 6; g.setLineDash([18, 12]);
    g.beginPath(); g.moveTo(w - 70, 120); g.lineTo(w - 70, h - 30); g.stroke();
    g.setLineDash([]);
    g.fillStyle = '#c92a2a'; g.font = `700 30px ${FONT.sans}`; g.textAlign = 'right';
    g.fillText('TODAY (month 19)', w - 85, h - 40);
  });
  const o = new THREE.Group();
  put(o, framedPanel(4.0, 1.8, tex, { frame: M.trim }), 0, 1.9, 0.03);
  hall.add({
    id: 'gantt', object: o, pos: [-7.84, -2.66], rot: Math.PI / 2, wall: true, collide: false,
    placard: { wall: true, x: 2.45, y: 1.3, z: 0.03 },
    ...english['gantt'],
  });
}

// ---- Burndown chart ------------------------------------------------------------------------------
function burndown(hall) {
  const tex = canvasTexture(1400, 1000, (g, w, h) => {
    g.fillStyle = '#fbfaf5'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#222'; g.font = `600 46px ${FONT.sans}`; g.fillText('Sprint 47 Burndown', 60, 80);
    const x0 = 140, y0 = 860, x1 = 1320, y1 = 160;
    g.strokeStyle = '#333'; g.lineWidth = 4; g.beginPath(); g.moveTo(x0, y1); g.lineTo(x0, y0); g.lineTo(x1, y0); g.stroke();
    g.fillStyle = '#666'; g.font = `26px ${FONT.sans}`;
    g.fillText('points', 40, 200); g.fillText('day 1', x0, y0 + 40); g.fillText('day 10', x1 - 80, y0 + 40);
    g.strokeStyle = '#9a9a9a'; g.setLineDash([14, 10]); g.beginPath(); g.moveTo(x0, y1); g.lineTo(x1, y0); g.stroke(); g.setLineDash([]);
    g.fillText('ideal', x1 - 200, y0 - 60);
    const actual = [40, 40, 41, 39, 43, 43, 44, 42, 42, 9];
    g.strokeStyle = '#d4574a'; g.lineWidth = 8; g.beginPath();
    actual.forEach((v, i) => { const x = x0 + (i / 9) * (x1 - x0), y = y0 - (v / 44) * (y0 - y1) * 0.95; i ? g.lineTo(x, y) : g.moveTo(x, y); });
    g.stroke();
    g.fillStyle = '#d4574a'; g.font = `italic 30px ${FONT.serif}`;
    g.fillText('"we\'ll catch up"', x0 + 420, y1 + 80);
    g.fillText('(scope cut)', x1 - 230, y0 - 170);
  });
  const o = new THREE.Group();
  put(o, framedPanel(2.4, 1.71, tex, { frame: M.trim }), 0, 1.85, 0.03);
  hall.add({
    id: 'burndown', object: o, pos: [7.84, -2.58], rot: -Math.PI / 2, wall: true, collide: false,
    placard: { wall: true, x: -1.65, y: 1.3, z: 0.03 },
    ...english['burndown'],
  });
}

// ---- The backlog --------------------------------------------------------------------
function backlog(hall) {
  const o = plinth(0.8, 0.8, 0.5);
  const H = 3.0, S = 0.62, y0 = 0.5;
  put(o, box(S, H, S, M.glass), 0, y0 + H / 2, 0);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) block(o, 0.022, H, 0.022, M.darkMetal, x * S / 2, y0, z * S / 2);
  put(o, box(S + 0.05, 0.04, S + 0.05, M.darkMetal), 0, y0 + H + 0.02, 0);
  // one card per ticket, settled in drifts as they were added
  const n = 1500, r = rng(1412);
  const inst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.125, 0.0016, 0.076), new THREE.MeshStandardMaterial({ roughness: 0.85 }), n);
  const cols = ['#f3e27a', '#f7a8c4', '#9fd3f2', '#b7e59a', '#f2f0e6', '#f6c27a'].map((c) => new THREE.Color(c));
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
  const lim = S / 2 - 0.075;
  for (let i = 0; i < n; i++) {
    const y = y0 + 0.01 + (i / n) * (H - 0.06);
    v.set((r() * 2 - 1) * lim, y, (r() * 2 - 1) * lim);
    e.set((r() - 0.5) * 0.5, r() * Math.PI * 2, (r() - 0.5) * 0.5);
    q.setFromEuler(e);
    inst.setMatrixAt(i, m4.compose(v, q, one));
    // older tickets, lower down, have yellowed
    const c = cols[(r() * cols.length) | 0].clone().lerp(new THREE.Color('#c9b98a'), 0.45 * (1 - i / n));
    inst.setColorAt(i, c);
  }
  o.add(inst);
  const counter = textTexture('1,412 OPEN · 3 IN PROGRESS', { w: 1024, h: 96, size: 44, font: FONT.mono, weight: '500', color: '#ffd27a', bg: '#121212' });
  put(o, plane(0.6, 0.056, new THREE.MeshBasicMaterial({ map: counter })), 0, 0.36, 0.4015);
  hall.add({
    id: 'backlog', object: o, pos: [-5.55, -6.33], rot: 0.75,
    ...english['backlog'],
  });
}

// ---- The conference call ------------------------------------------------------------
function speakerphone(hall) {
  const o = new THREE.Group();
  put(o, cyl(0.28, 0.32, 0.03, M.darkMetal, 32), 0, 0.015, 0);
  put(o, cyl(0.045, 0.055, 0.72, M.darkMetal, 16), 0, 0.39, 0);
  put(o, cyl(0.56, 0.56, 0.04, M.darkWood, 56), 0, 0.77, 0);
  const top = 0.79;
  const shell = new THREE.MeshStandardMaterial({ color: 0x2b2d31, roughness: 0.45 });
  const dev = new THREE.Group();
  dev.position.set(0, top, 0);
  dev.rotation.y = 0.4;
  o.add(dev);
  put(dev, cyl(0.085, 0.095, 0.045, shell, 32), 0, 0.0225, 0);
  put(dev, cyl(0.06, 0.06, 0.004, M.black, 32), 0, 0.047, 0);
  const red = glow(0xff2a1a, 2.4);
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * Math.PI * 2;
    const arm = new THREE.Group();
    arm.rotation.y = a;
    dev.add(arm);
    put(arm, box(0.17, 0.024, 0.075, shell), 0.12, 0.012, 0, 0, 0, -0.06);
    put(arm, cyl(0.04, 0.042, 0.024, shell, 24), 0.205, 0.012, 0);
    put(arm, sph(0.007, red, 8, 6), 0.215, 0.026, 0);
  }
  const lcd = textTexture('00:47:12', { w: 256, h: 64, size: 40, font: FONT.mono, weight: '500', color: '#9fe8b0', bg: '#0e1410' });
  put(dev, plane(0.06, 0.015, new THREE.MeshBasicMaterial({ map: lcd })), 0, 0.0495, 0.03, -Math.PI / 2, 0, 0);
  tube(o, [[0.2, top + 0.01, -0.12], [0.38, top + 0.005, -0.2], [0.555, top - 0.01, -0.22], [0.57, 0.5, -0.24], [0.5, 0.01, -0.3]], 0.004, M.black, 40);
  // a mug gone cold, the agenda, the tent card
  put(o, mug(M.whitePlastic), -0.3, top, 0.18);
  const agenda = paperStack(0.21, 0.297, 0.006, M.paper);
  agenda.position.set(0.2, top, 0.25); agenda.rotation.y = -0.3; o.add(agenda);
  const tent = textTexture('Weekly Sync (recurring)', { w: 768, h: 192, size: 54, weight: '600', color: '#2a2a2a', bg: '#f3f1ea' });
  const tm = new THREE.MeshStandardMaterial({ map: tent, roughness: 0.8 });
  for (const s of [1, -1]) put(o, plane(0.24, 0.07, tm), -0.18, top + 0.032, -0.2 + s * 0.017, s * -0.5, s < 0 ? Math.PI : 0, 0);
  hall.add({
    id: 'speakerphone', object: o, pos: [6.4, 2.4], rot: -2.52,
    ...english['speakerphone'],
  });
}
