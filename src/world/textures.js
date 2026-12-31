// Canvas-based texture helpers. Every surface with writing on it in the museum
// (placards, screens, tablets, book spines) is painted here at runtime.
import * as THREE from 'three';
import { graphics } from './quality.js';
import { t, tr, record, onLanguage, isChinese } from '../i18n/locale.js';

export const FONT = {
  // Read this once, after the page stylesheet has loaded. Maps, tickets and
  // one-time textures must use the same stack as the HTML interface.
  display: getComputedStyle(document.documentElement).getPropertyValue('--museum').trim(),
  title: getComputedStyle(document.documentElement).getPropertyValue('--museum-title').trim(),
  // Period typefaces for the objects on display.
  serif: '"Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif',
  sans: '"Avenir Next", "Helvetica Neue", Helvetica, Arial, sans-serif',
  mono: '"SF Mono", Menlo, Monaco, Consolas, "Courier New", monospace',
  type: '"American Typewriter", "Courier New", Courier, monospace',
  hand: '"Marker Felt", "Comic Sans MS", "Chalkboard SE", cursive',
};

// The Chinese web fonts load on demand. Canvas doesn't reflow like HTML
// when a face arrives, so refresh just the lettering, not the activities.
const lettering = new Set();
document.fonts?.addEventListener('loadingdone', event => {
  if (isChinese() && event.fontfaces.some(face => face.family.includes('Glow Sans SC'))) {
    for (const draw of lettering) draw();
  }
});

export function onLettering(draw) {
  const off = onLanguage(draw);
  lettering.add(draw);
  return () => { off(); lettering.delete(draw); };
}

let maxAniso = 8;
export function setMaxAnisotropy(n) { maxAniso = Math.min(8, n); }

// Store a drawing recipe only when it can be used for an inspection close-up.
// Work in the original layout coordinates, even on a much smaller backing store.
const drawings = new WeakMap();

function paint(canvas, draw, w, h) {
  const g = canvas.getContext('2d');
  if (!g) return false;
  g.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
  draw(g, w, h);
  return true;
}

export function canvasTexture(w, h, draw, opts = {}) {
  const c = document.createElement('canvas');
  // A few displays are repainted directly in pixels by their exhibit.
  const scale = opts.scale ?? (opts.live || w * h <= 128 * 128 ? 1 : graphics.textureScale);
  c.width = Math.max(1, Math.round(w * scale));
  c.height = Math.max(1, Math.round(h * scale));
  if (!paint(c, draw, w, h)) {
    // An inspection upgrade is optional. Keep the walkthrough map if the
    // browser cannot spare another canvas.
    c.width = c.height = 0;
    if (opts.scale) return null;
    throw new Error('No canvas memory available for museum textures');
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = opts.linear ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  t.anisotropy = maxAniso;
  if (opts.repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(opts.repeat[0], opts.repeat[1]);
  }
  if (opts.nearest) { t.magFilter = THREE.NearestFilter; }
  if (opts.localized) {
    const unsubscribe = onLettering(() => {
      c.width = c.width; // Clear pixels and the old drawing transform.
      paint(c, draw, w, h);
      t.needsUpdate = true;
    });
    t.addEventListener('dispose', unsubscribe);
  }
  t.userData.canvas = c;
  if (scale < 1 && !opts.scale) drawings.set(t, { w, h, draw, opts });
  return t;
}

// A normal map from a texture's own shading: its dark seams become grooves and its light
// bevels ridges, so panel joints, plate borders and fasteners catch the light.
export function normalMapFrom(tex, strength = 2.5) {
  const src = tex.userData.canvas, w = src.width, h = src.height;
  const d = src.getContext('2d').getImageData(0, 0, w, h).data;
  const H = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) H[i] = (0.2126 * d[i * 4] + 0.7152 * d[i * 4 + 1] + 0.0722 * d[i * 4 + 2]) / 255;
  const at = (x, y) => H[((y + h) % h) * w + ((x + w) % w)];
  const out = new ImageData(w, h), o = out.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (at(x + 1, y) - at(x - 1, y)) * strength; // slope along u
    const dy = (at(x, y + 1) - at(x, y - 1)) * strength; // canvas rows run against v
    const k = 1 / Math.hypot(dx, dy, 1), i = (y * w + x) * 4;
    o[i] = (0.5 - 0.5 * dx * k) * 255; o[i + 1] = (0.5 + 0.5 * dy * k) * 255; o[i + 2] = (0.5 + 0.5 * k) * 255; o[i + 3] = 255;
  }
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  c.getContext('2d').putImageData(out, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace;
  t.anisotropy = maxAniso;
  t.wrapS = tex.wrapS; t.wrapT = tex.wrapT;
  t.repeat.copy(tex.repeat);
  return t;
}

