import { resolveConflict } from './activities.js';
// HALL V: The Branching Ages (version control)
import * as THREE from 'three';
import { M, screenMat, neon } from '../world/materials.js';
import { put, box, cyl, sph, plane, block, plinth, caseOnPlinth, rbox, framedPanel, limb, torus, label, proximityNeon, atlasLabel } from '../world/props.js';
import { canvasTexture, FONT, textTexture, carvedTexture, drawWrapped, screenTexture } from '../world/textures.js';

export function build(hall) {
  commitGraph(hall);
  mergeConflict(hall);
  finalFolder(hall);
  forcePush(hall);
  commitMessages(hall);
  padlock(hall);
  blame(hall);
  detachedHead(hall);
  stash(hall);
}

// ---- Commit graph sculpture -----------------------------------------------------------
function commitGraph(hall) {
  const o = new THREE.Group();
  block(o, 7.0, 0.15, 0.7, M.plinthDark, 0, 0, 0);
  const branch = color => {
    const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: .78, roughness: .3, metalness: .3 });
    mat.userData.noMerge = true;
    return mat;
  };
  const C = { main: branch(0x579fff), feat: branch(0x46df97), hot: branch(0xff6356), exp: branch(0xffab36) };
  const node = (x, y, mat) => put(o, sph(0.075, mat, 24, 16), x, y, 0);
  const link = (a, b, mat) => limb(o, [a[0], a[1], 0], [b[0], b[1], 0], 0.022, mat, 8);
  const Y = { main: 1.35, feat: 2.05, hot: 0.75, exp: 2.75 };
  // main line
  const mainX = [-3.2, -2.6, -2.0, -1.4, -0.8, -0.2, 0.4, 1.0, 1.6, 2.2, 2.8, 3.3];
  for (let i = 0; i < mainX.length; i++) {
    node(mainX[i], Y.main, C.main);
    if (i) link([mainX[i - 1], Y.main], [mainX[i], Y.main], C.main);
  }
  // feature branch: out at -2.0, back at 1.6
  const fx = [-1.6, -1.0, -0.4, 0.2, 0.9];
  link([-2.0, Y.main], [fx[0], Y.feat], C.feat);
  fx.forEach((x, i) => { node(x, Y.feat, C.feat); if (i) link([fx[i - 1], Y.feat], [x, Y.feat], C.feat); });
  link([fx[fx.length - 1], Y.feat], [1.6, Y.main], C.feat);
  // hotfix: out at -0.2, back at 1.0
  link([-0.2, Y.main], [0.3, Y.hot], C.hot);
  node(0.3, Y.hot, C.hot);
  link([0.3, Y.hot], [1.0, Y.main], C.hot);
  // the abandoned experiment, branched from the feature branch, never merged
  const ex = [-0.6, 0.0, 0.6, 1.2, 1.8, 2.4];
  link([-1.0, Y.feat], [ex[0], Y.exp], C.exp);
  ex.forEach((x, i) => { node(x, Y.exp, C.exp); if (i) link([ex[i - 1], Y.exp], [x, Y.exp], C.exp); });
  // supports
  for (const x of [-3.2, 3.3]) put(o, cyl(0.02, 0.02, Y.main - 0.15, M.brass, 8), x, 0.15 + (Y.main - 0.15) / 2, 0);
  for (const x of [0.3]) put(o, cyl(0.015, 0.015, Y.hot - 0.15, M.brass, 8), x, 0.15 + (Y.hot - 0.15) / 2, 0);
  // Brace the upper nodes against the wall so no wires cross the hall title.
  for (const [x,y] of [[-.6,Y.exp],[2.4,Y.exp],[-1,Y.feat]]) {
    put(hall.group, cyl(.016,.016,1.6,M.darkMetal,6), x,y,-8.06,Math.PI/2);
  }
  // labels
  const tag = (t, x, y, col) => {
    const tx = textTexture(t, { w: 640, h: 96, size: 46, color: '#f2ede4', font: FONT.mono, weight: '500', bg: col });
    put(o, plane(t.length * 0.042 + 0.1, 0.13, new THREE.MeshBasicMaterial({ map: tx })), x, y, 0.01);
  };
  tag('main', 3.3 + 0.28, Y.main + 0.2, '#2b4f8f');
  tag('HEAD →', 3.3 - 0.1, Y.main - 0.22, '#444');
  tag('feature/login', fx[2], Y.feat + 0.2, '#257045');
  tag('hotfix/1.2.1', 0.3, Y.hot - 0.2, '#8f2a22');
  tag('experiment-DO-NOT-MERGE', 1.3, Y.exp + 0.2, '#8f5e14');
  const markers = new THREE.Group();
  o.add(markers);
  const tracks = [
    [C.main, 'Main', mainX.map(x => [x, Y.main]),
      'The blue line carries the released work. Watch where the red and green lines join it.'],
    [C.feat, 'Login', [[-2,Y.main], ...fx.map(x => [x,Y.feat]), [1.6,Y.main]],
      'Five changes on the green line built a login feature. While they worked, the main line kept moving.'],
    [C.hot, 'Hotfix', [[-.2,Y.main],[.3,Y.hot],[1,Y.main]],
      'One urgent repair left the main line and returned before the login feature was ready.'],
    [C.exp, 'Experiment', [[-1,Y.feat], ...ex.map(x => [x,Y.exp])],
      'The orange line starts on the login branch. It never rejoins either line. The experiment survived in the archive.'],
  ].map(([material, name, points, text]) => ({
    material, name, points, text, bead: put(markers, sph(.097, neon(material.color, 2.5),16,10),0,1.35),
  }));
  let selected, progress = 0;
  hall.add({
    merge: true, keep: [markers], action: 'Trace a branch',
    widget(el) {
      el.innerHTML = '<p>Follow a change from left to right. Which branch never made it into a release?</p><div class="branch-keys" role="group" aria-label="Choose a branch"></div><p role="status"></p>';
      const buttons = el.querySelector('.branch-keys');
      for (const track of tracks) {
        const key = document.createElement('button');
        key.textContent = track.name;
        key.style.setProperty('--tint','#'+track.material.color.getHexString());
        key.onclick = () => {
          selected = track;
          progress = 0;
          for (const button of buttons.children) button.setAttribute('aria-pressed',String(key === button));
          el.querySelector('[role=status]').textContent = track.text;
        };
        buttons.append(key);
      }
      buttons.firstChild.click();
      return () => { selected = null; };
    },
    update(t,dt,ex,{ player }) {
      if (selected) progress += dt;
      for (const track of tracks) {
        const { bead, points, material } = track;
        const active = !selected || track === selected;
        material.emissiveIntensity = !selected ? .78 : active ? 1.7 : .06;
        bead.visible = active;
        // Pause briefly at the tip so the abandoned branch has a visible end.
        const cursor = (selected ? progress : t) * 1.55;
        const step = player.reduceMotion ? points.length-1 : Math.min(cursor % points.length, points.length-1);
        const [x,y] = points[Math.floor(step)], [u,v] = points[Math.ceil(step)];
        bead.position.set(x+(u-x)*(step%1), y+(v-y)*(step%1), 0);
      }
    },
    id: 'commit-graph', orbit: 'fixed', object: o, pos: [0, -7.25], collide: [7.0, 0.7],
    placard: { x: 3.9, z: 0.55 },
    title: 'The Commit Graph', date: 'Sculpture after a repository history, c. 2016 CE',
    provenance: 'Rendered in steel and resin from a real (anonymised) project',
    short: 'Every sphere is a saved change. Lines of work split off as branches and flow back as merges. One never returned.',
    long: [
      'From the 1970s onward, engineers recorded every change to their code in <em>version control</em> systems. By the 2010s the dominant one was Git, written by Linus Torvalds in about two weeks in 2005 to manage the Linux kernel.',
      'In Git, each saved change, a <em>commit</em>, points back to its parent, so a project\'s history forms a graph. Work proceeds on <em>branches</em>: here a blue main line, a green feature, a red emergency fix that jumped the queue. Branches end in <em>merges</em>, where two histories become one.',
      'The orange branch, labelled DO-NOT-MERGE, was never merged. Archaeologists find such branches in almost every repository: experiments, abandoned rewrites, Friday-afternoon ideas. Many remained on servers for decades after their authors had moved on, preserved in perfect, purposeless detail.',
    ],
  });
}

