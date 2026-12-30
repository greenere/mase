import { tabWidth } from './activities.js';
// HALL III: The Tongues (programming languages and their quarrels)
import * as THREE from 'three';
import { languagePicker } from './language-picker.js';
import { t, onLanguage } from '../i18n/locale.js';
import { M, neon } from '../world/materials.js';
import { put, box, cyl, sph, plane, block, plinth, caseOnPlinth, vitrine, torus, rbox, limb, proximityNeon, atlasLabel } from '../world/props.js';
import { mergeStatic } from '../world/merge.js';
import { canvasTexture, FONT, textTexture, carvedTexture, drawWrapped, rng } from '../world/textures.js';

export function build(hall) {
  wallOfTongues(hall);
  semicolon(hall);
  tabsSpaces(hall);
  nullCase(hall);
  parenJar(hall);
  regexFrieze(hall);
  esoteric(hall);
  familyTree(hall);
  gotoSign(hall);
  helloWorld(hall);
}

const LANGS = [
  ['FORTRAN', 1957, 'John Backus, IBM', 'DO 10 I = 1, 10'],
  ['LISP', 1958, 'John McCarthy', '(defun sq (x) (* x x))'],
  ['COBOL', 1959, 'CODASYL; Grace Hopper', 'ADD 1 TO WS-COUNT.'],
  ['BASIC', 1964, 'Kemeny & Kurtz', '10 PRINT "HI": GOTO 10'],
  ['C', 1972, 'Dennis Ritchie', 'while (*d++ = *s++);'],
  ['Smalltalk', 1972, 'Alan Kay et al.', "Transcript show: 'Hi'."],
  ['SQL', 1974, 'Chamberlin & Boyce', 'SELECT * FROM users;'],
  ['C++', 1985, 'Bjarne Stroustrup', 'std::cout << "hi";'],
  ['Perl', 1987, 'Larry Wall', 'print if /^\\d+$/;'],
  ['Haskell', 1990, 'a committee', 'map (*2) [1..10]'],
  ['Python', 1991, 'Guido van Rossum', 'print("hi")'],
  ['Java', 1995, 'James Gosling', 'public static void main'],
  ['JavaScript', 1995, 'Brendan Eich', '[] + {}  // "[object Object]"'],
  ['Go', 2009, 'Griesemer, Pike, Thompson', 'go func() { ch <- 1 }()'],
  ['Rust', 2015, 'Graydon Hoare et al.', 'fn main() { println!("hi"); }'],
];

function wallOfTongues(hall) {
  const o = new THREE.Group();
  const cols = 5, w = 1.05, h = 0.64, gx = 1.16, gy = 0.74;
  const slate = new THREE.MeshStandardMaterial({ color: 0x3c3d40, roughness: 0.8 });
  LANGS.forEach(([name, year, who, code], i) => {
    const c = i % cols, r = (i / cols) | 0;
    const tex = carvedTexture([
      { t: name, size: 76, font: FONT.serif, weight: '600' },
      { t: `${year} · ${who}`, size: 30, font: FONT.serif, weight: 'italic 400', lh: 74 },
      { t: code, size: 30, font: FONT.mono, weight: '500' },
    ], { w: 640, h: 390, base: [70, 71, 74], color: 'rgba(232,226,214,0.92)', seed: 30 + i, lineH: 80 });
    const tab = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.06), [slate, slate, slate, slate, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 }), slate]);
    put(o, tab, (c - 2) * gx, 3.0 - r * gy, 0.06);
  });
  hall.add({
    id: 'tongues', object: o, pos: [0, -8.84], wall: true, collide: false,
    placard: { wall: true, x: 3.4, y: 1.0, z: 0.03 },
    title: 'The Wall of Tongues', date: '15 of nearly 9,000 recorded languages, 1957 – 2015 CE',
    provenance: 'Inscriptions chosen by the curators; selection hotly disputed',
    short: 'Each tablet bears a language, its year of birth, its makers, and a line in its own dialect.',
    long: [
      'Humans never agreed on how to talk to machines. Over seventy years they designed close to nine thousand programming languages, each meant to fix what the last got wrong. Fifteen of the most influential are carved here.',
      'Languages had cultures. FORTRAN belonged to physicists, COBOL to banks, C to the builders of operating systems, Perl to system administrators who wanted to finish before lunch. JavaScript, written in ten days in 1995, ran in every web browser and so became, by accident, the most used language on Earth.',
      'Engineers identified with their languages, and argued about them with a passion historians struggle to explain. Choosing the wrong one for a project could doom it; choosing the fashionable one could doom it faster.',
      'NOTE: Visitors frequently ask the museum to add their own ancestor\'s favourite language. The curators keep a list. It is very long.',
    ],
  });
}

