// HALL X: Habitat of the Engineer (desks, interviews, the fuel of code)
import * as THREE from 'three';
import { M, screenMat } from '../world/materials.js';
import { put, box, cyl, sph, plane, block, plinth, caseOnPlinth, rbox, framedPanel, lcd, keyboard, mouse, mug, can, stickyNote, paperStack, torus, limb, book } from '../world/props.js';
import { canvasTexture, FONT, textTexture, drawWrapped, screenTexture, rng } from '../world/textures.js';

export function build(hall) {
  cubicle(hall);
  whiteboard(hall);
  coffee(hall);
  uniform(hall);
  laptop(hall);
  titles(hall);
  pingPong(hall);
  pizza(hall);
  videoCall(hall);
}

function chair() {
  const c = new THREE.Group();
  const fab = new THREE.MeshStandardMaterial({ color: 0x24272d, roughness: 0.9 });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    put(c, box(0.3, 0.03, 0.04, M.darkMetal), Math.cos(a) * 0.15, 0.06, Math.sin(a) * 0.15, 0, -a, 0);
    put(c, sph(0.025, M.blackPlastic, 8, 6), Math.cos(a) * 0.29, 0.025, Math.sin(a) * 0.29);
  }
  put(c, cyl(0.025, 0.025, 0.36, M.steel, 10), 0, 0.25, 0);
  put(c, rbox(0.48, 0.08, 0.46, 0.03, fab), 0, 0.47, 0);
  put(c, rbox(0.44, 0.55, 0.07, 0.03, fab), 0, 0.82, -0.22, -0.1, 0, 0);
  for (const s of [-1, 1]) put(c, box(0.04, 0.03, 0.28, M.blackPlastic), s * 0.25, 0.66, -0.02);
  return c;
}

