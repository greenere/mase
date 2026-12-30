import { t, tr, onLanguage } from '../i18n/locale.js';
// Act I closes in the Core.
import { cascade } from '../world/landmarks.js';
import * as THREE from 'three';
import { M, screenMat, glow } from '../world/materials.js';
import { put, box, cyl, sph, plane, block, rbox, contactShadow, bench, lightBeam } from '../world/props.js';
import { PLAN } from '../world/museum.js';
import { canvasTexture, localizedTexture, FONT, carvedTexture, drawWrapped, radialTexture, rng } from '../world/textures.js';

const STORE = 'mase-last-lines';
// A blocked or full storage area should still let the line travel upstairs
// with the visitor during this session.
let visitLines;
function loadLines() {
  if (visitLines) return visitLines;
  try {
    const lines = JSON.parse(localStorage.getItem(STORE));
    if (Array.isArray(lines)) return lines.filter(v => typeof v?.text === 'string').slice(0, 12);
  } catch { /* storage unavailable */ }
  return [];
}
export function lastMessage() {
  return loadLines()[0]?.text || '';
}
function saveLines(lines) {
  const recent = lines.slice(0, 12);
  try {
    localStorage.setItem(STORE, JSON.stringify(recent));
    visitLines = null;
  } catch { visitLines = recent; }
}

// The Core: entrance (the bridge) at local +z, the last commit at the centre over
// a ring of glass floor with Mars beneath it.
export function build(hall) {
  corpus(hall);
  handles(hall);
  dedication(hall);
  lastLine(hall);
  motes(hall);
  cascade(hall);
  for (const x of [-3.4, 3.4]) {
    hall.seat(put(hall.group, bench(2.2), x, 0, 6.1), 2.3, .6, { yaw: Math.atan2(x,6.1), pitch: .17 });
  }
  // Light from the reflector above the pedestal.
  put(hall.group, lightBeam(2.6, 3.0, PLAN.coreH, 0xfff4e0, 0.06), 0, PLAN.coreH / 2, 0);
}

function drawScreen(g, w, h, visitorLines) {
  g.fillStyle = '#0d0f12'; g.fillRect(0, 0, w, h);
  g.font = `46px ${FONT.mono}`;
  const L = [
    ['$ git log -1 -p', '#8a857c'],
    ['commit 5e1f0c27a9d3', '#d9b45a'],
    ['Author: a human engineer', '#d8d4cb'],
    ['Date:   Fri Mar 14 23:47:12 2031', '#d8d4cb'],
    ['', ''],
    ['    Fix off-by-one in loop bounds', '#ffffff'],
    ['', ''],
    ['@@ -12,3 +12,3 @@', '#6a8fd0'],
    ['-  for (i = 0; i <= n; i++)', '#ff7a70'],
    ['+  for (i = 0; i < n; i++)', '#6be48a'],
    ['     total += values[i];', '#d8d4cb'],
  ];
  let y = 60;
  for (const [t, c] of L) { g.fillStyle = c; g.fillText(t, 50, y); y += 54; }
  g.font = `36px ${FONT.mono}`;
  if (visitorLines.length) {
    y += 20;
    g.fillStyle = '#8a857c'; g.fillText('$ git log --oneline --author=visitors', 50, y); y += 44;
    for (const v of visitorLines.slice(0, 5)) { g.fillStyle = '#d9b45a'; g.fillText(v.sha, 50, y); g.fillStyle = '#d8d4cb'; g.fillText(v.text.slice(0, 56), 220, y); y += 44; }
  }
  const prompt = Math.min(h - 40, y + 30);
  g.fillStyle = '#8a857c'; g.fillText('$ ', 50, prompt);
  return prompt;
}