// ---- The semicolon ------------------------------------------------------------------
function semicolon(hall) {
  const o = plinth(0.8, 0.8, 0.9);
  const s = new THREE.Group();
  s.position.y = 0.9;
  const mat = M.marbleBlack;
  put(s, sph(0.14, mat, 32, 24), 0, 0.98, 0);
  put(s, sph(0.14, mat, 32, 24), 0, 0.5, 0);
  // the comma's tail, tapering
  for (let i = 1; i <= 14; i++) {
    const f = i / 14;
    const a = f * 1.35;
    put(s, sph(0.14 * (1 - f * 0.85), mat, 20, 14), Math.sin(a) * 0.07 - 0.0 + f * 0.02, 0.5 - f * 0.34, 0);
  }
  o.add(s);
  hall.add({
    id: 'semicolon', object: o, pos: [-4.75, -5.06], rot: 1.09,
    title: 'The Semicolon', date: 'Black marble, after the statement terminator, 1958 – 2031 CE',
    provenance: 'Commissioned for this hall',
    short: 'The most consequential punctuation mark in history. Omitting one could stop an entire program from being built.',
    long: [
      'In the dominant family of languages descended from ALGOL and C, every statement ended with a semicolon. Forgetting one produced an error, and because compilers often noticed only on the following line, the error message pointed at the wrong place.',
      '<code>error: expected \';\' before \'}\' token</code> may be the most frequently displayed sentence in the history of software. Generations of students lost their first hours of programming to it.',
      'Later languages fought back. Python abolished the semicolon. JavaScript made it optional and inserted it automatically, by rules so subtle that engineers argued about them for twenty-five years. Pranksters replaced semicolons in colleagues\' code with the Greek question mark, which looks identical and is not.',
    ],
  });
}

// ---- Tabs versus spaces ------------------------------------------------------------
function tabsSpaces(hall) {
  const o = plinth(1.1, 0.6, 0.85);
  const sc = new THREE.Group();
  sc.position.y = 0.85;
  o.add(sc);
  put(sc, cyl(0.12, 0.16, 0.05, M.brass, 24), 0, 0.025, 0);
  put(sc, cyl(0.018, 0.018, 0.75, M.brass, 10), 0, 0.42, 0);
  const beam = new THREE.Group();
  beam.position.y = 0.8;
  sc.add(beam);
  put(beam, box(1.0, 0.025, 0.03, M.brass), 0, 0, 0);
  put(beam, new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.08, 4), M.brass), 0, 0.05, 0);
  const pans = [];
  for (const s of [-1, 1]) {
    const hang = new THREE.Group();
    hang.position.set(s * 0.48, 0, 0);
    beam.add(hang);
    for (const a of [0, 2.09, 4.19]) put(hang, cyl(0.002, 0.002, 0.3, M.brass, 4), Math.cos(a) * 0.08, -0.15, Math.sin(a) * 0.08, 0, 0, Math.cos(a) * 0.25);
    put(hang, cyl(0.15, 0.12, 0.02, M.brass, 24), 0, -0.3, 0);
    pans.push(hang);
  }
  // the Tab key
  const keyMat = new THREE.MeshStandardMaterial({ color: 0xe9e6dc, roughness: 0.5 });
  const tabKey = new THREE.Group();
  put(tabKey, box(0.15, 0.05, 0.09, keyMat), 0, 0.025, 0);
  const tl = textTexture('Tab ⇥', { w: 256, h: 128, size: 54, color: '#333', font: FONT.sans, weight: '500' });
  put(tabKey, plane(0.13, 0.065, new THREE.MeshBasicMaterial({ map: tl, transparent: true })), 0, 0.051, 0, -Math.PI / 2);
  put(pans[0], tabKey, 0, -0.29, 0);
  // four space bars, stacked
  for (let i = 0; i < 4; i++) put(pans[1], box(0.22, 0.022, 0.05, keyMat), 0, -0.279 + i * 0.023, 0, 0, i * 0.15, 0);
  for (const [x, t] of [[-0.48, 'TABS'], [0.48, 'SPACES']]) {
    const lt = textTexture(t, { w: 256, h: 64, size: 40, color: '#d6dbe0', font: FONT.sans, weight: '700', letterSpacing: 6 });
    put(o, plane(0.22, 0.055, new THREE.MeshStandardMaterial({ map: lt, transparent: true })), x * 0.8, 0.7, 0.301);
  }
  hall.add({
    action: 'Balance the scale', widget: tabWidth,
    id: 'tabs-spaces', object: o, pos: [4.75, -5.18], rot: -0.95,
    title: 'Tabs versus Spaces', date: 'Balance, c. 1970 – 2031 CE',
    provenance: 'The scale has never settled',
    short: 'One Tab key against four presses of the space bar. The debate over how to indent code was never resolved.',
    long: [
      'Code was indented to show its structure, and engineers could not agree on how: with the Tab character, or with spaces, usually four, sometimes two, occasionally eight.',
      'The two sides fought for half a century. Python\'s style guide favoured spaces; the Go language\'s formatter enforced tabs. A 2017 analysis of a large developer survey found that those who used spaces reported higher salaries than those who used tabs, which settled nothing and enraged everyone.',
      'Some teams resolved the matter by installing tools that reformatted every file automatically, so nobody had to decide. This is widely regarded as the first case of engineers delegating a decision to a machine because they could not bear to make it themselves.',
    ],
    update(t) {
      const a = this.tabWidth ? Math.sign(this.tabWidth - 4) * 0.12 : Math.sin(t * 0.45) * 0.1;
      beam.rotation.z = a;
      for (const p of pans) p.rotation.z = -a;
    },
  });
}

