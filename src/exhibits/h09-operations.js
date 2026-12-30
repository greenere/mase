import { uptime } from './activities.js';
// HALL IX: On Call (servers, deployments, on-call)
import * as THREE from 'three';
import { M, screenMat } from '../world/materials.js';
import { put, box, cyl, sph, plane, block, plinth, caseOnPlinth, rbox, framedPanel, tube, torus } from '../world/props.js';
import { canvasTexture, FONT, textTexture, carvedTexture, drawWrapped, screenTexture, rng } from '../world/textures.js';

export function build(hall) {
  racks(hall);
  pager(hall);
  dnsGarden(hall);
  fridaySign(hall);
  helm(hall);
  container(hall);
  dashboard(hall);
  nines(hall);
  cables(hall);
}

// ---- Server racks ---------------------------------------------------------------------
function racks(hall) {
  const o = new THREE.Group();
  const frame = new THREE.MeshStandardMaterial({ color: 0x1b1c1f, roughness: 0.5, metalness: 0.4 });
  const face = new THREE.MeshStandardMaterial({ color: 0x2a2c31, roughness: 0.4, metalness: 0.5 });
  const leds = [];
  for (let r = 0; r < 2; r++) {
    const x = (r - 0.5) * 0.66;
    block(o, 0.62, 2.1, 1.0, frame, x, 0, 0);
    for (let u = 0; u < 16; u++) {
      const y = 0.15 + u * 0.115;
      if (u % 5 === 4) continue;
      put(o, box(0.54, 0.1, 0.02, face), x, y + 0.05, 0.505);
      for (let k = 0; k < 6; k++) put(o, box(0.06, 0.06, 0.005, new THREE.MeshStandardMaterial({ color: 0x15161a })), x - 0.2 + k * 0.07, y + 0.05, 0.516);
      for (let k = 0; k < 3; k++) leds.push({ x: x + 0.2 + (k - 1) * 0.025, y: y + 0.05 + 0.025, z: 0.517, phase: Math.random() * 10, rate: 0.5 + Math.random() * 6 });
    }
    // patch cables down the side
    const cols = [0x2f5fa8, 0xe8b923, 0xd9483b, 0x2f8f4e];
    for (let c = 0; c < 6; c++) {
      const y = 0.3 + c * 0.3;
      tube(o, [[x + 0.24, y, 0.53], [x + 0.32, y - 0.1, 0.6], [x + 0.31, y - 0.4, 0.58], [x + 0.29, 0.1, 0.55]], 0.008, new THREE.MeshStandardMaterial({ color: cols[c % 4] }), 16);
    }
  }
  const inst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.008, 0.008, 0.004), new THREE.MeshBasicMaterial({ toneMapped: false }), leds.length);
  const m4 = new THREE.Matrix4();
  leds.forEach((l, i) => { m4.makeTranslation(l.x, l.y, l.z); inst.setMatrixAt(i, m4); });
  o.add(inst);
  const green = new THREE.Color(0x3dff7a), amber = new THREE.Color(0xffb02e), off = new THREE.Color(0x0b1a10);
  let acc = 0;
  hall.add({
    id: 'racks', object: o, merge: true, pos: [-5.52, -6.05], rot: 0.68,
    title: 'Server Racks', date: 'Data centre cabinets, c. 2012 CE',
    provenance: 'Two of an estimated ten million racks of the period',
    short: 'Where the code actually ran. Each slot held a computer; each blinking light was a disk or a network port at work.',
    long: [
      'By the 2010s, most software ran not on the computer in front of you but on <em>servers</em> in vast data centres: warehouses of identical cabinets, chilled, humming, guarded. Each cabinet held dozens of computers stacked like trays, and each building tens of thousands of them.',
      'Engineers called this "the cloud", a phrase that made it sound weightless. It was in fact some of the heaviest, hottest, loudest infrastructure humanity had built, consuming a noticeable share of the world\'s electricity.',
      'Most engineers never saw one in person. They knew their servers only as names and numbers, and treated them, in a phrase of the time, as "cattle, not pets".',
    ],
    sound: 'fans',
    update(t, dt) {
      acc += dt; if (acc < 0.06) return; acc = 0;
      leds.forEach((l, i) => { const v = Math.sin(t * l.rate + l.phase); inst.setColorAt(i, v > 0.2 ? (i % 11 === 0 ? amber : green) : off); });
      inst.instanceColor.needsUpdate = true;
    },
  });
}