function lastLine(hall) {
  const o = new THREE.Group();
  put(o, cyl(0.62, 0.7, 1.0, M.marbleBlack, 48), 0, 0.5, 0);
  put(o, cyl(0.64, 0.64, 0.02, M.brass, 48), 0, 1.01, 0);
  put(o, cyl(0.72, 0.72, 0.012, glow(0xf0d9a8, 2.2), 48), 0, 0.012, 0);
  const tex = canvasTexture(1600, 1000, () => {}, { live: true });
  const alu = new THREE.MeshStandardMaterial({ color: 0x8f9298, roughness: 0.3, metalness: 0.8 });
  const L = new THREE.Group();
  put(L, rbox(0.36, 0.014, 0.25, 0.006, alu), 0, 0.007, 0);
  put(L, box(0.31, 0.002, 0.11, M.blackPlastic), 0, 0.015, -0.03);
  const keys = new THREE.InstancedMesh(new THREE.BoxGeometry(.017, .003, .015), M.trim, 91);
  let key = 0;
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 16; col++) {
      if (row === 5 && col >= 5 && col <= 10) continue;
      keys.setMatrixAt(key++, new THREE.Matrix4().makeTranslation((col-7.5)*.019, .017, row*.018-.075));
    }
  }
  keys.setMatrixAt(key, new THREE.Matrix4().makeScale(6.55, 1, 1).setPosition(0, .017, .015));
  L.add(keys);
  put(L, rbox(.122, .002, .075, .001, M.steel), 0, .014, .073);
  const lid = new THREE.Group();
  lid.position.set(0, 0.014, -0.125);
  lid.rotation.x = -0.22;
  put(lid, rbox(0.36, 0.23, 0.008, 0.004, alu), 0, 0.115, 0);
  put(lid, plane(0.33, 0.206, screenMat(tex, 1.2)), 0, 0.115, 0.0045);
  const cursor = put(lid, plane(.005, .008, glow('#d8d4cb', 1)), -.144, 0, .005);
  L.add(lid);
  put(o, L, 0, 1.02, 0.05);
  const redraw = () => {
    const c = tex.userData.canvas;
    const lines = loadLines();
    const yPix = drawScreen(c.getContext('2d'), c.width, c.height, lines) - 12;
    tex.needsUpdate = true;
    cursor.position.y = 0.115 + 0.103 - 0.206 * (yPix / 1000);
  };
  redraw();
  hall.add({
    id: 'last-line', orbit: 'page', object: o, pos: [0, 0], collide: { radius: 0.72 }, beam: false,
    detail: [[-.202, 1.004, -.14], [.202, 1.271, .18]],
    placard: { x: 1.1, z: 0.9 },
    cat: 'MASE ∞.01',
    title: 'The Last Line', date: 'A commit, c. 2031 CE',
    provenance: 'Repository of a small utilities library, excavated intact',
    short: 'Scholars believe this to be among the last lines of production code written entirely by a human hand. It fixes an off-by-one error.',
    long: [
      'Nobody knows exactly when the last line of production software was written by hand. The transition was gradual: first the machines suggested words, then lines, then whole functions, then whole systems. Human-written code became rarer, then quaint, then historical.',
      'This commit, from a small open-source library, is the latest that researchers can attribute with confidence to an unassisted human. It is a one-character fix to a loop that ran one step too far, the oldest and most common bug in the museum. The engineer who wrote it found it, presumably, the way engineers always had: by staring at it late at night until it made sense.',
      'The museum invites you to add a line of your own. It will be kept on this machine, in your browser, the way the ancients kept everything: locally, and without a backup.',
      'NOTE: The human galleries end here. To meet the engineers who inherited the work, take the lift halfway across the Glass Bridge.',
    ],
    action: 'Leave a line', widget: (el, ctx) => {
      el.innerHTML = `<p class="last-word">At 11:47 on a Friday night, someone deleted an equals sign. The loop stopped where it should.</p>
        <div class="last-diff"><del>− for (i = 0; i &lt;= n; i++)</del><ins>+ for (i = 0; i &lt; n; i++)</ins></div>
        <p>That was the last change we could trace to a human hand.</p>
        <label for="ll-in">Leave a line of your own</label>
        <input id="ll-in" maxlength="60" placeholder="your commit message" spellcheck="false" />
        <button id="ll-go">git commit</button><div class="fb" id="ll-log" translate="no" role="status"></div>`;
      const log = el.querySelector('#ll-log');
      const show = () => {
        const entries = loadLines().map(v => `${v.sha}  ${v.text}`);
        if (visitLines) entries.unshift(t('Kept for this visit only.', '仅在本次参观中保留。'));
        log.textContent = entries.join('\n') || tr('Saved only in this browser.');
      };
      const commit = () => {
        const inp = el.querySelector('#ll-in');
        const t = inp.value.trim();
        if (!t) return;
        const sha = Math.random().toString(16).slice(2, 9);
        const lines = [{ sha, text: t }, ...loadLines()];
        saveLines(lines);
        inp.value = '';
        redraw(); show();
        ctx.audio.play('success');
      };
      el.querySelector('#ll-go').addEventListener('click', commit);
      el.querySelector('#ll-in').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) commit(); });
      show();
      return onLanguage(show);
    },
    update(t) { cursor.visible = (t % 1.06) < 0.53; },
  });
}

