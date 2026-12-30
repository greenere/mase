import { t, tr } from '../i18n/locale.js';
import { ringTour } from './activities.js';
// THE RING: "The Long Handover", ten artifacts set along the inner glass.
// Each stands on the facet opposite one hall's door and is dated to that hall's era,
// tracing how the work passed, one task at a time, from engineers to machines.
// Read clockwise, they end at the bridge to the Core.
import * as THREE from 'three';
import { M, screenMat, neon } from '../world/materials.js';
import { put, box, rbox, cyl, plane, torus, crt, lcd, printedPlane, proximityGlow } from '../world/props.js';
import { canvasTexture, localizedTexture, FONT, drawWrapped, rng } from '../world/textures.js';
import { PLAN } from '../world/museum.js';
import { phi, normal } from '../world/geom.js';

const GOLD = '#f2c46d';
const AP = PLAN.ringIn + PLAN.glassStrip + 0.5; // just off the glass floor strip

// A point on the ring: facet k, `along` metres clockwise from the facet's centre.
function spot(k, along = 0) {
  const [nx, nz] = normal(k), tx = -Math.cos(phi(k)), tz = Math.sin(phi(k));
  return [nx * AP + tx * along, nz * AP + tz * along];
}

export function build(hall) {
  intro(hall);
  compiler(hall);
  conversation(hall);
  lastOne(hall);
  suggestion(hall);
  vault(hall);
  ghostText(hall);
  chat(hall);
  exam(hall);
  nightShift(hall);
  intent(hall);
}

let seq = 0;
function place(hall, k, def, along = 0) {
  seq++;
  return hall.add({
    pos: spot(k, along), rot: phi(k), accent: GOLD, field: false, series: 'The Long Handover', collide: { radius: 0.53 },
    cat: `MASE R.${String(seq).padStart(2, '0')}`, ...def,
  });
}

// A stasis capsule: dark column, lit rings, a glass cylinder over the artifact.
function capsule({ r = 0.42, ph = 0.9, ch = 0.62 } = {}) {
  const group = new THREE.Group();
  const lit = proximityGlow(GOLD, 1.9, 0.3); // dim gold from afar, full as you step up
  put(group, cyl(r + 0.07, r + 0.11, 0.05, M.frame, 48), 0, 0.025, 0);
  put(group, cyl(r + 0.035, r + 0.035, 0.014, lit, 48), 0, 0.057, 0);
  put(group, cyl(r - 0.04, r - 0.02, ph - 0.11, M.hullDark, 48), 0, 0.05 + (ph - 0.11) / 2, 0);
  put(group, cyl(r + 0.02, r - 0.03, 0.06, M.frame, 48), 0, ph - 0.03, 0);
  put(group, torus(r + 0.012, 0.008, lit, 6, 64), 0, ph - 0.004, 0, Math.PI / 2, 0, 0);
  // glass and its lit cap
  put(group, cyl(r - 0.005, r - 0.005, ch, M.glass, 56, true), 0, ph + ch / 2, 0);
  put(group, cyl(r + 0.01, r + 0.01, 0.035, M.frame, 48), 0, ph + ch + 0.0175, 0);
  put(group, torus(r + 0.004, 0.006, lit, 6, 64), 0, ph + ch - 0.004, 0, Math.PI / 2, 0, 0);
  const top = new THREE.Group();
  top.position.y = ph;
  group.add(top);
  return { group, top };
}

const paper = (tex) => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 });

