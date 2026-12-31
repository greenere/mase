import { centerDiv } from './activities.js';
import { maintainer } from './maintainer.js';
// HALL VIII: The Oracles (books, manuals, Q&A sites, the search)
import * as THREE from 'three';
import { M, screenMat, glow } from '../world/materials.js';
import { put, box, cyl, sph, plane, block, plinth, caseOnPlinth, rbox, framedPanel, book, lcd, keyboard, lightBeam, figure, limb, tube, atlasLabel } from '../world/props.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { canvasTexture, FONT, textTexture, drawWrapped, rng } from '../world/textures.js';

export function build(hall) {
  bookshelf(hall);
  oracle(hall);
  twinKeys(hall);
  manual(hall);
  modem(hall);
  searchBar(hall);
  wiki(hall);
  busFactor(hall);
  lanyards(hall);
  maintainer(hall);
}

// ---- Shelf of the ancients ------------------------------------------------------------
const BOOKS = [
  ['The Art of Computer Programming 1', 0x2b3a5c, 0.05], ['The Art of Computer Programming 2', 0x2b3a5c, 0.05], ['The Art of Computer Programming 3', 0x2b3a5c, 0.05], ['The Art of Computer Programming 4A', 0x2b3a5c, 0.05],
  ['The C Programming Language', 0xe8e4d8, 0.022], ['Structure and Interpretation of Computer Programs', 0x6a2b6e, 0.04],
  ['The Mythical Man-Month', 0x3a5a40, 0.025], ['Design Patterns', 0xf0efe8, 0.035], ['Code Complete', 0x1f4f8f, 0.055],
  ['Introduction to Algorithms', 0x2a5a8a, 0.06], ['The Pragmatic Programmer', 0x222222, 0.03], ['Refactoring', 0x2f2f30, 0.035],
  ['Clean Code', 0xb04a2a, 0.035], ['Compilers: Principles, Techniques, and Tools', 0x8a3a2a, 0.05], ['Operating System Concepts', 0x3f6a2e, 0.05],
  ['The UNIX Programming Environment', 0xd9d4c4, 0.025], ['Gödel, Escher, Bach', 0x2e2a28, 0.05], ['Peopleware', 0xd9a72e, 0.025],
  ['Working Effectively with Legacy Code', 0x5b2a2a, 0.04], ['Programming Pearls', 0x2b3a5c, 0.02], ['Domain-Driven Design', 0x3a3a5a, 0.05],
  ['Learn X in 21 Days', 0xd94a3a, 0.06], ['Java in a Nutshell', 0xe8e4d8, 0.045], ['JavaScript: The Good Parts', 0xe8e4d8, 0.015],
  ['JavaScript: The Definitive Guide', 0xe8e4d8, 0.06], ['Hacker\'s Delight', 0x2a2a2a, 0.035], ['Site Reliability Engineering', 0x1f3f6f, 0.045],
  ['Cracking the Coding Interview', 0x3a6ea5, 0.045], ['Head First Design Patterns', 0xe0e0e0, 0.05], ['Effective Java', 0x2a4a7a, 0.03],
];