// ---- The pager ----------------------------------------------------------------------------
function pager(hall) {
  const { group, top } = caseOnPlinth(0.6, 0.5, 1.0, 0.3);
  const p = new THREE.Group();
  put(p, rbox(0.08, 0.055, 0.022, 0.01, M.blackPlastic), 0, 0, 0);
  const scr = screenTexture(['03:14 CRITICAL', 'prod-db-01 disk', '100% full'], { w: 512, h: 200, size: 44, bg: '#8fb08a', fg: '#1a2418', scan: false, glow: false, pad: 18, lineH: 54 });
  put(p, plane(0.055, 0.025, screenMat(scr, 0.9)), 0, 0.008, 0.0112);
  put(p, box(0.012, 0.008, 0.01, M.greyPlastic), 0.025, -0.018, 0.012);
  put(p, box(0.012, 0.008, 0.01, M.greyPlastic), -0.025, -0.018, 0.012);
  p.scale.setScalar(2.2);
  p.position.set(0, 0.08, 0);
  p.rotation.x = -0.35;
  top.add(p);
  put(top, box(0.2, 0.02, 0.14, M.darkWood), 0, 0.01, 0);
  hall.add({
    id: 'pager', object: group, pos: [-4.85, 0.41], rot: 1.3,
    title: 'The Pager', date: 'On-call pager, c. 2003 CE',
    provenance: 'Recovered from a bedside table',
    short: 'Software could break at any hour, so someone was always on call. This device woke them.',
    long: [
      'Systems that served the public ran around the clock, so engineers took turns being <em>on call</em>: responsible, for a week at a time, for answering any alarm. The alarm arrived on a pager, a small radio receiver clipped to the belt, which beeped until acknowledged.',
      'The message on this one is typical: at 3:14 in the morning, a production database has run out of disk space. Its owner would have got up, logged in, found the cause, and fixed it before customers woke, then gone to work at nine.',
      'Pagers gave way to phone apps that were louder and harder to ignore, but engineers called the duty "carrying the pager" until the end. Being paged at 3 a.m. was so universal that the hour itself became a joke in the trade. Examine the case to hear it.',
    ],
    sound: 'pager',
  });
}