// ---- The empty case -----------------------------------------------------------------
function nullCase(hall) {
  const { group, top } = caseOnPlinth(0.7, 0.7, 1.0, 0.7);
  const lt = textTexture('null', { w: 256, h: 96, size: 56, color: '#d9d4c8', font: FONT.mono, weight: '500', bg: '#1d1e21' });
  put(top, plane(0.2, 0.075, new THREE.MeshStandardMaterial({ map: lt, roughness: 0.6 })), 0, 0.003, 0.18, -Math.PI / 2);
  put(top, box(0.12, 0.004, 0.12, new THREE.MeshStandardMaterial({ color: 0x2a2b2e, roughness: 0.5 })), 0, 0.002, -0.05);
  hall.add({
    id: 'null', keepCase: true, object: group, pos: [-4.85, 0.46], rot: 1.3,
    title: 'The Null Reference', date: 'ALGOL W, 1965 CE',
    provenance: 'Case intentionally empty',
    short: 'This case contains nothing. Programs that touched it crashed. Its inventor called it his billion-dollar mistake.',
    long: [
      'The case is not empty by accident. It holds <code>null</code>: a reference that points to nothing at all.',
      'Tony Hoare introduced the null reference into the ALGOL W language in 1965 "simply because it was so easy to implement". In 2009 he apologised for it publicly, calling it his billion-dollar mistake, a figure most engineers considered an underestimate.',
      'Any program that tried to use what a null reference pointed at would crash, with an error that became the most familiar in the trade: <code>NullPointerException</code>, <code>segmentation fault</code>, <code>undefined is not a function</code>. Later languages added elaborate systems to make null impossible, which engineers circumvented immediately.',
      'NOTE: Please do not tap the glass. The last visitor who reached inside is said to have been dereferenced.',
    ],
  });
}

// ---- Jar of parentheses -------------------------------------------------------------
function parenJar(hall) {
  const o = plinth(0.6, 0.6, 0.95);
  const jar = new THREE.Group();
  jar.position.y = 0.95;
  o.add(jar);
  put(jar, cyl(0.2, 0.2, 0.5, new THREE.MeshStandardMaterial({ color: 0xe8f4ff, transparent: true, opacity: 0.18, roughness: 0.05, depthWrite: false, side: THREE.DoubleSide }), 40, true), 0, 0.25, 0);
  put(jar, cyl(0.2, 0.2, 0.01, M.glass, 40), 0, 0.005, 0);
  put(jar, cyl(0.21, 0.21, 0.05, M.brass, 40), 0, 0.52, 0);
  const n = 260;
  const geo = new THREE.TorusGeometry(0.03, 0.006, 6, 12, Math.PI * 0.75);
  const inst = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: 0x6f5cc2, roughness: 0.35 }), n);
  const r = rng(77), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2, rad = Math.sqrt(r()) * 0.16;
    e.set(r() * 6, r() * 6, r() * 6); q.setFromEuler(e);
    m4.compose(new THREE.Vector3(Math.cos(a) * rad, 0.03 + Math.pow(r(), 0.8) * 0.36, Math.sin(a) * rad), q, new THREE.Vector3(1, 1, 1));
    inst.setMatrixAt(i, m4);
  }
  jar.add(inst);
  const lt = textTexture(')))))))))', { w: 512, h: 96, size: 64, color: '#2a2622', font: FONT.mono, weight: '700', bg: '#efe8d6' });
  const lab = new THREE.Mesh(new THREE.CylinderGeometry(0.202, 0.202, 0.09, 40, 1, true, -0.6, 1.2), new THREE.MeshStandardMaterial({ map: lt, roughness: 0.8 }));
  put(jar, lab, 0, 0.2, 0);
  hall.add({
    id: 'parens', object: o, pos: [4.85, 0.46], rot: -1.3,
    placard: { left: true },
    title: 'Jar of Closing Parentheses', date: 'Lisp, 1958 CE onward',
    provenance: 'Collected from the ends of Lisp programs',
    short: 'Lisp wrote everything in nested brackets. Programs commonly ended in long runs of closing parentheses, collected here.',
    long: [
      'Lisp, created by John McCarthy in 1958, is the second-oldest high-level language still in use. Its programs and its data were written in the same form: lists in parentheses, nested inside other lists. Code could therefore write and rewrite code, an idea decades ahead of its time.',
      'The cost was punctuation. A Lisp function frequently ended in a run like <code>)))))))</code>, and detractors expanded its name to "Lots of Irritating Superfluous Parentheses". Devotees replied that their editors balanced the brackets for them, and that the rest of the world simply had not understood yet.',
      'Lisp ideas, such as garbage collection and functions as values, quietly entered almost every later language. The parentheses, mostly, did not.',
    ],
  });
}

