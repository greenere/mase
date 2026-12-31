import { hallText, t, tr } from '../i18n/locale.js';
import { armillary } from '../world/landmarks.js';
import { greetings } from './activities.js';
// The Atrium of Origins: the statue, Note G, a Difference Engine fragment, and
// the museum's welcome texts.
import * as THREE from 'three';
import { strip } from '../world/strips.js';
import { M, glow } from '../world/materials.js';
import { plant, put, box, cyl, plane, block, figure, crt, keyboard, mug, rbox, framedPanel, contactShadow, label, bench } from '../world/props.js';
import { bridgeLift } from '../world/decks.js';
import { views } from '../photo.js';
import { ngon, obb } from '../world/geom.js';
import { canvasTexture, localizedTexture, signTexture, FONT, drawWrapped, carvedTexture, textTexture, screenTexture } from '../world/textures.js';

export function build(hall, ctx) {
  const g = hall.group;

  // ---- Title in light above the gate to the Ring ----------------------------------
  const titleW = 8.05, titleH = 1.89;
  const title = signTexture(2400, 420, titleW / titleH, (c, w) => {
    c.textAlign = 'center';
    c.fillStyle = '#eef8ff';
    c.font = `500 138px ${FONT.title}`;
    c.letterSpacing = '12px';
    c.fillText(tr('MUSEUM OF ANCIENT'), w / 2, 150);
    c.fillText(tr('SOFTWARE ENGINEERING'), w / 2, 310, w - 80);
    c.font = `500 46px ${FONT.display}`;
    c.letterSpacing = '10px';
    c.fillStyle = '#8fd8ff';
    c.fillText(tr('ORBITAL ARCHIVE · THE HUMAN ERA OF CODE · 1843 – c. 2031 CE'), w / 2, 400, w - 100);
  });
  const tm = new THREE.MeshBasicMaterial({ map: title, transparent: true, depthWrite: false, color: new THREE.Color(1, .98, .94) });
  put(g, plane(titleW, titleH, tm), 0, 6.64, -10.18);

  // Brass meridian and an engraved scale under the ceiling halo.
  for (const r of [2.1, 3.28, 3.4]) {
    put(g, new THREE.Mesh(new THREE.RingGeometry(r, r + .035, 128), glow(0xffc775, .68)), 0, .012, 0, -Math.PI / 2);
  }
  for (let i = 0; i < 96; i++) {
    const a = i * Math.PI / 48;
    put(g, box(.023, .009, i % 8 ? .12 : .34, M.brass), Math.sin(a) * 3.06, .01, Math.cos(a) * 3.06, 0, a);
  }
  for (const side of [-1, 1]) {
    frieze(g, side);
    const x = 5.72 * side;
    for (let j = -7; j <= 7; j++) {
      put(g, box(.14, 7.46, .15, M.darkWood), x + j * .22, 3.85, -10.44);
    }
    const flag = localizedTexture(384, 1152, (c, w, h) => {
      c.fillStyle = '#193346'; c.fillRect(0, 0, w, h);
      c.textAlign = 'center'; c.fillStyle = '#ffca8b';
      c.font = '600 90px ' + FONT.display;
      c.fillText(side < 0 ? '1843' : '2031', w / 2, 190);
      c.font = '500 28px ' + FONT.display;
      c.fillText(tr(side < 0 ? 'NOTE G' : 'THE LAST LINE'), w / 2, 252);
      c.strokeStyle = '#ffca8b'; c.lineWidth = 3;
      for (let j = 0; j < 13; j++) {
        c.beginPath(); c.ellipse(w / 2, 670, 146, 44, j * Math.PI / 13, 0, Math.PI * 2); c.stroke();
      }
      c.fillText('M  A  S  E', w / 2, 1050);
    });
    put(g, plane(2, 6, new THREE.MeshBasicMaterial({ map: flag })), x, 4.36, -10.28);
    for (const y of [1.33, 7.39]) put(g, box(2.18, .05, .07, M.brass), x, y, -10.29);
    plant(g, side * 7.06, -9.35);
    hall.localCollider(side * 7.06, -9.35, .95, .95, 2.1);
  }
  armillary(hall);
  statue(hall);
  noteG(hall);
  differenceEngine(hall);
  welcomeWall(hall);
  directory(hall, ctx);
  orbitDisplay(hall);
  helloRosetta(hall);

  // planters and benches facing the south windows
  for (const [x, z] of [[-12.7, 4.0], [11.18, 6.31]]) {
    plant(g, x, z);
    hall.localCollider(x, z, .95, .95, 2.1);
  }
  for (const x of [-5.4, 5.4]) {
    hall.seat(put(g, bench(2.4), x, 0, 6.6), 2.5, .65, { yaw: Math.sign(x)*2.38, pitch: .31 });
  }
  // arrival point: just inside the south windows, facing the gate
  const sp = hall.toWorld(0, 8.2);
  ctx.museum.spawn = { x: sp.x, z: sp.z, yaw: 0 };
}