function bookshelf(hall) {
  const o = new THREE.Group();
  const W = 4.4, D = 0.35, shelves = 4, sh = 0.42;
  const wood = M.darkWood;
  block(o, W, 0.06, D, wood, 0, 0, 0);
  for (let s = 0; s <= shelves; s++) block(o, W, 0.035, D, wood, 0, 0.08 + s * sh, 0);
  for (const x of [-W / 2, -W / 6, W / 6, W / 2]) block(o, 0.04, shelves * sh + 0.12, D, wood, x, 0, 0);
  block(o, W, shelves * sh + 0.12, 0.02, wood, 0, 0, -D / 2);
  // Lay out every book first, then draw all spines into one atlas and merge
  // the boxes into a single mesh: one draw call for the whole library.
  const r = rng(101);
  const placed = [];
  let i = 0;
  for (let s = 0; s < shelves; s++) {
    for (let bay = 0; bay < 3; bay++) {
      let x = -W / 2 + bay * (W / 3) + 0.05;
      const end = x + W / 3 - 0.1;
      while (x < end - 0.06) {
        const [title, color, thick] = BOOKS[i % BOOKS.length];
        i++;
        const h = 0.24 + r() * 0.1;
        if (x + thick > end) break;
        placed.push({ title, color, thick, h, x: x + thick / 2, y: 0.08 + s * sh + 0.0175, lean: 0 });
        x += thick + 0.003;
        if (r() < 0.07 && x < end - 0.2) { placed.push({ title: 'Untitled Notes', color: 0x555a60, thick: 0.035, h: 0.27, x: x + 0.1, y: 0.08 + s * sh + 0.0175, lean: -0.5 }); x += 0.2; }
      }
    }
  }
  const CW = 64, CH = 512, PER = 32;
  const rows = Math.ceil(placed.length / PER);
  const atlas = canvasTexture(CW * PER, CH * rows, (g) => {
    placed.forEach((b, k) => {
      const cx = (k % PER) * CW, cy = ((k / PER) | 0) * CH;
      const col = new THREE.Color(b.color);
      g.fillStyle = '#' + col.getHexString(); g.fillRect(cx, cy, CW, CH);
      g.fillStyle = 'rgba(255,255,255,0.15)'; g.fillRect(cx, cy + CH * 0.08, CW, 5); g.fillRect(cx, cy + CH * 0.9, CW, 5);
      g.save(); g.translate(cx + CW / 2, cy + CH / 2); g.rotate(-Math.PI / 2);
      g.fillStyle = col.getHSL({}).l > 0.6 ? '#2a2622' : '#f3ead2';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      let size = 30;
      g.font = `600 ${size}px ${FONT.serif}`;
      while (g.measureText(b.title).width > CH * 0.76 && size > 10) { size -= 2; g.font = `600 ${size}px ${FONT.serif}`; }
      g.fillText(b.title, 0, 0);
      g.restore();
    });
  });
  const aw = CW * PER, ah = CH * rows;
  const geos = placed.map((b, k) => {
    const geo = new THREE.BoxGeometry(b.thick, b.h, 0.17);
    const cx = (k % PER) * CW, cy = ((k / PER) | 0) * CH;
    const u0 = (cx + 2) / aw, u1 = (cx + CW - 2) / aw;
    const vTop = 1 - cy / ah, vBot = 1 - (cy + CH) / ah;
    const uv = geo.attributes.uv;
    for (let f = 0; f < 6; f++) for (let v = 0; v < 4; v++) {
      const idx = f * 4 + v;
      if (f === 4) uv.setXY(idx, uv.getX(idx) ? u1 : u0, uv.getY(idx) ? vTop - 0.004 : vBot + 0.004);
      else uv.setXY(idx, (u0 + u1) / 2, vTop - (CH * 0.03) / ah);
    }
    geo.rotateZ(b.lean);
    geo.translate(b.x, b.y + b.h / 2, 0.02);
    return geo;
  });
  o.add(new THREE.Mesh(mergeGeometries(geos), new THREE.MeshStandardMaterial({ map: atlas, roughness: 0.7 })));
  hall.add({
    id: 'bookshelf', object: o, pos: [0, -8.6], collide: [4.5, 0.45],
    placard: { x: 2.6, z: 0.55 },
    title: 'The Shelf of the Ancients', date: 'Technical library, 1968 – 2025 CE',
    provenance: 'Assembled from the shelves of twelve retired engineers',
    short: 'Thick books owned by many and finished by few. The spines alone were a form of professional identity.',
    long: [
      'Before knowledge moved online, and for long after, engineers learned from books, and filled their office shelves with them. Some were foundational: Knuth\'s <em>The Art of Computer Programming</em>, begun in 1962 and still in progress sixty years later, was revered and very rarely read cover to cover.',
      'Others were practical guides to a single language, obsolete within five years, which is why archaeologists find so many of them in the same strata. Titles promising mastery of a language in 21 days, or 24 hours, were especially common.',
      'A shelf like this one signalled who you were. Visitors to an engineer\'s desk read the spines the way earlier generations read diplomas on a wall.',
    ],
  });
}

