// Baked station light, drawn once at load from the floor plan:
// - occlusion: soft darkness where the deck meets walls, pillars and plinths
// - floor spill: the light of the strips along the foot of each wall, and of the light
//   tracks set into the deck, washed across the floor
// - ceiling spill: the cove strips' light washed across the ceilings
// Floors and ceilings read these maps through a second UV set in world x/z, so the effect
// adds no geometry and no draw calls, never flickers, and also works in VR (where there is
// no post-processing). Walls are shaded by height instead: see wallShade().
import * as THREE from 'three';
import { graphics } from './quality.js';
import { M } from './materials.js';
import { reflectiveFloor } from './reflect.js';

const X0 = -46, Z0 = -46, W = 92, D = 98, PX = graphics.mobile ? 6 : 12; // texels per metre
const cw = W * PX, ch = D * PX;
const px = (x) => (x - X0) * PX;
const pz = (z) => (z - Z0) * PX;

function canvas(fill) {
  const c = document.createElement('canvas');
  c.width = cw; c.height = ch;
  const g = c.getContext('2d');
  g.fillStyle = fill; g.fillRect(0, 0, cw, ch);
  return [c, g];
}

function texture(c, srgb) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.channel = 1;
  return t;
}

// A light's colour as an sRGB 0-255 triple, brightest channel at full, and a weight for
// how bright the strip itself is.
function tone(color) {
  const c = color.clone(), m = Math.max(c.r, c.g, c.b, 1e-4);
  const lum = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
  c.multiplyScalar(1 / m);
  const s = c.getRGB({ r: 0, g: 0, b: 0 }, THREE.SRGBColorSpace);
  return { rgb: [s.r, s.g, s.b].map((v) => Math.round(v * 255)), k: Math.min(1, Math.max(0.45, lum / 2)) };
}

// A band of light from segment a-b, fading over `reach` metres along n (or both ways).
function band(g, { a, b, n, color }, reach, alpha, both = false) {
  const { rgb, k } = tone(color);
  const col = (al) => `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${al})`;
  const sides = both ? [1, -1] : [1];
  for (const sg of sides) {
    const nx = n[0] * sg, nz = n[1] * sg;
    const gr = g.createLinearGradient(px(a[0]), pz(a[1]), px(a[0] + nx * reach), pz(a[1] + nz * reach));
    gr.addColorStop(0, col(alpha * k));
    gr.addColorStop(0.35, col(alpha * k * 0.45));
    gr.addColorStop(1, col(0));
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(px(a[0]), pz(a[1]));
    g.lineTo(px(b[0]), pz(b[1]));
    g.lineTo(px(b[0] + nx * reach), pz(b[1] + nz * reach));
    g.lineTo(px(a[0] + nx * reach), pz(a[1] + nz * reach));
    g.closePath();
    g.fill();
  }
}