// Two high inlays over the welcome panels. The same greeting appears as
// punched paper on arrival and as interwoven light on the machine side.
function frieze(parent, side) {
  const panel = put(parent, new THREE.Group(), side*10.71, 6.02, -5.66, 0,-side);
  const punched = side < 0;
  const tint = punched ? '#ffc477' : '#8dedff';
  const map = canvasTexture(1536,384, (c,w,h) => {
    const wash = c.createLinearGradient(0,0,0,h);
    wash.addColorStop(0,'#091322');
    wash.addColorStop(.5, punched ? '#442c20' : '#192e54');
    wash.addColorStop(1,'#091322');
    c.fillStyle = wash;
    c.fillRect(0,0,w,h);
    const text = 'hello, world';
    c.fillStyle = tint;
    c.shadowColor = tint;
    c.shadowBlur = 13;
    for (let i = 0; i < text.length; i++) {
      const x = 108 + 120*i;
      if (punched) {
        for (let j = 0; j < 8; j++) {
          const bit = text.charCodeAt(i) & (128 >> j);
          c.globalAlpha = bit ? 1 : .13;
          c.fillRect(x - 14, 48+j*29, 28, 18);
        }
      } else {
        const colors = ['#66e7ff','#a6a3ff','#ffad83'];
        for (let j = 0; j < 12; j++) {
          c.beginPath();
          c.moveTo(x-60,152);
          const bend = Math.sin(j*1.9+i*.5)*136;
          c.bezierCurveTo(x-20,152+bend, x+20,152+bend, x+60,152);
          c.lineWidth = j%3 ? 2 : 4;
          c.strokeStyle = c.shadowColor = colors[j%3];
          c.stroke();
        }
      }
      c.globalAlpha = 1;
      c.textAlign = 'center';
      c.font = '500 52px ' + FONT.mono;
      c.fillText(text[i],x,331);
    }
  });
  put(panel,box(8.95,2.25,.08,M.frame));
  put(panel,plane(8.72,2.18,new THREE.MeshBasicMaterial({map})),0,0,.046);
  for (const s of [-1,1]) {
    put(panel,box(9.12,.035,.1,glow(tint,.88)),0,s*1.15);
    for (let i=0; i<4; i++) {
      put(panel,box(.091,6.96,.127,i%2 ? M.brass : M.frame),s*(4.54+i*.17),-2.05,.018);
    }
  }
}