// ---- The Oracle -----------------------------------------------------------------------
function oracle(hall) {
  const o = new THREE.Group();
  // stepped altar
  put(o, cyl(1.3, 1.4, 0.15, M.marble, 6), 0, 0.075, 0);
  put(o, cyl(1.05, 1.15, 0.15, M.marble, 6), 0, 0.225, 0);
  block(o, 1.2, 0.75, 0.5, M.marble, 0, 0.3, 0);
  const tex = canvasTexture(1400, 1000, (g, w, h) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#5b8fd9'; g.fillRect(0, 0, w, 8);
    g.fillStyle = '#232629'; g.font = `600 44px ${FONT.sans}`;
    g.fillText('How do I center a div?', 40, 80);
    g.fillStyle = '#6a737c'; g.font = `24px ${FONT.sans}`;
    g.fillText('Asked 16 years ago   ·   Modified 3 days ago   ·   Viewed 4.2m times', 40, 122);
    g.fillStyle = '#e3e6e8'; g.fillRect(40, 140, w - 80, 2);
    // closed banner
    g.fillStyle = '#fdf7e2'; g.fillRect(40, 160, w - 80, 90); g.strokeStyle = '#e6cf79'; g.strokeRect(40, 160, w - 80, 90);
    g.fillStyle = '#3b4045'; g.font = `600 26px ${FONT.sans}`; g.fillText('This question already has answers here:', 60, 198);
    g.fillStyle = '#0074cc'; g.font = `24px ${FONT.sans}`; g.fillText('How to horizontally center an element (31 answers)', 60, 232);
    const votes = [[2847, true, 'Use flexbox on the parent:'], [1204, false, 'Use margin: 0 auto; with a width.'], [612, false, 'This answer is outdated. Use grid:'], [-3, false, 'Use a <center> tag.']];
    let y = 300;
    for (const [v, acc, t] of votes) {
      g.fillStyle = '#6a737c'; g.font = `600 36px ${FONT.sans}`; g.textAlign = 'center';
      g.fillText('▲', 90, y + 6); g.fillText(String(v), 90, y + 52); g.fillText('▼', 90, y + 96);
      if (acc) { g.fillStyle = '#2f9e44'; g.font = `700 44px ${FONT.sans}`; g.fillText('✓', 90, y + 146); }
      g.textAlign = 'left'; g.fillStyle = '#232629'; g.font = `28px ${FONT.sans}`;
      g.fillText(t, 160, y + 30);
      g.fillStyle = '#f6f6f6'; g.fillRect(160, y + 50, 900, 60);
      g.fillStyle = '#0c0d0e'; g.font = `24px ${FONT.mono}`;
      g.fillText(acc ? '.parent { display: flex; justify-content: center; align-items: center; }' : v < 0 ? '<center>...</center>' : v > 1000 ? '.child { width: 50%; margin: 0 auto; }' : '.parent { display: grid; place-items: center; }', 176, y + 90);
      y += 170;
    }
  });
  const scr = lcd({ tex, w: 1.0, h: 0.714, intensity: .75 });
  put(o, scr, 0, 1.05, 0.0);
  put(o, keyboard({ w: 0.45, d: 0.15, caseMat: M.blackPlastic, keyMat: M.greyPlastic, tilt: 0.03 }), 0, 1.05, 0.2);
  put(hall.group, lightBeam(0.3, 1.2, 4.6, 0xb8d4ff, 0.04), 0, 3.6, -2.4);
  hall.add({
    action: 'Center a div', widget: centerDiv, merge: true,
    id: 'oracle', object: o, pos: [0, -2.4], beam: false,
    placard: { x: 1.55, z: 0.9 },
    title: 'The Oracle', date: 'Question-and-answer site, 2008 – c. 2025 CE',
    provenance: 'Screen preserved at one of the most visited pages of its time',
    short: 'Engineers typed their error into a search box, and an oracle answered. Usually someone had asked before.',
    long: [
      'For a generation, the first step in solving any programming problem was to search for it. The searches led, overwhelmingly, to great public question-and-answer sites, the most famous of which opened in 2008. There, strangers answered each other\'s questions, and votes pushed the best answers to the top, marked with a green tick.',
      'At their peak these sites were consulted millions of times a day. Entire careers were built on knowing how to phrase a search and which answer to trust. The answers were copied, line for line, into programs everywhere, sometimes including their bugs.',
      'They had their customs. New questions were often closed as duplicates of old ones; answers became outdated while their votes did not; the question shown here, how to centre one box inside another on a web page, was asked, answered and re-asked for twenty years. Traffic to the oracles collapsed in the mid-2020s, when engineers began asking machines instead. The machines had learned from the oracles.',
    ],
  });
}