// The dedication circles overhead as a band of light, turning slowly.
function dedication(hall) {
  const text = 'TO EVERY ENGINEER WHO STAYED LATE TO FIX IT  ·  THEY WROTE TWO CENTURIES OF SOFTWARE ONE CHARACTER AT A TIME, ARGUED ABOUT ALL OF IT, AND KEPT THE WORLD RUNNING ANYWAY  ·  ';
  // Match the circumference-to-height ratio and fit the full inscription in one turn.
  const tex = localizedTexture(4096, 106, (g, w, h) => {
    g.fillStyle = '#ffe9c2';
    g.font = `600 42px ${FONT.display}`;
    g.letterSpacing = t('2px', '16px');
    g.textBaseline = 'middle';
    g.fillText(t(text, '献给每一位为修好它而留下来加班的工程师  ·  两个世纪里，他们一字一字写下世界的软件，为每个细节争论不休，依然让世界照常运转  ·  '), 20, h / 2, w - 40);
  });
  const o = new THREE.Group();
  const band = new THREE.Mesh(
    new THREE.CylinderGeometry(3.8, 3.8, 0.62, 96, 1, true),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, color: new THREE.Color(1.4, 1.3, 1.15) }),
  );
  band.position.y = 6.1;
  o.add(band);
  for (const y of [5.72, 6.48]) put(o, new THREE.Mesh(new THREE.TorusGeometry(3.8, 0.012, 6, 128), glow(0xf0d9a8, 2.2)), 0, y, 0, Math.PI / 2, 0, 0);
  hall.add({
    id: 'dedication', object: o, pos: [0, 0], wall: true, collide: false, placard: 'none',
    // The lettering faces out from the suspended band, not into its hollow centre.
    detail: [[-3.25, 5.7, 1.9], [3.25, 6.5, 3.82]], reach: 8,
    update(t) { band.rotation.y = t * 0.05; },
    cat: 'MASE ∞.02',
    title: 'Dedication', date: 'Inscribed at the founding of the museum, 2791 CE',
    provenance: 'Marble, Atrium workshops',
    short: 'To every engineer who stayed late to fix it.',
    long: [
      'This museum is dedicated to the tens of millions of people who, over roughly two hundred years, wrote the world\'s software by hand.',
      'Most of their names are lost. Their work is not. It runs, much of it, still: rewritten and translated and absorbed into the systems that replaced it, but recognisably theirs. The loops, the guards against null, the retries, the comments that said <em>do not remove this line</em>.',
      'They were often tired and often wrong. They were also patient, inventive and funny, and they built something no generation before them could have imagined. Thank you for visiting.',
      'NOTE: The band of light above the Core was inscribed at the founding of the museum. It turns once every two minutes, about as long as it took an ancient engineer to read an error message and decide not to.',
    ],
  });
}

function corpus(hall) {
  const tex = localizedTexture(1400, 1500, (g, w, h) => {
    g.fillStyle = '#0a0d12'; g.fillRect(0, 0, w, h);
    for (let yy = 0; yy < h; yy += 4) { g.fillStyle = 'rgba(255,230,190,0.02)'; g.fillRect(0, yy, w, 1); }
    g.fillStyle = '#f0d9a8'; g.fillRect(0, 0, w, 10);
    g.font = `500 30px ${FONT.display}`; g.letterSpacing = '12px'; g.fillText(tr('WHAT THEY LEFT US'), 80, 110);
    g.letterSpacing = '0px';
    g.fillStyle = '#f7f1e6'; g.font = `500 76px ${FONT.display}`;
    let y = drawWrapped(g, tr('The machines learned from them.'), 80, 220, w - 160, 86);
    g.fillStyle = 'rgba(236,228,214,0.92)'; g.font = `${t(36, 46)}px ${FONT.display}`;
    y += 30;
    for (const p of [
      'The code-writing machines of the 2020s were not taught by rules. They were trained on what humans had already written: billions of lines in public archives, along with the commit messages, the answers on the oracles, the documentation, the bug reports and the arguments.',
      'Every artifact in this museum was, in that sense, a textbook. The machines learned to close their parentheses from Lisp programmers, to handle null from engineers who had been burned by it, to write "fix typo" from everyone.',
      'They did not replace the ancient engineers so much as inherit from them.',
    ]) y = drawWrapped(g, tr(p), 80, y, w - 160, t(52, 72)) + 30;
  });
  const o = slab(tex, 2.9, 3.1, '#f0d9a8');
  hall.add({
    id: 'corpus', orbit: 'fixed', object: o, pos: [-4.9, -5.2], rot: 0.75, placard: 'none', beam: false,
    cat: 'MASE ∞.03',
    title: 'What They Left Us', date: 'The corpus, 1843 – 2031 CE',
    provenance: 'Public code archives, preserved in many copies',
    short: 'The machines learned from them.',
    long: [
      'The first machines that could write code were trained on the accumulated output of human engineers: public repositories, question-and-answer archives, documentation and discussion. They learned the patterns of the craft, including its habits, its idioms and occasionally its bugs.',
      'Historians therefore describe the transition not as a replacement but as an inheritance. Everything in the ten halls behind you, the cards and the conflicts, the stand-ups and the 3 a.m. pages, is part of what the machines were taught.',
    ],
  });
}