// ---- Intro lectern -----------------------------------------------------------------
function intro(hall) {
  const tex = localizedTexture(1400, 840, (g, w, h) => {
    g.fillStyle = 'rgba(10,12,16,1)'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 4) { g.fillStyle = 'rgba(242,196,109,0.025)'; g.fillRect(0, y, w, 1); }
    g.fillStyle = GOLD; g.fillRect(0, 0, w, 10);
    g.font = `500 30px ${FONT.display}`; g.letterSpacing = '10px';
    g.fillText(tr('ALONG THE INNER RING'), 70, 92);
    g.letterSpacing = '3px'; g.fillStyle = '#f6efe2';
    g.font = `500 92px ${FONT.display}`;
    g.fillText(tr('The Long Handover'), 66, 196);
    g.letterSpacing = '0px';
    g.font = `500 34px ${FONT.display}`; g.fillStyle = GOLD;
    g.fillText(tr('Ten artifacts · 1952 – c. 2031 CE'), 70, 256);
    g.font = `${t(31, 39)}px ${FONT.display}`; g.fillStyle = 'rgba(236,230,218,0.92)';
    let y = 330;
    y = drawWrapped(g, tr('While the engineers in these halls worked, their tools were slowly learning to do the work. Opposite each hall stands one artifact from the same years, showing how the craft passed from people to machines.'), 70, y, 820, t(44, 62)) + 26;
    drawWrapped(g, tr('Walk clockwise. After Hall X, cross the bridge facing the Atrium.'), 70, y, 820, t(44, 62));
    // the ring in miniature: eleven facets, ten gold marks
    const cx = 1130, cy = 470, R = 190;
    g.strokeStyle = 'rgba(127,227,255,0.55)'; g.lineWidth = 3;
    g.beginPath();
    for (let i = 0; i <= 11; i++) { const a = Math.PI / 2 + (i - 0.5) * (Math.PI * 2 / 11); g.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); }
    g.stroke();
    for (let k = 1; k <= 10; k++) {
      const a = Math.PI / 2 + k * (Math.PI * 2 / 11), r2 = R * 0.84;
      g.fillStyle = GOLD; g.beginPath(); g.arc(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2, 9, 0, Math.PI * 2); g.fill();
      g.font = `500 22px ${FONT.display}`; g.textAlign = 'center';
      g.fillText(String(k), cx + Math.cos(a) * (R + 30), cy + Math.sin(a) * (R + 30) + 8);
    }
    g.textAlign = 'center'; g.fillStyle = '#9feaff'; g.font = `500 24px ${FONT.display}`;
    g.fillText(tr('YOU ARE HERE'), cx, cy + R + 52);
    g.fillStyle = 'rgba(242,196,109,0.9)'; g.fillText(tr('THE CORE'), cx, cy + 8);
    g.textAlign = 'left';
  });
  const o = new THREE.Group();
  const lit = neon(GOLD, 1.1);
  put(o, box(1.24, 0.06, 0.5, M.frame), 0, 0.03, 0);
  put(o, box(1.2, 0.012, 0.46, lit), 0, 0.066, 0);
  put(o, box(1.1, 0.78, 0.26, M.hullDark), 0, 0.46, -0.06);
  const face = new THREE.Group();
  face.position.set(0, 0.92, 0.02);
  face.rotation.x = -0.62;
  put(face, box(1.26, 0.78, 0.04, M.frame), 0, 0, -0.022);
  put(face, plane(1.2, 0.72, new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(1.05, 1.05, 1.05) })), 0, 0, 0.001);
  for (const y of [-0.375, 0.375]) put(face, box(1.24, 0.01, 0.01, lit), 0, y, 0.004);
  o.add(face);
  seq = 0;
  hall.add({
    action: 'Explore the ring', widget: ringTour, merge: true,
    id: 'handover', orbit: 'fixed', object: o, pos: spot(0, 4.02), rot: phi(0), accent: GOLD, field: false, placard: 'none',
    cat: 'MASE R.00',
    title: 'The Long Handover', date: 'Ten artifacts along the inner ring, 1952 – c. 2031 CE',
    provenance: 'Curatorial introduction',
    short: 'While the engineers in these halls worked, their tools were slowly learning to do the work. Ten artifacts, clockwise, one facing each hall.',
    long: [
      'Each hall on this ring shows how people made software by hand. Along the inner glass, opposite each hall, stands an artifact from the parallel story: how the work passed to the machines, one task at a time.',
      'It did not happen all at once. The first compiler ran in 1952, and the last line written by hand, c. 2031, lies in the Core. Between those dates, each generation of engineers built tools to save themselves some drudgery. Each tool took over a little more of the job.',
      'Walk clockwise. The artifacts are in date order, and each is placed opposite the hall from its own era. After Hall X, take the bridge opposite the Atrium to the Core.',
    ],
  });
}

// ---- 1 · The first compiler --------------------------------------------------------
function compiler(hall) {
  const { group, top } = capsule();
  const bronze = new THREE.MeshStandardMaterial({ color: 0x9a6a3a, roughness: 0.32, metalness: 0.85 });
  const reel = new THREE.Group();
  for (const z of [-0.026, 0.026]) put(reel, cyl(0.17, 0.17, 0.008, M.steel, 48), 0, 0, z, Math.PI / 2, 0, 0);
  put(reel, cyl(0.13, 0.13, 0.044, bronze, 48), 0, 0, 0, Math.PI / 2, 0, 0);
  put(reel, cyl(0.045, 0.045, 0.06, M.darkMetal, 24), 0, 0, 0, Math.PI / 2, 0, 0);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    put(reel, box(0.035, 0.07, 0.07, M.darkMetal), Math.cos(a) * 0.075, Math.sin(a) * 0.075, 0, 0, 0, a);
  }
  put(top, reel, -0.12, 0.2, -0.05, 0, 0.35, 0);
  put(top, box(0.22, 0.03, 0.12, M.darkMetal), -0.12, 0.015, -0.05, 0, 0.35, 0);
  // a tail of tape running out across the plinth
  put(top, box(0.3, 0.002, 0.012, bronze), 0.02, 0.031, 0.1, 0, -0.25, 0);
  const sheet = canvasTexture(600, 800, (g, w, h) => {
    g.fillStyle = '#efe7d3'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#26231f'; g.font = `26px ${FONT.type}`;
    const lines = ['UNIVAC I', 'COMPILING ROUTINE A-0', 'SPECIMEN CALL SHEET', '', 'CALL   ARG    ARG    RESULT', 'RD1    0040   ----   0100', 'SIN    0100   ----   0101', 'MUL    0101   0040   0102', 'ADD    0102   0041   0103', 'WR1    0103   ----   ----', '', 'ROUTINES ARE TAKEN FROM', 'THE LIBRARY TAPE AND', 'ASSEMBLED IN ORDER.', '', 'NO HAND CODING REQUIRED.'];
    lines.forEach((l, i) => g.fillText(l, 40, 70 + i * 42));
  });
  const stand = new THREE.Group();
  put(stand, box(0.2, 0.012, 0.1, M.frame), 0, 0.006, 0);
  put(stand, printedPlane(0.21, 0.28, sheet), 0, 0.15, 0, -0.32, 0, 0);
  put(top, stand, 0.19, 0, 0.04, 0, -0.35, 0);
  place(hall, 1, {
    id: 'first-handover', object: group,
    title: 'The First Handover', date: 'Metal tape reel and call sheet, after the A-0 system, 1952 CE',
    provenance: 'Reconstruction of a period reel; call sheet is a specimen',
    short: 'Among the first programs that wrote programs. Until then, people translated every instruction into machine code by hand.',
    long: [
      'In 1952 Grace Hopper and her team at Remington Rand built the A-0 system for the UNIVAC I. It took a list of calls to routines that had already been written, fetched them from a library on tape, and assembled them into a complete machine-code program. It was among the first tools anyone called a compiler.',
      'Hopper later recalled being told that computers could do arithmetic but could not write programs. The compiler was the first time engineers handed part of their own work to the machine. Every artifact further round this ring repeats that move on a larger scale.',
      'The reel is a reconstruction. The UNIVAC I read its tapes from metal rather than plastic: heavy, durable and loud.',
    ],
  });
}