// ---- Ctrl+C / Ctrl+V ---------------------------------------------------------------------
function twinKeys(hall) {
  const o = new THREE.Group();
  for (const [x, top, sub] of [[-0.55, 'Ctrl', 'C'], [0.55, 'Ctrl', 'V']]) {
    put(o, cyl(0.38, 0.42, 0.95, M.plinthDark, 32), x, 0.475, 0);
    const tex = canvasTexture(512, 512, (g, w, h) => {
      g.fillStyle = '#ecebe6'; g.fillRect(0, 0, w, h);
      // a soft dish shading, then the legends: big letter centred, modifier small above it
      const grd = g.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, w * 0.62);
      grd.addColorStop(0, 'rgba(0,0,0,0)'); grd.addColorStop(1, 'rgba(0,0,0,0.12)');
      g.fillStyle = grd; g.fillRect(0, 0, w, h);
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = '#26262a'; g.font = `600 280px ${FONT.sans}`;
      g.fillText(sub, w / 2, h * 0.58);
      g.font = `600 76px ${FONT.sans}`; g.fillStyle = '#6b6b70'; g.fillText(top, w / 2, h * 0.16);
    });
    const keyTop = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4 });
    const keyMat = new THREE.MeshStandardMaterial({ color: 0xdedcd4, roughness: 0.45 });
    const geo = new THREE.CylinderGeometry(0.28, 0.36, 0.3, 4, 1);
    geo.rotateY(Math.PI / 4);
    const k = new THREE.Mesh(geo, [keyMat, keyTop, keyMat]);
    // planar UVs for the cap
    const pos = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) if (pos.getY(i) > 0.14) uv.setXY(i, pos.getX(i) / 0.4 + 0.5, -pos.getZ(i) / 0.4 + 0.5);
    // tilted toward the visitor on a small wedge so the legends can be read from standing height
    put(o, box(0.5, 0.2, 0.5, M.darkMetal), x, 0.945, -0.03, 0.3, 0, 0);
    put(o, k, x, 1.18, 0.03, 0.3, 0, 0);
  }
  hall.add({
    id: 'twin-keys', object: o, pos: [-5.25, -5.77], rot: 0.83,
    title: 'The Twin Keys', date: 'Copy and paste, 1973 CE onward',
    provenance: 'Keycaps enlarged; originals worn smooth',
    short: 'Copy, then paste. Two keystrokes that built a remarkable share of the world\'s software.',
    long: [
      'Copy and paste was invented for text editing at Xerox PARC in the 1970s by Larry Tesler and colleagues, and by the 1990s the shortcuts Ctrl+C and Ctrl+V were worn smooth on keyboards everywhere.',
      'For programmers they were essential tools. Code was copied from the oracles, from documentation, from colleagues, from the program\'s own other files. Studies of large codebases routinely found that a substantial fraction of code consisted of near-duplicates.',
      'Copying was efficient and dangerous: a bug copied ten times had to be fixed ten times, and usually was fixed nine. The discipline even had a principle against it, Don\'t Repeat Yourself, which engineers repeated to each other constantly.',
    ],
  });
}

// ---- The unread manual -------------------------------------------------------------------
function manual(hall) {
  const { group, top } = caseOnPlinth(0.7, 0.55, 1.0, 0.35);
  const cover = canvasTexture(512, 660, (g, w, h) => {
    g.fillStyle = '#1f3f6f'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#e8e0c8'; g.font = `600 44px ${FONT.serif}`;
    drawWrapped(g, 'System Reference Manual', 40, 120, w - 80, 52);
    g.font = `26px ${FONT.sans}`; g.fillText('Volume 3 of 7', 40, 300);
    g.fillText('Revision 11 · Includes all updates', 40, 340);
    g.fillStyle = '#d9a72e'; g.fillRect(40, h - 110, w - 80, 6);
    g.fillStyle = '#e8e0c8'; g.font = `22px ${FONT.sans}`; g.fillText('PLEASE READ BEFORE INSTALLATION', 40, h - 60);
  });
  const mat = new THREE.MeshStandardMaterial({ color: 0x1f3f6f, roughness: 0.5 });
  const pages = new THREE.MeshStandardMaterial({ color: 0xf2eee2, roughness: 0.9 });
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.09, 0.39), [pages, mat, new THREE.MeshStandardMaterial({ map: cover, roughness: 0.5 }), mat, pages, pages]);
  put(top, b, 0, 0.045, 0, 0, 0.2, 0);
  // shrink-wrap sheen
  put(top, box(0.31, 0.095, 0.4, new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.12, roughness: 0.05 })), 0, 0.045, 0, 0, 0.2, 0);
  hall.add({
    id: 'manual', orbit: 'page', object: group, pos: [4.76, -5.1], rot: -1.02,
    title: 'The Manual', date: 'Volume 3 of 7, c. 1991 CE',
    provenance: 'Found in its original shrink-wrap',
    short: 'Remarkably well preserved. Analysis of the spine suggests it was never opened.',
    long: [
      'Commercial software once shipped with printed manuals, sometimes several thick volumes per product, describing every command and option. They were comprehensive, carefully written and, as this specimen demonstrates, frequently ignored.',
      'Engineers had a blunt acronym for the advice to consult them, <em>RTFM</em>: "read the manual", with an intensifier. It was most often directed at others.',
      'The manual is still in its shrink-wrap. The curators considered opening it for display, and decided to respect the wishes of its original owner.',
    ],
  });
}

