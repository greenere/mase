import { flakyTest as flakyTestActivity } from './activities.js';
// HALL VI: The Trials (testing, builds and code review)
import * as THREE from 'three';
import { M, screenMat, glow } from '../world/materials.js';
import { put, box, cyl, sph, plane, block, plinth, caseOnPlinth, rbox, framedPanel, paperStack, stickyNote, torus, proximityNeon } from '../world/props.js';
import { canvasTexture, FONT, textTexture, drawWrapped, wrapLines, rng } from '../world/textures.js';

export function build(hall) {
  lgtm(hall);
  pyramid(hall);
  lavaLamps(hall);
  flakyTest(hall);
  reviewWall(hall);
  diff(hall);
  coverage(hall);
  suite(hall);
  tdd(hall);
  hourglass(hall);
}

// ---- LGTM ---------------------------------------------------------------------------------
function lgtm(hall) {
  const { group, top } = caseOnPlinth(1.0, 0.7, 0.9, 0.62);
  // the enormous change under review
  const stack = paperStack(0.3, 0.22, 0.42);
  put(top, stack, -0.18, 0, 0, 0, 0.1, 0);
  const cover = canvasTexture(512, 384, (g, w, h) => {
    g.fillStyle = '#f7f3e8'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#222'; g.font = `600 30px ${FONT.sans}`;
    g.fillText('PR #4812', 24, 50);
    g.font = `26px ${FONT.sans}`;
    drawWrapped(g, 'Refactor everything, also small fix', 24, 92, w - 48, 32);
    g.fillStyle = '#2b8a3e'; g.font = `600 32px ${FONT.mono}`; g.fillText('+12,408', 24, 210);
    g.fillStyle = '#c92a2a'; g.fillText('−9,317', 200, 210);
    g.fillStyle = '#666'; g.font = `24px ${FONT.sans}`; g.fillText('2,413 files changed', 24, 260);
  });
  put(top, plane(0.3, 0.22, new THREE.MeshStandardMaterial({ map: cover, roughness: 0.9 })), -0.18, 0.425, 0, -Math.PI / 2, 0, -0.1);
  const note = stickyNote('LGTM 👍', '#ffe66b', 0.08, 1.3);
  put(top, note, -0.12, 0.428, 0.03, -Math.PI / 2, 0, 0.2);
  // the stamp and ink pad
  const stamp = new THREE.Group();
  put(stamp, box(0.12, 0.03, 0.07, new THREE.MeshStandardMaterial({ color: 0x8a2b20, roughness: 0.6 })), 0, 0.015, 0);
  put(stamp, box(0.11, 0.025, 0.06, M.darkWood), 0, 0.045, 0);
  put(stamp, cyl(0.015, 0.02, 0.09, M.darkWood, 12), 0, 0.1, 0);
  put(stamp, sph(0.035, M.darkWood, 16, 12), 0, 0.165, 0);
  put(top, stamp, 0.25, 0, 0.08, 0, -0.3, 0);
  put(top, box(0.16, 0.02, 0.1, M.blackPlastic), 0.25, 0.01, -0.12);
  const ink = canvasTexture(512, 256, (g, w, h) => {
    g.fillStyle = '#f5f1e6'; g.fillRect(0, 0, w, h);
    g.save(); g.translate(w / 2, h / 2); g.rotate(-0.12);
    g.strokeStyle = 'rgba(190,30,30,0.85)'; g.lineWidth = 10; g.strokeRect(-190, -70, 380, 140);
    g.fillStyle = 'rgba(190,30,30,0.85)'; g.font = `800 110px ${FONT.sans}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('LGTM', 0, 6);
    g.restore();
  });
  put(top, plane(0.24, 0.12, new THREE.MeshStandardMaterial({ map: ink, roughness: 0.9 })), 0.18, 0.002, 0.24, -Math.PI / 2, 0, 0.1);
  hall.add({
    id: 'lgtm', object: group, pos: [-4.6, -5.17], rot: 1.02,
    placard: { left: true },
    title: 'LGTM', date: 'Code review approval, c. 2008 – 2031 CE',
    provenance: 'Stamp and pull request #4812',
    short: '"Looks good to me." The most common verdict of code review, often applied to changes too large for anyone to read.',
    long: [
      'In the code review ritual, no change entered the main codebase until a colleague had read it and approved. Approval was usually written as four letters: <em>LGTM</em>, "looks good to me".',
      'The custom had a well-known paradox. A ten-line change received forty comments. A ten-thousand-line change, like the one under the stamp, received "LGTM" within minutes, because nobody could hold it in their head and everybody had their own work to do.',
      'Reviews nonetheless caught real bugs, spread knowledge through teams, and taught juniors the house style. They also slowed everything down, which is why engineers argued about them as fiercely as about tabs.',
    ],
  });
}

// ---- The test pyramid ------------------------------------------------------------------------
function pyramid(hall) {
  const o = new THREE.Group();
  block(o, 1.8, 0.1, 1.2, M.plinthDark, 0, 0, 0);
  const tiers = [
    ['UNIT', 1.6, 0x3fa76a, 0.45],
    ['INTEGRATION', 1.05, 0x2f8ac2, 0.4],
    ['END-TO-END', 0.5, 0xd9483b, 0.4],
  ];
  let y = 0.1;
  tiers.forEach(([name, w, color, h], i) => {
    const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.45 });
    put(o, box(w, h, w * 0.6, mat), 0, y + h / 2, 0);
    const t = textTexture(name, { w: 512, h: 96, size: 48, color: '#ffffff', font: FONT.sans, weight: '700', letterSpacing: 6 });
    put(o, plane(Math.min(w * 0.85, 0.9), 0.17, new THREE.MeshBasicMaterial({ map: t, transparent: true })), 0, y + h / 2, w * 0.3 + 0.002);
    y += h;
  });
  // the tiny green checkmarks: thousands of unit tests
  const n = 160;
  const checks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.035, 0.035, 0.01), new THREE.MeshBasicMaterial({ color: 0xb6ffcb, toneMapped: false }), n);
  const r = rng(5), m4 = new THREE.Matrix4();
  for (let i = 0; i < n; i++) { m4.makeTranslation(-0.75 + r() * 1.5, 0.12 + r() * 0.1, 0.481); checks.setMatrixAt(i, m4); }
  o.add(checks);
  hall.add({
    id: 'test-pyramid', object: o, pos: [4.8, -5.01], rot: -0.93,
    title: 'The Test Pyramid', date: 'Testing doctrine, popularised c. 2009 CE',
    provenance: 'Model built to the canonical proportions',
    short: 'Many small, fast tests at the bottom; a few slow, whole-system tests at the top. Most real projects were shaped like an ice cream cone.',
    long: [
      'Engineers wrote programs to test their programs. A <em>unit test</em> checked one small piece in isolation and ran in milliseconds; an <em>integration test</em> checked pieces working together; an <em>end-to-end test</em> drove the whole system as a user would, slowly and fragilely.',
      'The pyramid was the recommended shape for a test suite: thousands of unit tests forming a broad base, fewer integration tests, and only a handful at the expensive tip. In practice many teams had the inverse, an "ice cream cone" of manual and end-to-end tests that took hours to run and failed for reasons unrelated to the code.',
      'A dedicated school, <em>test-driven development</em>, held that the test should be written before the code. Its adherents were numerous in conference talks and scarce in excavated repositories.',
    ],
  });
}

// ---- Build status lava lamps ---------------------------------------------------------------
function lavaLamps(hall) {
  const o = plinth(0.9, 0.6, 0.9);
  const lamps = [];
  for (const [x, col, glow] of [[-0.2, 0x3fdc7a, 0x1f9a4a], [0.2, 0xff4a3a, 0xa8201a]]) {
    const L = new THREE.Group();
    L.position.set(x, 0.9, 0);
    put(L, cyl(0.07, 0.1, 0.14, M.steel, 24), 0, 0.07, 0);
    const glass = new THREE.MeshStandardMaterial({ color: col, transparent: true, opacity: 0.35, emissive: glow, emissiveIntensity: 0.4, roughness: 0.1 });
    put(L, cyl(0.045, 0.075, 0.34, glass, 24), 0, 0.31, 0);
    put(L, cyl(0.03, 0.045, 0.08, M.steel, 24), 0, 0.52, 0);
    const blobMat = new THREE.MeshStandardMaterial({ color: col, emissive: glow, emissiveIntensity: 1.2, roughness: 0.3 });
    const blobs = [];
    for (let i = 0; i < 4; i++) { const b = put(L, sph(0.022 + i * 0.006, blobMat, 14, 10), 0, 0.2 + i * 0.06, 0); blobs.push(b); }
    o.add(L);
    lamps.push({ blobs, glass, blobMat, glow });
  }
  hall.add({
    id: 'lava-lamps', object: o, pos: [-4.85, 0.41], rot: 1.3,
    title: 'Build Status Lamps', date: 'Continuous integration indicators, c. 2004 CE',
    provenance: 'Recovered from a team area, still plugged in',
    short: 'A green lamp when the automated build passed, a red one when someone had broken it. The red lamp took a while to heat up, which gave you a few minutes to fix it.',
    long: [
      'In <em>continuous integration</em>, a server rebuilt and retested the entire codebase every time anyone changed it. If the build failed, the change that broke it was obvious, and so was its author.',
      'Teams made the build status visible to everyone. Some used traffic lights, dashboards or sirens; a celebrated early practice used a pair of lava lamps, green for passing and red for broken. Because lava lamps take several minutes to warm up, the engineer responsible had a short grace period to fix things before the red wax began, publicly, to rise.',
      'The principle, "don\'t break the build", became one of the profession\'s strongest taboos. The museum\'s lamps alternate. Neither the curators nor the lamps know why.',
    ],
    update(t, dt) {
      const red = Math.sin(t * 0.25) > 0.4;
      lamps.forEach((L, i) => {
        const on = i === 1 ? red : !red;
        L.blobMat.emissiveIntensity += ((on ? 1.3 : 0.05) - L.blobMat.emissiveIntensity) * Math.min(1, dt * 0.8);
        L.glass.emissiveIntensity = L.blobMat.emissiveIntensity * 0.35;
        L.blobs.forEach((b, k) => { b.position.y = 0.19 + ((Math.sin(t * 0.3 + k * 1.7 + i) + 1) / 2) * 0.24; b.position.x = Math.sin(t * 0.5 + k) * 0.012; });
      });
    },
  });
}

// ---- Flaky test ------------------------------------------------------------------------------
function flakyTest(hall) {
  const { group, top } = caseOnPlinth(0.6, 0.6, 1.0, 0.5);
  put(top, box(0.22, 0.02, 0.1, M.darkWood), 0, 0.01, 0);
  const liquid = new THREE.MeshStandardMaterial({ color: 0x3fdc7a, emissive: 0x3fdc7a, emissiveIntensity: 0.8, roughness: 0.2 });
  put(top, cyl(0.022, 0.022, 0.3, new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.25, roughness: 0.05 }), 20, true), 0, 0.17, 0);
  put(top, sph(0.022, liquid, 16, 8), 0, 0.04, 0);
  put(top, cyl(0.02, 0.02, 0.16, liquid, 16), 0, 0.12, 0);
  const label = textTexture('test_checkout_flow', { w: 512, h: 64, size: 34, color: '#2a2622', font: FONT.mono, weight: '500', bg: '#f2eee4' });
  put(top, plane(0.2, 0.025, new THREE.MeshStandardMaterial({ map: label })), 0, 0.021, 0.06, -Math.PI / 2);
  let next = 0;
  const g = new THREE.Color(0x3fdc7a), rd = new THREE.Color(0xff4a3a);
  hall.add({
    action: 'Run the test', widget: flakyTestActivity,
    id: 'flaky', object: group, pos: [4.85, 0.41], rot: -1.3,
    title: 'The Flaky Test', date: 'Specimen, c. 2018 CE',
    provenance: 'It passed when we catalogued it. Then it failed.',
    short: 'A test that sometimes passes and sometimes fails, without any change to the code. Watch it for a while.',
    long: [
      'A <em>flaky</em> test gave different results on different runs: green, then red, then green, with nothing changed. The causes were timing, ordering, shared state, the network, the clock, or forces unknown.',
      'Flaky tests were corrosive. Once engineers learned a red result might be meaningless, they began to ignore red results, including the real ones. The standard remedy was to run the test again, a ritual so common that build systems offered an automatic "retry" button.',
      'Large organisations maintained quarantines for flaky tests, where they were kept, unrun, for years.',
    ],
    update(t) {
      if (this.result == null && t < next) return;
      next = t + 0.6 + Math.random() * 2.2;
      const c = (this.result ?? Math.random() < 0.7) ? g : rd;
      liquid.color.copy(c); liquid.emissive.copy(c);
    },
  });
}

// ---- Code review comments ----------------------------------------------------------------
function reviewWall(hall) {
  const comments = [
    ['nit: trailing whitespace', 'reviewer A'],
    ['Can we add a test for this?', 'reviewer B'],
    ['Why not just use a map here?', 'reviewer C'],
    ['This will break in production.', 'reviewer D'],
    ['Let\'s discuss offline.', 'reviewer A'],
    ['+1', 'reviewer E'],
    ['Out of scope for this PR.', 'author'],
    ['nit: I\'d name this differently', 'reviewer B'],
    ['Will fix in a follow-up.', 'author'],
    ['Is this still needed?', 'reviewer C'],
    ['LGTM 🚀', 'reviewer F'],
    ['Have you considered the edge case where the list is empty?', 'reviewer D'],
  ];
  const o = new THREE.Group();
  const r = rng(9);
  comments.forEach(([text, who], i) => {
    const c = i % 4, row = (i / 4) | 0;
    const tex = canvasTexture(640, 260, (g, w, h) => {
      g.fillStyle = '#fbfaf6'; g.beginPath(); g.roundRect(0, 0, w, h - 30, 24); g.fill();
      g.beginPath(); g.moveTo(60, h - 32); g.lineTo(60, h); g.lineTo(110, h - 32); g.fill();
      g.fillStyle = who === 'author' ? '#2f6fd1' : '#3fa7a0';
      g.beginPath(); g.arc(46, 46, 22, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#555'; g.font = `500 24px ${FONT.sans}`; g.fillText(who, 80, 54);
      g.fillStyle = '#1e1e1e'; g.font = `34px ${FONT.sans}`;
      drawWrapped(g, text, 28, 120, w - 56, 42);
    });
    const p = put(o, plane(1.2, 0.49, new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.8 })), (c - 1.5) * 1.42 + (r() - 0.5) * 0.15, 2.95 - row * 0.72 + (r() - 0.5) * 0.08, 0.02 + i * 0.002);
    p.rotation.z = (r() - 0.5) * 0.06;
  });
  hall.add({
    id: 'review-wall', object: o, pos: [0, -8.84], wall: true, collide: false,
    placard: { wall: true, x: 3.35, y: 1.0, z: 0.03 },
    title: 'Marginalia', date: 'Code review comments, c. 2008 – 2031 CE',
    provenance: 'Twelve comments; each attested hundreds of thousands of times',
    short: 'The comments reviewers left on proposed changes. Some saved projects. Some started feuds.',
    long: [
      'Reviews took place on web pages where colleagues could attach comments to individual lines of a proposed change. Over decades a distinct dialect emerged. "nit:" marked an objection too trivial to block approval, though engineers argued about nits for hours. "Let\'s discuss offline" meant the disagreement had become personal.',
      '"Will fix in a follow-up" is the most frequently broken promise in the archive. The follow-ups were tracked in tickets, which were tracked in backlogs, which are displayed in Hall VII.',
      'NOTE: Linguists have identified at least nine distinct meanings of "+1", ranging from enthusiastic support to "I have not read this."',
    ],
  });
}

// ---- The diff --------------------------------------------------------------------------------
function diff(hall) {
  const rows = [
    [' ', '  function isAdult(user) {', null],
    ['-', '    return user.age > 18;', '#3a1416'],
    ['+', '    return user.age >= 18;', '#12301c'],
    [' ', '  }', null],
  ];
  const tex = canvasTexture(1400, 520, (g, w, h) => {
    g.fillStyle = '#16171a'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#8a857c'; g.font = `28px ${FONT.mono}`;
    g.fillText('diff --git a/users.js b/users.js', 40, 60);
    g.fillStyle = '#6a8fd0'; g.fillText('@@ -41,4 +41,4 @@', 40, 110);
    g.font = `40px ${FONT.mono}`;
    rows.forEach(([s, t, bg], i) => {
      const y = 190 + i * 80;
      if (bg) { g.fillStyle = bg; g.fillRect(20, y - 52, w - 40, 72); }
      g.fillStyle = s === '-' ? '#ff7a70' : s === '+' ? '#6be48a' : '#d8d4cb';
      g.fillText(s + ' ' + t, 40, y);
    });
  });
  const o = new THREE.Group();
  put(o, framedPanel(2.8, 1.04, tex, { frame: M.trim, emissive: true, intensity: 0.9 }), 0, 1.75, 0.03);
  hall.add({
    id: 'diff', object: o, pos: [-7.84, -3.0], rot: Math.PI / 2, wall: true, collide: false,
    placard: { wall: true, x: 1.85, y: 1.4, z: 0.03 },
    title: 'The Diff', date: 'Unified diff format, 1990 CE onward',
    provenance: 'A one-character fix, enlarged',
    short: 'Changes were read as red and green lines: what was removed, what was added. This one adds a single "=".',
    long: [
      'Engineers rarely read whole programs. They read <em>diffs</em>: the lines removed, in red with a minus sign, and the lines added, in green with a plus. The <code>diff</code> program dates to 1974; the unified format shown here to 1990.',
      'This change fixes an <em>off-by-one error</em>, the most common species of bug. The code meant "eighteen or older" but said "older than eighteen", so everyone on their eighteenth birthday was wrongly turned away.',
      'A one-character change like this could take a day to find and a minute to fix. In review it would receive "LGTM" in seconds, and deservedly.',
    ],
  });
}

// ---- Coverage gauge ----------------------------------------------------------------------------
function coverage(hall) {
  const o = new THREE.Group();
  put(o, box(1.0, 1.2, 0.06, M.darkWood), 0, 1.75, 0.03);
  const face = canvasTexture(512, 512, (g, w, h) => {
    g.fillStyle = '#f4efe2'; g.beginPath(); g.arc(w / 2, h / 2, 240, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#222'; g.lineWidth = 4;
    for (let i = 0; i <= 10; i++) {
      const a = Math.PI * 0.75 + (i / 10) * Math.PI * 1.5;
      g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * 200, h / 2 + Math.sin(a) * 200); g.lineTo(w / 2 + Math.cos(a) * 225, h / 2 + Math.sin(a) * 225); g.stroke();
      g.fillStyle = '#222'; g.font = `600 26px ${FONT.sans}`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(String(i * 10), w / 2 + Math.cos(a) * 170, h / 2 + Math.sin(a) * 170);
    }
    g.strokeStyle = '#c92a2a'; g.lineWidth = 14; g.beginPath(); g.arc(w / 2, h / 2, 212, Math.PI * 0.75, Math.PI * 0.75 + Math.PI * 1.5 * 0.6); g.stroke();
    g.strokeStyle = '#2b8a3e'; g.beginPath(); g.arc(w / 2, h / 2, 212, Math.PI * 0.75 + Math.PI * 1.5 * 0.8, Math.PI * 2.25); g.stroke();
    g.fillStyle = '#222'; g.font = `600 34px ${FONT.serif}`; g.fillText('CODE COVERAGE', w / 2, h / 2 + 90);
    g.font = `600 50px ${FONT.mono}`; g.fillText('80.0%', w / 2, h / 2 + 150);
  });
  const dial = new THREE.Group();
  dial.position.set(0, 1.85, 0.07);
  put(dial, cyl(0.4, 0.4, 0.06, M.brass, 48), 0, 0, 0, Math.PI / 2);
  put(dial, new THREE.Mesh(new THREE.CircleGeometry(0.36, 48), new THREE.MeshStandardMaterial({ map: face, roughness: 0.6 })), 0, 0, 0.031);
  put(dial, new THREE.Mesh(new THREE.CircleGeometry(0.37, 48), M.glass), 0, 0, 0.045);
  const needle = new THREE.Group();
  needle.position.z = 0.036;
  put(needle, box(0.012, 0.3, 0.006, M.red), 0, 0.12, 0);
  put(needle, cyl(0.02, 0.02, 0.01, M.darkMetal, 12), 0, 0, 0, Math.PI / 2);
  dial.add(needle);
  o.add(dial);
  hall.add({
    id: 'coverage', object: o, pos: [7.84, -3.0], rot: -Math.PI / 2, wall: true, collide: false,
    placard: { wall: true, x: -0.85, y: 1.3, z: 0.03 },
    title: 'Coverage Gauge', date: 'Test coverage metric, c. 1990 – 2031 CE',
    provenance: 'The needle stops at exactly the required threshold',
    short: 'The share of code lines that tests had touched. Many teams required 80 percent. The needle tends to stop there.',
    long: [
      'Tools measured <em>code coverage</em>: the percentage of lines executed at least once while the tests ran. Managers liked it because it was a number. Many organisations set a mandatory threshold, commonly 80 percent, below which changes could not be merged.',
      'Engineers learned that coverage measured whether code had been run, not whether it had been checked. Tests could execute every line and assert nothing. As Goodhart\'s law has it: when a measure becomes a target, it ceases to be a good measure.',
      'The museum\'s gauge has been calibrated to oscillate around the threshold, for authenticity.',
    ],
    update(t) {
      const v = 0.8 + Math.sin(t * 0.7) * 0.03 + Math.sin(t * 2.3) * 0.01;
      needle.rotation.z = -(Math.PI * 0.75 + v * Math.PI * 1.5) + Math.PI / 2 + Math.PI;
    },
  });
}

// ---- The Suite (centre piece) -------------------------------------------------------
function suite(hall) {
  const o = new THREE.Group();
  put(o, cyl(1.15, 1.2, 0.1, M.plinthBody, 64), 0, 0.05, 0);
  put(o, new THREE.Mesh(new THREE.RingGeometry(1.1, 1.135, 80), proximityNeon(hall.accent, 1.3, 0.3)), 0, 0.104, 0, -Math.PI / 2, 0, 0);
  const W = 1.3, H = 2.35, T = 0.24, y0 = 0.1;
  put(o, rbox(W, H, T, 0.03, M.plinthDark, 3), 0, y0 + H / 2, 0);
  // one light per test
  const cols = 48, rows = 70, n = cols * rows, bad = { c: 31, r: 44 };
  const PW = 1.16, PH = 2.12, TW = 1024, TH = Math.round(TW * PH / PW), gridH = Math.round(TH * 0.885);
  const cell = TW / cols, gh = cell * rows;
  const face = canvasTexture(TW, TH, (c) => {
    c.fillStyle = '#020806'; c.fillRect(0, 0, TW, TH);
    for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
      if (k === bad.c && r === bad.r) continue;
      const v = 0.55 + 0.45 * ((k * 7 + r * 13) % 11) / 10;
      c.fillStyle = `rgba(70,230,130,${v})`;
      c.beginPath(); c.arc((k + 0.5) * cell, (r + 0.5) * cell + (gridH - gh) / 2, cell * 0.3, 0, Math.PI * 2); c.fill();
    }
    c.fillStyle = 'rgba(160,255,200,0.12)'; c.fillRect(0, gridH, TW, 2);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `600 40px ${FONT.mono}`; c.fillStyle = '#7ff0a8';
    c.fillText(`${(n - 1).toLocaleString('en-US')} PASSED`, TW * 0.3, gridH + (TH - gridH) * 0.38);
    c.fillStyle = '#ff6a5c'; c.fillText('1 FAILED', TW * 0.76, gridH + (TH - gridH) * 0.38);
    c.font = `400 26px ${FONT.mono}`; c.fillStyle = 'rgba(190,230,205,0.7)';
    c.fillText('ran in 14m 22s · 0 skipped · exit code 1', TW / 2, gridH + (TH - gridH) * 0.74);
  });
  const faceMat = screenMat(face, 0.9);
  const live = new THREE.Group();
  const cy = y0 + H / 2 + 0.04;
  const redMat = new THREE.MeshBasicMaterial({ color: 0xff3020 });
  const scanMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 1.6, 0.9), transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false });
  const scans = [];
  for (const s of [1, -1]) {
    put(o, plane(PW, PH, faceMat), 0, cy, s * (T / 2 + 0.002), 0, s < 0 ? Math.PI : 0, 0);
    const px = -PW / 2 + (bad.c + 0.5) * PW / cols, py = cy + PH / 2 - ((gridH - gh) / 2 + (bad.r + 0.5) * cell) / TH * PH;
    put(live, new THREE.Mesh(new THREE.CircleGeometry(PW / cols * 0.42, 16), redMat), s * px, py, s * (T / 2 + 0.004), 0, s < 0 ? Math.PI : 0, 0);
    scans.push(put(live, plane(PW, 0.012, scanMat), 0, cy, s * (T / 2 + 0.005), 0, s < 0 ? Math.PI : 0, 0));
  }
  o.add(live);
  const gridTop = cy + PH / 2 - (gridH - gh) / 2 / TH * PH, gridSpan = gh / TH * PH;
  hall.add({
    id: 'suite', orbit: 'full', object: o, pos: [0, -2.82], collide: { radius: 1.2 }, field: false, merge: true, keep: [live],
    title: 'The Suite', date: 'Monument to an automated test suite, c. 2019 CE',
    provenance: `Built from a recovered test run: ${n.toLocaleString('en-US')} tests, one failure`,
    short: 'Every light is one automated test. All of them pass but one, and the one is all anyone will talk about.',
    long: [
      'By the 2010s a mature codebase carried thousands of automated tests, each a small program checking that some other part still behaved. Together they were the <em>test suite</em>, and it ran on every proposed change, often for longer than the change had taken to write.',
      'A single failure blocked the change. Engineers learned to scan a wall of green for one red mark, and then to ask the essential question of their age: is it my fault, or is it flaky? (See the specimen in this hall.)',
      'The curators rebuilt this monument from a recovered log. The failing test was named <code>test_handles_empty_input</code>. The records show that it was later marked to be skipped "temporarily". It was never switched back on.',
    ],
    update(t) {
      const k = 0.65 + 0.35 * Math.sin(t * 3.1);
      redMat.color.setRGB(2.6 * k, 0.28 * k, 0.2 * k);
      const f = (t * 0.16) % 1;
      for (const sc of scans) sc.position.y = gridTop - f * gridSpan;
      scanMat.opacity = 0.55 * Math.sin(Math.PI * f);
    },
  });
}

// ---- Red, green, refactor -----------------------------------------------------------
function tdd(hall) {
  const o = plinth(0.72, 0.6, 0.9);
  put(o, cyl(0.022, 0.03, 0.4, M.darkMetal, 12), 0, 0.9 + 0.2, 0);
  put(o, cyl(0.09, 0.11, 0.03, M.darkMetal, 24), 0, 0.915, 0);
  const ring = new THREE.Group();
  ring.position.set(0, 0.9 + 0.4 + 0.42, 0);
  o.add(ring);
  const R = 0.36, gap = 0.26, span = (Math.PI * 2) / 3 - gap;
  const stages = [['RED', 0xff4b3e], ['GREEN', 0x38d36a], ['REFACTOR', 0x5cc6ff]];
  const labels = canvasTexture(1024, 128, (c) => {
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 52px ${FONT.display}`;
    stages.forEach(([t, col], i) => { c.fillStyle = `#${new THREE.Color(col).getHexString()}`; c.fillText(t, (i + 0.5) * 1024 / 3, 66); });
  });
  stages.forEach(([name, col], i) => {
    const start = Math.PI / 2 + i * (Math.PI * 2) / 3 + gap / 2;
    const mat = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.9, roughness: 0.35 });
    put(ring, torus(R, 0.042, mat, 12, 48, span), 0, 0, 0, 0, 0, start);
    const end = start + span;
    put(ring, new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.12, 20), mat), Math.cos(end) * R, Math.sin(end) * R, 0, 0, 0, end);
    const mid = start + span / 2;
    const l = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.1125), new THREE.MeshBasicMaterial({ map: labels, transparent: true, depthWrite: false }));
    const uv = l.geometry.attributes.uv;
    for (let k = 0; k < uv.count; k++) uv.setX(k, (i + uv.getX(k)) / 3);
    put(ring, l, Math.cos(mid) * (R + 0.16), Math.sin(mid) * (R + 0.16), 0.01);
  });
  const bead = put(ring, sph(0.03, glow(0xffffff, 2.2), 16, 12), 0, R, 0.05);
  hall.add({
    id: 'tdd', object: o, pos: [-6.25, -6.95], rot: 0.55, merge: true, keep: [bead],
    title: 'Red, Green, Refactor', date: 'Test-driven development, after Kent Beck, 2002 CE',
    provenance: 'Kinetic sculpture. The light goes round at the pace its devotees recommended.',
    short: 'Write a test that fails. Make it pass. Tidy up. Repeat. The cycle of test-driven development, turning forever.',
    long: [
      '<em>Test-driven development</em>, set out by Kent Beck in a book of 2002, reversed the usual order of work. First you wrote a test for behaviour that did not exist yet and watched it fail: red. Then you wrote just enough code to make it pass: green. Then you cleaned up the code while the test kept you honest: refactor.',
      'Its practitioners described the rhythm as calming, a loop measured in minutes. Its critics said it produced code shaped to its tests rather than to its users. Both camps wrote books about it, and both books had tests.',
      'Surveys of the period suggest that far more engineers believed in test-driven development than practised it. The curators note that the same was true of flossing.',
    ],
    update(t) {
      const a = Math.PI / 2 + t * 0.9;
      bead.position.set(Math.cos(a) * R, Math.sin(a) * R, 0.05);
    },
  });
}