// ---- 2 · The first conversation ----------------------------------------------------
function conversation(hall) {
  const { group, top } = capsule();
  const tex = canvasTexture(640, 900, (g, w, h) => {
    g.fillStyle = '#f1ead8'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 90) { g.fillStyle = 'rgba(120,110,90,0.08)'; g.fillRect(0, y, w, 2); }
    g.font = `25px ${FONT.type}`;
    const t = [
      ['MY PROGRAM WILL NOT COMPILE.', 0],
      ['WHY DO YOU SAY YOUR PROGRAM', 1], ['WILL NOT COMPILE', 1], ['', 0],
      ['THE MACHINE DOES NOT', 0], ['UNDERSTAND ME.', 0],
      ['DOES IT BOTHER YOU THAT THE', 1], ['MACHINE DOES NOT UNDERSTAND', 1], ['YOU', 1], ['', 0],
      ['YES. I HAVE BEEN HERE ALL', 0], ['NIGHT.', 0],
      ['TELL ME MORE ABOUT ALL NIGHT', 1], ['', 0],
      ['IT IS ONLY A SEMICOLON.', 0],
      ['WHY DO YOU THINK IT IS ONLY', 1], ['A SEMICOLON', 1],
    ];
    t.forEach(([s, m], i) => { g.fillStyle = m ? '#1f2a44' : '#2b2722'; g.fillText(s, m ? 70 : 34, 60 + i * 44); });
  });
  const o = new THREE.Group();
  put(o, rbox(0.5, 0.1, 0.2, 0.02, M.greyPlastic), 0, 0.05, 0);
  put(o, cyl(0.03, 0.03, 0.46, M.blackPlastic, 20), 0, 0.105, -0.02, 0, 0, Math.PI / 2);
  put(o, printedPlane(0.4, 0.5, tex), 0, 0.36, -0.035, -0.16, 0, 0);
  const curl = new THREE.Group();
  curl.position.set(0, 0.6, -0.075);
  put(curl, plane(0.4, 0.08, paper(canvasTexture(16, 16, (g) => { g.fillStyle = '#efe7d3'; g.fillRect(0, 0, 16, 16); }))), 0, 0.03, -0.03, -0.95, 0, 0);
  o.add(curl);
  put(top, o, 0, 0, 0.03);
  place(hall, 2, {
    id: 'first-conversation', object: group,
    title: 'The First Conversation', date: 'Teleprinter transcript, in the manner of ELIZA, 1966 CE',
    provenance: 'Reconstruction; the dialogue is illustrative',
    short: 'A program that imitated a therapist by turning your words back into questions. People confided in it anyway.',
    long: [
      'In 1966 Joseph Weizenbaum at MIT published ELIZA, a program that held typed conversations by spotting keywords and turning the user\'s own sentences back into questions. Its best-known script played a psychotherapist.',
      'Weizenbaum meant it to show how shallow such conversation was, and was dismayed when people grew attached to it. Some asked to be left alone with the terminal.',
      'For more than fifty years afterwards, talking to a computer in plain language stayed a parlour trick. The engineers in the hall across from you typed in languages the machine already understood. Machines learning the engineers\' language took much longer.',
    ],
  });
}