// ---- The statue -------------------------------------------------------------------
function statue(hall) {
  const s = new THREE.Group();
  // stepped round pedestal
  put(s, cyl(1.9, 2.0, 0.25, M.marble, 48), 0, 0.125, 0);
  put(s, cyl(1.65, 1.7, 0.5, M.marble, 48), 0, 0.5, 0);
  const ens = new THREE.Group();
  ens.position.y = 0.75;
  ens.scale.setScalar(1.3);
  s.add(ens);
  const mat = M.marble;
  // chair
  block(ens, 0.48, 0.06, 0.46, mat, 0, 0.44, -0.02);
  block(ens, 0.46, 0.5, 0.05, mat, 0, 0.5, -0.26).rotation.x = -0.12;
  put(ens, cyl(0.03, 0.03, 0.42, mat, 10), 0, 0.22, -0.02);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    limbBox(ens, mat, Math.cos(a) * 0.25, Math.sin(a) * 0.25 - 0.02);
  }
  // desk
  block(ens, 1.3, 0.05, 0.7, mat, 0, 0.72, 0.65);
  for (const x of [-0.6, 0.6]) block(ens, 0.05, 0.72, 0.64, mat, x, 0, 0.65);
  // the figure, hunched toward the screen
  const fig = figure('sitType', mat);
  ens.add(fig);
  // keyboard, monitor, mug: all carved
  const kb = keyboard({ w: 0.44, d: 0.15, caseMat: mat, keyMat: mat });
  put(ens, kb, 0, 0.77, 0.52);
  const mon = crt({ tex: screenTexture(['x'], { w: 8, h: 8 }), w: 0.42, body: mat, depth: 0.3 });
  mon.userData.screen.material = mat;
  put(mon, box(0.33, 0.25, 0.005, mat), 0, mon.userData.h * 0.53, 0.04);
  put(ens, mon, 0, 0.77, 0.72, 0, Math.PI, 0);
  const cup = mug(mat);
  put(ens, cup, 0.42, 0.77, 0.6);
  // plinth inscription
  const ins = carvedTexture([{ t: 'HOMO PROGRAMMANS', size: 70 }, { t: 'after an unknown original, c. 2020 CE', size: 38, font: FONT.serif, weight: 'italic 400' }], { w: 1024, h: 256, base: [236, 232, 224], seed: 4 });
  const band = new THREE.Mesh(new THREE.CylinderGeometry(1.705, 1.705, 0.3, 48, 1, true, -0.55, 1.1), new THREE.MeshStandardMaterial({ map: ins, roughness: 0.4 }));
  put(s, band, 0, 0.5, 0, 0, 0, 0);

  hall.add({
    id: 'statue', orbit: 'full',
    object: s,
    pos: [0, 0],
    rot: 0.7, field: false, collide: { radius: 2 }, detail: [[-1.5, .55, -1.4], [1.5, 2.45, 1.4]],
    placard: { x: 2.3, z: 1.6, rot: -0.3 },
    title: 'Homo Programmans',
    date: 'Marble, after an unknown original, c. 2020 CE',
    provenance: 'Commissioned for the Atrium, 2791 CE',
    short: 'The archetypal ancient engineer: seated, hunched, inches from the glass, one hand never far from the coffee.',
    long: [
      'This life-size figure reconstructs the working posture of the human software engineer, the most common pose recorded in surviving images of the period: seated, shoulders forward, face lit by the screen.',
      'Every element of the tableau is attested in the archaeological record. The <em>keyboard</em> (Hall II) was the engineer\'s only instrument. The <em>monitor</em> was where code lived. The <em>mug</em>, found at nearly every excavated workstation, held coffee, which this museum considers a primary input of the profession.',
      'The sculptor chose to leave the screen blank. We do not know what this engineer was writing. It is the same thing we do not know about almost all of them.',
      'NOTE: Children frequently ask why the figure does not simply tell the computer what it wants. That is the question this entire museum exists to answer.',
    ],
  });
}

function limbBox(parent, mat, x, z) {
  const m = put(parent, box(0.04, 0.03, 0.26, mat), x / 2, 0.03, z / 2 - 0.01);
  m.rotation.y = Math.atan2(x, z);
}