// ---- Merge conflict tablet ---------------------------------------------------------------
function mergeConflict(hall) {
  const lines = [
    { t: '<<<<<<< HEAD', size: 44, font: FONT.mono, weight: '600', color: 'rgba(130,28,20,0.92)' },
    { t: 'const TIMEOUT_SECONDS = 30;', size: 38, font: FONT.mono, weight: '500' },
    { t: '=======', size: 44, font: FONT.mono, weight: '600', color: 'rgba(130,28,20,0.92)' },
    { t: 'const TIMEOUT_SECONDS = 60; // per Dave', size: 38, font: FONT.mono, weight: '500' },
    { t: '>>>>>>> feature/faster-checkout', size: 44, font: FONT.mono, weight: '600', color: 'rgba(130,28,20,0.92)' },
  ];
  const tex = carvedTexture(lines, { w: 1200, h: 800, base: [196, 186, 168], seed: 88, lineH: 110 });
  const o = new THREE.Group();
  block(o, 1.6, 0.35, 0.6, M.plinthDark, 0, 0, 0);
  const stone = new THREE.MeshStandardMaterial({ color: 0xbdb19a, roughness: 0.9 });
  // two halves split by a crack, each showing its half of the inscription
  for (const s of [0, 1]) {
    const t = tex.clone(); t.needsUpdate = true;
    t.repeat.set(0.5, 1); t.offset.set(s * 0.5, 0);
    const half = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.0, 0.18), [stone, stone, stone, stone, new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 }), stone]);
    put(o, half, s ? 0.37 : -0.37, 0.35 + 0.5, 0, 0, s ? -0.05 : 0.05, s ? -0.04 : 0.04);
  }
  hall.add({
    action: 'Resolve the conflict', widget: resolveConflict, merge: true,
    id: 'merge-conflict', object: o, pos: [-4.92, 0.43], rot: 1.3,
    title: 'Merge Conflict', date: 'Inscribed tablet, c. 2012 CE',
    provenance: 'Split in transit. The curators decline to choose a side.',
    short: 'Two people changed the same line differently. The machine could not decide, so it carved both versions into the file and stopped.',
    long: [
      'When two branches changed the same line in different ways, the version control system could not merge them automatically. Instead it wrote both versions into the file, fenced by the infamous markers <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt;</code>, <code>=======</code> and <code>&gt;&gt;&gt;&gt;&gt;&gt;&gt;</code>, and left a human to decide.',
      'Resolving conflicts was tedious and occasionally dangerous: a careless resolution could silently delete a colleague\'s work. Teams developed customs to avoid them, from merging often to asking loudly across the office who was "in" a file.',
      'Here, one engineer set a timeout of 30 seconds and another changed it to 60 "per Dave". Who Dave was, and why he wanted 60, is lost to history. The conflict markers themselves were occasionally committed by mistake, and survive in production code to this day.',
    ],
  });
}