// ---- Dial-up modem ------------------------------------------------------------------------
function modem(hall) {
  const { group, top } = caseOnPlinth(0.7, 0.55, 1.0, 0.3);
  const m = new THREE.Group();
  put(m, rbox(0.3, 0.05, 0.22, 0.012, M.putty), 0, 0.025, 0);
  const leds = [];
  for (let i = 0; i < 8; i++) {
    const l = put(m, box(0.012, 0.006, 0.004, new THREE.MeshBasicMaterial({ color: 0x331010 })), -0.11 + i * 0.03, 0.03, 0.111);
    leds.push(l);
  }
  const t = textTexture('HS  AA  CD  OH  RD  SD  TR  MR', { w: 512, h: 32, size: 18, color: '#555', font: FONT.sans, weight: '600' });
  put(m, plane(0.25, 0.016, new THREE.MeshBasicMaterial({ map: t, transparent: true })), 0, 0.014, 0.1105);
  put(top, m, 0, 0, 0.02);
  // phone cable
  put(top, cyl(0.004, 0.004, 0.22, M.greyPlastic, 6), 0.2, 0.01, 0.0, 0, 0, Math.PI / 2);
  const on = new THREE.Color(0xff4030), off = new THREE.Color(0x331010);
  hall.add({
    id: 'modem', object: group, pos: [-4.88, 0.4], rot: 1.32,
    title: 'The Modem', date: 'Dial-up modem, 56 kbit/s, c. 1998 CE',
    provenance: 'Recovered with a CD offering "500 free hours"',
    short: 'It connected a computer to the network through a telephone line, by singing to it. Examine it to hear the song.',
    long: [
      'Before permanent connections, computers reached the internet by telephone. A <em>modem</em> (modulator-demodulator) turned data into sound and sent it down the line to another modem, which turned it back. At best it carried 56 kilobits per second, slow enough to watch a picture load line by line.',
      'Each connection began with a handshake: the dial tones of the number, then a sequence of whistles, chirps and hisses as the two machines negotiated speed and error correction. A generation of engineers could recite it from memory.',
      'While the modem was online, the household telephone was engaged. Many an early open-source project was written in the small hours, when nobody needed to make a call.',
    ],
    sound: 'modem',
    update(t) { leds.forEach((l, i) => l.material.color.copy(((i === 0 || i === 3) || Math.sin(t * (3 + i) + i) > 0.6) ? on : off)); },
  });
}

// ---- The search bar --------------------------------------------------------------------------
function searchBar(hall) {
  const tex = canvasTexture(2400, 260, (g, w, h) => {
    g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 125); g.fill();
    g.strokeStyle = '#d0d4d8'; g.lineWidth = 6; g.stroke();
    g.strokeStyle = '#9aa0a6'; g.lineWidth = 12; g.beginPath(); g.arc(150, 118, 44, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.moveTo(182, 150); g.lineTo(225, 193); g.stroke();
    g.fillStyle = '#202124'; g.font = `64px ${FONT.sans}`;
    g.fillText('TypeError: Cannot read properties of undefined (reading \'map\')', 270, 152);
  });
  const o = new THREE.Group();
  put(o, plane(6.0, 0.65, new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.5, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.25 })), 0, 2.6, 0.02);
  const cur = put(o, plane(0.02, 0.32, new THREE.MeshBasicMaterial({ color: 0x202124 })), 2.62, 2.6, 0.025);
  hall.add({
    id: 'search', object: o, pos: [-7.84, -2.18], rot: Math.PI / 2, wall: true, collide: false,
    placard: { wall: true, x: 3.4, y: 1.45, z: 0.03 },
    title: 'The Search', date: 'Error message pasted into a search engine, c. 2020 CE',
    provenance: 'Enlarged; the original query was typed at 01:12',
    short: 'Copy the error, paste it into the search box, press Enter. The most common debugging technique of the 21st century.',
    long: [
      'When a program failed with an error message, the practised engineer\'s first move was to copy the message, paste it into a web search engine, and read what came back. Somebody, somewhere, had almost always seen it before.',
      'The query shown is one of the most frequently searched errors of its age, produced when a JavaScript program tries to use a list that does not yet exist. The answer was nearly always the same, and nearly always searched again the next time.',
      'Being good at searching was an unspoken professional skill. Engineers joked that their real job title was "professional searcher", and that the senior ones simply knew which words to leave out.',
    ],
    update(t) { cur.visible = (t % 1.1) < 0.55; },
  });
}