// ---- Note G -----------------------------------------------------------------------
function noteG(hall) {
  const lect = new THREE.Group();
  put(lect, rbox(.7, .07, .54, .018, M.darkWood), 0, .035, 0);
  block(lect, .63, .012, .47, M.brass, 0, .07, 0);
  block(lect, .54, .045, .38, M.darkWood, 0, .082, 0);
  block(lect, .22, 1.15, .16, M.darkWood, 0, .127, -.1);
  block(lect, .25, .032, .19, M.brass, 0, .127, -.1);
  block(lect, .25, .032, .19, M.brass, 0, .87, -.1);

  // The visitor stands on +Z. Tilt the whole reading surface back, with
  // both the paper and its printed face in the same frame on each hinge.
  const top = put(lect, new THREE.Group(), 0, 1.28, 0, -.34);
  put(top, rbox(1.06, .74, .06, .018, M.darkWood));
  put(top, rbox(1.01, .69, .009, .004, M.brass), 0, 0, .034);
  put(top, rbox(.996, .676, .013, .006, M.darkWood), 0, 0, .043);
  put(top, rbox(1.04, .035, .11, .007, M.darkWood), 0, -.3345, .078);
  put(top, box(1.02, .006, .004, M.brass), 0, -.3345, .134);
  const page = (side, print) => canvasTexture(1024, 1400, (c, w, h) => {
    const paper = c.createLinearGradient(side < 0 ? w : 0, 0, side < 0 ? 0 : w, 0);
    paper.addColorStop(0, '#967954');
    paper.addColorStop(.075, '#e6d3ab');
    paper.addColorStop(.28, '#f2e4c3');
    paper.addColorStop(.97, '#efdfbb');
    paper.addColorStop(1, '#dec698');
    c.fillStyle = paper;
    c.fillRect(0, 0, w, h);
    c.scale(2, 2);
    print(c, w / 2);
  });
  const left = page(-1, (c, w) => {
    c.fillStyle = '#190f07';
    c.font = `italic 24px ${FONT.serif}`;
    c.textAlign = 'center';
    c.fillText('Sketch of the Analytical Engine', w / 2, 60);
    c.font = `20px ${FONT.serif}`;
    c.fillText('invented by Charles Babbage', w / 2, 90);
    c.font = `600 34px ${FONT.serif}`;
    c.fillText('NOTE G.', w / 2, 160);
    c.textAlign = 'left';
    c.font = `600 21px ${FONT.serif}`;
    drawWrapped(c, 'The Analytical Engine has no pretensions whatever to originate any thing. It can do whatever we know how to order it to perform. It can follow analysis; but it has no power of anticipating any analytical relations or truths.', 40, 210, w - 80, 28);
    drawWrapped(c, 'We will terminate these Notes by following up in detail the steps through which the engine could compute the Numbers of Bernoulli.', 40, 450, w - 80, 28);
    c.font = `italic 18px ${FONT.serif}`;
    c.textAlign = 'center';
    c.fillText('— A.A.L., 1843', w / 2, 640);
  });
  const right = page(1, (c, w) => {
    c.strokeStyle = '#3a3024'; c.lineWidth = 1.5;
    const cols = [30, 70, 130, 230, 360, 482];
    c.font = `600 13px ${FONT.serif}`; c.fillStyle = '#2b241a';
    const heads = ['No.', 'Op.', 'Variables', 'Receiving', 'Indication of change'];
    heads.forEach((t, i) => c.fillText(t, cols[i] + 4, 52, cols[i + 1] - cols[i] - 8));
    for (let r = 0; r <= 24; r++) { c.beginPath(); c.moveTo(30, 62 + r * 24); c.lineTo(482, 62 + r * 24); c.stroke(); }
    for (const x of cols) { c.beginPath(); c.moveTo(x, 34); c.lineTo(x, 62 + 24 * 24); c.stroke(); }
    c.font = `600 16px ${FONT.serif}`;
    const ops = ['×', '−', '+', '÷', '÷', '−', '+', '×', '÷', '×', '+', '−'];
    for (let r = 0; r < 24; r++) {
      const op = ops[r % ops.length];
      c.fillText(String(r + 1), 36, 79 + r * 24);
      c.fillText(op, 92, 79 + r * 24);
      c.fillText(`¹V${(r % 6) + 1} ${op} ¹V${(r % 4) + 2}`, 136, 79 + r * 24);
      c.fillText(`¹V${(r % 9) + 4}`, 260, 79 + r * 24);
      c.fillText(`¹V${(r % 6) + 1} = ¹V${(r % 6) + 1}`, 366, 79 + r * 24);
    }
    c.font = `italic 16px ${FONT.serif}`;
    c.fillText('Diagram for the computation by the Engine of the Numbers of Bernoulli', 34, 22, w - 68);
  });
  for (const [side, tex] of [[-1, left], [1, right]]) {
    const leaf = put(top, new THREE.Group(), 0, 0, .069, 0, -side * .045);
    const x = side * .234;
    put(leaf, rbox(.464, .634, .038, .003, M.paper), x, 0, 0);
    // Keep the fine ink out of the spotlight's bloom.
    const ink = new THREE.MeshBasicMaterial({ map: tex, color: 0xe4e4e4 });
    put(leaf, plane(.46, .63, ink), x, 0, .020).name = 'note-g-page';
  }
  // Frame the spread without the pedestal in the reader.
  const spread = new THREE.Box3().setFromObject(top);
  hall.add({
    id: 'note-g', orbit: 'page', object: lect, pos: [-11.6, 2.0], rot: Math.PI / 2,
    detail: [spread.min.toArray(), spread.max.toArray()],
    title: 'Note G',
    date: 'Ada Lovelace, 1843 CE',
    provenance: 'Facsimile; original published in Taylor\'s Scientific Memoirs, London',
    short: 'Widely regarded as the first published computer program, written for a machine that was never built.',
    long: [
      'In 1843 Augusta Ada King, Countess of Lovelace, translated an Italian paper about Charles Babbage\'s proposed Analytical Engine, then added notes three times longer than the paper itself. The last, <em>Note G</em>, contains a table of steps for computing Bernoulli numbers on the engine.',
      'It is commonly called the first computer program. It had a bug: in step four, two variables appear in the wrong order. The machine it targeted was never built, so the bug was never triggered. Historians consider this the purest form of the software engineering condition: code that has never run, and therefore has never failed.',
      'Lovelace also saw past arithmetic. The engine, she wrote, "might act upon other things besides number" and might compose music. She was right, about two centuries before it mattered.',
      'NOTE: Her remark that the engine "has no pretensions whatever to originate any thing" was quoted in debates about machine creativity for almost two hundred years. The visitors of our era may judge it for themselves.',
    ],
  });
}