// ---- 3 · The Last One --------------------------------------------------------------
function lastOne(hall) {
  const { group, top } = capsule();
  const front = canvasTexture(520, 680, (g, w, h) => {
    g.fillStyle = '#121826'; g.fillRect(0, 0, w, h);
    const cols = ['#f2c46d', '#e0703a', '#c23b4a', '#5a8fd6'];
    cols.forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.moveTo(-40 + i * 46, h); g.lineTo(140 + i * 46, h); g.lineTo(w + 40, 240 + i * 46); g.lineTo(w + 40, 196 + i * 46); g.closePath(); g.fill(); });
    g.fillStyle = '#f6efe2'; g.font = `800 92px ${FONT.sans}`;
    g.fillText('THE', 40, 120); g.fillText('LAST', 40, 210); g.fillText('ONE', 40, 300);
    g.font = `500 24px ${FONT.sans}`; g.fillStyle = '#f2c46d';
    g.fillText('PROGRAM GENERATOR', 42, 350);
    g.fillStyle = 'rgba(246,239,226,0.85)'; g.font = `22px ${FONT.sans}`;
    drawWrapped(g, 'Tell it what you want. It writes the program for you.', 42, 400, 300, 30);
    g.font = `600 20px ${FONT.mono}`; g.fillStyle = '#f6efe2'; g.fillText('1981', w - 90, h - 30);
  });
  const sides = new THREE.MeshStandardMaterial({ color: 0x121826, roughness: 0.6 });
  const boxM = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.34, 0.05), [sides, sides, sides, sides, new THREE.MeshStandardMaterial({ map: front, roughness: 0.55 }), sides]);
  put(top, boxM, -0.06, 0.18, -0.08, -0.08, 0.2, 0);
  // a 5¼-inch floppy in its paper sleeve
  const disk = canvasTexture(256, 256, (g, w, h) => {
    g.fillStyle = '#141414'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#2a2a2a'; g.beginPath(); g.arc(w / 2, h / 2, 34, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#4a3a24'; g.fillRect(w / 2 - 14, h - 80, 28, 66);
    g.fillStyle = '#efe7d3'; g.fillRect(30, 20, 196, 56);
    g.fillStyle = '#1b2a6b'; g.font = `600 22px ${FONT.hand}`; g.fillText('LAST ONE  disk 1', 40, 56);
  });
  put(top, box(0.15, 0.002, 0.15, new THREE.MeshStandardMaterial({ color: 0xe9e2cf, roughness: 0.9 })), 0.17, 0.004, 0.09, 0, 0.3, 0);
  put(top, plane(0.133, 0.133, new THREE.MeshStandardMaterial({ map: disk, roughness: 0.5 })), 0.2, 0.0075, 0.14, -Math.PI / 2, 0, -0.15);
  place(hall, 3, {
    id: 'last-one', object: group,
    title: 'The Last Program', date: 'Program generator, boxed, after The Last One, 1981 CE',
    provenance: 'Box reconstructed from period descriptions',
    short: 'Sold under the name The Last One: you described what you wanted and it wrote the code. Programmers kept their jobs for another fifty years.',
    long: [
      'In 1981 a program generator went on sale under the name The Last One. You described what you wanted step by step, through menus and a kind of flowchart, and it wrote the BASIC program for you. The name said this was the last program you would ever need to buy.',
      'It was one of many. Report generators, fourth-generation languages, CASE tools and diagram-to-code systems each promised in turn that people would soon just describe what they wanted, and the code would write itself. Each found a niche, and none of them ended programming.',
      'The engineers in the hall across from you heard this promise so often that they stopped believing it. They were right every time but the last.',
    ],
  });
}

// ---- 4 · The suggestion ------------------------------------------------------------
function suggestion(hall) {
  const { group, top } = capsule({ ch: 0.66 });
  const tex = canvasTexture(1024, 768, (g, w, h) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#000080'; g.fillRect(0, 0, w, 40);
    g.fillStyle = '#fff'; g.font = `bold 22px ${FONT.sans}`; g.fillText('Orders.cls  (Code)', 14, 28);
    g.fillStyle = '#d4d0c8'; g.fillRect(0, 40, 56, h);
    g.font = `26px ${FONT.mono}`;
    const L = [
      [['Private Sub ', '#00008b'], ['ShipOrder(order ', '#000'], ['As ', '#00008b'], ['Order)', '#000']],
      [['    \' only ship what has been paid for', '#008000']],
      [['    If ', '#00008b'], ['order.Paid ', '#000'], ['Then', '#00008b']],
      [['        order.', '#000']],
    ];
    L.forEach((segs, i) => { let x = 70; for (const [t, c] of segs) { g.fillStyle = c; g.fillText(t, x, 92 + i * 40); x += g.measureText(t).width; } });
    // the list
    const x0 = 70 + g.measureText('        order.').width, y0 = 92 + 3 * 40 + 14;
    const items = ['AddItem', 'Cancel', 'CustomerID', 'Items', 'Paid', 'Ship', 'Total'];
    g.fillStyle = '#fff'; g.fillRect(x0, y0, 300, items.length * 36 + 8);
    g.strokeStyle = '#000'; g.lineWidth = 2; g.strokeRect(x0, y0, 300, items.length * 36 + 8);
    items.forEach((it, i) => {
      const y = y0 + 4 + i * 36;
      if (it === 'Ship') { g.fillStyle = '#000080'; g.fillRect(x0 + 2, y, 296, 36); }
      g.fillStyle = it === 'Ship' ? '#fff' : '#000';
      g.fillRect(x0 + 12, y + 11, 14, 14);
      g.fillText(it, x0 + 38, y + 27);
    });
    g.fillStyle = '#000'; g.fillRect(70 + g.measureText('        order.').width - 2, 92 + 3 * 40 - 24, 3, 30);
  });
  const t = crt({ tex, w: 0.5, screenIntensity: 0.85 });
  put(top, t, 0, 0, 0.06);
  place(hall, 4, {
    id: 'suggestion', object: group,
    title: 'The Suggestion', date: 'Code-completion list on a period monitor, c. 1997 CE',
    provenance: 'Screen reconstructed from period recordings',
    short: 'Type a dot and the editor offered a list of everything that could come next. For the first time, the machine suggested the next word of a program.',
    long: [
      'By the late 1990s, programmers\' editors had begun to read code while it was being written. After an object\'s name and a dot, a small list appeared showing every property and method it offered. Pressing one key accepted the highlighted choice.',
      'Engineers came to depend on it, and many stopped memorising the libraries they used. Nobody thought of this as giving away part of the job. It only saved typing and caught misspellings.',
      'The list held only words that already existed. Over the next thirty years the suggestions grew from a word to a line, then to a function, and finally to the whole program.',
    ],
  });
}

