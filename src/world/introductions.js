import { hallText, hallNumber, t } from '../i18n/locale.js';
// Gallery introductions sit at eye level between the ribs of the docking passage.
import * as THREE from 'three';
import { M, neon } from './materials.js';
import { put, box, rbox, plane, cyl } from './props.js';
import { localizedTexture, wrapLines, FONT } from './textures.js';

function emblem(c, hall, ink) {
  const path = (...points) => {
    c.beginPath();
    for (const [x, y] of points) c.lineTo(x, y);
    c.stroke();
  };
  const circle = (x, y, r) => {
    c.beginPath();
    c.arc(x, y, r, 0, 2*Math.PI);
    c.stroke();
  };
  const rect = (x, y, w, h, radius = 6) => {
    c.beginPath();
    c.roundRect(x, y, w, h, radius);
    c.stroke();
  };
  c.save();
  c.translate(1120, 520);
  const halo = c.createRadialGradient(0, 0, 0, 0, 0, 246);
  halo.addColorStop(0, hall.accent + '36');
  halo.addColorStop(1, hall.accent + '00');
  c.fillStyle = halo;
  c.fillRect(-246, -246, 492, 492);
  c.lineWidth = 2;
  c.strokeStyle = ink + '5c';
  circle(0, 0, 179);
  for (let i = 0; i < 60; i++) {
    c.rotate(Math.PI / 30);
    path([0, 187], [0, i % 5 ? 193 : 204]);
  }
  c.strokeStyle = ink;
  c.fillStyle = ink;
  c.lineWidth = 7;
  c.lineCap = c.lineJoin = 'round';
  switch (hall.id) {
    case 'cards':
      path([-113, -48], [-88, -73], [113, -73], [113, 73], [-113, 73], [-113, -48]);
      for (let x = 0; x < 12; x++) {
        c.fillRect(-92 + x*16, -48 + (x*7 % 5)*18, 8, 13);
        c.fillRect(-92 + x*16, 43, 8, 9);
      }
      break;
    case 'glass':
      rect(-108, -89, 216, 151, 18);
      path([-67, -42], [-41, -20], [-67, 2]);
      path([-20, 3], [23, 3]);
      path([-35, 63], [-43, 93], [43, 93], [35, 63]);
      break;
    case 'tongues':
      path([-58, -54], [-118, 0], [-58, 54]);
      path([58, -54], [118, 0], [58, 54]);
      path([29, -93], [-29, 93]);
      break;
    case 'hunt':
      rect(-52, -58, 104, 143, 50);
      path([-52, -9], [52, -9]);
      path([0, -9], [0, 81]);
      for (const s of [-1, 1]) {
        path([s*23, -52], [s*47, -92]);
        for (const y of [-30, 11, 52]) path([s*52, y], [s*85, y], [s*100, y*1.48-6]);
      }
      break;
    case 'branching':
      for (const [x,y] of [[-59,-90],[-59,90],[65,-61],[65,34]]) circle(x, y, 19);
      path([-59,-71], [-59,71]);
      path([-59,43], [-12,-10], [25,-10], [65,15]);
      path([65,-42], [65,15]);
      break;
    case 'trials':
      for (const y of [-70, 0, 70]) {
        path([-100,y], [-86,y+14], [-55,y-20]);
        path([-22,y], [93,y]);
      }
      break;
    case 'ceremonies':
      for (const x of [-105,-33,39]) {
        path([x,-83], [x+50,-83]);
        for (let i=0; i<(x===-105 ? 3 : x===-33 ? 1 : 2); i++) rect(x, -55+i*54, 50, 33, 4);
      }
      break;
    case 'oracles':
      for (const s of [-1,1]) {
        path([0,-55], [s*47,-83], [s*107,-83], [s*107,57], [s*47,57], [0,85], [0,-55]);
        for (const y of [-39,-11,17]) path([s*39,y], [s*77,y]);
      }
      break;
    case 'machines':
      path([-126,6], [-68,6], [-43,-28], [-14,83], [20,-98], [50,6], [125,6]);
      break;
    case 'habitat':
      path([-83,-21], [61,-21], [57,42], [34,79], [-55,79], [-79,42], [-83,-21]);
      path([61,-6], [99,-6], [99,24], [58,39]);
      path([-104,99], [92,99]);
      for (const x of [-42,-6,30]) path([x,-104], [x-8,-80], [x,-56]);
      break;
  }
  c.restore();
}

function introduction(hall) {
  const ink = '#' + new THREE.Color(hall.accent).lerp(new THREE.Color(0xffffff), .31).getHexString();
  return localizedTexture(1392, 920, (c, w, h) => {
    const copy = hallText(hall);
    const background = c.createLinearGradient(0, h, w, 0);
    background.addColorStop(0, '#07111b');
    background.addColorStop(1, '#162432');
    c.fillStyle = background;
    c.fillRect(0, 0, w, h);
    c.fillStyle = ink;
    c.font = '500 36px ' + FONT.display;
    c.letterSpacing = '5px';
    c.fillText(hallNumber(hall.roman).toUpperCase(), 64, 94);
    c.letterSpacing = '0px';
    c.textAlign = 'right';
    c.fillText(copy.era, w - 64, 94);
    c.textAlign = 'left';
    c.fillStyle = '#f4f8ff';
    c.font = '500 94px ' + FONT.display;
    c.fillText(copy.title, 60, 210, w - 120);
    c.fillStyle = ink + '65';
    c.fillRect(64, 252, w - 128, 2);

    // Fit both paragraphs together so different font metrics keep the footer clear.
    let size = t(44, 52), paragraphs, leading;
    do {
      c.font = size + 'px ' + FONT.display;
      paragraphs = copy.intro.map(p => wrapLines(c, p, 804));
      leading = Math.round(size * 1.32);
      size--;
    } while (paragraphs.reduce((n, p) => n + p.length * leading + 22, 0) > 535);
    c.fillStyle = '#dce9f2';
    let y = 332;
    for (const lines of paragraphs) {
      for (const line of lines) { c.fillText(line, 64, y); y += leading; }
      y += 22;
    }
    emblem(c, hall, ink);
    // Ten inlays follow the order in which the galleries sit around the Ring.
    for (let i = 0; i < 10; i++) {
      c.fillStyle = hall.num === i+1 ? ink : '#94b4cc45';
      c.fillRect(64 + i*128, 849, 112, 8);
    }
  });
}

export function mountIntroduction(hall, wallX, midZ) {
  const plate = new THREE.Group();
  const edge = neon(hall.accent, .67);
  put(plate, rbox(2.08, 1.47, .075, .032, M.shell));
  put(plate, rbox(2.06, 1.45, .055, .024, M.frame), 0, 0, .03);
  const map = introduction(hall);
  put(plate, plane(1.95, 1.29, new THREE.MeshBasicMaterial({ map })), 0, 0, .06);
  for (const s of [-1, 1]) {
    put(plate, box(1.94, .014, .015, edge), 0, s*.676, .056);
    for (const t of [-1, 1]) put(plate, cyl(.011,.011,.005,M.steel,8), s, t*.676, .059, Math.PI/2);
  }
  hall.add({
    id: hall.id + '-intro', sign: true, object: plate, wall: true, collide: false,
    pos: [wallX + .044, midZ], y: 1.65, rot: Math.PI / 2,
    title: hall.title, date: hall.era, long: hall.intro, cat: 'Hall ' + hall.roman,
    provenance: 'Gallery introduction', placard: 'none', spot: false,
  });
}