// ---- The outdated wiki page -----------------------------------------------------------------------
function wiki(hall) {
  const tex = canvasTexture(1100, 1300, (g, w, h) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff4ce'; g.fillRect(40, 40, w - 80, 120); g.strokeStyle = '#e6c15a'; g.lineWidth = 3; g.strokeRect(40, 40, w - 80, 120);
    g.fillStyle = '#5c4a12'; g.font = `600 32px ${FONT.sans}`; g.fillText('⚠  This page may be out of date.', 70, 92);
    g.font = `26px ${FONT.sans}`; g.fillText('Last edited 9 years ago by a former employee.', 70, 134);
    g.fillStyle = '#202122'; g.font = `600 54px ${FONT.serif}`; g.fillText('Setting Up Your Dev Environment', 40, 240);
    g.fillStyle = '#a2a9b1'; g.fillRect(40, 260, w - 80, 2);
    g.fillStyle = '#202122'; g.font = `28px ${FONT.sans}`;
    let y = 320;
    for (const l of ['1. Install version 2 of the runtime (version 2 is no longer available).', '2. Ask Dave for the config file.', '3. Run setup.sh. If it fails, see step 4.', '4. TODO', '5. You should now have a working environment!', '', 'Troubleshooting', '— If you see an error, ask in #dev-help.', '— (#dev-help was archived in 2019)', '', 'See also: Setting Up Your Dev Environment (NEW)', 'See also: Setting Up Your Dev Environment (NEW) (2)']) {
      if (l === 'Troubleshooting') { g.font = `600 36px ${FONT.serif}`; y = drawWrapped(g, l, 40, y + 10, w - 80, 44) + 6; g.font = `28px ${FONT.sans}`; continue; }
      g.fillStyle = l.startsWith('See also') ? '#3366cc' : '#202122';
      y = drawWrapped(g, l, 40, y, w - 80, 38) + 14;
    }
  });
  const o = new THREE.Group();
  put(o, framedPanel(1.7, 2.0, tex, { frame: M.trim, emissive: true, intensity: 0.8 }), 0, 1.85, 0.03);
  hall.add({
    id: 'wiki', object: o, pos: [7.84, -3.0], rot: -Math.PI / 2, wall: true, collide: false,
    placard: { wall: true, x: -1.3, y: 1.3, z: 0.03 },
    title: 'The Internal Wiki', date: 'Team documentation page, edited 9 years before excavation',
    provenance: 'Company intranet, recovered from backup tape',
    short: 'Every organisation kept internal documentation. Every page of it was out of date.',
    long: [
      'Organisations recorded how their systems worked on internal <em>wikis</em>: editable web pages, written by engineers in rare moments of conscientiousness. The pages were accurate on the day they were written and decayed from then on.',
      'This page, recommending a version that no longer exists and a colleague who no longer works there, is typical. Newcomers followed such instructions on their first day, failed, and learned the real procedure by asking someone. The person they asked usually promised to update the page.',
      'Engineers summarised the situation in a proverb: the only thing worse than no documentation is wrong documentation. Both were plentiful.',
    ],
  });
}