// ---- report_FINAL_v2 -------------------------------------------------------------------------
function finalFolder(hall) {
  const o = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: 0x8a948c, roughness: 0.45, metalness: 0.5 });
  block(o, 0.5, 1.33, 0.62, metal, 0, 0, 0);
  const names = ['report.doc', 'report_v2.doc', 'report_FINAL.doc', 'report_FINAL_v2.doc'];
  const drawerFace = (t) => canvasTexture(256, 64, (g, w, h) => { g.fillStyle = '#f2efe6'; g.fillRect(0, 0, w, h); g.fillStyle = '#222'; g.font = `24px ${FONT.type}`; g.textAlign = 'center'; g.fillText(t, w / 2, 40); });
  for (let i = 0; i < 4; i++) {
    const y = 1.33 - (i + 0.5) * 0.32;
    const open = i === 0 ? 0.38 : 0;
    put(o, box(0.47, 0.3, 0.02, metal), 0, y, 0.32 + open);
    put(o, plane(0.14, 0.035, new THREE.MeshStandardMaterial({ map: drawerFace(names[i]), roughness: 0.8 })), 0, y + 0.07, 0.331 + open);
    put(o, box(0.12, 0.02, 0.03, M.steel), 0, y + 0.01, 0.345 + open);
    if (open) {
      block(o, 0.45, 0.02, 0.38, metal, 0, y - 0.14, 0.13 + open / 2);
      const tabs = ['report_FINAL_really.doc', 'report_FINAL_USE_THIS.doc', 'report_FINAL_USE_THIS (1).doc', 'report_FINAL_fixed_Dave.doc', 'report_FINAL_FINAL.doc'];
      tabs.forEach((t, k) => {
        const ft = canvasTexture(512, 128, (g, w, h) => { g.fillStyle = '#e8cf8a'; g.fillRect(0, 0, w, h); g.fillStyle = '#1a1a1a'; g.font = `30px ${FONT.type}`; g.fillText(t, 14 + (k % 2) * 30, 58); });
        put(o, plane(0.42, 0.105, new THREE.MeshStandardMaterial({ map: ft, roughness: 0.85, side: THREE.DoubleSide })), 0, y - 0.07 + (k % 2) * 0.012, 0.03 + k * 0.07 + open * 0.35, -0.12, 0, 0);
      });
    }
  }
  hall.add({
    id: 'final-folder', object: o, pos: [6.93, -6.17], rot: -1.06,
    title: 'report_FINAL_v2.doc', date: 'Manual version control, all eras',
    provenance: 'Office filing system, reconstructed',
    short: 'Before version control, and long after it among non-engineers, versions were tracked by renaming the file.',
    long: [
      'The natural human method of version control was to copy the file and change its name. <code>report.doc</code> became <code>report_v2.doc</code>, then <code>report_FINAL.doc</code>, then, inevitably, <code>report_FINAL_v2.doc</code>.',
      'The naming scheme had no rules and therefore no end. Archaeologists have catalogued folders containing over forty "final" versions of a single document, the last one rarely the one actually used.',
      'Software engineers mocked this habit, and then went home and did exactly the same thing with their tax returns.',
    ],
  });
}