// ---- It's always DNS: a rock garden ---------------------------------------------------------
function dnsGarden(hall) {
  const o = new THREE.Group();
  const W = 2.8, D = 1.9;
  // Lift the garden to reading height and keep the same footprint.
  const stand = new THREE.Group();
  block(stand, W-.16, .49, D-.16, M.plinthDark);
  block(stand, W-.06, .025, D-.06, M.brass, 0, .49);
  put(stand, o, 0, .515);
  block(o, W + 0.2, 0.22, D + 0.2, M.darkWood, 0, 0, 0);
  const sand = canvasTexture(1024, 700, (g, w, h) => {
    g.fillStyle = '#d9d2c2'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(120,110,95,0.45)'; g.lineWidth = 3;
    const rocks = [[0.36, 0.45, 0.22], [0.72, 0.62, 0.12], [0.62, 0.25, 0.08]];
    for (let y = 12; y < h; y += 16) {
      g.beginPath();
      for (let x = 0; x <= w; x += 8) {
        let yy = y;
        for (const [rx, ry, rr] of rocks) {
          const dx = x - rx * w, dy = y - ry * h, d = Math.hypot(dx, dy), R = rr * w * 1.1;
          if (d < R * 1.8) yy += (dy / (d || 1)) * Math.max(0, R * 1.8 - d) * 0.35;
        }
        x ? g.lineTo(x, yy) : g.moveTo(x, yy);
      }
      g.stroke();
    }
    for (const [rx, ry, rr] of rocks) for (let k = 1; k < 4; k++) { g.beginPath(); g.ellipse(rx * w, ry * h, rr * w * (0.9 + k * 0.25), rr * w * (0.9 + k * 0.25), 0, 0, Math.PI * 2); g.stroke(); }
  });
  put(o, plane(W, D, new THREE.MeshStandardMaterial({ map: sand, roughness: 1 })), 0, 0.221, 0, -Math.PI / 2);
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x5a5650, roughness: 0.85 });
  const r1 = put(o, new THREE.Mesh(new THREE.DodecahedronGeometry(0.33, 1), stoneMat), -W / 2 + 0.36 * W, 0.42, -D / 2 + 0.45 * D);
  r1.scale.set(1.2, 0.75, 1);
  const r2 = put(o, new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 1), stoneMat), -W / 2 + 0.72 * W, 0.3, -D / 2 + 0.62 * D); r2.scale.set(1, 0.7, 1.1);
  const r3 = put(o, new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), stoneMat), -W / 2 + 0.62 * W, 0.27, -D / 2 + 0.25 * D);
  // the haiku stone
  const hk = carvedTexture([
    { t: 'It\'s not DNS.', size: 52, font: FONT.serif, weight: 'italic 400' },
    { t: 'There\'s no way it\'s DNS.', size: 52, font: FONT.serif, weight: 'italic 400' },
    { t: 'It was DNS.', size: 52, font: FONT.serif, weight: 'italic 400' },
  ], { w: 900, h: 420, base: [120, 116, 108], color: 'rgba(240,235,225,0.9)', seed: 14, lineH: 100 });
  const stele = new THREE.Group();
  const sm = new THREE.MeshStandardMaterial({ color: 0x78746c, roughness: 0.9 });
  put(stele, new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.5, 0.12), [sm, sm, sm, sm, new THREE.MeshStandardMaterial({ map: hk, roughness: 0.85 }), sm]), 0, 0.25, 0);
  put(o, stele, 0.55, 0.22, D / 2 - 0.05, -0.25, 0, 0);
  hall.add({
    id: 'dns', object: stand, pos: [0, -2.4], collide: [W + 0.2, D + 0.2],
    placard: { x: 1.85, z: 1.2 },
    title: 'It Was DNS', date: 'Rock garden with haiku, after an anonymous poem of the 2010s',
    provenance: 'The poem circulated among system administrators for two decades',
    short: 'A meditation garden for the profession\'s most reliable source of outages.',
    long: [
      'The <em>Domain Name System</em>, designed in 1983, translated names like <code>example.com</code> into the numeric addresses machines actually used. It was distributed, cached, layered and old, and when it misbehaved, everything built on top of it failed in confusing ways that looked like anything except a naming problem.',
      'Engineers learned to suspect it last and find it first. The haiku inscribed here, author unknown, was printed on mugs, stickers and T-shirts, and recited in incident channels as a kind of liturgy.',
      'The museum has rendered it as a rock garden, a place for calm reflection. The three stones represent the three stages of an outage investigation. The raked sand represents the caches, which take a while to clear.',
    ],
  });
}