// Only museum signage changes language. Period documents stay in their source language.
export function localizedTexture(w, h, draw) {
  return canvasTexture(w, h, draw, { localized: true });
}

// Some English signs were typeset on a wider canvas than the physical sign.
// Lay out Chinese on the face's actual aspect ratio so a square stays square.
export function signTexture(w, h, aspect, draw) {
  return localizedTexture(w, h, g => {
    const width = t(w, h * aspect);
    g.scale(w / width, 1);
    draw(g, width, h);
  });
}

// On mobile, spend a bounded amount of extra memory on the object being read.
// Keep its small maps intact so the walkthrough never needs to rebuild them.
export function detailTextures(root) {
  if (!graphics.mobile) return;
  const slots = [], maps = new Map();
  let pixels = 0;
  root.traverse(obj => {
    if (!obj.material) return;
    for (const mat of Array.isArray(obj.material) ? obj.material : [obj.material]) {
      for (const key of ['map', 'emissiveMap']) {
        const original = mat[key], recipe = drawings.get(original);
        if (!recipe) continue;
        slots.push({ mat, key, original });
        if (maps.has(original)) continue;
        maps.set(original, recipe);
        pixels += recipe.w * recipe.h;
      }
    }
  });
  const scale = Math.min(1, Math.sqrt(graphics.detailPixels / pixels));
  if (!pixels || scale <= graphics.textureScale) return;
  for (const [original, { w, h, draw, opts }] of maps) {
    maps.set(original, canvasTexture(w, h, draw, { ...opts, scale }));
  }
  for (const { mat, key, original } of slots) mat[key] = maps.get(original) ?? original;
  return () => {
    for (const { mat, key, original } of slots) mat[key] = original;
    for (const tex of maps.values()) {
      if (!tex) continue;
      tex.dispose();
      tex.image.width = tex.image.height = 0;
    }
  };
}