// ---- Force push ------------------------------------------------------------------------
function forcePush(hall) {
  const o = new THREE.Group();
  const stripes = canvasTexture(512, 512, (g, w, h) => {
    g.fillStyle = '#f2c230'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#151515';
    for (let i = -h; i < w + h; i += 80) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 40, 0); g.lineTo(i + 40 - h, h); g.lineTo(i - h, h); g.closePath(); g.fill(); }
  }, { repeat: [2, 1] });
  put(o, cyl(0.32, 0.36, 1.0, new THREE.MeshStandardMaterial({ map: stripes, roughness: 0.6 }), 36), 0, 0.5, 0);
  put(o, cyl(0.34, 0.34, 0.04, M.darkMetal, 36), 0, 1.02, 0);
  put(o, cyl(0.13, 0.13, 0.04, M.darkMetal, 32), 0, 1.06, 0);
  const btn = put(o, cyl(0.1, 0.1, 0.06, new THREE.MeshStandardMaterial({ color: 0xd8201a, roughness: 0.25, emissive: 0x3a0502 }), 32), 0, 1.1, 0);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.2, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), M.glass);
  put(o, dome, 0, 1.04, 0);
  const t = textTexture('git push --force', { w: 768, h: 96, size: 56, color: '#f2c230', font: FONT.mono, weight: '600', bg: '#151515' });
  put(o, plane(0.5, 0.0625, new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 })), 0, 0.82, 0.355);
  hall.add({
    id: 'force-push', object: o, pos: [4.8, 0.55], rot: -1.3,
    title: 'git push --force', date: 'Command, 2005 – 2031 CE',
    provenance: 'Button installed by the museum. It is not connected. We checked twice.',
    short: 'The command that overwrote the shared history with your own. Used correctly, harmless. Used on Friday afternoon, legendary.',
    long: [
      'Ordinarily Git refused to let you upload changes that would overwrite what colleagues had already shared. The <code>--force</code> flag removed that protection: the server\'s history was replaced with yours, and anything your teammates had pushed in the meantime vanished from the branch.',
      'Teams protected their main branches against it with server rules. Folklore records countless incidents anyway, typically followed by a long night of digging lost commits out of someone\'s laptop.',
      'Cautious engineers used <code>--force-with-lease</code>, which refused to overwrite work they had not seen. Few could remember the spelling.',
    ],
  });
}