// ---- Difference Engine fragment -------------------------------------------------
function differenceEngine(hall) {
  const e = new THREE.Group();
  block(e, 0.9, 0.08, 0.65, M.darkWood, 0, 0, 0);
  block(e, 0.8, 0.04, 0.55, M.brass, 0, 0.08, 0);
  const digitTex = canvasTexture(1024, 64, (c, w, h) => {
    c.fillStyle = '#b8913f'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#3d2a0c'; c.font = `600 40px ${FONT.serif}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let i = 0; i < 10; i++) c.fillText(String(i), (i + 0.5) * (w / 10), h / 2 + 2);
  });
  const wheelMat = [new THREE.MeshStandardMaterial({ map: digitTex, metalness: 0.9, roughness: 0.3 }), M.brass, M.brass];
  const wheels = [];
  for (let col = 0; col < 3; col++) {
    const x = (col - 1) * 0.26;
    for (const zx of [-0.17, 0.17]) put(e, cyl(0.012, 0.012, 1.2, M.steel, 8), x + zx * 0.2, 0.72, zx);
    put(e, cyl(0.014, 0.014, 1.2, M.steel, 8), x, 0.72, 0);
    for (let r = 0; r < 6; r++) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.035, 40), wheelMat);
      w.position.set(x, 0.24 + r * 0.17, 0);
      w.rotation.y = Math.random() * Math.PI * 2;
      e.add(w);
      wheels.push(w);
    }
  }
  block(e, 0.8, 0.03, 0.55, M.brass, 0, 1.3, 0);
  for (const [x, z] of [[-0.37, -0.25], [0.37, -0.25], [-0.37, 0.25], [0.37, 0.25]]) put(e, cyl(0.015, 0.015, 1.22, M.brass, 10), x, 0.71, z);
  const obj = new THREE.Group();
  const pl = new THREE.Group();
  block(pl, 1.0, 0.5, 0.75, M.plinthBody, 0, 0, 0);
  pl.add(e); e.position.y = 0.5;
  obj.add(pl);
  put(obj, box(0.96, 1.45, 0.71, M.glass), 0, 0.5 + 0.725, 0);
  hall.add({
    id: 'difference-engine', object: obj, pos: [-5.8, -7.4], rot: 0.55,
    title: 'Difference Engine, Trial Portion',
    date: 'Design by Charles Babbage, 1832 CE (reconstruction)',
    provenance: 'Reconstructed from period drawings',
    short: 'A column of brass wheels that adds by turning. The machine that Note G\'s engine was meant to surpass.',
    long: [
      'Before electricity, computation was mechanical. Babbage\'s Difference Engine was designed to calculate mathematical tables by the method of finite differences, using columns of toothed brass wheels each engraved with the digits 0 to 9.',
      'Only a small trial portion was ever assembled in his lifetime. A complete engine was finally built from his drawings in 1991, and it worked.',
      'The wheels on display turn slowly. The engine never needed to be programmed in the later sense; its single algorithm was cast in metal. Software as a separate, rewritable thing would wait for the Analytical Engine, and then for another century.',
    ],
    update(t, dt) { for (let i = 0; i < wheels.length; i++) wheels[i].rotation.y += dt * 0.15 * (1 + (i % 6) * 0.3); },
  });
}