// Split text into lines that fit maxW, respecting explicit newlines.
export function wrapLines(g, text, maxW) {
  const out = [];
  for (const para of String(text).split('\n')) {
    if (para === '') { out.push(''); continue; }
    let line = '';
    // Chinese can wrap between characters. Keep Latin names, numbers and
    // closing punctuation together, including mixed-language captions.
    const cjk = /\p{Script=Han}/u.test(para);
    const words = cjk ? para.match(/[“《（]?(?:[A-Za-z0-9.+#-]+|.)[，。！？、；：”》）]*/gu) : para.split(' ');
    for (const word of words) {
      const test = line && !cjk ? line + ' ' + word : line + word;
      if (g.measureText(test).width > maxW && line) { out.push(line); line = word.trimStart(); }
      else line = test;
    }
    out.push(line);
  }
  return out;
}

export function drawWrapped(g, text, x, y, maxW, lineH) {
  for (const l of wrapLines(g, text, maxW)) { g.fillText(l, x, y); y += lineH; }
  return y;
}

// Deterministic PRNG so procedural textures look identical on every visit.
export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function speckle(g, w, h, n, colors, rand, size = 1.5) {
  for (let i = 0; i < n; i++) {
    g.fillStyle = colors[(rand() * colors.length) | 0];
    const s = rand() * size + 0.4;
    g.fillRect(rand() * w, rand() * h, s, s);
  }
}

// ---- Architectural surfaces --------------------------------------------------

export function floorTexture() {
  return canvasTexture(1024, 1024, (g, w, h) => {
    const r = rng(7);
    g.fillStyle = '#d9d4cb'; g.fillRect(0, 0, w, h);
    // four large stone slabs per tile with faint tonal variation
    const n = 2, s = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const v = 200 + r() * 22;
      g.fillStyle = `rgb(${v + 6},${v + 2},${v - 6})`;
      g.fillRect(i * s, j * s, s, s);
      // soft clouds
      for (let k = 0; k < 40; k++) {
        const gx = i * s + r() * s, gy = j * s + r() * s, rad = 20 + r() * 90;
        const gr = g.createRadialGradient(gx, gy, 0, gx, gy, rad);
        const a = 0.025 + r() * 0.03;
        gr.addColorStop(0, `rgba(${r() > 0.5 ? '255,250,240' : '150,140,128'},${a})`);
        gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr; g.fillRect(gx - rad, gy - rad, rad * 2, rad * 2);
      }
    }
    speckle(g, w, h, 9000, ['rgba(90,80,70,0.25)', 'rgba(255,255,255,0.35)', 'rgba(120,110,95,0.2)'], r, 1.6);
    // grout
    g.strokeStyle = 'rgba(70,64,58,0.55)'; g.lineWidth = 3;
    for (let i = 0; i <= n; i++) {
      g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, h); g.stroke();
      g.beginPath(); g.moveTo(0, i * s); g.lineTo(w, i * s); g.stroke();
    }
  }, { repeat: [1, 1] });
}

export function plasterTexture(base = '#ece7de', seed = 3) {
  return canvasTexture(512, 512, (g, w, h) => {
    const r = rng(seed);
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 120; k++) {
      const gx = r() * w, gy = r() * h, rad = 10 + r() * 60;
      const gr = g.createRadialGradient(gx, gy, 0, gx, gy, rad);
      gr.addColorStop(0, `rgba(${r() > 0.5 ? '255,255,255' : '0,0,0'},0.03)`);
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(gx - rad, gy - rad, rad * 2, rad * 2);
    }
    speckle(g, w, h, 4000, ['rgba(0,0,0,0.05)', 'rgba(255,255,255,0.08)'], r, 1.2);
  }, { repeat: [1, 1] });
}

export function marbleTexture(seed = 11, tint = [244, 241, 235]) {
  return canvasTexture(512, 512, (g, w, h) => {
    const r = rng(seed);
    g.fillStyle = `rgb(${tint.join(',')})`; g.fillRect(0, 0, w, h);
    for (let v = 0; v < 18; v++) {
      g.beginPath();
      let x = r() * w, y = 0;
      g.moveTo(x, y);
      while (y < h) { x += (r() - 0.5) * 40; y += 10 + r() * 20; g.lineTo(x, y); }
      g.strokeStyle = `rgba(120,115,110,${0.05 + r() * 0.12})`;
      g.lineWidth = 0.5 + r() * 2.5; g.stroke();
    }
    speckle(g, w, h, 2500, ['rgba(0,0,0,0.04)', 'rgba(255,255,255,0.2)'], r, 1.2);
  }, { repeat: [1, 1] });
}

export function stoneTexture(seed = 5, base = [150, 144, 134]) {
  return canvasTexture(512, 512, (g, w, h) => {
    const r = rng(seed);
    g.fillStyle = `rgb(${base.join(',')})`; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 300; k++) {
      const gx = r() * w, gy = r() * h, rad = 4 + r() * 40;
      const gr = g.createRadialGradient(gx, gy, 0, gx, gy, rad);
      gr.addColorStop(0, `rgba(${r() > 0.5 ? '255,255,255' : '0,0,0'},${0.04 + r() * 0.06})`);
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(gx - rad, gy - rad, rad * 2, rad * 2);
    }
    speckle(g, w, h, 12000, ['rgba(0,0,0,0.18)', 'rgba(255,255,255,0.18)', 'rgba(60,50,40,0.2)'], r, 1.8);
  }, { repeat: [1, 1] });
}