// ---- Commit messages -------------------------------------------------------------------
function commitMessages(hall) {
  const msgs = ['Initial commit', 'fix', 'fix again', 'actually fix', 'wip', 'asdf', 'please work', 'final fix', 'Revert "final fix"', 'fix typo', 'fix typo in typo fix', 'it works, don\'t touch it', 'remove debug prints', 'add debug prints back', 'Merge branch \'main\' into main', 'I have no idea what I\'m doing', 'minor changes', 'more minor changes (2,413 files)', 'Friday deploy', 'Revert "Friday deploy"'];
  const lines = msgs.map((m, i) => ({ t: `${['a3f9c21', '7be0d4e', 'c41e8a0', '09d2f7b', 'e5a1c33', '3f88b02', 'b7d4e19', '6c0a5f8', '1e9b7d2', 'd2c6a40'][i % 10]}  ${m}`, size: 34, font: FONT.mono, weight: '500' }));
  const tex = carvedTexture([{ t: 'THE COMMIT LOG', size: 56, weight: '600', lh: 90 }, ...lines], { w: 1100, h: 1600, base: [205, 198, 184], seed: 55, align: 'left', lineH: 64, top: 90 });
  const o = new THREE.Group();
  put(o, box(2.3, 3.3, 0.1, M.stone), 0, 2.0, 0.05);
  put(o, plane(2.2, 3.2, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 })), 0, 2.0, 0.101);
  hall.add({
    id: 'commit-log', object: o, pos: [-7.84, -3.0], rot: Math.PI / 2, wall: true, collide: false,
    placard: { wall: true, x: 1.55, y: 1.4, z: 0.03 },
    title: 'The Commit Log', date: 'Messages recovered from public repositories, 2005 – 2031 CE',
    provenance: 'Twenty messages, each attested thousands of times',
    short: 'Every saved change carried a short message explaining it. Many explained very little.',
    long: [
      'Each commit required a message describing the change. Guides of the period recommended a concise summary in the imperative mood: "Add retry to payment client". Practice diverged.',
      'This stele reproduces twenty of the most frequent messages found in surviving repositories. Read top to bottom, they tell a story every engineer of the era would recognise: confidence, then doubt, then pleading, then reverting.',
      'The commit log is among historians\' richest sources on the emotional life of ancient engineers. Researchers have measured a sharp rise in profanity after 23:00 and on Fridays.',
    ],
  });
}