// ---- No deploys on Friday -------------------------------------------------------------
function fridaySign(hall) {
  const o = new THREE.Group();
  put(o, cyl(0.035, 0.035, 2.2, M.steel, 12), 0, 1.1, 0);
  block(o, 0.4, 0.05, 0.4, M.darkMetal, 0, 0, 0);
  const tex = canvasTexture(512, 512, (g, w, h) => {
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(w / 2, h / 2, 250, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#c62828'; g.lineWidth = 46; g.beginPath(); g.arc(w / 2, h / 2, 222, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#111'; g.textAlign = 'center'; g.font = `800 78px ${FONT.sans}`;
    g.fillText('DEPLOY', w / 2, 225);
    g.font = `700 52px ${FONT.sans}`; g.fillText('FRIDAY', w / 2, 300);
    g.save(); g.translate(w / 2, h / 2); g.rotate(-Math.PI / 4);
    g.fillStyle = 'rgba(198,40,40,0.95)'; g.fillRect(-222, -23, 444, 46); g.restore();
  });
  const sign = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.03, 48), [M.steel, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4 }), M.steel]);
  sign.rotation.x = Math.PI / 2;
  sign.position.set(0, 1.95, 0.05);
  o.add(sign);
  hall.add({
    id: 'friday', object: o, pos: [6.6, 2.57], rot: -2.55, spot: false,
    title: 'No Deploys on Friday', date: 'Folk regulation, c. 2010 – 2031 CE',
    provenance: 'Sign stolen from an engineering floor (repatriated)',
    short: 'Never release changes on a Friday, or you will spend the weekend fixing them.',
    long: [
      'Releasing new code to production, <em>deploying</em>, was the moment of maximum risk. Bugs that hid through every test appeared within minutes of real users arriving. Engineers learned that a deploy on Friday afternoon tended to fail on Friday evening, and be fixed on Saturday.',
      'The rule against Friday deploys was never written into any standard, yet it was observed across the industry with near-religious consistency. Some argued it was a symptom of fragile systems, and that a healthy team should be able to deploy any day. They mostly made this argument on Mondays.',
      'The sign faces the doorway. It is the last thing visitors see as they leave Hall IX. This is deliberate.',
    ],
  });
}

// ---- The helm and the YAML -----------------------------------------------------------------
function helm(hall) {
  const o = plinth(0.8, 0.8, 0.5);
  const w = new THREE.Group();
  w.position.set(0, 1.35, 0);
  put(w, torus(0.42, 0.035, M.darkWood, 12, 48), 0, 0, 0);
  put(w, torus(0.14, 0.04, M.brass, 10, 32), 0, 0, 0);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const sp = put(w, cyl(0.016, 0.02, 0.62, M.darkWood, 8), Math.cos(a) * 0.31, Math.sin(a) * 0.31, 0, 0, 0, a - Math.PI / 2);
    const hd = put(w, cyl(0.025, 0.018, 0.16, M.darkWood, 8), Math.cos(a) * 0.54, Math.sin(a) * 0.54, 0, 0, 0, a - Math.PI / 2);
  }
  put(o, cyl(0.04, 0.05, 0.85, M.darkMetal, 12), 0, 0.92, -0.05);
  o.add(w);
  // the YAML scroll hanging from the post
  const yaml = ['apiVersion: apps/v1', 'kind: Deployment', 'metadata:', '  name: checkout', 'spec:', '  replicas: 3', '  template:', '    spec:', '      containers:', '      - name: checkout', '        image: checkout:1.4.2', '        resources:', '          limits:', '            memory: "512Mi"', '        # TODO: why does this', '        # only work with 2 spaces'];
  const tex = canvasTexture(512, 900, (g, ww, h) => {
    g.fillStyle = '#f2ead6'; g.fillRect(0, 0, ww, h);
    g.font = `24px ${FONT.mono}`;
    yaml.forEach((l, i) => { g.fillStyle = l.trim().startsWith('#') ? '#8a857c' : l.includes(':') ? '#7a3b1e' : '#26231e'; g.fillText(l, 20, 46 + i * 52); });
  });
  put(o, plane(0.5, 0.88, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95, side: THREE.DoubleSide })), 0.62, 1.0, 0.1, 0, -0.4, 0);
  put(o, cyl(0.02, 0.02, 0.56, M.darkWood, 10), 0.62, 1.45, 0.1, 0, -0.4, Math.PI / 2);
  hall.add({
    id: 'helm', object: o, pos: [4.98, 0.57], rot: -1.26,
    placard: { left: true },
    title: 'The Helm', date: 'Container orchestration, 2014 – 2031 CE',
    provenance: 'Wheel of seven spokes, with configuration scroll',
    short: 'Software to steer fleets of other software. It was configured in long scrolls of indented text, where a single wrong space could sink the ship.',
    long: [
      'As systems grew to thousands of programs on thousands of machines, engineers built software to manage the rest: <em>orchestrators</em> that started programs, restarted them when they died, and moved them between machines. The dominant one, released in 2014, took its name from the Greek for "helmsman", and its emblem was a ship\'s wheel.',
      'It was steered by writing configuration files in a format called YAML, in which meaning depended on indentation. Engineers of the late period spent a startling share of their time editing these files, and some described their job title, without much irony, as "YAML engineer".',
      'The scroll ends with a comment the curators have chosen to preserve: <code># TODO: why does this only work with 2 spaces</code>.',
    ],
  });
}

