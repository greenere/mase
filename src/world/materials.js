// Shared materials. Reusing instances keeps shader programs and draw state low.
import * as THREE from 'three';
import { floorTexture, plasterTexture, marbleTexture, stoneTexture, woodTexture, panelTexture, deckTexture, normalMapFrom } from './textures.js';

const std = (o) => new THREE.MeshStandardMaterial(o);

function tiled(tex, rx, ry) {
  const t = tex.clone();
  t.needsUpdate = true;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  return t;
}

export const TEX = {};
export const M = {};

export function buildMaterials() {
  TEX.floor = floorTexture();
  TEX.plaster = plasterTexture();
  TEX.marble = marbleTexture();
  TEX.stone = stoneTexture();
  TEX.wood = woodTexture();
  TEX.darkWood = woodTexture(4, [70, 44, 28]);
  TEX.panel = panelTexture();
  TEX.deck = deckTexture();
  TEX.panelN = normalMapFrom(TEX.panel, 2.6);
  TEX.deckN = normalMapFrom(TEX.deck, 2.2);
  const relief = (k) => ({ normalScale: new THREE.Vector2(k, k) });

  Object.assign(M, {
    // the archive itself (2847): hull cladding, deck plates, light
    hull: std({ map: TEX.panel, normalMap: TEX.panelN, ...relief(0.8), color: 0x8a939e, roughness: 0.42, metalness: 0.08 }),
    hullDark: std({ map: TEX.panel, normalMap: TEX.panelN, ...relief(0.8), color: 0x2a2f37, roughness: 0.5, metalness: 0.2 }),
    hullCeiling: std({ map: TEX.panel, normalMap: TEX.panelN, ...relief(0.6), color: 0x464d56, roughness: 0.55, metalness: 0.1 }),
    deck: std({ map: TEX.deck, normalMap: TEX.deckN, ...relief(0.7), color: 0x5c646e, roughness: 0.52, metalness: 0.08, envMapIntensity: 0.45 }),
    deckDark: std({ map: TEX.deck, normalMap: TEX.deckN, ...relief(0.7), color: 0x2e333b, roughness: 0.55, metalness: 0.2, envMapIntensity: 0.3 }),
    frame: std({ color: 0x1b1f26, roughness: 0.32, metalness: 0.7 }),
    shell: std({ color: 0x9ea6b0, roughness: 0.3, metalness: 0.35 }),
    // plinths: graphite bodies under a pale stone cap, so the objects on them carry the light
    plinthBody: std({ color: 0x252a31, roughness: 0.36, metalness: 0.4, envMapIntensity: 0.8 }),
    plinthTop: std({ color: 0xd2d6da, roughness: 0.45, metalness: 0.0 }),
    glow: glow(0xd8f4ff, 2.6),
    glowCyan: glow(0x5fd8ff, 2.4),
    window: new THREE.MeshStandardMaterial({
      color: 0x9fd8ff, roughness: 0.02, metalness: 0.0, transparent: true, opacity: 0.06,
      depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.5,
    }),
    floor: std({ map: TEX.floor, roughness: 0.32, metalness: 0.0 }),
    wall: std({ map: TEX.plaster, color: 0xe6dfd3, roughness: 0.92 }),
    floorDark: std({ map: TEX.floor, color: 0x6f6961, roughness: 0.3, metalness: 0.0 }),
    ceilingDark: std({ color: 0x3a3936, roughness: 0.95 }),
    wallFinale: std({ map: TEX.plaster, color: 0x3b3631, roughness: 0.95 }),
    wallAccent: std({ color: 0x23262d, roughness: 0.8 }),
    ceiling: std({ color: 0xe9e5de, roughness: 0.95 }),
    trim: std({ color: 0x2a2724, roughness: 0.5, metalness: 0.2 }),
    plinth: std({ color: 0xf4f1ea, roughness: 0.78 }),
    plinthDark: std({ color: 0x1f2124, roughness: 0.55 }),
    marble: std({ map: TEX.marble, roughness: 0.28 }),
    marbleBlack: std({ color: 0x141416, roughness: 0.18, metalness: 0.1 }),
    stone: std({ map: TEX.stone, roughness: 0.9 }),
    darkMetal: std({ color: 0x2b2d31, roughness: 0.45, metalness: 0.75 }),
    steel: std({ color: 0xa6abb2, roughness: 0.3, metalness: 0.9 }),
    brass: std({ color: 0xc19a4b, roughness: 0.28, metalness: 1.0 }),
    copper: std({ color: 0xb87333, roughness: 0.35, metalness: 1.0 }),
    gold: std({ color: 0xe6c065, roughness: 0.2, metalness: 1.0 }),
    beige: std({ color: 0xd9ceb0, roughness: 0.6 }),
    beigeDark: std({ color: 0xb4a888, roughness: 0.6 }),
    putty: std({ color: 0xc8c2b4, roughness: 0.55 }),
    blackPlastic: std({ color: 0x1b1b1d, roughness: 0.5 }),
    greyPlastic: std({ color: 0x5c5f66, roughness: 0.55 }),
    whitePlastic: std({ color: 0xeeeeec, roughness: 0.4 }),
    paper: std({ color: 0xf1ead8, roughness: 0.95, side: THREE.DoubleSide }),
    paperGreenbar: std({ color: 0xe8f0e0, roughness: 0.95 }),
    wood: std({ map: TEX.wood, roughness: 0.6 }),
    darkWood: std({ map: TEX.darkWood, roughness: 0.5 }),
    rubberYellow: std({ color: 0xffcc1a, roughness: 0.35 }),
    orange: std({ color: 0xe8743b, roughness: 0.5 }),
    red: std({ color: 0xc62f2f, roughness: 0.4 }),
    green: std({ color: 0x2f8f4e, roughness: 0.5 }),
    blue: std({ color: 0x2f5fa8, roughness: 0.5 }),
    fabric: std({ color: 0x2e3440, roughness: 1.0 }),
    glass: new THREE.MeshStandardMaterial({
      color: 0xdff2ff, roughness: 0.05, metalness: 0.0, transparent: true, opacity: 0.12,
      depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 2.0,
    }),
    holo: new THREE.MeshBasicMaterial({ color: 0x7fe6ff, transparent: true, opacity: 0.85, toneMapped: false }),
    lightStrip: new THREE.MeshBasicMaterial({ color: 0xfff6e8, toneMapped: false }),
    black: new THREE.MeshBasicMaterial({ color: 0x050505 }),
  });
  // ceilings take the light of the cove strips from the station bake (bake.js)
  M.ceilingLit = M.hullCeiling.clone();
  M.ceilingDarkLit = M.hullDark.clone();
  M.ceilingLit.color.set(0xb6c2cf);
  M.ceilingDarkLit.color.set(0x96a2af);
  M.roof = M.hull.clone();
  M.roof.color.set(0x566579);
  M.roof.roughness = .68;
  M.tiled = tiled;
  return M;
}

// Self-lit strip: colour pushed past 1.0 so the bloom pass picks it up.
const glowCache = new Map();
export function glow(color, k = 2.4) {
  const key = `${new THREE.Color(color).getHexString()}:${k}`;
  if (!glowCache.has(key)) glowCache.set(key, new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k) }));
  return glowCache.get(key);
}

// A glow scaled to a target luminance, so saturated accents (deep blue, violet)
// bloom as readily as pale ones: the bloom pass thresholds on luminance.
export function neon(color, lum = 1.5) {
  const c = new THREE.Color(color);
  const l = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
  return glow(color, Math.min(6, lum / Math.max(l, 0.02)));
}

// Convenience: emissive "screen" material from a canvas texture.
export function screenMat(tex, intensity = 1) {
  return new THREE.MeshStandardMaterial({
    color: 0x000000, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: intensity,
    roughness: 0.25, metalness: 0,
  });
}

// Matte printed surface (paper, labels, sticky notes).
export function printMat(tex, opts = {}) {
  return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, ...opts });
}