// ---- The workstation diorama ------------------------------------------------------------
function cubicle(hall) {
  const o = new THREE.Group();
  const fabric = new THREE.MeshStandardMaterial({ color: 0x6e7887, roughness: 1 });
  const trim = new THREE.MeshStandardMaterial({ color: 0xb9bcc1, roughness: 0.5 });
  const W = 2.6, D = 2.0, H = 1.55;
  block(o, W, H, 0.06, fabric, 0, 0, -D / 2);
  block(o, 0.06, H, D, fabric, -W / 2, 0, 0);
  block(o, 0.06, H, D * 0.6, fabric, W / 2, 0, -D * 0.2);
  block(o, W + 0.06, 0.03, 0.08, trim, 0, H, -D / 2);
  block(o, 0.08, 0.03, D, trim, -W / 2, H, 0);
  block(o, 0.08, 0.03, D * 0.6, trim, W / 2, H, -D * 0.2);
  // desk
  const top = new THREE.MeshStandardMaterial({ color: 0xd8cdb8, roughness: 0.6 });
  block(o, W - 0.1, 0.03, 0.75, top, 0, 0.705, -D / 2 + 0.42);
  block(o, 0.7, 0.03, .905, top, -W / 2 + 0.4, 0.705, .2475);
  block(o, 0.45, 0.68, 0.6, trim, W / 2 - 0.3, 0.02, -D / 2 + 0.38);
  // monitors with code and chat
  const code = screenTexture([
    [['def ', '#cc7832'], ['process_orders', '#ffc66d'], ['(orders):', '#a9b7c6']],
    [['    # TODO: this is O(n^2), fix before launch', '#808080']],
    [['    for ', '#cc7832'], ['o ', '#a9b7c6'], ['in ', '#cc7832'], ['orders:', '#a9b7c6']],
    [['        for ', '#cc7832'], ['p ', '#a9b7c6'], ['in ', '#cc7832'], ['orders:', '#a9b7c6']],
    [['            if ', '#cc7832'], ['o.id == p.parent_id:', '#a9b7c6']],
    [['                o.children.append(p)', '#a9b7c6']],
    [['    return ', '#cc7832'], ['orders', '#a9b7c6']],
  ], { w: 1024, h: 600, size: 30, bg: '#1e1f24', fg: '#a9b7c6', scan: false });
  // Replay the interruption in the curator’s notes. Redraw only on a new message.
  const messages = [
    ['PM', 'quick question'], ['PM', 'is this a 1 or a 2 pointer?'],
    ['ops-bot', 'Build #4127 failed'], ['lead', 'can someone look at prod'],
    ['you', 'on it'], ['lead', 'ty'],
  ];
  let visible = messages.length;
  const drawChat = (g, w, h) => {
    g.fillStyle = '#1a1d21'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#2b2f36'; g.fillRect(0, 0, 220, h);
    g.fillStyle = '#c9ccd3'; g.font = `24px ${FONT.sans}`;
    ['# general', '# dev', '# incidents', '# random', '# deploys'].forEach((c, i) => g.fillText(c, 20, 60 + i * 44));
    messages.slice(0, visible).forEach(([who, text], i) => {
      g.fillStyle = who === 'ops-bot' ? '#ff9475' : who === 'you' ? '#71deff' : '#ffe2a2';
      g.font = '600 26px ' + FONT.sans;
      g.fillText(who, 250, 53+i*91);
      g.fillStyle = '#e0ebee';
      g.font = '29px ' + FONT.sans;
      g.fillText(text, 250, 91+i*91);
    });
  };
  const chat = canvasTexture(1024, 600, drawChat, { live: true });
  put(o, lcd({ tex: code, w: 0.58, h: 0.34 }), -0.32, 0.735, -D / 2 + 0.2, 0, 0.12, 0);
  put(o, lcd({ tex: chat, w: 0.58, h: 0.34 }), 0.36, 0.735, -D / 2 + 0.2, 0, -0.12, 0);
  put(o, keyboard({ w: 0.44, d: 0.14, caseMat: M.blackPlastic, keyMat: M.greyPlastic, tilt: 0.03 }), 0, 0.735, -D / 2 + 0.6);
  put(o, mouse(M.blackPlastic), 0.32, 0.735, -D / 2 + 0.62);
  // the fossil record of a long day
  put(o, mug(M.whitePlastic, 'WORLD\'S OKAYEST DEV'), -0.55, 0.735, -D / 2 + 0.55);
  put(o, mug(M.red), -0.78, 0.735, -D / 2 + 0.35);
  put(o, mug(M.blue), 0.7, 0.735, -D / 2 + 0.5);
  for (const [x, z, c, tip] of [[0.85, -D / 2 + 0.3, 0x1a7f3c, 0], [0.95, -D / 2 + 0.38, 0x2a4fb0, 0], [-W / 2 + 0.55, 0.3, 0x1a7f3c, 1]]) {
    const cn = put(o, can(c), x, 0.735, z);
    if (tip) { cn.rotation.z = Math.PI / 2; cn.position.y = 0.77; }
  }
  // sticky notes on the monitor bezel and partition
  const notes = [['DON\'T DEPLOY FRIDAY', '#ffe66b'], ['pw: hunter2', '#ff9ecb'], ['call dentist', '#8fd3ff'], ['standup 9:30', '#b6f29a']];
  notes.forEach(([t, c], i) => put(o, stickyNote(t, c, 0.075, 0.9), -0.62 + i * 0.13 + (i > 1 ? 0.77 : 0), 1.266, -D / 2 + 0.25, 0, i > 1 ? -0.12 : 0.12, (i - 1.5) * 0.08));
  for (let i = 0; i < 6; i++) put(o, stickyNote(['ideas', 'TODO', 'fix later', '???', 'ask Dave', 'v2'][i], ['#ffe66b', '#ffc27a', '#ffe66b', '#ff9ecb', '#8fd3ff', '#b6f29a'][i], 0.09), -0.9 + (i % 3) * 0.13, 1.2 - ((i / 3) | 0) * 0.12, -D / 2 + 0.035, 0, 0, (i - 2) * 0.05);
  // headphones
  const hp = new THREE.Group();
  put(hp, torus(0.085, 0.012, M.blackPlastic, 8, 24, Math.PI), 0, 0.09, 0);
  for (const s of [-1, 1]) put(hp, cyl(0.045, 0.045, 0.035, M.blackPlastic, 20), s * 0.085, 0.03, 0, 0, 0, Math.PI / 2);
  put(o, hp, -W / 2 + 0.4, 0.735, -0.1, Math.PI / 2, 0, 0.3);
  // tiny desk duck, cactus, papers
  const duck = new THREE.Group();
  put(duck, sph(0.03, M.rubberYellow, 12, 10), 0, 0.025, 0).scale.set(1.2, 0.8, 1);
  put(duck, sph(0.02, M.rubberYellow, 12, 10), 0.02, 0.055, 0);
  put(duck, sph(0.01, M.orange, 8, 6), 0.04, 0.054, 0).scale.set(1.4, 0.5, 1);
  put(o, duck, 0.6, 0.735, -D / 2 + 0.25, 0, -2.2, 0);
  put(o, cyl(0.04, 0.035, 0.06, new THREE.MeshStandardMaterial({ color: 0xb05a3a }), 12), -1.05, 0.765, -D / 2 + 0.2);
  put(o, cyl(0.022, 0.022, 0.08, new THREE.MeshStandardMaterial({ color: 0x5f8a4a, roughness: 0.7 }), 10), -1.05, 0.83, -D / 2 + 0.2);
  put(o, paperStack(0.21, 0.29, 0.05), -W / 2 + 0.4, 0.735, 0.4, 0, 0.3, 0);
  for (let i = 0; i < 3; i++) put(o, book(0.17, 0.24, 0.04, [0x2b3a5c, 0xb04a2a, 0x3a5a40][i], ['Clean Code', 'Learn Rust in 24 Hours', 'Design Patterns'][i]), -W / 2 + 0.2, 0.735 + 0.12, 0.3 + i * 0.045, 0, Math.PI / 2, Math.PI / 2);
  const seat = put(o, chair(), 0.1, 0, -D / 2 + 1.05, 0, Math.PI + 0.3, 0);
  hall.add({
    seating: { object: seat, width: .59, depth: .57, height: 1.1, yaw: Math.PI-.18, pitch: -.26, title: 'Sit at the desk' },
    merge: true,
    update(t, dt, ex, { player }) {
      const n = player.reduceMotion ? messages.length : Math.min(messages.length, 1 + Math.floor(t%16 / 1.75));
      if (visible === n) return;
      visible = n;
      drawChat(chat.image.getContext('2d'), chat.image.width, chat.image.height);
      chat.needsUpdate = true;
    },
    id: 'cubicle', object: o, pos: [0, -3.14], collide: [2.7, 2.1],
    placard: { x: 1.75, z: 1.2 },
    title: 'The Workstation', date: 'Habitat diorama, c. 2016 CE',
    provenance: 'Reconstructed from 212 excavated desks',
    short: 'Where the code was written: two screens, one chair, several mugs, and a geological record of sticky notes.',
    long: [
      'This diorama reconstructs the typical habitat of a mid-period software engineer, assembled from the contents of over two hundred excavated desks. Every object is statistically representative.',
      'Note the two monitors: one for code, one for the chat program through which colleagues interrupted, asking whether a task was "a 1 or a 2 pointer". Note the cold coffee, the energy drinks (one fallen), the headphones, worn to signal that the wearer must not be disturbed. Note the rubber duck (see Hall IV) and the sticky note bearing a password, an ancient security practice universally condemned and universally observed.',
      'The comment on the left screen, <code># TODO: this is O(n^2), fix before launch</code>, survives in the excavated source code. The launch happened. The fix did not.',
      'NOTE: Many engineers, especially after 2020, worked from home. Their habitats were similar, with the addition of a cat walking across the keyboard.',
    ],
  });
}