// ---- Regex frieze -------------------------------------------------------------------
function regexFrieze(hall) {
  const lines = [
    '(?:[a-z0-9!#$%&\'*+/=?^_`{|}~-]+(?:\\.[a-z0-9!#$%&\'*+/=?^_`{|}~-]+)*|"(?:[\\x01-\\x08\\x0b\\x0c\\x0e-\\x1f\\x21\\x23-\\x5b\\x5d-\\x7f]',
    '|\\\\[\\x01-\\x09\\x0b\\x0c\\x0e-\\x7f])*")@(?:(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?|\\[(?:(?:25[0-5]',
    '|2[0-4][0-9]|[01]?[0-9][0-9]?)\\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?|[a-z0-9-]*[a-z0-9]:(?:[\\x01-\\x08\\x0b\\x0c\\x0e-\\x1f\\x21-\\x5a]',
  ];
  const tex = carvedTexture(lines.map((t) => ({ t, size: 34, font: FONT.mono, weight: '500' })), { w: 3072, h: 300, base: [180, 170, 152], seed: 61, lineH: 76, color: 'rgba(48,40,30,0.9)' });
  const o = new THREE.Group();
  put(o, box(8.2, 0.82, 0.1, M.stone), 0, 2.3, 0.05);
  put(o, plane(8.0, 0.78, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 })), 0, 2.3, 0.101);
  hall.add({
    id: 'regex', object: o, pos: [-7.84, -2.0], rot: Math.PI / 2, wall: true, collide: false,
    placard: { wall: true, x: 1.0, y: 1.3, z: 0.03 },
    title: 'The Undeciphered Inscription', date: 'Regular expression, c. 2000 – 2031 CE',
    provenance: 'Found, in variants, in millions of programs',
    short: 'A pattern for recognising an email address. Most engineers who used it could not read it.',
    long: [
      '<em>Regular expressions</em> were a tiny language for describing patterns in text, embedded inside almost every other language. Simple ones were elegant: <code>\\d+</code> means "one or more digits".',
      'Complex ones were not. This frieze reproduces part of a widely circulated expression for validating email addresses, copied from program to program for decades. Few who pasted it understood it, and it still did not match every valid address.',
      '"Some people, when confronted with a problem, think: I know, I\'ll use regular expressions. Now they have two problems." The remark, made by Jamie Zawinski in 1997, was quoted by engineers for the rest of the era, usually while writing a regular expression.',
    ],
  });
}

// ---- Esoteric tongues ----------------------------------------------------------------
function esoteric(hall) {
  const o = new THREE.Group();
  block(o, 1.5, 0.3, 0.5, M.plinthDark, 0, 0, 0);
  const tex = carvedTexture([
    { t: 'ESOTERIC TONGUES', size: 46, weight: '600' },
    { t: '', lh: 30 },
    { t: '++++++++[>++++[>++>+++>+++>+<<<<-]>+>+', size: 26, font: FONT.mono, weight: '500' },
    { t: '>->>+[<]<-]>>.>---.+++++++..+++.>>.<-.', size: 26, font: FONT.mono, weight: '500' },
    { t: '<.+++.------.--------.>>+.>++.', size: 26, font: FONT.mono, weight: '500', lh: 70 },
    { t: 'HAI 1.2', size: 30, font: FONT.mono, weight: '500' },
    { t: 'CAN HAS STDIO?', size: 30, font: FONT.mono, weight: '500' },
    { t: 'VISIBLE "HAI WORLD!"', size: 30, font: FONT.mono, weight: '500' },
    { t: 'KTHXBYE', size: 30, font: FONT.mono, weight: '500', lh: 80 },
    { t: '[                                    ]', size: 30, font: FONT.mono, weight: '500' },
    { t: 'a program in Whitespace', size: 26, font: FONT.serif, weight: 'italic 400' },
  ], { w: 900, h: 1150, base: [120, 112, 100], seed: 71, color: 'rgba(30,26,20,0.88)', lineH: 44 });
  const stone = new THREE.MeshStandardMaterial({ color: 0x77705f, roughness: 0.9 });
  put(o, new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.66, 0.25), [stone, stone, stone, stone, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }), stone]), 0, 0.3 + 0.83, 0);
  hall.add({
    id: 'esoteric', object: o, pos: [7.25, -3.0], rot: -Math.PI / 2,
    title: 'Esoteric Tongues', date: 'Brainfuck (1993), LOLCODE (2007), Whitespace (2003)',
    provenance: 'Stele of jokes, taken seriously by their authors',
    short: 'Languages designed to be absurd. All three inscriptions print a greeting. The last is written entirely in invisible characters.',
    long: [
      'Not every language was meant to be useful. Engineers also built <em>esoteric</em> languages, as jokes, puzzles and art. Their existence suggests that programming was, for many of its practitioners, a form of play.',
      'The first inscription is in Brainfuck, which has only eight commands, each a single symbol. The second is LOLCODE, modelled on the captions of internet cat pictures. The third is in Whitespace, whose programs consist only of spaces, tabs and line breaks; the curators assure visitors that the blank space in brackets is a complete, working program.',
      'The most extreme, Malbolge (1998), was designed to be nearly impossible to write in. Its first working program was not written by a human at all: it was found two years later by a search program. Historians now regard this as an omen.',
    ],
  });
}