// ---- Welcome wall -----------------------------------------------------------------
function welcomeWall(hall) {
  const tex = localizedTexture(1600, 1100, (c, w, h) => {
    c.fillStyle = '#060d16'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 4) { c.fillStyle = 'rgba(140,220,255,0.025)'; c.fillRect(0, y, w, 1); }
    c.fillStyle = '#8fd8ff'; c.fillRect(0, 0, w, 10);
    c.font = `500 30px ${FONT.display}`;
    c.letterSpacing = '12px';
    c.fillText(tr('BEFORE THE SYNTHESIS'), 80, 100);
    c.letterSpacing = '0px';
    c.fillStyle = '#f2f7fa';
    c.font = `500 74px ${FONT.display}`;
    c.fillText(tr('They wrote it all by hand.'), 80, 200);
    c.font = `${t(33, 43)}px ${FONT.display}`;
    c.fillStyle = 'rgba(214,232,240,0.92)';
    let y = 290;
    for (const p of [
      'For two hundred years, people wrote instructions for machines in languages of their own invention. At the height of the craft, tens of millions did it for a living.',
      'They worked in teams and alone, in offices and bedrooms, mostly at night. They argued about tabs and spaces. They invented rituals to estimate how long things would take, and were wrong in remarkably consistent ways.',
      'Follow the light clockwise through ten halls. The human story ends at a single line of code in the Core.',
      'Then take the lift on the Glass Bridge. The upper deck holds eight centuries of work by the engineers who came next.',
    ]) y = drawWrapped(c, tr(p), 80, y, w - 160, t(46, 66)) + 26;
  });
  const obj = new THREE.Group();
  put(obj, box(5.0, 3.46, 0.06, M.frame), 0, 2.75, 0.03);
  put(obj, plane(4.9, 3.36, new THREE.MeshBasicMaterial({ map: tex })), 0, 2.75, 0.062);
  for (const y of [1.0, 4.5]) put(obj, strip(5, .026, glow(0x8fd8ff, 2.2)), 0, y, 0.07);
  hall.add({
    id: 'welcome', object: obj, pos: [-10.71, -5.66], rot: 1.0, wall: true, collide: false, placard: 'none',
    title: 'Before the Synthesis', date: 'Welcome to the museum',
    provenance: 'Museum of Ancient Software Engineering, founded 2791 CE',
    short: 'An introduction to the collection.',
    long: [
      'Welcome. This museum preserves the material culture of human software engineering, from Ada Lovelace\'s Note G (1843) to the last hand-written lines of production code in the early 2030s.',
      'The archive is built in the shape of the machines it remembers. Ten halls are arranged like the cores of a processor around <strong>the Ring</strong>, a corridor whose floor carries the dates of the field and a line of travelling light. Each hall is devoted to one part of the ancient craft: the machines, the languages, the bugs, the rituals, the late nights. Along the Ring\'s inner glass, opposite each hall, stands one artifact of <strong>the Long Handover</strong>, the parallel story of how the work passed to machines. The Glass Bridge opposite the Atrium leads to <strong>the Core</strong>. Walk across the circular platform to see The Last Line, then take the lift from the middle of the bridge to the upper deck.',
      'The station keeps a high orbit around Mars. The view south from this atrium looks down on the planet\'s dayside, and Phobos crosses the starboard windows. The lights on the night side are the settlements.',
      'Approach any artifact and examine it to read the curator\'s notes. Follow the coloured floor line around each gallery and back to the door.',
      'NOTE: Many of these objects were mass-produced and thrown away by the millions. Their survival is accidental: found in attics, landfill strata and the drawers of retired engineers who could not bring themselves to throw them out.',
    ],
  });
}

// A station portrait on the east wall opens the same live orbit as the guide.
function orbitDisplay(hall) {
  const view=views.find(v=>v.orbit);
  const g=put(hall.group,new THREE.Group(),13.63,2.62,2.04,0,-Math.PI/2);
  const map=new THREE.TextureLoader().load('assets/views/'+view.id+'.jpg');
  map.colorSpace=THREE.SRGBColorSpace;
  put(g,rbox(4.93,3.87,.28,.11,M.frame));
  put(g,plane(4.72,2.95,new THREE.MeshBasicMaterial({map})),0,.32,.15);
  const cyan=glow('#86e4ff',1.52);
  for(const y of [-1.2,1.84]) put(g,box(4.72,.018,.028,cyan),0,y,.148);
  put(g,label('THE ORBITAL ARCHIVE',3.12,.41,{
    w:1280,h:160,size:92,font:FONT.display,letterSpacing:6,color:'#e0f6ff',
  }),-.68,-1.54,.149);
  put(g,label('2847 CE',1.12,.36,{
    w:512,h:160,size:92,font:FONT.display,color:'#92ddff',
  }),1.64,-1.54,.149);
  hall.museum.orbitDisplay = {
    view, title:'View from orbit', hit:obb(13.47,hall.group.position.z+2.04,.08,2.43,0,.7,4.56),
  };
}