// ---- Interview whiteboard ----------------------------------------------------------------
function whiteboard(hall) {
  const o = new THREE.Group();
  const tex = canvasTexture(1600, 1000, (g, w, h) => {
    g.fillStyle = '#fbfbf8'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#1f3f8f'; g.fillStyle = '#1f3f8f'; g.lineWidth = 6; g.lineCap = 'round';
    g.font = `52px ${FONT.hand}`;
    g.fillText('Invert a binary tree.', 50, 80);
    const node = (x, y, t) => { g.beginPath(); g.arc(x, y, 40, 0, Math.PI * 2); g.stroke(); g.fillText(t, x - 14, y + 18); };
    const edge = (a, b) => { g.beginPath(); g.moveTo(a[0], a[1] + 40); g.lineTo(b[0], b[1] - 40); g.stroke(); };
    const T = [[330, 200, '4'], [190, 360, '2'], [470, 360, '7'], [110, 520, '1'], [270, 520, '3'], [400, 520, '6'], [550, 520, '9']];
    edge(T[0], T[1]); edge(T[0], T[2]); edge(T[1], T[3]); edge(T[1], T[4]); edge(T[2], T[5]); edge(T[2], T[6]);
    T.forEach(([x, y, t]) => node(x, y, t));
    g.font = `40px ${FONT.hand}`;
    g.fillText('O(n)? O(log n)??', 120, 650);
    g.strokeStyle = '#b3261e'; g.fillStyle = '#b3261e';
    g.font = `38px ${FONT.mono}`;
    ['def invert(node):', '  if not node: return', '  node.left, node.right = \\', '    invert(node.right), invert(node.left)', '  return node'].forEach((l, i) => g.fillText(l, 720, 200 + i * 58));
    g.fillStyle = '#222'; g.font = `38px ${FONT.mono}`;
    ['for i in range(1, 101):', '  print("FizzBuzz" if i % 15 == 0', '    else "Fizz" if i % 3 == 0', '    else "Buzz" if i % 5 == 0', '    else i)'].forEach((l, i) => g.fillText(l, 720, 560 + i * 58));
    g.fillStyle = '#2b8a3e'; g.font = `44px ${FONT.hand}`; g.fillText('"Great! Now can you do it', 80, 820); g.fillText('without recursion?"', 120, 880);
  });
  const frame = new THREE.MeshStandardMaterial({ color: 0xc8ccd2, roughness: 0.3, metalness: 0.6 });
  const board = new THREE.Group();
  put(board, box(1.84, 1.18, 0.04, frame), 0, 0, 0);
  put(board, plane(1.78, 1.12, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.25 })), 0, 0, 0.021);
  board.position.y = 1.35;
  o.add(board);
  for (const s of [-1, 1]) {
    put(o, box(0.04, 1.9, 0.04, frame), s * 0.95, 0.95, 0);
    put(o, box(0.06, 0.04, 0.6, frame), s * 0.95, 0.05, 0);
    for (const z of [-0.28, 0.28]) put(o, sph(0.03, M.blackPlastic, 8, 6), s * 0.95, 0.03, z);
  }
  put(o, box(0.8, 0.03, 0.08, frame), 0, 0.76, 0.05);
  for (const [x, c] of [[-0.2, 0x1f3f8f], [0, 0xb3261e], [0.2, 0x222222]]) put(o, cyl(0.012, 0.012, 0.13, new THREE.MeshStandardMaterial({ color: c }), 10), x, 0.785, 0.05, 0, 0, Math.PI / 2);
  hall.add({
    id: 'interview', object: o, pos: [-4.96, 0.5], rot: 1.32,
    title: 'The Whiteboard Interview', date: 'Hiring ritual, c. 1995 – 2030 CE',
    provenance: 'Whiteboard from an interview room, not erased',
    short: 'To join the profession, candidates solved puzzles in marker pen while strangers watched.',
    long: [
      'Engineers were hired through a peculiar ordeal. Candidates stood at a whiteboard and solved algorithm puzzles by hand, without a computer, explaining their thinking aloud while interviewers took notes. Few would ever face such puzzles in the actual job.',
      'The board preserves two classics. <em>Invert a binary tree</em> became infamous in 2015 when a celebrated author of widely used software remarked publicly that he had been rejected for failing to do it at a whiteboard. <em>FizzBuzz</em>, a simple counting exercise, was used to filter out applicants who could not program at all, and filtered out a surprising number.',
      'Candidates prepared for months, working through hundreds of practice problems. A whole industry of books and websites served them. The interviewers, by most accounts, had to look up the answers too.',
    ],
    action: 'Try FizzBuzz', widget: fizzWidget,
  });
}

function fizzWidget(el, ctx) {
  el.innerHTML = '<h3>Your interview question</h3><p class="small">Print the numbers 1 to N. For multiples of 3 print "Fizz", for multiples of 5 print "Buzz", for both print "FizzBuzz".</p><input id="fz-n" aria-label="Count up to" type="number" min="1" max="300" value="30" /><button id="fz-go">Run</button><div class="fb" id="fz-out"></div>';
  const out = el.querySelector('#fz-out');
  el.querySelector('#fz-go').addEventListener('click', () => {
    const n = Math.max(1, Math.min(300, Number(el.querySelector('#fz-n').value) || 30));
    const lines = [];
    for (let i = 1; i <= n; i++) lines.push(i % 15 === 0 ? 'FizzBuzz' : i % 3 === 0 ? 'Fizz' : i % 5 === 0 ? 'Buzz' : String(i));
    out.textContent = lines.join('\n') + '\n\nInterviewer: "Great. Now can you make it scale to a billion users?"';
    ctx.audio.play('success');
  });
}