// ---- The family tree (centre piece) --------------------------------------------------
// [name, year, bearing in degrees, influences]. Height is time; the crown widens with it.
const TREE = [
  ['FORTRAN', 1957, 185, []], ['LISP', 1958, 25, []], ['COBOL', 1959, 125, []],
  ['ALGOL', 1960, 255, ['FORTRAN']], ['BASIC', 1964, 160, ['FORTRAN', 'ALGOL']],
  ['Simula', 1967, 292, ['ALGOL']], ['Pascal', 1970, 214, ['ALGOL']],
  ['C', 1972, 262, ['ALGOL']], ['Smalltalk', 1972, 322, ['Simula', 'LISP']],
  ['ML', 1973, 52, ['LISP']], ['SQL', 1974, 140, []], ['Scheme', 1975, 15, ['LISP', 'ALGOL']],
  ['Objective-C', 1984, 315, ['C', 'Smalltalk']], ['C++', 1985, 272, ['C', 'Simula']],
  ['Perl', 1987, 198, ['C']], ['Haskell', 1990, 70, ['ML']], ['Python', 1991, 222, ['C']],
  ['PHP', 1995, 182, ['Perl']], ['Java', 1995, 285, ['C++', 'Objective-C']],
  ['Ruby', 1995, 320, ['Perl', 'Smalltalk']], ['JavaScript', 1995, 356, ['Scheme', 'Java']],
  ['C#', 2000, 265, ['Java', 'C++']], ['Scala', 2004, 88, ['Java', 'Haskell']],
  ['Go', 2009, 238, ['C', 'Pascal']], ['TypeScript', 2012, 352, ['JavaScript', 'C#']],
  ['Swift', 2014, 308, ['Objective-C']], ['Rust', 2015, 108, ['C++', 'Haskell']],
  ['Kotlin', 2016, 280, ['Java', 'Scala']],
];