// ---- The lock ---------------------------------------------------------------------------
function padlock(hall) {
  const o = plinth(0.7, 0.6, 1.0);
  const L = new THREE.Group();
  L.position.y = 1.0;
  o.add(L);
  put(L, rbox(0.34, 0.3, 0.12, 0.04, M.brass), 0, 0.17, 0);
  put(L, torus(0.11, 0.025, M.steel, 12, 32, Math.PI), 0, 0.32, 0);
  put(L, cyl(0.025, 0.025, 0.05, M.steel, 12), -0.11, 0.33, 0);
  put(L, cyl(0.025, 0.025, 0.05, M.steel, 12), 0.11, 0.33, 0);
  put(L, cyl(0.022, 0.022, 0.01, M.black, 16), 0, 0.15, 0.061, Math.PI / 2);
  const tagT = canvasTexture(320, 200, (g, w, h) => {
    g.fillStyle = '#efe6cf'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#222'; g.font = `24px ${FONT.type}`;
    drawWrapped(g, 'Billing.cpp  CHECKED OUT by dave  (14 days ago)  dave is on vacation', 18, 40, w - 30, 32);
  });
  const tag = new THREE.Group();
  put(tag, plane(0.16, 0.1, new THREE.MeshStandardMaterial({ map: tagT, side: THREE.DoubleSide, roughness: 0.9 })), 0, -0.06, 0);
  put(tag, cyl(0.0015, 0.0015, 0.08, M.paper, 4), 0, 0.02, 0);
  put(L, tag, 0.2, 0.05, 0.08, 0, -0.3, 0.1);
  hall.add({
    id: 'lock', object: o, pos: [4.6, -4.55], rot: -0.87,
    title: 'The Exclusive Lock', date: 'Pessimistic version control, 1972 – c. 2005 CE',
    provenance: 'Recovered still locked. The key was never found.',
    short: 'Older systems let only one person edit a file at a time. If they forgot to unlock it, everyone waited.',
    long: [
      'Early version control systems, from SCCS (1972) and RCS (1982) to several commercial products of the 1990s, often worked like a library: to edit a file you <em>checked it out</em>, and while it was out, nobody else could change it.',
      'This avoided merge conflicts by avoiding collaboration. Its characteristic failure is recorded on the tag: a crucial file locked by an engineer who had then left for two weeks on holiday. Administrators were summoned to break locks; feuds followed.',
      'Distributed systems such as Git abolished the lock. Everybody could change everything at once, and resolve the consequences later (see the tablet across the hall).',
    ],
  });
}

// ---- Blame --------------------------------------------------------------------------------
function blame(hall) {
  const rows = [
    ['a1f3c9e', 'Priya', '2021-03-02', 'function chargeOrder(order) {'],
    ['77be012', 'Marcus', '2019-11-18', '  const total = order.total;'],
    ['e9d4a10', 'you', '2022-08-14', '  if (total = 0) return;'],
    ['77be012', 'Marcus', '2019-11-18', '  gateway.charge(total);'],
    ['a1f3c9e', 'Priya', '2021-03-02', '}'],
  ];
  const tex = canvasTexture(1400, 560, (g, w, h) => {
    g.fillStyle = '#16171a'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#8a857c'; g.font = `28px ${FONT.mono}`;
    g.fillText('$ git blame payments.js', 40, 60);
    rows.forEach(([sha, who, date, code], i) => {
      const y = 140 + i * 70;
      if (who === 'you') { g.fillStyle = 'rgba(255,90,80,0.18)'; g.fillRect(20, y - 44, w - 40, 64); }
      g.fillStyle = '#c9a45a'; g.fillText(sha, 40, y);
      g.fillStyle = who === 'you' ? '#ff7a70' : '#9fb4d9'; g.fillText(`(${who.padEnd(7)} ${date})`, 200, y);
      g.fillStyle = '#e6e2d8'; g.fillText(code, 620, y);
    });
  });
  const o = new THREE.Group();
  put(o, framedPanel(2.8, 1.12, tex, { frame: M.trim, emissive: true, intensity: 0.9 }), 0, 1.75, 0.03);
  hall.add({
    id: 'blame', object: o, pos: [7.84, -2.1], rot: -Math.PI / 2, wall: true, collide: false,
    placard: { wall: true, x: -1.85, y: 1.4, z: 0.03 },
    title: 'git blame', date: 'Line-by-line authorship, all eras',
    provenance: 'Output reproduced from a typical investigation',
    short: 'A command that showed who last changed every line. Engineers ran it to find the culprit, and usually found themselves.',
    long: [
      'Version control remembered who wrote every line. The command that displayed this was, with brutal honesty, called <code>blame</code>. When something broke, an engineer would run it on the offending line to see who had written it and when.',
      'The bug here is a single missing character: <code>total = 0</code> assigns zero instead of comparing, so every order is charged nothing. The author, highlighted in red, is "you", two years earlier.',
      'This was by far the most common outcome. An earlier system, Subversion, offered the same command under the gentler alias <code>praise</code>.',
    ],
  });
}