export function woodTexture(seed = 2, base = [122, 82, 50]) {
  return canvasTexture(512, 512, (g, w, h) => {
    const r = rng(seed);
    g.fillStyle = `rgb(${base.join(',')})`; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) {
      const d = Math.sin(y * 0.05 + r() * 0.4) * 10 + (r() - 0.5) * 18;
      g.fillStyle = `rgba(${d > 0 ? '255,220,180' : '40,20,5'},${Math.abs(d) / 120})`;
      g.fillRect(0, y, w, 2);
    }
    speckle(g, w, h, 1500, ['rgba(40,20,5,0.25)'], r, 2);
  }, { repeat: [1, 1] });
}

// ---- Text surfaces --------------------------------------------------------------

// The small slanted card that stands beside each artifact.
export function placardTexture({ title, date, short, cat }) {
  return canvasTexture(768, 512, (g, w, h) => {
    g.fillStyle = '#f7f4ee'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#1d1b19';
    g.fillRect(0, 0, 10, h);
    g.font = `600 46px ${FONT.display}`;
    let y = drawWrapped(g, title, 44, 74, w - 80, 52);
    g.font = `500 28px ${FONT.display}`;
    g.fillStyle = '#7a3b1e';
    g.fillText(date, 44, y + 6, w - 88);
    y += 54;
    g.fillStyle = '#2b2825';
    g.font = `25px ${FONT.display}`;
    drawWrapped(g, short, 44, y, w - 84, 33);
    g.font = `500 20px ${FONT.display}`;
    g.fillStyle = '#8b857c';
    g.fillText(cat, 44, h - 26);
    g.textAlign = 'right';
    g.fillText('MUSEUM OF ANCIENT SOFTWARE ENGINEERING', w - 30, h - 26);
  });
}

// A glowing display of monospaced lines (CRTs, LCDs, signs).
export function screenTexture(lines, opts = {}) {
  const {
    w = 1024, h = 768, bg = '#031007', fg = '#4dff88', size = 30, pad = 36,
    font = FONT.mono, scan = true, glow = true, lineH = size * 1.32, title,
  } = opts;
  return canvasTexture(w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    if (glow) {
      const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w * 0.7);
      gr.addColorStop(0, 'rgba(255,255,255,0.06)');
      gr.addColorStop(1, 'rgba(0,0,0,0.35)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }
    g.font = `${size}px ${font}`;
    g.textBaseline = 'top';
    let y = pad;
    if (title) {
      g.fillStyle = fg; g.fillRect(0, 0, w, size + 18);
      g.fillStyle = bg; g.fillText(title, pad, 9);
      y += size + 4;
    }
    for (const line of lines) {
      const segs = Array.isArray(line) ? line : [[line, fg]];
      let x = pad;
      for (const [txt, col] of segs) {
        g.fillStyle = col || fg;
        if (glow) { g.shadowColor = col || fg; g.shadowBlur = 8; }
        g.fillText(txt, x, y);
        x += g.measureText(txt).width;
      }
      y += lineH;
    }
    g.shadowBlur = 0;
    if (scan) {
      g.fillStyle = 'rgba(0,0,0,0.22)';
      for (let yy = 0; yy < h; yy += 4) g.fillRect(0, yy, w, 2);
    }
  });
}