// ---- Shipping container ---------------------------------------------------------------
function container(hall) {
  const { group, top } = caseOnPlinth(1.1, 0.7, 0.9, 0.55);
  const c = new THREE.Group();
  const corr = canvasTexture(256, 128, (g, w, h) => {
    g.fillStyle = '#2f5fa8'; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 16) { g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x, 0, 6, h); g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(x + 8, 0, 3, h); }
  }, { repeat: [3, 1] });
  const shell = new THREE.MeshStandardMaterial({ map: corr, roughness: 0.6, metalness: 0.3 });
  const L = 0.8, H = 0.3, D = 0.3;
  put(c, box(L, 0.01, D, shell), 0, 0.005, 0);
  put(c, box(L, 0.01, D, shell), 0, H - 0.005, 0);
  put(c, box(L, H, 0.01, shell), 0, H / 2, -D / 2);
  put(c, box(L, H, 0.01, shell), 0, H / 2, D / 2);
  put(c, box(0.01, H, D, shell), -L / 2, H / 2, 0);
  // open doors
  put(c, box(0.01, H, D / 2, shell), L / 2 + 0.07, H / 2, -D / 2 - 0.06, 0, -1.2, 0);
  put(c, box(0.01, H, D / 2, shell), L / 2 + 0.07, H / 2, D / 2 + 0.06, 0, 1.2, 0);
  // inside: a tiny beige computer and a monitor
  block(c, 0.08, 0.16, 0.16, M.beige, 0.22, 0.01, 0);
  put(c, box(0.06, 0.02, 0.002, M.beigeDark), 0.262, 0.14, 0, 0, Math.PI / 2, 0);
  const t = textTexture('my machine', { w: 256, h: 64, size: 36, color: '#1f3f8f', font: FONT.hand });
  put(c, plane(0.12, 0.03, new THREE.MeshBasicMaterial({ map: t, transparent: true })), 0.12, 0.2, 0.149);
  const lt = textTexture('CONTAINER', { w: 512, h: 96, size: 64, color: '#ffffff', font: FONT.sans, weight: '700', letterSpacing: 10 });
  put(c, plane(0.4, 0.075, new THREE.MeshBasicMaterial({ map: lt, transparent: true })), -0.08, 0.15, 0.1561);
  put(top, c, -0.06, 0.02, 0, 0, 0.5, 0);
  hall.add({
    id: 'container', object: group, pos: [5.33, -5.75], rot: -0.8,
    title: 'Then We\'ll Ship Your Machine', date: 'Software containers, 2013 CE onward',
    provenance: 'Scale model. Visitors from Hall IV will recognise the passenger.',
    short: 'A developer said, "It works on my machine." The reply came: "Then we\'ll ship your machine." So they did.',
    long: [
      'The "works on my machine" problem (Hall IV) was finally addressed by packaging a program together with everything it needed, libraries, settings, even parts of an operating system, into a sealed, standard <em>container</em> that would run the same way anywhere.',
      'The metaphor was the shipping container, which had transformed world trade in the 1950s by giving every kind of cargo the same box. From 2013 software containers spread through the industry in a few years. Engineers no longer installed programs on servers; they shipped sealed boxes and let the orchestrators (see the helm) stack them.',
      'Inside the museum\'s model, if you look closely, is the very machine it worked on.',
    ],
  });
}