// ---- 5 · The vault reel ------------------------------------------------------------
function vault(hall) {
  const { group, top } = capsule();
  const film = new THREE.MeshStandardMaterial({ color: 0x1b1712, roughness: 0.25, metalness: 0.2 });
  const flange = new THREE.MeshStandardMaterial({ color: 0x3b4048, roughness: 0.4, metalness: 0.6 });
  const reel = new THREE.Group();
  for (const z of [-0.022, 0.022]) put(reel, cyl(0.17, 0.17, 0.006, flange, 48), 0, 0, z, Math.PI / 2, 0, 0);
  put(reel, cyl(0.14, 0.14, 0.038, film, 48), 0, 0, 0, Math.PI / 2, 0, 0);
  put(reel, cyl(0.03, 0.03, 0.05, M.steel, 20), 0, 0, 0, Math.PI / 2, 0, 0);
  put(top, reel, -0.1, 0.19, -0.08, 0, 0.3, 0);
  put(top, box(0.2, 0.02, 0.1, M.darkMetal), -0.1, 0.01, -0.08, 0, 0.3, 0);
  // the open canister
  put(top, cyl(0.16, 0.16, 0.035, M.steel, 40, false), 0.15, 0.0175, 0.1);
  // a strip of film: frames of dense data with a human-readable header
  const r = rng(2020);
  const strip = canvasTexture(1536, 128, (g, w, h) => {
    g.fillStyle = '#0d0c0a'; g.fillRect(0, 0, w, h);
    for (let f = 0; f < 12; f++) {
      const x = 8 + f * 127;
      g.fillStyle = '#d8d2c2'; g.fillRect(x, 14, 115, 100);
      g.fillStyle = '#0d0c0a';
      for (let i = 0; i < 26; i++) for (let j = 0; j < 22; j++) if (r() < 0.48) g.fillRect(x + 5 + i * 4.2, 18 + j * 4.2, 4, 4);
    }
    g.fillStyle = '#0d0c0a'; g.fillRect(8, 14, 115, 100);
    g.fillStyle = '#d8d2c2'; g.font = `11px ${FONT.mono}`;
    ['ARCTIC ARCHIVE', 'SNAPSHOT 2020', 'REEL 0127', 'READ: SEE GUIDE', 'FRAMES 1-4'].forEach((s, i) => g.fillText(s, 14, 34 + i * 18));
  });
  put(top, plane(0.42, 0.035, new THREE.MeshStandardMaterial({ map: strip, roughness: 0.3 })), 0.05, 0.04, 0.2, -Math.PI / 2 + 0.25, 0, -0.18);
  const tag = canvasTexture(300, 120, (g, w, h) => {
    g.fillStyle = '#e8e3d6'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#222'; g.font = `600 22px ${FONT.mono}`; g.fillText('ARCHIVE REEL 0127', 16, 42);
    g.font = `18px ${FONT.mono}`; g.fillText('public code · 2020-02-02', 16, 76); g.fillText('keep cold · keep dark', 16, 102);
  });
  put(top, plane(0.12, 0.048, new THREE.MeshStandardMaterial({ map: tag, roughness: 0.8 })), 0.15, 0.036, 0.1, -Math.PI / 2, 0, 0.2);
  place(hall, 5, {
    id: 'vault-reel', object: group,
    title: 'The Vault Reel', date: 'Archival film from a deep-storage code archive, 2020 CE',
    provenance: 'Recovered from a former mine vault, Svalbard',
    short: 'A copy of the world\'s public source code, written to film in 2020 and stored inside an Arctic mountain for a thousand years. The machines had learned from that same code long before anyone opened the vault.',
    long: [
      'In 2020 a snapshot of the public code on the largest hosting service of the day was written to archival film and stored in a decommissioned coal mine in Svalbard. It held millions of projects and was designed to last a thousand years.',
      'It was a time capsule for future historians, and this museum is one of them. Its makers could not have known what the same public code, copied online rather than buried, was becoming: the textbook the machines learned from, including every commit message, every patient fix and every argument in a comment.',
      'Everything further round this ring learned from what the engineers in these ten halls wrote and gave away.',
    ],
  });
}