// ---- Directory: the station plan ---------------------------------------------------
function directory(hall, ctx) {
  const halls = ctx.museum.halls.filter((h) => h.num);
  const tex = localizedTexture(1400, 1000, (c, w, h) => {
    c.fillStyle = '#060d16'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 4) { c.fillStyle = 'rgba(140,220,255,0.025)'; c.fillRect(0, y, w, 1); }
    c.fillStyle = '#8fd8ff'; c.fillRect(0, 0, w, 10);
    c.font = `500 26px ${FONT.display}`; c.letterSpacing = '12px';
    c.fillText(tr('VISITOR GUIDE'), 60, 76);
    c.letterSpacing = '0px';
    c.fillStyle = '#f2f7fa'; c.font = `500 54px ${FONT.display}`;
    c.fillText(tr('The Station'), 60, 140);
    // the plan, north up: ring, halls as cores, the Core in the middle
    const cx = 436, cy = 503, k = 8.1;
    const P = (x, z) => [cx + x * k, cy + z * k];
    const poly = (pts) => { c.beginPath(); pts.forEach(([x, z], i) => { const [px, py] = P(x, z); if (i) c.lineTo(px, py); else c.moveTo(px, py); }); c.closePath(); };
    poly(ngon(27.25)); c.fillStyle = 'rgba(127,227,255,0.08)'; c.fill(); c.strokeStyle = 'rgba(127,227,255,0.7)'; c.lineWidth = 2; c.stroke();
    poly(ngon(21.25)); c.fillStyle = '#060d16'; c.fill(); c.stroke();
    poly(ngon(9)); c.fillStyle = 'rgba(240,217,168,0.25)'; c.fill(); c.strokeStyle = '#f0d9a8'; c.stroke();
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = '#f0d9a8'; c.font = `500 20px ${FONT.display}`; c.fillText(tr('THE CORE'), ...P(0, 0));
    c.strokeStyle = '#ffd186'; c.lineWidth = 4;
    for (const x of [-2,2]) {
      c.beginPath(); c.moveTo(...P(x,9)); c.lineTo(...P(x,21.25)); c.stroke();
    }
    c.fillStyle='#89eeff';
    c.beginPath(); c.arc(...P(bridgeLift.x, bridgeLift.z), 10, 0, 2*Math.PI); c.fill();
    c.textAlign='left'; c.fillText(tr('LIFT'), ...P(4,bridgeLift.z)); c.textAlign='center';
    for (const hh of halls) {
      if (hh.level) continue;
      const [px, py] = P(hh.group.position.x, hh.group.position.z);
      c.fillStyle = hh.accent + '55'; c.fillRect(px - 34, py - 34, 68, 68);
      c.strokeStyle = hh.accent; c.strokeRect(px - 34, py - 34, 68, 68);
      c.fillStyle = '#f2f7fa'; c.font = `500 30px ${FONT.display}`; c.fillText(hh.roman, px, py);
    }
    const [ax, ay] = P(0, 37);
    c.fillStyle = 'rgba(143,216,255,0.3)'; c.fillRect(ax - 60, ay - 40, 120, 80);
    c.fillStyle = '#8fd8ff'; c.font = `500 18px ${FONT.display}`; c.fillText(tr('YOU ARE HERE'), ax, ay);
    // legend
    c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    let y = 163;
    for (const hh of halls) {
      c.fillStyle = hh.accent; c.font = `500 34px ${FONT.display}`; c.fillText(hh.roman, 900, y);
      c.fillStyle = '#f2f7fa'; c.font = `500 28px ${FONT.display}`; c.fillText(hallText(hh).title, 980, y - 6);
      c.fillStyle = 'rgba(190,214,226,0.75)'; c.font = `19px ${FONT.display}`; c.fillText(hallText(hh).era, 980, y + 20);
      y += 56;
    }
    c.fillStyle = 'rgba(190,214,226,0.8)'; c.font = `22px ${FONT.display}`;
    c.fillText(tr('Take the Glass Bridge lift to XI. Continue north for XII–XIV.'), 60, h - 40);
  });
  const k = new THREE.Group();
  put(k, box(3.9, 2.84, 0.06, M.frame), 0, 2.55, 0.03);
  put(k, plane(3.8, 2.714, new THREE.MeshBasicMaterial({ map: tex })), 0, 2.55, 0.062);
  for (const y of [1.1, 4.0]) put(k, strip(3.9, .026, glow(0x8fd8ff, 2.2)), 0, y, 0.07);
  hall.add({
    id: 'directory', object: k, pos: [10.71, -5.66], rot: -1.0, wall: true, collide: false, placard: 'none',
    title: 'Visitor Guide', date: 'Plan of the station',
    short: 'Where everything is.',
    long: [
      'The archive is laid out like a processor. Ten halls sit around the Ring like the cores of a chip around its bus, arranged chronologically and by theme. Walk the Ring clockwise from the gate to visit them in order.',
      'Walk straight out of the Atrium and across the Ring to the Glass Bridge. Continue over the circular platform to reach The Last Line in the Core.',
      'On your way back, select the platform halfway across the bridge to rise to Hall XI. Its four chapters trace machine engineering through 2847. Follow the blue line north to The Lost Internet. The two galleries on either side tell the stories of the workers and the accidents.',
      'Press <kbd>M</kbd> or tap the map to open the museum guide. Choose <strong>Tours</strong> for a short route through related objects, or <strong>Views</strong> to take a photograph.',
    ],
  });
}