// ---- The fuel -----------------------------------------------------------------------------
function coffee(hall) {
  const o = plinth(0.8, 0.6, 0.9);
  const m = new THREE.Group();
  m.position.y = 0.9;
  o.add(m);
  block(m, 0.42, 0.42, 0.36, M.steel, 0, 0, -0.04);
  block(m, 0.42, 0.04, 0.38, M.darkMetal, 0, 0.42, -0.04);
  put(m, box(0.3, 0.06, 0.01, M.blackPlastic), 0, 0.33, 0.141);
  for (let i = 0; i < 3; i++) put(m, cyl(0.012, 0.012, 0.01, i === 1 ? M.red : M.whitePlastic, 12), -0.08 + i * 0.08, 0.33, 0.148, Math.PI / 2);
  block(m, 0.3, 0.03, 0.12, M.darkMetal, 0, 0.0, 0.16);
  put(m, cyl(0.04, 0.035, 0.05, M.steel, 16), 0, 0.2, 0.18);
  put(m, box(0.03, 0.02, 0.16, M.blackPlastic), 0, 0.2, 0.27);
  put(m, mug(M.whitePlastic, '</>'), 0, 0.03, 0.17);
  // a tower of used cups
  for (let i = 0; i < 5; i++) put(o, cyl(0.035, 0.03, 0.09, new THREE.MeshStandardMaterial({ color: 0xf2eee2, roughness: 0.8 }), 14, true), 0.3, 0.9 + i * 0.03, -0.15);
  hall.add({
    id: 'coffee', object: o, pos: [4.85, 0.62], rot: -1.32,
    placard: { left: true },
    title: 'The Fuel', date: 'Espresso machine, office kitchen, c. 2014 CE',
    provenance: 'Seized from a break room after nine years of continuous service',
    short: 'Every excavated engineering floor has one. Analysis of the residue suggests it ran almost without pause.',
    long: [
      'Coffee was so central to the profession that historians treat it as a raw material. A remark made about mathematicians, that they were devices for turning coffee into theorems, was cheerfully adopted by programmers about code.',
      'Offices competed for engineers partly by the quality of their coffee machines, alongside free snacks, table tennis and beanbags. The machine on display, from a mid-sized company, is estimated to have brewed over 200,000 cups before it was retired.',
      'Late in the era, a great deal of software was also written on tea, energy drinks and, in some regions, a fermented beverage called kombucha. The curators have chosen not to display the kombucha.',
    ],
  });
}

// ---- The uniform ---------------------------------------------------------------------------
function uniform(hall) {
  const o = plinth(0.6, 0.6, 0.35);
  const hoodie = new THREE.MeshStandardMaterial({ color: 0x3a3f4a, roughness: 1 });
  const g = new THREE.Group();
  g.position.y = 0.35;
  o.add(g);
  put(g, cyl(0.02, 0.02, 0.6, M.darkMetal, 8), 0, 0.3, 0);
  put(g, cyl(0.15, 0.15, 0.02, M.darkMetal, 20), 0, 0.01, 0);
  const torso = limb(g, [0, 0.72, 0], [0, 1.12, 0], 0.17, hoodie, 16);
  torso.scale.set(1.15, 1, 0.75);
  limb(g, [-0.19, 1.16, 0], [0.19, 1.16, 0], 0.08, hoodie, 12);
  for (const s of [-1, 1]) { limb(g, [s * 0.22, 1.13, 0], [s * 0.27, 0.86, 0.02], 0.07, hoodie, 10); limb(g, [s * 0.27, 0.86, 0.02], [s * 0.24, 0.64, 0.08], 0.062, hoodie, 10); }
  const hood = put(g, new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.6), hoodie), 0, 1.2, -0.08, -1.2, 0, 0);
  // pocket and drawstrings
  put(g, box(0.24, 0.1, 0.02, new THREE.MeshStandardMaterial({ color: 0x343844, roughness: 1 })), 0, 0.8, 0.12);
  for (const s of [-1, 1]) put(g, cyl(0.004, 0.004, 0.18, M.whitePlastic, 4), s * 0.04, 1.1, 0.13);
  // neck form and headphones
  put(g, cyl(0.05, 0.06, 0.12, M.plinth, 12), 0, 1.25, 0);
  put(g, sph(0.1, M.plinth, 20, 14), 0, 1.38, 0).scale.set(0.9, 1.1, 1);
  put(g, torus(0.11, 0.014, M.blackPlastic, 8, 24, Math.PI), 0, 1.4, 0, 0, Math.PI / 2, 0);
  for (const s of [-1, 1]) put(g, cyl(0.05, 0.05, 0.04, M.blackPlastic, 20), s * 0.11, 1.36, 0, 0, 0, Math.PI / 2);
  // lanyard with badge
  put(g, torus(0.12, 0.004, M.blue, 4, 20, Math.PI), 0, 1.18, 0.08, Math.PI, 0, 0);
  const badge = textTexture('VISITOR?\nno: ENGINEER', { w: 256, h: 160, size: 28, color: '#222', font: FONT.sans, weight: '700', bg: '#f4f4f0' });
  put(g, plane(0.07, 0.045, new THREE.MeshStandardMaterial({ map: badge })), 0, 1.04, 0.14);
  hall.add({
    id: 'uniform', object: o, pos: [-5.5, -5.83], rot: 0.91,
    title: 'The Uniform', date: 'Hooded sweatshirt, headphones and badge, c. 2012 CE',
    provenance: 'Dress form; garments assembled from three cities',
    short: 'Engineers had no official dress. Nonetheless, they all wore this.',
    long: [
      'Software engineering prided itself on having no dress code, and as a result developed one of the most recognisable uniforms of the period: the hooded sweatshirt, worn with jeans, sneakers and large noise-cancelling headphones.',
      'The hood signalled informality and, when raised, deep concentration. The headphones served as a <em>do not disturb</em> sign in open-plan offices, a workplace design that put engineers in large shared rooms and was widely studied for its effect on concentration.',
      'The badge, worn on a lanyard, opened doors and was frequently left at home. Engineers who forgot theirs were escorted to their own desks as visitors.',
    ],
  });
}