// ---- 6 · Tab to accept -------------------------------------------------------------
function ghostText(hall) {
  const { group, top } = capsule();
  const tex = canvasTexture(1024, 640, (g, w, h) => {
    g.fillStyle = '#1e1f24'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#2a2c33'; g.fillRect(0, 0, w, 36);
    g.fillStyle = '#9aa0ab'; g.font = `20px ${FONT.sans}`; g.fillText('stats.py', 18, 25);
    g.font = `25px ${FONT.mono}`;
    const L = [
      [['def ', '#c792ea'], ['median', '#82aaff'], ['(values):', '#d6deeb']],
      [['    """Return the median of a list of numbers."""', '#c3e88d']],
    ];
    const ghost = ['    s = sorted(values)', '    n = len(s)', '    mid = n // 2', '    if n % 2:', '        return s[mid]', '    return (s[mid - 1] + s[mid]) / 2'];
    let y = 86;
    L.forEach((segs) => { let x = 70; for (const [t, c] of segs) { g.fillStyle = c; g.fillText(t, x, y); x += g.measureText(t).width; } y += 38; });
    g.fillStyle = '#e8e8e8'; g.fillRect(70 + g.measureText('    ').width, y - 24, 3, 30);
    g.font = `italic 25px ${FONT.mono}`; g.fillStyle = 'rgba(160,166,178,0.55)';
    ghost.forEach((s) => { g.fillText(s, 70, y); y += 38; });
    for (let i = 0; i < 9; i++) { g.fillStyle = '#5c6370'; g.font = `20px ${FONT.mono}`; g.fillText(String(i + 1), 22, 86 + i * 38); }
    g.fillStyle = '#2a2c33'; g.fillRect(0, h - 40, w, 40);
    g.fillStyle = '#d6deeb'; g.font = `20px ${FONT.sans}`;
    g.fillText('Suggestion 1 of 1   ·   Tab  accept   ·   Esc  dismiss', 18, h - 14);
  });
  const alu = new THREE.MeshStandardMaterial({ color: 0x9a9da3, roughness: 0.3, metalness: 0.8 });
  const L = new THREE.Group();
  put(L, rbox(0.36, 0.014, 0.25, 0.006, alu), 0, 0.007, 0);
  put(L, box(0.32, 0.002, 0.11, M.blackPlastic), 0, 0.015, -0.035);
  put(L, box(0.1, 0.002, 0.06, new THREE.MeshStandardMaterial({ color: 0x86898f, roughness: 0.4, metalness: 0.6 })), 0, 0.015, 0.075);
  const lid = new THREE.Group();
  lid.position.set(0, 0.014, -0.125);
  lid.rotation.x = -1.92;
  put(lid, rbox(0.36, 0.008, 0.25, 0.004, alu), 0, 0, 0.125);
  put(lid, plane(0.33, 0.206, screenMat(tex, 1.0)), 0, -0.0045, 0.125, Math.PI / 2, 0, 0);
  L.add(lid);
  put(top, L, 0, 0.0, 0.07);
  place(hall, 6, {
    id: 'tab-to-accept', object: group,
    title: 'Tab to Accept', date: 'Editor with a machine pair programmer, c. 2021 CE',
    provenance: 'Screen preserved from a personal laptop',
    short: 'Faint grey text appeared ahead of the cursor: a whole function, guessed from its name. One key made it real. Engineers called it a pair programmer.',
    long: [
      'From 2021, editors gained a new kind of suggestion. An engineer typed a function name or a comment, and the body appeared after the cursor in pale grey: the loop, the edge cases, the return value. Pressing Tab accepted it.',
      'Opinions split. Some engineers said they could never go back. Others found the guesses plausible and subtly wrong. Most pressed Tab, then read what they had accepted, at least at first.',
      'The grey text is the artifact. Code was now appearing on engineers\' screens that no person had typed, and the engineer was still answerable for it.',
    ],
  });
}

// ---- 7 · Ask, don't search ---------------------------------------------------------
function chat(hall) {
  const { group, top } = capsule({ ch: 0.66 });
  const tex = canvasTexture(1024, 640, (g, w, h) => {
    g.fillStyle = '#f7f7f5'; g.fillRect(0, 0, w, h);
    const bubble = (x, y, bw, lines, bg, fg, mono = []) => {
      const bh = lines.length * 30 + 26;
      g.fillStyle = bg; g.beginPath(); g.roundRect(x, y, bw, bh, 18); g.fill();
      lines.forEach((l, i) => { g.fillStyle = fg; g.font = mono.includes(i) ? `20px ${FONT.mono}` : `22px ${FONT.sans}`; g.fillText(l, x + 20, y + 38 + i * 30); });
      return y + bh + 18;
    };
    let y = 24;
    y = bubble(360, y, 640, ['why does this crash?', 'TypeError: Cannot read properties of', '  undefined (reading \'map\')', '  at TodoList (TodoList.jsx:14)'], '#e3e6ea', '#1d1f23', [1, 2, 3]);
    y = bubble(24, y, 700, ['On the first render todos is still undefined: the data', 'hasn\'t arrived yet, so there is nothing to call .map on.', 'Give it a default:', '  const [todos, setTodos] = useState([]);', 'Now the list renders empty until the data loads.'], '#ffffff', '#1d1f23', [3]);
    y = bubble(640, y, 360, ['that fixed it. thank you!!'], '#e3e6ea', '#1d1f23');
    g.strokeStyle = '#c9cdd2'; g.lineWidth = 2; g.beginPath(); g.roundRect(24, h - 74, w - 48, 54, 27); g.stroke();
    g.fillStyle = '#9aa0a8'; g.font = `22px ${FONT.sans}`; g.fillText('Send a message…', 50, h - 39);
  });
  const t = lcd({ tex, w: 0.56, h: 0.35, intensity: 0.85 });
  put(top, t, 0, 0, 0.02);
  place(hall, 7, {
    id: 'ask', object: group,
    title: 'Ask, Don\'t Search', date: 'Chat transcript on a flat panel, c. 2023 CE',
    provenance: 'Recovered browser tab (one of forty open)',
    short: 'Engineers stopped searching for answers and started asking for them. They pasted in the error and got back a fix and an explanation.',
    long: [
      'At the end of 2022 conversational models became widely available. Engineers found they could paste an error message, a stack trace or a whole file into a chat window and ask what was wrong.',
      'The answers were fluent, fast and usually right. When they were wrong, they sounded exactly as sure. Engineers had to learn a new skill: telling a convincing answer from a correct one.',
      'Within a few years the question-and-answer sites in Hall VIII went quiet. Engineers had not stopped asking questions. They were asking them somewhere else.',
    ],
  });
}