// ---- The long build -----------------------------------------------------------------
function hourglass(hall) {
  const o = plinth(0.62, 0.62, 0.72);
  const hg = new THREE.Group();
  hg.position.y = 0.72;
  o.add(hg);
  put(hg, cyl(0.25, 0.25, 0.05, M.darkWood, 40), 0, 0.025, 0);
  put(hg, cyl(0.25, 0.25, 0.05, M.darkWood, 40), 0, 1.085, 0);
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * Math.PI * 2 + 0.5;
    put(hg, cyl(0.016, 0.016, 1.01, M.brass, 10), Math.cos(a) * 0.21, 0.555, Math.sin(a) * 0.21);
  }
  const prof = [[0.004, 0.05], [0.15, 0.08], [0.185, 0.18], [0.18, 0.3], [0.13, 0.43], [0.04, 0.53], [0.016, 0.555], [0.04, 0.58], [0.13, 0.68], [0.18, 0.81], [0.185, 0.93], [0.15, 1.03], [0.004, 1.06]];
  put(hg, new THREE.Mesh(new THREE.LatheGeometry(prof.map(([x, y]) => new THREE.Vector2(x, y)), 48), M.glass), 0, 0, 0);
  const sandMat = new THREE.MeshStandardMaterial({ color: 0xd8b47a, roughness: 0.95 });
  const sand = new THREE.Group();
  hg.add(sand);
  const upper = new THREE.Group(); upper.position.y = 0.565; sand.add(upper);
  put(upper, new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.22, 32), sandMat), 0, 0.11, 0, Math.PI, 0, 0);
  const lower = new THREE.Group(); lower.position.y = 0.08; sand.add(lower);
  put(lower, new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.15, 32), sandMat), 0, 0.075, 0);
  const stream = put(sand, cyl(0.0035, 0.0035, 1, sandMat, 6), 0, 0.3, 0);
  const plate = textTexture('[ 63%] Building CXX object core/engine.cpp.o', { w: 1024, h: 96, size: 34, font: FONT.mono, weight: '500', color: '#9fe3b8', bg: '#0c1210' });
  put(o, plane(0.5, 0.047, new THREE.MeshBasicMaterial({ map: plate })), 0, 0.6, 0.3115);
  hall.add({
    id: 'long-build', object: o, pos: [6.5, -7.02], rot: -0.61, merge: true, keep: [sand],
    title: 'The Long Build', date: 'Hourglass, after the wait for a compiler, all eras',
    provenance: 'Calibrated to one full rebuild of a large C++ project',
    short: 'Before a change could be tried, the program had to be built. For large programs that took minutes or hours, and engineers learned to fill the time.',
    long: [
      'Source code had to be compiled into a runnable program before it could be tested. For a small project this took seconds. For a large one, a web browser, an operating system or a game engine, a full build could take hours, and a whole team waited on it.',
      'Engineers became connoisseurs of the wait: coffee, a walk, a colleague\'s code to review, or simply announcing "it\'s compiling" to anyone who asked what they were doing.',
      'Much of the period\'s tooling, from incremental builds to shared build caches to remote farms of build machines, existed to shorten this hourglass. Codebases grew to fill whatever it saved.',
    ],
    update(t) {
      const f = (t % 120) / 120;
      const su = Math.cbrt(1 - f) * 0.97 + 0.03, sl = 0.25 + 0.75 * Math.cbrt(f);
      upper.scale.setScalar(su);
      lower.scale.set(sl, sl, sl);
      const topY = 0.08 + 0.15 * sl, botY = 0.56;
      stream.position.y = (topY + botY) / 2;
      stream.scale.y = botY - topY;
    },
  });
}