// ---- The laptop -------------------------------------------------------------------------
function laptop(hall) {
  const { group, top } = caseOnPlinth(0.7, 0.55, 1.0, 0.4);
  const alu = new THREE.MeshStandardMaterial({ color: 0x9a9da3, roughness: 0.3, metalness: 0.8 });
  const L = new THREE.Group();
  put(L, rbox(0.34, 0.012, 0.23, 0.006, alu), 0, 0.006, 0);
  put(L, box(0.3, 0.002, 0.1, M.blackPlastic), 0, 0.013, -0.03);
  const lid = new THREE.Group();
  lid.position.set(0, 0.012, -0.115);
  lid.rotation.x = -1.95;
  put(lid, rbox(0.34, 0.008, 0.23, 0.004, alu), 0, 0, 0.115);
  // stickers on the lid's outer face
  const r = rng(23);
  const stickers = ['</>', '{ }', 'λ', 'git', '404', 'sudo', '#!', 'NaN', '∞', 'Δ', 'NULL', '1337', '☕', 'rm -rf', '🐧'];
  const cols = ['#e5534b', '#5b8fd9', '#3fa76a', '#d9a72e', '#8f7fd6', '#222', '#f2f2f2', '#e07b39', '#2fb5c9'];
  stickers.forEach((s, i) => {
    const bg = cols[i % cols.length];
    const tex = canvasTexture(128, 128, (g, w, h) => {
      g.fillStyle = bg;
      if (i % 3 === 0) { g.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; g.lineTo(w / 2 + Math.cos(a) * 60, h / 2 + Math.sin(a) * 60); } g.fill(); }
      else if (i % 3 === 1) { g.beginPath(); g.arc(w / 2, h / 2, 60, 0, Math.PI * 2); g.fill(); }
      else { g.beginPath(); g.roundRect(6, 24, w - 12, h - 48, 14); g.fill(); }
      g.fillStyle = bg === '#f2f2f2' ? '#222' : '#fff'; g.font = `700 ${s.length > 4 ? 26 : 40}px ${FONT.mono}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, w / 2, h / 2 + 2);
    });
    const sz = 0.045 + r() * 0.02;
    put(lid, plane(sz, sz, new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.5 })), -0.14 + r() * 0.28, 0.0045, 0.025 + r() * 0.18, -Math.PI / 2, 0, r() * 2);
  });
  L.add(lid);
  put(top, L, 0, 0.03, 0.02, 0, Math.PI + 0.4, 0);
  put(top, box(0.2, 0.03, 0.14, M.darkWood), 0, 0.015, 0.02);
  hall.add({
    id: 'laptop', object: group, pos: [5.5, -6.72], rot: -0.82,
    title: 'The Sticker Shield', date: 'Laptop with stickers, c. 2018 CE',
    provenance: 'Lid presented outward, as its owner intended',
    short: 'Engineers covered their laptop lids in stickers: languages, tools, conferences, jokes. It was a coat of arms.',
    long: [
      'In the later period most engineers worked on laptops, identical aluminium slabs issued by their employers. To tell them apart, and to declare allegiances, they covered the lids in stickers collected at conferences, meet-ups and open-source projects.',
      'A lid was read like heraldry: which languages its owner used, which tools they favoured, which events they had attended, which jokes they found funny. A penguin indicated loyalty to Linux; a lambda, a taste for functional programming; <code>rm -rf</code>, a certain recklessness.',
      'When a laptop was returned at the end of a job, the stickers had to be scraped off. Some engineers kept the lids instead.',
    ],
  });
}

// ---- Titles of the guild --------------------------------------------------------------------
function titles(hall) {
  const items = [
    ['Computer', '1940s · a person who computed'], ['Programmer', '1950s'], ['Systems Analyst', '1960s'], ['Software Engineer', '1968 →'],
    ['Webmaster', '1990s'], ['Senior Software Engineer', '2000s'], ['Full-Stack Developer', '2010s'], ['DevOps Engineer', '2010s'],
    ['Site Reliability Engineer', '2010s'], ['Staff Engineer', '2010s'], ['Rockstar Ninja Developer', 'job adverts only'], ['10x Engineer', 'unconfirmed sightings'],
  ];
  const o = new THREE.Group();
  items.forEach(([t, s], i) => {
    const c = i % 4, rr = (i / 4) | 0;
    const tex = canvasTexture(640, 200, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, w, h);
      gr.addColorStop(0, '#d8b45a'); gr.addColorStop(0.5, '#f0d48a'); gr.addColorStop(1, '#b38a33');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(80,55,10,0.6)'; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20);
      g.fillStyle = '#3d2a08'; g.textAlign = 'center';
      g.font = `600 ${t.length > 20 ? 40 : 50}px ${FONT.serif}`; g.fillText(t, w / 2, 98);
      g.font = `italic 30px ${FONT.serif}`; g.fillText(s, w / 2, 152);
    });
    put(o, box(1.2, 0.375, 0.02, new THREE.MeshStandardMaterial({ map: tex, metalness: 0.7, roughness: 0.35 })), (c - 1.5) * 1.35, 2.9 - rr * 0.55, 0.012);
  });
  hall.add({
    id: 'titles', object: o, pos: [0, -8.84], wall: true, collide: false,
    placard: { wall: true, x: 3.4, y: 1.25, z: 0.03 },
    title: 'Titles of the Guild', date: 'Job titles, 1940s – 2031 CE',
    provenance: 'Brass name plates from office doors and email signatures',
    short: 'The profession renamed itself every decade. The original "computers" were people.',
    long: [
      'The first <em>computers</em> were not machines but people, very often women, employed to perform calculations by hand. When electronic machines took over the arithmetic, the word moved to the machines, and the people who instructed them became <em>programmers</em>.',
      'Titles multiplied as the field grew: analysts and engineers, webmasters and full-stack developers, reliability engineers and staff engineers. Each new title marked a new specialty, a new layer of the stack, or a recruiter in need of attention.',
      'The last two plates record titles found only in job advertisements. The museum has been unable to verify the existence of either.',
    ],
  });
}

// ---- The ping-pong table ------------------------------------------------------------
function pingPong(hall) {
  const o = new THREE.Group();
  const L = 2.74, Wd = 1.525, Ht = 0.76, T = 0.025;
  const top = canvasTexture(2048, 1140, (c, w, h) => {
    c.fillStyle = '#1d4a6b'; c.fillRect(0, 0, w, h);
    const r = rng(21);
    for (let i = 0; i < 6000; i++) { c.fillStyle = `rgba(255,255,255,${r() * 0.025})`; c.fillRect(r() * w, r() * h, 3, 3); }
    c.strokeStyle = '#f2f2ee'; c.lineWidth = 15; c.strokeRect(7, 7, w - 14, h - 14);
    c.lineWidth = 3; c.beginPath(); c.moveTo(0, h / 2); c.lineTo(w, h / 2); c.stroke();
    // scuffs where the serves landed
    for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(255,255,255,0.04)'; c.beginPath(); c.arc(w * (0.15 + r() * 0.7), h * (0.2 + r() * 0.6), 8 + r() * 30, 0, 7); c.fill(); }
  });
  put(o, box(L, T, Wd, new THREE.MeshStandardMaterial({ map: top, roughness: 0.55 })), 0, Ht - T / 2, 0);
  for (const s of [-1, 1]) {
    put(o, box(L - 0.3, 0.07, 0.04, M.darkMetal), 0, Ht - T - 0.035, s * (Wd / 2 - 0.12));
    for (const x of [-1, 1]) {
      put(o, box(0.05, Ht - T - 0.02, 0.05, M.darkMetal), x * (L / 2 - 0.3), (Ht - T) / 2, s * (Wd / 2 - 0.12));
      put(o, cyl(0.035, 0.035, 0.03, M.black, 14), x * (L / 2 - 0.3), 0.025, s * (Wd / 2 - 0.12), Math.PI / 2, 0, 0);
    }
  }
  put(o, box(0.06, 0.06, Wd - 0.2, M.darkMetal), 0, Ht - T - 0.03, 0);
  // the net: 15.25 cm high, overhanging the sides
  const net = canvasTexture(512, 64, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.strokeStyle = 'rgba(20,20,22,0.85)'; c.lineWidth = 1.5;
    for (let x = 0; x <= w; x += 6) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    for (let y = 0; y <= h; y += 6) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    c.fillStyle = '#f2f2ee'; c.fillRect(0, 0, w, 7);
  });
  put(o, plane(Wd + 0.3, 0.1525, new THREE.MeshStandardMaterial({ map: net, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, roughness: 0.8 })), 0, Ht + 0.076, 0, 0, Math.PI / 2, 0);
  for (const s of [-1, 1]) {
    put(o, cyl(0.009, 0.009, 0.17, M.darkMetal, 8), 0, Ht + 0.08, s * (Wd / 2 + 0.15));
    put(o, box(0.05, 0.03, 0.09, M.darkMetal), 0, Ht + 0.01, s * (Wd / 2 + 0.11));
  }
  const rubber = [new THREE.MeshStandardMaterial({ color: 0xb8231d, roughness: 0.75 }), new THREE.MeshStandardMaterial({ color: 0x1a1a1c, roughness: 0.75 })];
  [[-0.95, 0.22, 0.4], [0.85, -0.3, 2.6]].forEach(([x, z, a], i) => {
    const p = new THREE.Group();
    p.position.set(x, Ht + 0.008, z);
    p.rotation.y = a;
    o.add(p);
    const blade = put(p, cyl(0.075, 0.075, 0.012, rubber[i], 28), 0, 0, 0); blade.scale.set(1, 1, 1.12);
    put(p, box(0.1, 0.02, 0.028, M.wood), 0.12, 0.002, 0);
  });
  put(o, sph(0.02, M.whitePlastic, 16, 12), 0.3, Ht + 0.02, 0.45);
  hall.add({
    id: 'ping-pong', object: o, pos: [5.48, -3.1], rot: -Math.PI / 2,
    title: 'The Ping-Pong Table', date: 'Workplace amenity, c. 2000 – 2022 CE',
    provenance: 'Recovered from a start-up office, the net still taut',
    short: 'Technology companies competed for engineers with free food, beanbags and table tennis. Many engineers swear that the real architecture decisions were made here.',
    long: [
      'In the boom years, technology firms lured engineers with perks: free meals, games rooms, nap pods and above all the ping-pong table, which became a symbol of the industry\'s picture of itself as young, playful and generous.',
      'Economists noticed that sales of ping-pong tables to technology companies rose and fell with the sector\'s fortunes, and in 2016 a newspaper reported a slump in table sales as a sign that the boom was cooling. When hiring slowed, the tables were quietly sold.',
      'Engineers did play, often while their code was building. Many credit the table with friendships, ideas and at least one repetitive strain injury.',
    ],
  });
}

// ---- Hackathon remains --------------------------------------------------------------
function pizza(hall) {
  const o = plinth(0.82, 0.62, 0.8);
  const t = new THREE.Group();
  t.position.y = 0.8;
  o.add(t);
  const card = new THREE.MeshStandardMaterial({ color: 0xb48a5a, roughness: 0.9 });
  const inside = canvasTexture(512, 512, (c, w, h) => {
    c.fillStyle = '#c9a476'; c.fillRect(0, 0, w, h);
    const r = rng(48);
    for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(120,70,20,${0.08 + r() * 0.12})`; c.beginPath(); c.ellipse(w * (0.2 + r() * 0.6), h * (0.2 + r() * 0.6), 10 + r() * 40, 8 + r() * 28, r() * 3, 0, 7); c.fill(); }
  });
  const insideMat = new THREE.MeshStandardMaterial({ map: inside, roughness: 0.9 });
  const B = 0.4, bh = 0.045, cx = -0.12;
  for (let i = 0; i < 4; i++) put(t, box(B, bh, B, card), cx + (i % 2 ? 0.012 : -0.008), bh / 2 + i * bh, (i % 3) * 0.008, 0, (i % 2 ? 0.05 : -0.03), 0);
  // the top box, open, with one slice left
  const ob = new THREE.Group();
  ob.position.set(cx, 4 * bh, 0.01);
  ob.rotation.y = 0.04;
  t.add(ob);
  put(ob, box(B, 0.004, B, insideMat), 0, 0.002, 0);
  for (const s of [-1, 1]) {
    put(ob, box(B, bh, 0.005, card), 0, bh / 2, s * B / 2);
    put(ob, box(0.005, bh, B, card), s * B / 2, bh / 2, 0);
  }
  const lid = new THREE.Group();
  lid.position.set(0, bh, -B / 2);
  lid.rotation.x = -1.95;
  ob.add(lid);
  put(lid, box(B, 0.005, B, card), 0, 0, B / 2);
  put(lid, plane(B - 0.01, B - 0.01, insideMat), 0, -0.003, B / 2, Math.PI / 2, 0, 0);
  const cheese = new THREE.MeshStandardMaterial({ color: 0xe8b64c, roughness: 0.6 });
  const crust = new THREE.MeshStandardMaterial({ color: 0xb9773a, roughness: 0.8 });
  put(ob, new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.012, 12, 1, false, 0.4, Math.PI / 4), cheese), 0, 0.01, 0);
  put(ob, torus(0.17, 0.012, crust, 6, 12, Math.PI / 4), 0, 0.012, 0, Math.PI / 2, 0, -0.4 + Math.PI / 2 - Math.PI / 4);
  for (const [x, z, c] of [[0.24, -0.1, 0x1a7f3c], [0.3, 0.06, 0x2a5bd7], [0.2, 0.14, 0x1a1a1a]]) { const k = can(c); k.position.set(x, 0, z); t.add(k); }
  const tent = textTexture('HACK NIGHT · 48 h', { w: 768, h: 192, size: 60, weight: '700', color: '#ffffff', bg: '#d6395f' });
  const tm = new THREE.MeshStandardMaterial({ map: tent, roughness: 0.8 });
  for (const s of [1, -1]) put(t, plane(0.2, 0.05, tm), 0.25, 0.023, 0.24 + s * 0.012, s * -0.5, s < 0 ? Math.PI : 0, 0);
  hall.add({
    id: 'hackathon', object: o, pos: [6.56, 2.46], rot: -2.53,
    title: 'Hackathon Remains', date: 'Pizza boxes and cans, c. 2015 CE',
    provenance: 'Excavated at dawn. The last slice was untouched.',
    short: 'Teams gathered to build something from nothing in a day or two, fuelled by pizza and caffeine. One slice was always left.',
    long: [
      'A <em>hackathon</em> was a short, intense event, often a weekend, in which engineers formed small teams and built a working prototype of anything they liked. Companies held them to spark ideas; universities and cities held them for prizes and recruits.',
      'Sleep was optional and food was free. The menu was almost always pizza, eaten at keyboards, followed by drinks with more caffeine than flavour. The final demonstrations were often given on no sleep at all, of software that worked only as long as nobody clicked in the wrong place.',
      'Some well-known products began as hackathon projects. Most were abandoned on the Monday, along with the last slice.',
    ],
  });
}