// ---- 8 · The exam ------------------------------------------------------------------
function exam(hall) {
  const { group, top } = capsule({ ch: 0.66 });
  const tex = canvasTexture(900, 640, (g, w, h) => {
    g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#1c2230'; g.font = `700 34px ${FONT.sans}`;
    g.fillText('Real issues, resolved by machine', 40, 58);
    g.font = `20px ${FONT.sans}`; g.fillStyle = '#4a5160';
    g.fillText('Bug reports from public projects · graded by each project\'s own tests', 40, 92);
    const X0 = 110, X1 = w - 50, Y0 = h - 90, Y1 = 130;
    g.strokeStyle = '#9aa0ab'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(X0, Y1); g.lineTo(X0, Y0); g.lineTo(X1, Y0); g.stroke();
    g.font = `18px ${FONT.sans}`; g.fillStyle = '#4a5160';
    for (const p of [0, 25, 50, 75, 100]) {
      const y = Y0 - (p / 100) * (Y0 - Y1);
      g.fillText(`${p}%`, 50, y + 6);
      g.strokeStyle = 'rgba(0,0,0,0.08)'; g.beginPath(); g.moveTo(X0, y); g.lineTo(X1, y); g.stroke();
    }
    ['2023', '2024', '2025', '2026'].forEach((s, i) => g.fillText(s, X0 + i * (X1 - X0) / 3 - 18, Y0 + 30));
    // simplified trend: best reported score, quarter by quarter
    const pts = [[0.75, 2], [1.0, 4], [1.25, 14], [1.5, 26], [1.75, 45], [2.0, 50], [2.25, 63], [2.5, 70], [2.75, 75], [3.0, 79]];
    g.strokeStyle = '#c0392b'; g.lineWidth = 4; g.beginPath();
    pts.forEach(([q, p], i) => { const x = X0 + (q / 3) * (X1 - X0), y = Y0 - (p / 100) * (Y0 - Y1); if (i) g.lineTo(x, y); else g.moveTo(x, y); });
    g.stroke();
    pts.forEach(([q, p]) => { const x = X0 + (q / 3) * (X1 - X0), y = Y0 - (p / 100) * (Y0 - Y1); g.fillStyle = '#c0392b'; g.beginPath(); g.arc(x, y, 7, 0, Math.PI * 2); g.fill(); });
    g.font = `italic 17px ${FONT.sans}`; g.fillStyle = '#6a707c';
    g.fillText('Trend simplified for display. Best reported score at each point.', 40, h - 24);
  });
  const easel = new THREE.Group();
  put(easel, box(0.5, 0.014, 0.16, M.frame), 0, 0.007, 0);
  for (const x of [-0.18, 0.18]) put(easel, box(0.02, 0.38, 0.02, M.darkMetal), x, 0.2, -0.04, -0.18, 0, 0);
  const board = new THREE.Group();
  board.position.set(0, 0.29, 0.0);
  board.rotation.x = -0.2;
  put(board, box(0.54, 0.39, 0.014, M.frame), 0, 0, -0.008);
  put(board, printedPlane(0.52, 0.37, tex), 0, 0, 0.0);
  easel.add(board);
  put(top, easel, 0, 0, 0.02);
  place(hall, 8, {
    id: 'exam', object: group,
    title: 'The Exam', date: 'Benchmark results board, 2023 – 2025 CE',
    provenance: 'Printed for a conference poster session',
    short: 'Machines were tested on real bug reports from real projects and graded by those projects\' own tests. In about two years they went from solving almost none to solving most.',
    long: [
      'To measure the machines, researchers gathered real issues from public projects: bug reports that a human had already fixed, together with the tests that checked the fix. A machine passed a problem only if the project\'s own tests passed.',
      'In 2023 the best systems solved a few problems in a hundred. By the end of 2025, on a carefully checked subset, they solved most of them. The chart had to be redrawn every few months, and its axis kept running out.',
      'Without knowing it, the engineers wrote this exam themselves. Every test they had written to protect their own work became part of the answer key.',
    ],
  });
}