// Engraved / painted lettering on any background.
export function textTexture(text, opts = {}) {
  const {
    w: width = 1024, h = 256, bg = null, color = '#222', font = FONT.sans, size = 80, weight = '600',
    align = 'center', lineH = size * 1.2, pad = 40, valign = 'middle', shadow = null, letterSpacing = 0,
  } = opts;
  const draw = (g, w) => {
    if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); }
    g.font = `${weight} ${size}px ${font}`;
    if (letterSpacing) g.letterSpacing = `${letterSpacing}px`;
    g.textAlign = align;
    g.textBaseline = 'middle';
    const lines = wrapLines(g, opts.localized ? tr(text) : text, w - pad * 2);
    const total = lines.length * lineH;
    let y = valign === 'top' ? pad + lineH / 2 : (h - total) / 2 + lineH / 2;
    const x = align === 'center' ? w / 2 : align === 'right' ? w - pad : pad;
    for (const l of lines) {
      if (shadow) { g.fillStyle = shadow; g.fillText(l, x + 2, y + 3); }
      g.fillStyle = color; g.fillText(l, x, y);
      y += lineH;
    }
  };
  return opts.localized
    ? signTexture(width, h, opts.aspect ?? width / h, draw)
    : canvasTexture(width, h, draw);
}

// Carved inscription on stone: dark recessed letters with a light lower lip.
export function carvedTexture(lines, opts = {}) {
  const { w = 1024, h = 1024, base = [168, 160, 148], size = 54, font = FONT.serif, seed = 9, align = 'center', lineH = size * 1.35, top = null, color = 'rgba(40,34,28,0.85)' } = opts;
  return canvasTexture(w, h, (g) => {
    const r = rng(seed);
    g.fillStyle = `rgb(${base.join(',')})`; g.fillRect(0, 0, w, h);
    speckle(g, w, h, 14000, ['rgba(0,0,0,0.12)', 'rgba(255,255,255,0.15)'], r, 2);
    for (let k = 0; k < 80; k++) {
      const gx = r() * w, gy = r() * h, rad = 20 + r() * 80;
      const gr = g.createRadialGradient(gx, gy, 0, gx, gy, rad);
      gr.addColorStop(0, `rgba(${r() > 0.5 ? '255,255,255' : '0,0,0'},0.05)`);
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(gx - rad, gy - rad, rad * 2, rad * 2);
    }
    g.textAlign = align;
    g.textBaseline = 'middle';
    let y = top ?? (h - lines.length * lineH) / 2 + lineH / 2;
    const x = align === 'center' ? w / 2 : 60;
    for (const ln of lines) {
      const L = typeof ln === 'string' ? { t: ln } : ln;
      g.font = `${L.weight || '600'} ${L.size || size}px ${L.font || font}`;
      g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillText(L.t, x + 1.5, y + 2);
      g.fillStyle = L.color || color; g.fillText(L.t, x, y);
      y += L.lh || lineH;
    }
  });
}

// ---- The archive (2847): hull panels, deck plates, holograms ----------------------

// Wall cladding: one tile covers 4 x 4 m in 2 m x 1 m panels with seams, vents and
// fasteners. Painted near-white so material.color can tint it from bone to graphite.
export function panelTexture(seed = 4) {
  return canvasTexture(1024, 1024, (g, w, h) => {
    const r = rng(seed);
    g.fillStyle = '#f2f3f4'; g.fillRect(0, 0, w, h);
    const cols = 2, rows = 4, pw = w / cols, ph = h / rows;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const x = i * pw, y = j * ph, v = 236 + r() * 14;
      const gr = g.createLinearGradient(x, y, x, y + ph);
      gr.addColorStop(0, `rgb(${v},${v + 1},${v + 3})`);
      gr.addColorStop(1, `rgb(${v - 10},${v - 9},${v - 7})`);
      g.fillStyle = gr; g.fillRect(x + 3, y + 3, pw - 6, ph - 6);
      // inner bevel highlight
      g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 2; g.strokeRect(x + 6, y + 6, pw - 12, ph - 12);
      // fasteners
      g.fillStyle = 'rgba(80,86,96,0.45)';
      for (const [fx, fy] of [[14, 14], [pw - 14, 14], [14, ph - 14], [pw - 14, ph - 14]]) { g.beginPath(); g.arc(x + fx, y + fy, 3, 0, Math.PI * 2); g.fill(); }
      const k = r();
      if (k < 0.18) { // vent slits
        g.fillStyle = 'rgba(40,46,56,0.55)';
        for (let s = 0; s < 9; s++) g.fillRect(x + pw * 0.62 + s * 14, y + ph * 0.3, 6, ph * 0.4);
      } else if (k < 0.32) { // service hatch outline + label strip
        g.strokeStyle = 'rgba(60,66,76,0.35)'; g.lineWidth = 2; g.strokeRect(x + pw * 0.08, y + ph * 0.25, pw * 0.22, ph * 0.5);
        g.fillStyle = 'rgba(60,66,76,0.3)'; g.fillRect(x + pw * 0.36, y + ph * 0.42, pw * 0.16, 5);
      }
    }
    // seams (drawn last so they tile across edges)
    g.fillStyle = 'rgba(30,34,40,0.8)';
    for (let i = 0; i <= cols; i++) { g.fillRect(i * pw - 2, 0, 4, h); }
    for (let j = 0; j <= rows; j++) { g.fillRect(0, j * ph - 2, w, 4); }
    speckle(g, w, h, 3000, ['rgba(0,0,0,0.04)', 'rgba(255,255,255,0.06)'], r, 1.2);
  }, { repeat: [1, 1] });
}