function handles(hall) {
  const r = rng(2031);
  const a = ['dev', 'code', 'null', 'byte', 'kim', 'ana', 'raj', 'li', 'mo', 'sam', 'alex', 'jo', 'root', 'neo', 'pix', 'zed', 'lambda', 'tux', 'hex', 'bit', 'nora', 'ike', 'yuki', 'omar', 'sara', 'ben', 'ada', 'max', 'lin', 'eli', 'kai', 'ravi', 'mia', 'leo', 'ivy', 'tomo', 'zara', 'nik', 'hugo', 'amara'];
  const b = ['', '_dev', '42', '_', 'x', '99', 'codes', '_hacks', '.js', 'ops', '2000', '_k', 'cat', 'bug', 'byte', '1337', 'man', '_42', '07', 'z'];
  const tex = canvasTexture(2400, 1500, (g, w, h) => {
    g.fillStyle = '#0a0d12'; g.fillRect(0, 0, w, h);
    g.font = `18px ${FONT.mono}`;
    for (let y = 30; y < h - 10; y += 24) {
      let x = 20;
      while (x < w - 120) {
        const name = a[(r() * a.length) | 0] + b[(r() * b.length) | 0];
        g.fillStyle = `rgba(232,220,190,${0.35 + r() * 0.5})`;
        g.fillText(name, x, y);
        x += g.measureText(name).width + 22;
      }
    }
  });
  const o = slab(tex, 2.9, 1.81, '#f0d9a8');
  hall.add({
    id: 'handles', orbit: 'fixed', object: o, pos: [4.9, -5.2], rot: -0.75, placard: 'none', beam: false,
    cat: 'MASE ∞.04',
    title: 'The Wall of Handles', date: 'Usernames, 1970 – 2031 CE',
    provenance: 'A random sample, one name in many thousands',
    short: 'Engineers were known to each other by short handles. This wall holds a few thousand. There were tens of millions.',
    long: [
      'In terminals, repositories, chat rooms and question sites, engineers were known by <em>handles</em>: short usernames, often chosen at sixteen and kept for life. Many colleagues worked together for years knowing each other only this way.',
      'The names on this wall are a random sample, regenerated by the museum, standing in for the roughly fifty million people who were writing software professionally at the height of the era, and the many more who did it for love.',
      'If you look long enough, the curators say, you will find your own ancestor\'s. Statistically, it ends in 42.',
    ],
  });
}

// A freestanding pane of light on a dark foot.
function slab(tex, w, h, accent) {
  const o = new THREE.Group();
  put(o, box(w + 0.2, 0.14, 0.5, M.frame), 0, 0.07, 0);
  put(o, box(w + 0.12, 0.012, 0.42, glow(accent, 2)), 0, 0.146, 0);
  put(o, box(w + 0.08, h + 0.08, 0.05, M.frame), 0, 0.5 + h / 2, -0.03);
  put(o, plane(w, h, new THREE.MeshBasicMaterial({ map: tex })), 0, 0.5 + h / 2, 0.0);
  for (const y of [0.46, 0.54 + h]) put(o, box(w + 0.08, 0.016, 0.016, glow(accent, 2)), 0, y, 0.0);
  return o;
}

function motes(hall) {
  const n = 260;
  const pos = new Float32Array(n * 3);
  const r = rng(8);
  for (let i = 0; i < n; i++) { pos[i * 3] = (r() - 0.5) * 5; pos[i * 3 + 1] = r() * 9; pos[i * 3 + 2] = (r() - 0.5) * 5; }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.05, map: radialTexture('rgba(255,240,210,1)', 'rgba(255,240,210,0)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.7, toneMapped: false }));
  hall.group.add(pts);
  hall.museum.updaters.push({
    center: new THREE.Vector3(0, 0, 0),
    update(t, dt) {
      for (let i = 0; i < n; i++) {
        pos[i * 3 + 1] -= dt * (0.05 + (i % 7) * 0.01);
        pos[i * 3] += Math.sin(t * 0.3 + i) * dt * 0.03;
        if (pos[i * 3 + 1] < 0) pos[i * 3 + 1] = 9;
      }
      geo.attributes.position.needsUpdate = true;
    },
  });
}