function familyTree(hall) {
  const o = new THREE.Group();
  const accent = hall.accent;
  // dais: a graphite drum with a lit rim
  put(o, cyl(1.56, 1.62, 0.12, M.plinthBody, 72), 0, 0.06, 0);
  put(o, cyl(1.5, 1.5, 0.004, M.plinthDark, 72), 0, 0.122, 0);
  put(o, new THREE.Mesh(new THREE.RingGeometry(1.5, 1.54, 96), proximityNeon(accent, 1.3, 0.3)), 0, 0.126, 0, -Math.PI / 2, 0, 0);

  // labels share one atlas: names and years
  const COLS = 4, ROWS = 8, CW = 256, CH = 64;
  const YEARS = [1960, 1980, 2000];
  const atlas = canvasTexture(COLS * CW, ROWS * CH, (c) => {
    c.textAlign = 'center'; c.textBaseline = 'middle';
    TREE.forEach(([name, yr], i) => {
      const x = (i % COLS) * CW + CW / 2, y = ((i / COLS) | 0) * CH;
      c.font = `600 34px ${FONT.display}`; c.fillStyle = '#f4f2ff'; c.fillText(name, x, y + 25);
      c.font = `500 20px ${FONT.mono}`; c.fillStyle = '#c3b9f5'; c.fillText(String(yr), x, y + 53);
    });
    YEARS.forEach((yr, k) => {
      const i = TREE.length + k, x = (i % COLS) * CW + CW / 2, y = ((i / COLS) | 0) * CH;
      c.font = `500 26px ${FONT.mono}`; c.fillStyle = '#9d92d8'; c.fillText(`— ${yr} —`, x, y + 32);
    });
  });
  const labelMat = new THREE.MeshBasicMaterial({ map: atlas, transparent: true, depthWrite: false });
  const nodeMat = proximityNeon(accent, 1.25, 0.55);
  const edgeMat = proximityNeon(accent, .73, .76);

  const tree = new THREE.Group();
  tree.position.y = 0.12;
  o.add(tree);
  const Y = (yr) => 0.3 + (yr - 1957) * 0.038;
  const R = (yr) => 0.3 + ((yr - 1957) / 59) * 0.95;
  const P = {}, A = {};
  for (const [name, yr, deg] of TREE) {
    const a = THREE.MathUtils.degToRad(deg), r = R(yr);
    P[name] = [Math.sin(a) * r, Y(yr), Math.cos(a) * r];
    A[name] = a;
  }
  // the spine of time, ringed every twenty years
  const top = Y(2019);
  put(tree, cyl(0.022, 0.045, top, M.darkMetal, 16), 0, top / 2, 0);
  limb(tree, [0, 0.02, 0], [0, top, 0], 0.008, edgeMat, 6);
  YEARS.forEach((yr, k) => {
    put(tree, torus(0.07, 0.008, nodeMat, 6, 28), 0, Y(yr), 0, Math.PI / 2, 0, 0);
    for (const ry of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
      const l = atlasLabel(0.26, 0.065, labelMat, TREE.length + k, COLS, ROWS);
      put(tree, l, Math.sin(ry) * 0.075, Y(yr) + 0.06, Math.cos(ry) * 0.075, 0, ry, 0);
    }
  });
  put(tree, sph(0.05, nodeMat, 16, 12), 0, top, 0);
  // influences, and the roots that grow straight from the spine
  for (const [name, yr, , parents] of TREE) {
    if (!parents.length) limb(tree, [0, P[name][1], 0], P[name], 0.0065, edgeMat, 5);
    for (const p of parents) limb(tree, P[p], P[name], 0.0065, edgeMat, 5);
  }
  TREE.forEach(([name], i) => {
    put(tree, sph(0.04, nodeMat, 14, 10), ...P[name]);
    // older names sit nearer the spine, so they are set a little smaller
    const k = (TREE[i][1] - 1957) / 59, w = 0.32 + 0.18 * k;
    const l = atlasLabel(w, w / 4, labelMat, i, COLS, ROWS);
    put(tree, l, P[name][0] + Math.sin(A[name]) * 0.03, P[name][1] + 0.045 + w / 8, P[name][2] + Math.cos(A[name]) * 0.03, 0, A[name], 0);
  });
  mergeStatic(tree, () => false);

  // Only the selected node and its immediate influences are overlaid. The
  // original tree stays batched, including its atlas of small nameplates.
  const trace = new THREE.Group();
  tree.add(trace);
  const gold = neon(0xffb44b, 1.35);
  const nameplate = new THREE.MeshBasicMaterial({ map: atlas, transparent: true, depthWrite: false });
  let facing = null;
  function clearTrace() {
    for (const item of trace.children) item.geometry.dispose();
    trace.clear();
    labelMat.visible = true;
    facing = null;
  }
  function explore(el) {
    el.innerHTML = '<p>Choose a language to turn it towards you. Follow the gold lines back one generation at a time.</p><div class="language-picker"></div><p role="status"></p><div class="influences"></div>';
    const row = el.querySelector('.influences');
    const picker = languagePicker(el.querySelector('.language-picker'), TREE, focus);
    let current;
    function describe() {
      const [name, , , parents] = current;
      el.querySelector(':scope > [role=status]').textContent = parents.length
        ? t('This sculpture traces '+name+' back to '+parents.join(' and ')+'.', name+' 的设计受到了 '+parents.join(' 和 ')+' 的影响。')
        : t(name+' is a root of this tree. Its earlier influences lie outside this collection.', name+' 是这棵树的根之一。更早的源流不在本馆藏品之列。');
    }
    function focus(name) {
      clearTrace();
      picker.set(name);
      facing = -A[name];
      const index = TREE.findIndex(item => item[0] === name);
      current = TREE[index];
      const parents = current[3];
      // The fine labels overlap in a head-on view. Bring one to the front
      // while the visitor is tracing a lineage and restore the atlas on exit.
      labelMat.visible = false;
      const [x,y,z] = P[name];
      const dx = Math.sin(A[name]), dz = Math.cos(A[name]);
      put(trace, box(1.06,.29,.012,M.frame),x+.1*dx,y+.226,z+.1*dz,0,A[name]);
      put(trace, atlasLabel(1.1,.275,nameplate,index,COLS,ROWS),x+.11*dx,y+.226,z+.11*dz,0,A[name]);
      put(trace, sph(.065, gold), ...P[name]);
      row.replaceChildren();
      describe();
      for (const parent of parents) {
        limb(trace, P[parent], P[name], .017, gold);
        put(trace, sph(.052, gold), ...P[parent]);
        const key = document.createElement('button');
        key.textContent = parent;
        key.onclick = () => { focus(parent); picker.button.focus(); };
        row.append(key);
      }
    }
    focus('TypeScript');
    const unsubscribe = onLanguage(describe);
    return () => { unsubscribe(); picker.dispose(); clearTrace(); };
  }

  hall.add({
    id: 'family-tree', orbit: 'full', object: o, pos: [0, -2.78], collide: { radius: 1.62 }, field: false, merge: true, keep: [tree],
    placard: { x: 1.76, z: 1.38 },
    title: 'The Family Tree of Tongues', date: 'Lineage sculpture, 28 languages, 1957 – 2016 CE',
    provenance: 'Assembled from the languages\' own accounts of their ancestry',
    short: 'Height is time. Every line is an influence: a language borrowing the ideas, the syntax or the mistakes of an older one.',
    long: [
      'Programming languages were not invented from nothing. Each borrowed from its predecessors, and engineers traced their lineages as carefully as any royal house. This sculpture follows twenty-eight of the most influential, rising from 1957 at the base to 2016 at the crown.',
      'Two great roots carry most of the weight. ALGOL, designed by an international committee around 1960, passed its block structure to Pascal, C and, through them, to nearly every mainstream language that followed. LISP, from 1958, seeded the functional family: Scheme, ML, Haskell and, by marriage, JavaScript.',
      'The branches cross constantly. Java took its syntax from C++ and its manners from Smalltalk. JavaScript borrowed the look of Java and the soul of Scheme. TypeScript, a later graft, added the type system its parent had refused for seventeen years.',
      'NOTE: The tree turns slowly so that every name passes the visitor in turn. Several factions have petitioned the museum to place their language higher. Height is time, and time is not negotiable.',
    ],
    action: 'Trace a language', widget: explore,
    update(t,dt,ex,{ player }) {
      if (facing === null) tree.rotation.y += dt*.035;
      else {
        const gap = facing - tree.rotation.y;
        tree.rotation.y += Math.atan2(Math.sin(gap), Math.cos(gap)) * (player.reduceMotion ? 1 : 1-Math.exp(-5*dt));
      }
    },
  });
}