// ---- 9 · The night shift -----------------------------------------------------------
function nightShift(hall) {
  const { group, top } = capsule({ ch: 0.82 });
  const log = [
    ['02:13', 'task', 'CSV export drops rows that contain quotes', '#f2c46d'],
    ['02:13', 'read', 'src/export/csv.ts'],
    ['02:13', 'read', 'test/export.test.ts'],
    ['02:14', 'run', 'npm test -- export'],
    ['', '', '✗ 3 failed, 41 passed', '#ff6b6b'],
    ['02:14', 'note', 'quoted fields are split on inner commas', '#8fa3b8'],
    ['02:15', 'edit', 'src/export/csv.ts  (+18 −6)'],
    ['02:15', 'run', 'npm test -- export'],
    ['', '', '✗ 1 failed, 43 passed', '#ff6b6b'],
    ['02:16', 'note', 'doubled quotes ("") not unescaped', '#8fa3b8'],
    ['02:16', 'edit', 'src/export/csv.ts  (+4 −1)'],
    ['02:17', 'run', 'npm test'],
    ['', '', '✓ 1,204 passed', '#62e08a'],
    ['02:17', 'edit', 'test/export.test.ts  (+3 cases)'],
    ['02:18', 'run', 'npm test'],
    ['', '', '✓ 1,207 passed', '#62e08a'],
    ['02:18', 'open', 'pull request: Fix quoting in CSV export', '#f2c46d'],
    ['02:18', 'wait', 'for human review'],
    ['', '', ''],
    ['02:19', 'task', 'Upgrade date library; remove deprecated calls', '#f2c46d'],
    ['02:19', 'run', 'grep -rn "formatLegacy" src'],
    ['', '', '27 matches in 9 files', '#8fa3b8'],
    ['02:22', 'edit', '9 files  (+61 −74)'],
    ['02:23', 'run', 'npm test'],
    ['', '', '✗ 2 failed, 1,205 passed', '#ff6b6b'],
    ['02:23', 'note', 'time zone off by one hour in two tests', '#8fa3b8'],
    ['02:25', 'edit', 'src/util/dates.ts  (+2 −2)'],
    ['02:25', 'run', 'npm test'],
    ['', '', '✓ 1,207 passed', '#62e08a'],
    ['02:26', 'open', 'pull request: Replace formatLegacy', '#f2c46d'],
    ['', '', ''],
    ['07:52', 'human', '"nice. merging after coffee"', '#9feaff'],
    ['', '', ''],
  ];
  const lineH = 44, H = 2048;
  const tex = canvasTexture(640, H, (g, w) => {
    g.fillStyle = '#070b0d'; g.fillRect(0, 0, w, H);
    g.font = `22px ${FONT.mono}`;
    let y = 40;
    while (y < H) {
      for (const [t, verb, rest, col] of log) {
        if (y > H - 10) break;
        g.fillStyle = '#4f5d66'; g.fillText(t, 18, y);
        g.fillStyle = '#9fb3bf'; g.fillText(verb, 100, y);
        g.fillStyle = col || '#d7e2e8';
        const s = rest.length > 34 ? rest.slice(0, 33) + '…' : rest;
        g.fillText(s, verb ? 180 : 100, y);
        y += lineH;
      }
    }
  });
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 0.36);
  const t = lcd({ tex, w: 0.32, h: 0.46, intensity: 1.0 });
  put(top, t, 0, 0, 0.02);
  place(hall, 9, {
    id: 'night-shift', object: group,
    title: 'The Night Shift', date: 'Coding agent session log, c. 2025 CE',
    provenance: 'Printed from a build server, unedited',
    short: 'An agent was given a task at night. It read the code, ran the tests, changed the code and ran the tests again, then asked for review. The engineer read it over breakfast.',
    long: [
      'By the mid-2020s the models did more than suggest. Given a task, a copy of the code and a terminal, they worked in a loop: read the files, make a change, run the tests, read the failures, try again. Engineers called them agents.',
      'Agents worked while their owners slept. In the morning, engineers reviewed changes they had not written. The job began to move from typing the solution to describing the problem and judging the result.',
      'Watch the log. It is the same loop the engineers in these halls ran for eighty years, done by something else at two in the morning.',
    ],
    update(time) { tex.offset.y = -((time * 0.018) % 1); },
  });
}

// ---- 10 · The intent ---------------------------------------------------------------
function intent(hall) {
  const { group, top } = capsule();
  const tex = canvasTexture(700, 960, (g, w, h) => {
    g.fillStyle = '#f5f1e6'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#1e2330'; g.font = `600 34px ${FONT.sans}`;
    g.fillText('Family grocery list', 50, 80);
    g.font = `20px ${FONT.mono}`; g.fillStyle = '#6a707c'; g.fillText('intent · v3', 52, 112);
    const rows = [
      ['For', 'our family: five people, two phones with no data plan.'],
      ['Must', 'one shared list. Anyone can add, tick off, or undo.'],
      ['Must', 'work with no signal, and agree later without losing anything.'],
      ['Never', 'lose an item that someone added. Ever.'],
      ['Nice', 'remember that we always forget oat milk.'],
      ['Done when', 'Grandma can use it without calling me.'],
    ];
    let y = 180;
    for (const [k, v] of rows) {
      g.fillStyle = '#9a3b2e'; g.font = `600 22px ${FONT.sans}`; g.fillText(k.toUpperCase(), 50, y);
      g.fillStyle = '#1e2330'; g.font = `27px ${FONT.serif}`;
      y = drawWrapped(g, v, 50, y + 38, w - 100, 36) + 34;
    }
    g.save(); g.translate(420, 720); g.rotate(-0.08);
    g.fillStyle = '#2546a8'; g.font = `30px ${FONT.hand}`;
    g.fillText('what counts as', 0, 0); g.fillText('"agree"? ask Dad', 0, 38);
    g.restore();
    g.strokeStyle = '#2546a8'; g.lineWidth = 3; g.beginPath(); g.ellipse(160, 545, 110, 26, 0, 0, Math.PI * 2); g.stroke();
  });
  const page = new THREE.Group();
  put(page, printedPlane(0.3, 0.41, tex), 0, 0, 0);
  const hold = new THREE.Group();
  put(hold, box(0.2, 0.018, 0.08, M.frame), 0, 0.009, 0);
  put(hold, box(0.012, 0.012, 0.012, neon(GOLD, 1.35)), 0, 0.024, 0.03);
  put(top, hold, 0, 0, 0.02);
  page.position.set(0, 0.3, 0.02);
  page.rotation.x = -0.06;
  top.add(page);
  place(hall, 10, {
    id: 'intent', object: group, beam: true,
    title: 'The Intent', date: 'Plain-language specification, c. 2031 CE',
    provenance: 'Found pinned above a desk in Hall X\'s period',
    short: 'One page saying what a program must do, and for whom, without a line of code. In the end this was the part of the work that people kept.',
    long: [
      'Toward the end of the period engineers wrote less code and more pages like this one: plain statements of what a program must do, who it is for, and what must never happen. The machines did the rest, and the engineers checked the result against the page.',
      'Follow the Ring back to the Atrium, then cross the Glass Bridge to the Core. There you will find the last line of code a person wrote by hand. Writing code was handed over. Deciding what was worth building stayed with people.',
      'In 2847 this is the only kind of program anyone writes. We call them intents, and we teach children to write them clearly, because the machines will do exactly what they say.',
    ],
    update(time) { page.position.y = 0.3 + Math.sin(time * 0.9) * 0.008; },
  }, -4.9);
}