// ---- Detached HEAD ------------------------------------------------------------------
function detachedHead(hall) {
  const o = plinth(0.62, 0.62, 1.0);
  const bust = new THREE.Group();
  bust.position.y = 1.0;
  o.add(bust);
  put(bust, cyl(0.12, 0.15, 0.08, M.marble, 32), 0, 0.04, 0);
  put(bust, cyl(0.1, 0.12, 0.04, M.marble, 32), 0, 0.1, 0);
  const chest = put(bust, new THREE.Mesh(new THREE.SphereGeometry(0.2, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), M.marble), 0, 0.12, 0);
  chest.scale.set(1.25, 1.0, 0.7);
  const under = put(bust, new THREE.Mesh(new THREE.CircleGeometry(0.2, 40), M.marble), 0, 0.12, 0, Math.PI / 2, 0, 0);
  under.scale.set(1.25, 0.7, 1);
  put(bust, cyl(0.056, 0.066, 0.13, M.marble, 24), 0, 0.3, 0);
  // a thin ring of light holds the gap open
  put(bust, torus(0.075, 0.004, proximityNeon(hall.accent, 1.2, 0.35), 6, 40), 0, 0.415, 0, Math.PI / 2, 0, 0);
  const head = new THREE.Group();
  head.position.set(0, 0.57, 0);
  bust.add(head);
  put(head, cyl(0.05, 0.055, 0.06, M.marble, 20), 0, -0.115, 0.0);
  const skull = put(head, sph(0.1, M.marble, 32, 24), 0, 0, 0); skull.scale.set(0.88, 1.08, 1.0);
  const jaw = put(head, sph(0.068, M.marble, 24, 16), 0, -0.058, 0.035); jaw.scale.set(1.0, 0.85, 1.0);
  put(head, new THREE.Mesh(new THREE.ConeGeometry(0.017, 0.05, 10), M.marble), 0, -0.005, 0.104, Math.PI / 2 - 0.25, 0, 0);
  for (const s of [-1, 1]) { const e = put(head, sph(0.022, M.marble, 12, 8), s * 0.088, -0.005, 0); e.scale.set(0.5, 1, 0.8); }
  head.rotation.set(0.05, 0.3, 0.1);
  const plate = textTexture('HEAD → a3f9c1e', { w: 768, h: 128, size: 64, font: FONT.mono, weight: '500', color: '#2a2318', bg: '#b89452' });
  put(o, plane(0.34, 0.057, new THREE.MeshStandardMaterial({ map: plate, roughness: 0.35, metalness: 0.7 })), 0, 0.82, 0.3125);
  hall.add({
    id: 'detached-head', object: o, pos: [-4.85, -4.83], rot: 1.02, merge: true, keep: [head],
    placard: { left: true },
    title: 'Detached HEAD', date: 'Marble, after a warning printed by git, 2005 – 2031 CE',
    provenance: 'Commissioned for this hall. The head has never been reattached.',
    short: '"You are in \'detached HEAD\' state." Engineers who saw this message were in no danger at all. Almost none of them believed that.',
    long: [
      'In the git version control system, <code>HEAD</code> pointed to the commit you were working on, normally the tip of a branch. Checking out an older commit directly lifted HEAD off every branch, and git announced it in a sentence that sounded like a medical emergency.',
      'Nothing was broken. You could look around, experiment, even commit. But commits made there belonged to no branch, and once you switched away they drifted out of reach, to be quietly collected as garbage some weeks later.',
      'The cure was a single command that created a branch where you stood. Engineers searched for it every time. The museum\'s bust shows the state faithfully: the head is intact, merely unattached, and could be restored by anyone who remembered how.',
    ],
    update(t) {
      head.position.y = 0.57 + Math.sin(t * 0.9) * 0.008;
      head.rotation.y = 0.3 + Math.sin(t * 0.27) * 0.12;
    },
  });
}