// Deck plating: one tile covers 4 x 4 m in 2 m plates, each with a fine inset border
// and corner markers. Neutral grey so it can be tinted light (lobby) or dark (halls).
export function deckTexture(seed = 12) {
  return canvasTexture(1024, 1024, (g, w, h) => {
    const r = rng(seed);
    g.fillStyle = '#d8dadd'; g.fillRect(0, 0, w, h);
    const n = 2, s = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const x = i * s, y = j * s, v = 214 + r() * 16;
      g.fillStyle = `rgb(${v},${v + 1},${v + 3})`; g.fillRect(x, y, s, s);
      for (let k = 0; k < 24; k++) {
        const gx = x + r() * s, gy = y + r() * s, rad = 30 + r() * 120;
        const gr = g.createRadialGradient(gx, gy, 0, gx, gy, rad);
        gr.addColorStop(0, `rgba(${r() > 0.5 ? '255,255,255' : '120,126,136'},0.035)`);
        gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr; g.fillRect(gx - rad, gy - rad, rad * 2, rad * 2);
      }
      g.strokeStyle = 'rgba(90,96,106,0.35)'; g.lineWidth = 2; g.strokeRect(x + 26, y + 26, s - 52, s - 52);
      g.fillStyle = 'rgba(90,96,106,0.45)';
      for (const [cx, cy] of [[26, 26], [s - 26, 26], [26, s - 26], [s - 26, s - 26]]) g.fillRect(x + cx - 7, y + cy - 7, 14, 14);
    }
    speckle(g, w, h, 6000, ['rgba(40,44,50,0.12)', 'rgba(255,255,255,0.25)'], r, 1.4);
    g.fillStyle = 'rgba(28,32,38,0.85)';
    for (let i = 0; i <= n; i++) { g.fillRect(i * s - 2, 0, 4, h); g.fillRect(0, i * s - 2, w, 4); }
  }, { repeat: [1, 1] });
}