// ---- The dashboard --------------------------------------------------------------------------
function dashboard(hall) {
  const tex = canvasTexture(2400, 1100, (g, w, h) => {
    g.fillStyle = '#0f1115'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#e8e8e8'; g.font = `600 40px ${FONT.sans}`; g.fillText('checkout-service · production', 40, 64);
    g.fillStyle = '#3ad07a'; g.font = `600 32px ${FONT.sans}`; g.fillText('● All Systems Operational', w - 520, 64);
    const panels = [['Requests / s', '#5b8fd9', 0], ['Error rate %', '#e5534b', 1], ['p99 latency (ms)', '#e0a23a', 2], ['DB disk used %', '#b07fd9', 3]];
    panels.forEach(([title, col, k], i) => {
      const x = 40 + (i % 2) * 1180, y = 110 + ((i / 2) | 0) * 490, pw = 1140, ph = 450;
      g.fillStyle = '#181b21'; g.fillRect(x, y, pw, ph);
      g.fillStyle = '#c9ccd3'; g.font = `30px ${FONT.sans}`; g.fillText(title, x + 24, y + 46);
      g.strokeStyle = 'rgba(255,255,255,0.06)'; g.lineWidth = 2;
      for (let j = 1; j < 5; j++) { g.beginPath(); g.moveTo(x + 20, y + 70 + j * 70); g.lineTo(x + pw - 20, y + 70 + j * 70); g.stroke(); }
      g.strokeStyle = col; g.lineWidth = 5; g.beginPath();
      for (let s = 0; s <= 200; s++) {
        const f = s / 200;
        let v = 0.5 + Math.sin(f * 20 + k) * 0.05 + Math.sin(f * 63 + k * 3) * 0.03;
        if (k === 1) v = 0.1 + (f > 0.72 ? 0.75 : 0) + Math.sin(f * 50) * 0.02;
        if (k === 2) v = 0.3 + (f > 0.72 ? 0.55 : 0) + Math.sin(f * 40) * 0.04;
        if (k === 3) v = 0.4 + f * 0.6;
        if (k === 0) v = f > 0.72 ? 0.15 : v;
        const px = x + 20 + f * (pw - 40), py = y + ph - 20 - v * (ph - 100);
        s ? g.lineTo(px, py) : g.moveTo(px, py);
      }
      g.stroke();
      g.fillStyle = '#8a8f99'; g.font = `24px ${FONT.mono}`; g.fillText('00:00', x + 20, y + ph - 4 + 0); g.fillText('03:14', x + 20 + 0.72 * (pw - 40) - 30, y + ph - 4);
    });
  });
  const o = new THREE.Group();
  put(o, box(5.0, 2.33, 0.1, M.blackPlastic), 0, 2.05, 0.05);
  put(o, plane(4.9, 2.25, screenMat(tex, 0.85)), 0, 2.05, 0.101);
  hall.add({
    id: 'dashboard', object: o, pos: [0, -8.84], wall: true, collide: false,
    placard: { wall: true, x: 2.95, y: 1.1, z: 0.03 },
    title: 'The Dashboard', date: 'Monitoring display, 03:14 local time, c. 2021 CE',
    provenance: 'Screen recovered from an operations centre',
    short: 'Graphs of a live system. At 03:14 the errors climb, the latency climbs, and the status banner still says everything is fine.',
    long: [
      'Engineers watched their systems through <em>dashboards</em>: walls of live graphs showing traffic, errors, response times and resources. An operations room of the period glowed with them, day and night.',
      'This dashboard records the moment the database disk filled (bottom right, steadily rising all night). Requests collapse, errors spike, latency soars. In the corner, the public status indicator continues to report that all systems are operational, because updating it was somebody\'s manual job, and that somebody had just been paged.',
      'After each outage the team wrote a <em>postmortem</em>, ideally "blameless", recording what happened, why, and what would prevent it next time. The most common root cause in the archive is a change made by a human. The second most common is a certificate that expired.',
    ],
  });
}