// ---- The grid of faces --------------------------------------------------------------
function videoCall(hall) {
  const o = new THREE.Group();
  const W = 2.4, H = 1.4, y = 1.85;
  put(o, rbox(W + 0.07, H + 0.07, 0.05, 0.012, M.blackPlastic), 0, y, 0.025);
  const NAMES = ['Ana', 'Marcus', 'Wei', 'Sofia', 'Jonas', 'Amara', 'Lee', 'Fatima', 'Pat', 'Omar', 'Kenji', 'You'];
  const tex = canvasTexture(2048, 1196, (c, w, h) => {
    const r = rng(2020);
    c.fillStyle = '#16171a'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#c9ccd2'; c.font = `500 30px ${FONT.sans}`; c.textBaseline = 'middle';
    c.fillText('Weekly Sync (recurring)  ·  00:47:12', 34, 38);
    const gx = 34, gy = 76, tw = (w - 68 - 3 * 16) / 4, th = (h - 76 - 120 - 2 * 16) / 3;
    NAMES.forEach((name, i) => {
      const x = gx + (i % 4) * (tw + 16), yy = gy + ((i / 4) | 0) * (th + 16);
      const hue = (i * 47 + 20) % 360;
      if (i === 6) { // a virtual beach
        const g = c.createLinearGradient(0, yy, 0, yy + th);
        g.addColorStop(0, '#7cc6ec'); g.addColorStop(0.62, '#bfe6f5'); g.addColorStop(0.63, '#e9d29a'); g.addColorStop(1, '#d8bd7f');
        c.fillStyle = g;
      } else c.fillStyle = `hsl(${hue},18%,${26 + r() * 14}%)`;
      c.fillRect(x, yy, tw, th);
      if (i === 9) { // camera off
        c.fillStyle = '#26282d'; c.fillRect(x, yy, tw, th);
        c.fillStyle = '#5b6be0'; c.beginPath(); c.arc(x + tw / 2, yy + th / 2, 62, 0, 7); c.fill();
        c.fillStyle = '#fff'; c.font = `600 54px ${FONT.sans}`; c.textAlign = 'center'; c.fillText(name[0], x + tw / 2, yy + th / 2 + 2); c.textAlign = 'left';
      } else {
        // shelves, plants and doorways behind each person
        c.fillStyle = 'rgba(0,0,0,0.18)';
        if (i % 3 === 0) c.fillRect(x + tw * 0.1, yy + th * 0.25, tw * 0.3, 10);
        if (i % 4 === 1) c.fillRect(x + tw * 0.72, yy + th * 0.1, tw * 0.18, th * 0.6);
        c.fillStyle = `hsl(${(hue + 160) % 360},30%,${40 + r() * 20}%)`;
        c.beginPath(); c.ellipse(x + tw / 2, yy + th + 10, tw * 0.3, th * 0.36, 0, Math.PI, 0); c.fill();
        c.fillStyle = `hsl(${20 + r() * 20},${30 + r() * 25}%,${35 + r() * 35}%)`;
        c.beginPath(); c.arc(x + tw / 2, yy + th * 0.5, th * 0.17, 0, 7); c.fill();
        if (i === 4) { // a cat walks across the keyboard
          c.fillStyle = '#2b2522'; c.beginPath(); c.ellipse(x + tw * 0.36, yy + th * 0.86, tw * 0.2, th * 0.12, 0, 0, 7); c.fill();
          c.beginPath(); c.arc(x + tw * 0.2, yy + th * 0.74, th * 0.075, 0, 7); c.fill();
          for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + tw * 0.2 + s * 14, yy + th * 0.69); c.lineTo(x + tw * 0.2 + s * 22, yy + th * 0.62); c.lineTo(x + tw * 0.2 + s * 2, yy + th * 0.67); c.fill(); }
        }
      }
      if (i === 2) { c.strokeStyle = '#4ade80'; c.lineWidth = 6; c.strokeRect(x + 3, yy + 3, tw - 6, th - 6); }
      c.font = `500 26px ${FONT.sans}`;
      c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillRect(x + 10, yy + th - 46, c.measureText(name).width + 70, 36);
      c.fillStyle = '#fff'; c.fillText(name, x + 50, yy + th - 28);
      if ([1, 5, 8, 10, 11].includes(i)) { // muted
        c.strokeStyle = '#ff5a4f'; c.lineWidth = 4;
        c.strokeRect(x + 20, yy + th - 40, 12, 18);
        c.beginPath(); c.moveTo(x + 16, yy + th - 16); c.lineTo(x + 38, yy + th - 44); c.stroke();
      }
    });
    // the toolbar, and the sentence of the age
    c.fillStyle = '#0f1012'; c.fillRect(0, h - 110, w, 110);
    for (let k = 0; k < 5; k++) { c.fillStyle = '#2c2e33'; c.beginPath(); c.arc(w / 2 - 260 + k * 110, h - 55, 34, 0, 7); c.fill(); }
    c.fillStyle = '#e0453a'; c.beginPath(); c.roundRect(w - 230, h - 82, 180, 54, 27); c.fill();
    c.fillStyle = '#fff'; c.font = `600 28px ${FONT.sans}`; c.fillText('Leave', w - 175, h - 55);
    c.fillStyle = 'rgba(20,20,22,0.92)'; c.beginPath(); c.roundRect(w / 2 - 300, h - 210, 600, 72, 36); c.fill();
    c.fillStyle = '#fff'; c.font = `500 34px ${FONT.sans}`; c.textAlign = 'center'; c.fillText('You are muted. Press M to unmute.', w / 2, h - 174);
  });
  put(o, plane(W, H, screenMat(tex, 0.85)), 0, y, 0.052);
  hall.add({
    id: 'video-call', object: o, pos: [-7.84, -2.7], rot: Math.PI / 2, wall: true, collide: false,
    placard: { wall: true, x: 1.65, y: 1.3, z: 0.03 },
    title: 'The Grid of Faces', date: 'Video meeting, c. 2020 – 2031 CE',
    provenance: 'Screen recovered with the meeting still in progress',
    short: 'From 2020, much of the profession worked from home and met through a grid of small windows. The most-spoken sentence of the era was "You\'re on mute."',
    long: [
      'In 2020 a pandemic closed offices around the world, and software teams moved, almost overnight, into kitchens and spare rooms. Meetings, stand-ups, interviews and even farewell parties became grids of faces on a screen.',
      'The format grew its own manners. Cameras were on, or pointedly off. Backgrounds were tidied, blurred or replaced with a beach. Children, pets and delivery drivers appeared without warning. Everyone learned to say "you\'re on mute", and nearly everyone was told it.',
      'Many engineers never went back to the office. The distributed team, once a curiosity, became the habitat that this hall\'s cubicle had been for the generation before.',
    ],
  });
}