// ---- GOTO considered harmful --------------------------------------------------------
function gotoSign(hall) {
  const o = new THREE.Group();
  put(o, rbox(0.56, 0.14, 0.56, 0.025, M.stone), 0, 0.07, 0);
  put(o, cyl(0.028, 0.032, 2.3, M.steel, 16), 0, 1.25, 0);
  put(o, sph(0.034, M.steel, 12, 8), 0, 2.41, 0);
  const face = canvasTexture(512, 512, (c, w, h) => {
    c.fillStyle = '#f2efe8'; c.beginPath(); c.arc(w / 2, h / 2, w / 2, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#c3241c'; c.lineWidth = 50; c.beginPath(); c.arc(w / 2, h / 2, w / 2 - 28, 0, Math.PI * 2); c.stroke();
    c.fillStyle = '#1b1b1b'; c.font = `700 122px ${FONT.sans}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('GOTO', w / 2, h / 2 + 6);
    c.strokeStyle = 'rgba(195,36,28,0.94)'; c.lineWidth = 44;
    c.beginPath(); c.moveTo(w * 0.2, h * 0.2); c.lineTo(w * 0.8, h * 0.8); c.stroke();
  });
  const sign = new THREE.Group();
  sign.position.set(0, 2.02, 0.05);
  o.add(sign);
  put(sign, cyl(0.35, 0.35, 0.022, M.steel, 48), 0, 0, 0, Math.PI / 2, 0, 0);
  put(sign, new THREE.Mesh(new THREE.CircleGeometry(0.348, 48), new THREE.MeshStandardMaterial({ map: face, roughness: 0.42, metalness: 0.05 })), 0, 0, 0.0115);
  const plate = textTexture('CONSIDERED HARMFUL', { w: 768, h: 192, size: 64, weight: '700', color: '#1b1b1b', bg: '#f2efe8', letterSpacing: 4 });
  put(o, box(0.66, 0.17, 0.016, M.steel), 0, 1.58, 0.05);
  put(o, plane(0.64, 0.155, new THREE.MeshStandardMaterial({ map: plate, roughness: 0.45 })), 0, 1.58, 0.059);
  for (const y of [1.58, 1.88, 2.16]) put(o, box(0.09, 0.035, 0.07, M.darkMetal), 0, y, 0.02);
  hall.add({
    id: 'goto', object: o, pos: [-6.45, -7], rot: 0.45,
    title: 'Go To Statement Considered Harmful', date: 'Street sign, after a letter by Edsger W. Dijkstra, March 1968 CE',
    provenance: 'Origin unknown; the curators suspect a student union',
    short: 'One statement let a program jump to any line it liked. Dijkstra argued that it turned code into a maze, and a generation of languages took the sign to heart.',
    long: [
      'Early languages had a statement called <code>GOTO</code>, which sent the program to any other line. It was simple and powerful, and programs built from it grew into tangles their own authors could not follow. Engineers called the result <em>spaghetti code</em>.',
      'In March 1968 the <em>Communications of the ACM</em> printed a letter from Edsger W. Dijkstra arguing that "the quality of programmers is a decreasing function of the density of go to statements in the programs they produce." The editor, Niklaus Wirth, gave it the headline on this sign.',
      'The letter helped launch <em>structured programming</em>: loops, conditions and functions instead of jumps. "Considered harmful" became a genre of its own, attached to hundreds of later essays on everything from global variables to meetings, and eventually to an essay titled "\'Considered Harmful\' Essays Considered Harmful".',
      'GOTO never quite died. It lived on in C and in the operating systems written in it, where engineers used it, a little sheepishly, to clean up after errors.',
    ],
  });
}

// ---- hello, world -------------------------------------------------------------------
function helloWorld(hall) {
  const { group, top } = caseOnPlinth(0.8, 0.62, 0.95, 0.42);
  const greek = (c, x, y, w, rows, seed) => {
    const r = rng(seed);
    c.fillStyle = 'rgba(40,36,30,0.32)';
    for (let i = 0; i < rows; i++) c.fillRect(x, y + i * 26, w * (i % 6 === 5 ? 0.45 + r() * 0.3 : 0.9 + r() * 0.1), 9);
  };
  const left = canvasTexture(512, 700, (c, w) => {
    c.fillStyle = '#f1ecdf'; c.fillRect(0, 0, w, 700);
    c.fillStyle = '#26221c'; c.textAlign = 'left';
    c.font = `600 34px ${FONT.serif}`; c.fillText('CHAPTER 1:', 52, 120);
    c.font = `italic 400 34px ${FONT.serif}`; c.fillText('A Tutorial Introduction', 52, 166);
    greek(c, 52, 230, 400, 16, 7);
    c.font = `400 22px ${FONT.serif}`; c.fillStyle = 'rgba(40,36,30,0.7)'; c.fillText('5', w / 2, 660);
  });
  const right = canvasTexture(512, 700, (c, w) => {
    c.fillStyle = '#f1ecdf'; c.fillRect(0, 0, w, 700);
    c.fillStyle = '#26221c';
    c.font = `600 28px ${FONT.serif}`; c.fillText('1.1  Getting Started', 52, 84);
    greek(c, 52, 116, 400, 6, 9);
    c.font = `500 27px ${FONT.mono}`;
    ['main()', '{', '    printf("hello, world\\n");', '}'].forEach((l, i) => c.fillText(l, 76, 318 + i * 38));
    greek(c, 52, 500, 400, 5, 11);
    c.font = `400 22px ${FONT.serif}`; c.fillStyle = 'rgba(40,36,30,0.7)'; c.fillText('6', w / 2, 660);
  });
  const book = new THREE.Group();
  book.position.set(0, 0.07, 0.02);
  book.rotation.x = -0.38;
  top.add(book);
  put(top, box(0.5, 0.05, 0.12, M.darkWood), 0, 0.025, 0.12);
  put(top, box(0.5, 0.012, 0.32, M.darkWood), 0, 0.05, -0.02, -0.38, 0, 0);
  const board = new THREE.MeshStandardMaterial({ color: 0xe6e2d8, roughness: 0.7 });
  for (const s of [-1, 1]) {
    const leaf = new THREE.Group();
    leaf.rotation.z = s * -0.09;
    book.add(leaf);
    put(leaf, box(0.205, 0.006, 0.29, board), s * 0.105, 0, 0);
    put(leaf, box(0.195, 0.016, 0.28, M.paper), s * 0.1, 0.011, 0);
    put(leaf, plane(0.19, 0.27, new THREE.MeshStandardMaterial({ map: s < 0 ? left : right, roughness: 0.85 })), s * 0.1, 0.0195, 0, -Math.PI / 2, 0, 0);
  }
  hall.add({
    id: 'hello-world', object: group, pos: [6.48, 2.53], rot: -2.53,
    title: 'hello, world', date: 'Opening pages of a 1978 programming manual (facsimile)',
    provenance: 'Lent by the Atrium, which keeps the stone version',
    short: 'The first program almost every engineer wrote: two words printed to the screen, to prove that everything worked.',
    long: [
      'The tradition began in Bell Labs tutorials written by Brian Kernighan in the early 1970s. It was fixed in place by the 1978 book <em>The C Programming Language</em>, by Kernighan and Dennis Ritchie, whose first example printed <code>hello, world</code>: lower case, with a comma.',
      'For half a century, learning any new language began the same way. If the greeting appeared, the tools were installed, the files were in the right place and the machine was listening. Engineers with thirty years of experience still wrote it first, out of habit and out of caution.',
      'Collections of the program in hundreds of languages were among the first comparative studies of the field. The Atrium holds the museum\'s own, carved in stone.',
    ],
  });
}