// ---- The nines ----------------------------------------------------------------------
function nines(hall) {
  const o = new THREE.Group();
  const W = 2.6, H = 1.72, y = 1.78;
  put(o, rbox(W, H, 0.05, 0.01, M.darkMetal), 0, y, 0.025);
  const ROWS = [['99%', 'two nines', '3.65 days'], ['99.9%', 'three nines', '8.77 hours'], ['99.99%', 'four nines', '52.6 minutes'], ['99.999%', 'five nines', '5.26 minutes'], ['99.9999%', 'six nines', '31.6 seconds']];
  const tex = canvasTexture(2048, 1356, (c, w, h) => {
    c.fillStyle = '#15181c'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(200,210,220,0.18)'; c.lineWidth = 4; c.strokeRect(30, 30, w - 60, h - 60);
    c.textBaseline = 'middle';
    c.fillStyle = '#e8ecef'; c.font = `600 92px ${FONT.display}`; c.letterSpacing = '18px';
    c.fillText('THE NINES', 120, 150);
    c.letterSpacing = '6px'; c.font = `500 34px ${FONT.display}`; c.fillStyle = 'rgba(200,210,220,0.6)';
    c.fillText('AVAILABILITY', 120, 262); c.fillText('DOWNTIME ALLOWED PER YEAR', 1180, 262);
    c.letterSpacing = '0px';
    ROWS.forEach(([pct, name, down], i) => {
      const yy = 380 + i * 178, five = i === 3;
      c.fillStyle = 'rgba(200,210,220,0.14)'; c.fillRect(120, yy - 89, w - 240, 2);
      if (five) { c.fillStyle = 'rgba(224,90,80,0.12)'; c.fillRect(120, yy - 87, w - 240, 174); }
      c.fillStyle = five ? '#ff8a7a' : '#f1f3f5'; c.font = `600 104px ${FONT.mono}`; c.fillText(pct, 120, yy);
      c.fillStyle = 'rgba(200,210,220,0.55)'; c.font = `italic 400 40px ${FONT.serif}`; c.fillText(name, 700, yy + 6);
      c.fillStyle = five ? '#ff8a7a' : '#d8dde2'; c.font = `500 72px ${FONT.display}`; c.fillText(down, 1180, yy);
    });
  });
  put(o, plane(W - 0.08, H - 0.08, new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.32, roughness: 0.35, metalness: 0.5 })), 0, y, 0.051);
  hall.add({
    action: 'Simulate an outage', widget: uptime, merge: true,
    id: 'nines', object: o, pos: [-7.84, -3.0], rot: Math.PI / 2, wall: true, collide: false,
    placard: { wall: true, x: 1.7, y: 1.3, z: 0.03 },
    title: 'The Nines', date: 'Availability table, after a service-level agreement, c. 2005 – 2031 CE',
    provenance: 'Engraved for an operations team that had promised five',
    short: 'Reliability was counted in nines. Each extra nine cut the downtime a service was allowed by a factor of ten, and multiplied the cost of keeping the promise.',
    long: [
      'Online services promised their customers a level of <em>availability</em>: the share of time they would be working. Engineers spoke in nines. "Three nines", 99.9 per cent, allowed almost nine hours of downtime a year. "Five nines" allowed about five minutes.',
      'Each nine was roughly ten times harder than the last. Five nines meant no maintenance windows, machines in several places at once, and people on call to respond within minutes, at any hour. Companies advertised nines they had never measured.',
      'In the 2010s, engineers began to treat the gap between perfect and promised as an <em>error budget</em>: downtime that could be spent on risky changes. A team that had spent its budget stopped shipping features until reliability recovered. It was one of the few rules of the period that people actually followed, some of the time.',
    ],
  });
}