// ---- The stash ----------------------------------------------------------------------
function stash(hall) {
  const o = new THREE.Group();
  const W = 0.92, H = 1.18, D = 0.5, legH = 0.32, wood = M.darkWood;
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) block(o, 0.05, legH, 0.05, wood, x * (W / 2 - 0.06), 0, z * (D / 2 - 0.06));
  put(o, box(W - 0.06, 0.05, D - 0.06, wood), 0, legH - 0.025, 0);
  put(o, box(W, H, D, wood), 0, legH + H / 2, 0);
  put(o, box(W + 0.04, 0.035, D + 0.04, wood), 0, legH + H + 0.0175, 0);
  const cols = 4, rows = 6, cw = (W - 0.06) / cols, ch = (H - 0.06) / rows;
  const atlas = canvasTexture(cols * 256, rows * 80, (c) => {
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let i = 0; i < cols * rows; i++) {
      const x = (i % cols) * 256, y = ((i / cols) | 0) * 80;
      c.fillStyle = '#ebe3cf'; c.fillRect(x + 4, y + 4, 248, 72);
      c.fillStyle = '#2b261d'; c.font = `500 34px ${FONT.mono}`; c.fillText(`stash@{${i}}`, x + 128, y + 42);
    }
  });
  const labelMat = new THREE.MeshStandardMaterial({ map: atlas, roughness: 0.8 });
  const front = new THREE.MeshStandardMaterial({ color: 0x6e4a2c, roughness: 0.55 });
  const open = new Map([[6, 0.2], [13, 0.3], [21, 0.12]]);
  const z0 = D / 2;
  for (let i = 0; i < cols * rows; i++) {
    const x = -W / 2 + 0.03 + cw * ((i % cols) + 0.5), y = legH + H - 0.03 - ch * (((i / cols) | 0) + 0.5);
    const out = open.get(i) || 0;
    const d = new THREE.Group();
    d.position.set(x, y, z0 + out);
    o.add(d);
    put(d, box(cw - 0.014, ch - 0.014, 0.022, front), 0, 0, 0.011);
    put(d, atlasLabel(0.12, 0.0375, labelMat, i, cols, rows), 0, 0.035, 0.0225);
    put(d, box(0.13, 0.045, 0.004, M.brass), 0, 0.035, 0.021);
    put(d, box(0.07, 0.014, 0.018, M.brass), 0, -0.035, 0.031);
    if (out) {
      // an open drawer: sides, floor and a run of cards inside
      const L = 0.36, w = cw - 0.03, hh = ch - 0.05;
      put(d, box(w, 0.01, L, wood), 0, -hh / 2, -L / 2);
      for (const s of [-1, 1]) put(d, box(0.01, hh, L, wood), s * w / 2, 0, -L / 2);
      for (let k = 0; k < 11; k++) put(d, box(w - 0.03, hh - 0.025, 0.002, M.paper), 0, -0.012, -0.04 - k * 0.026, -0.18 + (k % 3) * 0.07, 0, 0);
    }
  }
  for (const [x, z, a] of [[-0.2, 0.06, 0.3], [0.12, -0.05, -0.5]]) put(o, box(0.13, 0.002, 0.076, M.paper), x, legH + H + 0.036, z, 0, a, 0);
  hall.add({
    id: 'stash', object: o, pos: [-6.4, -6.97], rot: 0.67,
    title: 'The Stash', date: 'Drawers of set-aside work, after git stash, 2007 – 2031 CE',
    provenance: 'Twenty-four drawers. Three were found open.',
    short: 'When interrupted, engineers swept their unfinished changes into a hidden drawer, to deal with later. Later rarely came.',
    long: [
      'Halfway through a change, an engineer would be asked to fix something urgent elsewhere. Rather than commit half-finished work, they could run <code>git stash</code>, which tucked every uncommitted change out of sight and left a clean desk.',
      'Stashes were numbered, newest first: <code>stash@{0}</code>, <code>stash@{1}</code>, and so on. Getting one back was easy. Remembering what was in <code>stash@{17}</code>, and why, was not. Excavated machines routinely hold dozens, labelled only "WIP on main".',
      'Archivists treasure them: an archive of good intentions, each preserved at the exact moment its author was called away.',
    ],
  });
}