export function bakeStation(museum) {
  // occlusion: every footprint that stands on the deck casts a soft shadow around itself
  const [aoC, ao] = canvas('#fff');
  const OFF = cw + 64; // draw each shape off the canvas; only its blurred shadow lands
  for (const b of museum.colliders) {
    if ((b.y0 ?? 0) > 0.3) continue;
    const wallish = b.hz <= 0.2 && b.hx > 0.4;
    ao.setTransform(1, 0, 0, 1, -OFF, 0);
    ao.translate(px(b.cx), pz(b.cz));
    if (!b.radius) ao.rotate(-Math.atan2(b.s, b.c));
    ao.shadowOffsetX = OFF;
    ao.shadowColor = wallish ? 'rgba(0,0,0,0.6)' : 'rgba(0,0,0,0.55)';
    ao.shadowBlur = (wallish ? 0.55 : 0.4) * PX;
    ao.fillStyle = '#000';
    if (b.radius) {
      ao.beginPath();
      ao.arc(0, 0, b.radius * PX, 0, Math.PI * 2);
      ao.fill();
    } else ao.fillRect(-b.hx * PX, -b.hz * PX, b.hx * 2 * PX, b.hz * 2 * PX);
  }
  ao.setTransform(1, 0, 0, 1, 0, 0);

  // light, added up
  const [flC, fl] = canvas('#000');
  const [ceC, ce] = canvas('#000');
  fl.globalCompositeOperation = ce.globalCompositeOperation = 'lighter';
  for (const l of museum.lightLines) {
    if (l.kind === 'base') band(fl, l, 0.95, 0.85);
    else if (l.kind === 'floor') band(fl, l, 0.3, 0.5, true);
    else if (l.kind === 'cove') band(ce, l, 1.6, 0.9);
  }

  // Colour reflected from the suspended installations, including the warm
  // and cool daylight that filters through the office blinds.
  for (const h of museum.halls) {
    if (h.custom) continue;
    const tint = { cards:'#ffae5b', oracles:'#ffce82', habitat:'#ff9759', ceremonies:'#8fd7ff' }[h.id] || h.accent;
    const wash = (ctx, dx, dz, radius, color) => {
      const p = h.toWorld(dx,dz);
      const x = px(p.x), z = pz(p.z), r = PX*radius;
      const grad = ctx.createRadialGradient(x,z,0,x,z,r);
      grad.addColorStop(0, color);
      grad.addColorStop(1, tint+'00');
      ctx.fillStyle = grad;
      ctx.fillRect(x-r,z-r,2*r,2*r);
    };
    wash(ce, 0,-2.65,6.3,tint+'ee');
    wash(fl, 0,-2.65,4,tint+'98');
    for (const s of [-1,1]) wash(fl,s*5.55,-6.8,3.6,tint+'bd');
  }

  // Soft pools under the cases keep small pieces visible against the darker deck.
  for (const ex of museum.exhibits) {
    if (ex.wall || ex.spot === false || ex.hall.custom) continue;
    const x = px(ex.center.x), y = pz(ex.center.z);
    const r = PX * Math.min(3.4, 1.8 + ex.hit.br);
    const gr = fl.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(255,233,207,.75)');
    gr.addColorStop(1, 'rgba(255,230,191,0)');
    fl.fillStyle = gr;
    fl.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const aoMap = texture(aoC, false), floorLight = texture(flC, true), ceilLight = texture(ceC, true);
  const floors = new Set([M.deck, M.deckDark]);
  for (const h of museum.halls) if (h.floor) floors.add(h.floor);
  for (const m of floors) {
    m.aoMap = aoMap;
    m.aoMapIntensity = 1;
    m.emissive = new THREE.Color(1, 1, 1);
    m.emissiveMap = floorLight;
    m.emissiveIntensity = m === M.deck ? .22 : .17;
    m.needsUpdate = true;
    if (!graphics.mobile) reflectiveFloor(m, m === M.deck ? .22 : .12, 2.5); // satin: a soft sheen, not a mirror
  }
  for (const m of [M.ceilingLit, M.ceilingDarkLit]) {
    m.emissive = new THREE.Color(1, 1, 1);
    m.emissiveMap = ceilLight;
    m.emissiveIntensity = 0.45;
    m.needsUpdate = true;
  }

  // the second UV set: world x/z mapped onto the maps
  const baked = new Set([...floors, M.ceilingLit, M.ceilingDarkLit]);
  museum.root.updateMatrixWorld(true);
  const v = new THREE.Vector3();
  museum.root.traverse((o) => {
    if (!o.isMesh || Array.isArray(o.material) || !baked.has(o.material)) return;
    const pos = o.geometry.attributes.position, uv1 = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
      uv1[i * 2] = (v.x - X0) / W;
      uv1[i * 2 + 1] = 1 - (v.z - Z0) / D;
    }
    o.geometry.setAttribute('uv1', new THREE.BufferAttribute(uv1, 2));
  });
}

// Walls shaded by height: darker where they meet the deck (the occlusion the floor map
// cannot reach), and lit by their own strips: `spill` is the colour of the strip at the
// foot of the wall, `cove` the height of the one under the ceiling.
export function wallShade(mat, { spill = null, cove = null } = {}) {
  const u = {
    uSpill: { value: spill ? tint(spill) : new THREE.Color(0, 0, 0) },
    uCoveY: { value: cove ?? 1e4 },
  };
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying float vWY;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvWY = (modelMatrix * vec4(transformed, 1.0)).y;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vWY;\nuniform vec3 uSpill;\nuniform float uCoveY;')
      .replace('#include <aomap_fragment>', `#include <aomap_fragment>
        float wallAO = mix(0.45, 1.0, smoothstep(-0.05, 0.85, vWY));
        reflectedLight.indirectDiffuse *= wallAO;
        reflectedLight.indirectSpecular *= wallAO;
        reflectedLight.directDiffuse *= mix(1.0, wallAO, 0.6);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += uSpill * (step(0.0, vWY) * exp(-max(vWY - 0.1, 0.0) / 0.24) + 0.55 * exp(-abs(vWY - uCoveY) / 0.45));`);
  };
  mat.customProgramCacheKey = () => 'wallShade';
  return mat;
}

function tint(color) {
  const c = color.clone(), m = Math.max(c.r, c.g, c.b, 1e-4);
  return c.multiplyScalar(0.075 / m);
}