// A holographic caption: translucent glass with an accent bar, corner brackets and light text.
export function holoPlacardTexture(ex) {
  const { cat, accent } = ex;
  return localizedTexture(768, 512, (g, w, h) => {
    const { title, date, short } = record(ex);
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, 'rgba(10,22,34,0.92)'); gr.addColorStop(1, 'rgba(6,12,20,0.92)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 4) { g.fillStyle = 'rgba(140,220,255,0.025)'; g.fillRect(0, y, w, 1); }
    g.fillStyle = accent; g.fillRect(0, 0, w, 6);
    g.strokeStyle = 'rgba(150,225,255,0.55)'; g.lineWidth = 3;
    const b = 26;
    for (const [x, y, dx, dy] of [[8, 8, 1, 1], [w - 8, 8, -1, 1], [8, h - 8, 1, -1], [w - 8, h - 8, -1, -1]]) {
      g.beginPath(); g.moveTo(x + dx * b, y); g.lineTo(x, y); g.lineTo(x, y + dy * b); g.stroke();
    }
    g.fillStyle = '#f2f8fb';
    g.font = `600 44px ${FONT.title}`;
    let y = drawWrapped(g, title, 44, 80, w - 88, 50);
    g.font = `500 25px ${FONT.display}`;
    g.fillStyle = accent;
    g.fillText(date, 44, y + 4, w - 88);
    y += 50;
    g.fillStyle = 'rgba(214,232,240,0.92)';
    g.font = `${t(25, 30)}px ${FONT.display}`;
    drawWrapped(g, short.replace(/<[^>]*>/g, ''), 44, y, w - 88, t(33, 44));
    g.font = `500 20px ${FONT.display}`;
    g.fillStyle = 'rgba(150,200,220,0.7)';
    g.fillText(cat, 44, h - 26);
    g.textAlign = 'right';
    g.fillText(t('MASE · ORBITAL ARCHIVE', 'MASE · 轨道档案馆'), w - 40, h - 26);
  });
}

// Vertical fade (bright at the bottom) for the light curtains that rise around exhibits.
export function curtainTexture() {
  return canvasTexture(16, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, h, 0, 0);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.25, 'rgba(255,255,255,0.35)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 8) { g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, y, w, 3); }
  });
}

// Equirectangular nebula: soft coloured clouds on black (stars are separate points).
export function nebulaTexture(seed = 2847) {
  return canvasTexture(2048, 1024, (g, w, h) => {
    const r = rng(seed);
    g.fillStyle = '#010205'; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'lighter';
    // a faint galactic band, tilted, wrapping around the sky
    for (let i = 0; i < 260; i++) {
      const x = r() * w, band = h * 0.5 + Math.sin((x / w) * Math.PI * 2) * h * 0.16;
      const y = band + (r() - 0.5) * h * 0.18, rad = 30 + r() * 110;
      const gr = g.createRadialGradient(x, y, 0, x, y, rad);
      const c = r() < 0.5 ? '120,140,200' : r() < 0.5 ? '170,120,190' : '200,170,150';
      gr.addColorStop(0, `rgba(${c},${0.025 + r() * 0.03})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr;
      for (const ox of [-w, 0, w]) g.fillRect(x + ox - rad, y - rad, rad * 2, rad * 2);
    }
    // two distant nebulae
    for (const [cx, cy, col] of [[w * 0.18, h * 0.32, '60,120,200'], [w * 0.63, h * 0.62, '190,80,140']]) {
      for (let i = 0; i < 70; i++) {
        const x = cx + (r() - 0.5) * 340, y = cy + (r() - 0.5) * 200, rad = 20 + r() * 110;
        const gr = g.createRadialGradient(x, y, 0, x, y, rad);
        gr.addColorStop(0, `rgba(${col},${0.03 + r() * 0.04})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
      }
    }
    g.globalCompositeOperation = 'source-over';
  });
}

// Soft radial blob used for light pools and contact shadows.
export function radialTexture(inner = 'rgba(255,255,255,1)', outer = 'rgba(255,255,255,0)') {
  return canvasTexture(256, 256, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    gr.addColorStop(0, inner);
    gr.addColorStop(1, outer);
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
}

// Vertical fade for fake volumetric light shafts.
export function beamTexture() {
  return canvasTexture(64, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, 'rgba(255,255,255,0.9)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const gx = g.createLinearGradient(0, 0, w, 0);
    gx.addColorStop(0, 'rgba(0,0,0,1)'); gx.addColorStop(0.5, 'rgba(0,0,0,0)'); gx.addColorStop(1, 'rgba(0,0,0,1)');
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = gx; g.fillRect(0, 0, w, h);
  });
}