// ---- The bus factor -----------------------------------------------------------------
function busFactor(hall) {
  const { group, top } = caseOnPlinth(0.92, 0.56, 0.95, 0.4);
  // a strip of road under glass
  const road = canvasTexture(1024, 640, (c, w, h) => {
    c.fillStyle = '#2b2d30'; c.fillRect(0, 0, w, h);
    const r = rng(5);
    for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(255,255,255,${r() * 0.05})`; c.fillRect(r() * w, r() * h, 2, 2); }
    c.fillStyle = '#d9d6c8';
    for (let x = 40; x < w; x += 150) c.fillRect(x, h / 2 - 6, 80, 12);
    for (let y = 40; y < h - 20; y += 70) c.fillRect(w * 0.78, y, 120, 36);
  });
  put(top, plane(0.86, 0.5, new THREE.MeshStandardMaterial({ map: road, roughness: 0.9 })), 0, 0.003, 0, -Math.PI / 2, 0, 0);
  const bus = new THREE.Group();
  bus.position.set(-0.1, 0.004, 0.04);
  bus.rotation.y = -0.18;
  top.add(bus);
  const paint = new THREE.MeshStandardMaterial({ color: 0xd8a72a, roughness: 0.4, metalness: 0.2 });
  const L = 0.5, Wd = 0.12, Hh = 0.14;
  put(bus, rbox(L, Hh, Wd, 0.018, paint, 3), 0, 0.028 + Hh / 2, 0);
  put(bus, box(L - 0.06, 0.045, Wd + 0.004, M.black), 0.01, 0.028 + Hh * 0.68, 0);
  put(bus, box(0.004, 0.06, Wd - 0.03, M.black), L / 2 + 0.001, 0.028 + Hh * 0.62, 0);
  put(bus, box(L - 0.02, 0.008, Wd + 0.003, M.steel), 0, 0.034, 0);
  for (const x of [-0.17, 0.15]) for (const z of [-1, 1]) put(bus, cyl(0.026, 0.026, 0.018, M.black, 20), x, 0.026, z * (Wd / 2 - 0.004), Math.PI / 2, 0, 0);
  for (const z of [-0.04, 0.04]) put(bus, sph(0.008, glow(0xfff2cc, 2.2), 10, 8), L / 2 + 0.002, 0.05, z);
  const sign = textTexture('NOT IN SERVICE', { w: 512, h: 96, size: 52, font: FONT.mono, weight: '600', color: '#ffb84a', bg: '#141414' });
  put(bus, plane(0.085, 0.016, new THREE.MeshBasicMaterial({ map: sign })), L / 2 + 0.0035, 0.028 + Hh * 0.9, 0, 0, Math.PI / 2, 0);
  // the one person who knew how it all worked, a safe distance away, holding the only copy
  const who = figure('stand', M.marble);
  who.scale.setScalar(0.085);
  who.position.set(0.3, 0.004, -0.08);
  who.rotation.y = -1.2;
  top.add(who);
  put(top, box(0.016, 0.022, 0.004, M.red), 0.3 + 0.012, 0.075, -0.06, 0, -1.2, 0);
  hall.add({
    id: 'bus-factor', object: group, pos: [6.34, -6.93], rot: -0.65,
    title: 'The Bus Factor', date: 'Scale model, after a measure of risk, c. 1998 – 2031 CE',
    provenance: 'Bus at 1:24. The figure is not to scale; she was, by every account, larger than life.',
    short: 'How many people could be hit by a bus before a project stalled, because nobody left understood it? For a startling number of systems, the answer was one.',
    long: [
      'Engineers measured a team\'s fragility with a grim question: how many of its members could disappear before no one left understood the system? The answer was its <em>bus factor</em>. A bus factor of one meant that everything rested on a single head.',
      'Low bus factors were everywhere. Billing systems, build scripts and the configuration of whole data centres lived in the memory of one long-serving engineer, who could not take a holiday without leaving a phone number. Much of the open-source software the world depended on was kept alive by one or two volunteers in their spare time.',
      'The remedies were documentation, pairing and review, all of which competed with shipping. A kinder name, the "lottery factor", in which the indispensable engineer leaves rich rather than injured, never quite caught on.',
    ],
  });
}

// ---- Lanyards -----------------------------------------------------------------------
function lanyards(hall) {
  const o = new THREE.Group();
  put(o, cyl(0.21, 0.25, 0.04, M.darkMetal, 36), 0, 0.02, 0);
  put(o, cyl(0.017, 0.022, 1.78, M.darkMetal, 12), 0, 0.93, 0);
  put(o, sph(0.03, M.darkMetal, 12, 8), 0, 1.83, 0);
  const BADGES = [
    ['STACKFORWARD', '2011', 'ATTENDEE', '#3d7fd9'], ['COMPILE/TIME', '2013', 'SPEAKER', '#d9573d'],
    ['NULL POINTER', '2014', 'WORKSHOP', '#4bb37a'], ['CTRL+CONF', '2016', 'ATTENDEE', '#8a5bd6'],
    ['THE BIG MERGE', '2017', 'VOLUNTEER', '#e0a12e'], ['LAMBDA NORTH', '2018', 'ATTENDEE', '#2fa9b8'],
    ['HELLO, WORLD', '2019', 'HACKATHON', '#d64b8a'],
  ];
  const atlas = canvasTexture(4 * 256, 2 * 352, (c) => {
    c.textAlign = 'center'; c.textBaseline = 'middle';
    BADGES.forEach(([name, yr, role, col], i) => {
      const x = (i % 4) * 256, y = ((i / 4) | 0) * 352, r = rng(30 + i);
      c.fillStyle = '#f4f3ef'; c.fillRect(x + 4, y + 4, 248, 344);
      c.fillStyle = col; c.fillRect(x + 4, y + 4, 248, 74);
      c.fillStyle = '#fff'; c.font = `700 25px ${FONT.display}`; c.fillText(name, x + 128, y + 34);
      c.font = `500 20px ${FONT.mono}`; c.fillText(yr, x + 128, y + 62);
      c.fillStyle = '#2a2a2a'; c.font = `600 30px ${FONT.display}`; c.fillText('Hello, my name is', x + 128, y + 116);
      c.fillStyle = '#9a9a9a'; c.fillRect(x + 40, y + 170, 176, 3);
      for (let a = 0; a < 7; a++) for (let b = 0; b < 7; b++) if (r() > 0.45 || a % 6 === 0 && b % 6 === 0) { c.fillStyle = '#222'; c.fillRect(x + 90 + a * 11, y + 196 + b * 11, 10, 10); }
      c.fillStyle = col; c.fillRect(x + 4, y + 290, 248, 58);
      c.fillStyle = '#fff'; c.font = `700 30px ${FONT.display}`; c.fillText(role, x + 128, y + 320);
    });
  });
  const badgeMat = new THREE.MeshStandardMaterial({ map: atlas, roughness: 0.5 });
  const sleeve = new THREE.MeshStandardMaterial({ color: 0xdfe8ee, roughness: 0.15, transparent: true, opacity: 0.35, depthWrite: false });
  const ribbons = new Map();
  BADGES.forEach(([, , , col], i) => {
    const a = (i / BADGES.length) * Math.PI * 2 + 0.3;
    const dx = Math.cos(a), dz = Math.sin(a);
    const hook = [dx * 0.15, 1.74, dz * 0.15];
    limb(o, [dx * 0.02, 1.7, dz * 0.02], hook, 0.007, M.darkMetal, 6);
    put(o, sph(0.012, M.darkMetal, 8, 6), ...hook);
    if (!ribbons.has(col)) ribbons.set(col, new THREE.MeshStandardMaterial({ color: col, roughness: 0.7 }));
    const rib = ribbons.get(col);
    const drop = 0.32 + (i % 3) * 0.09, bx = dx * 0.2, bz = dz * 0.2, by = 1.74 - drop;
    // a lanyard is a loop: two strands from the hook to the clip
    const tx = -dz * 0.035, tz = dx * 0.035;
    for (const s of [-1, 1]) tube(o, [hook, [dx * 0.17 + s * tx * 0.6, 1.62 - drop * 0.25, dz * 0.17 + s * tz * 0.6], [bx + s * tx * 0.3, by + 0.11, bz + s * tz * 0.3], [bx, by + 0.085, bz]], 0.0045, rib, 16);
    const b = new THREE.Group();
    b.position.set(bx, by, bz);
    b.rotation.y = Math.PI / 2 - a;
    o.add(b);
    put(b, box(0.012, 0.012, 0.004, M.steel), 0, 0.085, 0);
    put(b, atlasLabel(0.09, 0.124, badgeMat, i, 4, 2), 0, 0, 0.0035);
    put(b, box(0.1, 0.136, 0.006, sleeve), 0, 0, 0);
  });
  hall.add({
    id: 'lanyards', object: o, pos: [4.9, 0.45], rot: -1.31,
    title: 'Lanyards of the Pilgrimage', date: 'Conference badges, c. 2011 – 2019 CE',
    provenance: 'One engineer\'s collection, found on a hook behind a door',
    short: 'Engineers travelled to conferences to hear talks, trade knowledge and collect free T-shirts. The badges were kept long after the talks were forgotten.',
    long: [
      'Each year, tens of thousands of engineers gathered at conferences devoted to a language, a tool or a practice. They listened to talks, crowded around speakers afterwards, and carried ideas home to their teams faster than any book could.',
      'Much of the real exchange happened between sessions, in corridors and queues for coffee, which engineers called the <em>hallway track</em>. The talks were filmed and published, and attendees fully intended to watch the ones they had missed.',
      'Pilgrims returned with lanyards, stickers, tote bags and T-shirts printed with company logos. Several excavated households hold more conference T-shirts than any other garment, a finding the Habitat hall does not dispute.',
    ],
  });
}