// ---- The Rosetta Stone of Hello, World -------------------------------------------
function helloRosetta(hall) {
  const s = new THREE.Group();
  const tex = carvedTexture([
    { t: 'HELLO, WORLD', size: 60, color: 'rgba(40,34,28,0.9)' },
    { t: '', lh: 30 },
    { t: 'main( ) {', size: 40, font: FONT.mono, weight: '500' },
    { t: '  printf("hello, world\\n");', size: 40, font: FONT.mono, weight: '500' },
    { t: '}', size: 40, font: FONT.mono, weight: '500', lh: 90 },
    { t: '(print "Hello, World")', size: 40, font: FONT.mono, weight: '500', lh: 90 },
    { t: 'DISPLAY \'HELLO, WORLD\'.', size: 40, font: FONT.mono, weight: '500', lh: 90 },
    { t: 'print("Hello, World!")', size: 40, font: FONT.mono, weight: '500', lh: 90 },
    { t: 'console.log("Hello, World!");', size: 40, font: FONT.mono, weight: '500' },
  ], { w: 1024, h: 1400, base: [92, 88, 86], color: 'rgba(225,220,210,0.85)', seed: 21 });
  const geo = new THREE.BoxGeometry(1.5, 2.05, 0.38);
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x4c4947, roughness: 0.75 });
  const face = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 });
  const stone = new THREE.Mesh(geo, [stoneMat, stoneMat, stoneMat, stoneMat, face, stoneMat]);
  put(s, stone, 0, 0.35 + 1.025, 0);
  block(s, 1.8, 0.35, 0.7, M.plinthDark, 0, 0, 0);
  hall.add({
    action: 'Translate a greeting', widget: greetings, merge: true,
    id: 'rosetta', object: s, pos: [5.8, -7.4], rot: -0.55,
    title: 'The Rosetta Stone of Hello, World',
    date: 'Composite stele, inscriptions 1972 – 2015 CE',
    provenance: 'Assembled by the museum from attested texts',
    short: 'The same greeting in five tongues. Nearly every ancient engineer\'s first program printed these two words.',
    long: [
      'The first program written in almost any ancient language did one thing: it printed <code>hello, world</code>. The tradition is usually traced to Brian Kernighan\'s tutorial for the B language (1972) and to <em>The C Programming Language</em> (1978), whose first example is carved at the top of this stele.',
      'Below it, the same message in Lisp, COBOL, Python and JavaScript. Like the original Rosetta Stone, the repeated text let later scholars align and decode languages whose grammar had otherwise been lost.',
      'For a human learning a new language, seeing those two words appear was proof that the whole toolchain worked: editor, compiler, linker, operating system. It was a small greeting at the start of a long conversation.',
    ],
  });
}