// ---- The patch panel ----------------------------------------------------------------
function cables(hall) {
  const o = new THREE.Group();
  put(o, box(1.9, 1.75, 0.04, M.plinthDark), 0, 1.72, 0.02);
  for (const x of [-0.86, 0.86]) put(o, box(0.05, 1.75, 0.06, M.darkMetal), x, 1.72, 0.05);
  const UNITS = [2.35, 1.95, 1.55], PER = 24, x0 = -0.72, dx = 1.44 / (PER - 1);
  const ports = canvasTexture(2048, 128, (c, w, h) => {
    c.fillStyle = '#1d2024'; c.fillRect(0, 0, w, h);
    for (let row = 0; row < 2; row++) for (let i = 0; i < PER; i++) {
      const x = 72 + i * (w - 144) / (PER - 1), y = 34 + row * 60;
      c.fillStyle = '#060708'; c.fillRect(x - 22, y - 18, 44, 34);
      c.fillStyle = (i * 7 + row * 3) % 5 ? '#46e07a' : '#f0b340'; c.fillRect(x + 14, y - 24, 6, 4);
    }
  });
  const portMat = new THREE.MeshStandardMaterial({ map: ports, emissive: 0xffffff, emissiveMap: ports, emissiveIntensity: 0.6, roughness: 0.5 });
  for (const y of UNITS) {
    put(o, box(1.62, 0.15, 0.07, M.darkMetal), 0, y, 0.075);
    put(o, plane(1.56, 0.12, portMat), 0, y, 0.111);
  }
  const port = (u, i, row) => [x0 + i * dx, UNITS[u] + (row ? -0.03 : 0.03), 0.115];
  const cols = [0x2f6fd6, 0xe8c22e, 0xd8443a, 0x3fae5a, 0x9aa1a8, 0xe07a2e].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55 }));
  const r = rng(9001);
  for (let k = 0; k < 54; k++) {
    const u1 = (r() * 3) | 0, u2 = (r() * 3) | 0;
    const a = port(u1, (r() * PER) | 0, r() > 0.5), b = port(u2, (r() * PER) | 0, r() > 0.5);
    const low = Math.min(a[1], b[1]) - 0.12 - r() * r() * 0.85;
    const mid = [(a[0] + b[0]) / 2 + (r() - 0.5) * 0.4, low, 0.2 + r() * 0.14];
    tube(o, [a, [a[0], a[1] - 0.04, 0.16], mid, [b[0], b[1] - 0.04, 0.16], b], 0.0048, cols[(r() * cols.length) | 0], 36);
    for (const p of [a, b]) put(o, box(0.022, 0.018, 0.03, M.whitePlastic), p[0], p[1], p[2] + 0.01);
  }
  const tag = textTexture('DO NOT UNPLUG', { w: 512, h: 128, size: 56, weight: '700', color: '#1a1a1a', bg: '#f2d23a' });
  put(o, plane(0.16, 0.04, new THREE.MeshStandardMaterial({ map: tag, roughness: 0.7, side: THREE.DoubleSide })), -0.2, 1.22, 0.3, 0.1, 0, 0.18);
  hall.add({
    id: 'cables', object: o, pos: [7.84, -2.5], rot: -Math.PI / 2, wall: true, collide: false,
    placard: { wall: true, x: 1.25, y: 1.3, z: 0.03 },
    title: 'The Patch Panel', date: 'Network cabling from a server room, c. 2008 CE',
    provenance: 'Removed intact. Nobody dared to unplug anything.',
    short: 'Every cable was plugged in for a reason. Nobody remembered what the reason was.',
    long: [
      'Before networks were configured almost entirely in software, every connection between machines was a physical cable. Server rooms held patch panels of hundreds of ports, joined by short cables in colours that were supposed to follow a scheme.',
      'Schemes eroded. Urgent changes made at night added cables that were never labelled or removed, until the panel became a woven mass engineers called <em>spaghetti</em>. Unplugging the wrong strand could take down a service on another continent.',
      'Tidy cabling was a point of pride, and photographs of immaculate racks circulated among engineers the way pictures of gardens circulate among gardeners. This is not one of those racks.',
    ],
  });
}
