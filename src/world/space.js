// What lies outside the windows: the archive is a station in orbit around Mars.
// Nebula, stars, Mars and its two moons ride along with the camera (so they read as
// infinitely far away) and are drawn first without touching the depth buffer, so
// the building simply paints over them except where there is glass.
import * as THREE from 'three';
import { graphics } from './quality.js';
import { nebulaTexture, radialTexture, rng } from './textures.js';

const SKY_R = 190;

// One-off GPU bake of a Mars-like surface into an equirectangular texture:
// rgb = albedo (rust plains, dark provinces, craters, canyon, polar ice),
// a = night-side lights of the settlements (it is 2847, after all).
const BAKE_FRAG = /* glsl */`
  varying vec2 vUv;
  float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  vec3 hash3(vec3 p) {
    p = vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6)));
    return fract(sin(p) * 43758.5453);
  }
  float noise(vec3 x) {
    vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  float fbm(vec3 p) { float a = 0.5, s = 0.0; for (int i = 0; i < 7; i++) { s += a * noise(p); p = p * 2.03 + vec3(1.7, 9.2, 3.1); a *= 0.5; } return s; }
  // impact craters: spheres scattered on a lattice, cut by the planet's surface
  vec2 craters(vec3 p, float keep) {
    vec3 i = floor(p), f = fract(p);
    float rim = 0.0, bowl = 0.0;
    for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) {
      vec3 g = vec3(float(x), float(y), float(z));
      vec3 h = hash3(i + g);
      if (fract(h.x * 13.7 + h.z * 5.3) > keep) continue;
      float r = 0.14 + 0.3 * fract(h.y * 7.1 + h.x * 3.3);
      float d = length(g + h - f) / r;
      rim += smoothstep(0.72, 1.0, d) * (1.0 - smoothstep(1.0, 1.3, d));
      bowl += 1.0 - smoothstep(0.55, 0.95, d);
    }
    return vec2(min(rim, 1.0), min(bowl, 1.0));
  }
  float spot(vec3 d, float lat, float lon, float r0, float r1) {
    vec3 c = vec3(cos(lat) * sin(lon), sin(lat), cos(lat) * cos(lon));
    return 1.0 - smoothstep(r0, r1, acos(clamp(dot(d, c), -1.0, 1.0)));
  }
  void main() {
    float lon = (vUv.x - 0.5) * 6.2831853, lat = (vUv.y - 0.5) * 3.1415927;
    vec3 d = vec3(cos(lat) * sin(lon), sin(lat), cos(lat) * cos(lon));
    // plains: ochre to rust, with dark basaltic provinces
    float grain = fbm(d * 6.0 + 2.0);
    vec3 col = mix(vec3(0.66, 0.36, 0.18), vec3(0.47, 0.22, 0.11), smoothstep(0.35, 0.68, grain));
    float dark = smoothstep(0.5, 0.63, fbm(d * 1.5 + vec3(3.0, 1.0, 7.0))) * (1.0 - smoothstep(0.55, 0.85, d.y));
    col = mix(col, vec3(0.16, 0.095, 0.065), dark * 0.82);
    // a great impact basin, floored with pale dust
    float basin = spot(d, -0.74, 1.25, 0.24, 0.31);
    col = mix(col, vec3(0.72, 0.47, 0.3), basin * 0.8);
    col *= 1.0 - 0.25 * (spot(d, -0.74, 1.25, 0.31, 0.36) - basin);
    // a shield volcano: pale flanks, dark caldera
    col = mix(col, vec3(0.6, 0.38, 0.24), spot(d, 0.32, -2.33, 0.05, 0.12) * 0.6);
    col = mix(col, vec3(0.2, 0.12, 0.08), spot(d, 0.32, -2.33, 0.008, 0.018));
    // a canyon system along the equator, with settlements strung through it
    float run = 1.0 - smoothstep(0.75, 1.0, abs((lon + 1.25) / 0.62));
    float wob = (fbm(d * 14.0) - 0.5) * 0.05 + 0.03 * sin(lon * 7.0);
    float canyon = (1.0 - smoothstep(0.004, 0.02, abs(lat + 0.15 + wob))) * run;
    col = mix(col, vec3(0.1, 0.06, 0.045), canyon * 0.9);
    // craters at two scales
    vec2 c1 = craters(d * 7.0, 0.45), c2 = craters(d * 22.0, 0.35);
    col *= 1.0 - 0.3 * c1.y - 0.15 * c2.y;
    col += vec3(0.16, 0.11, 0.07) * (c1.x * 0.8 + c2.x * 0.45);
    // polar ice, the north cap larger
    float capN = smoothstep(0.9, 0.93, d.y + 0.04 * fbm(d * 12.0));
    float capS = smoothstep(0.94, 0.96, -d.y + 0.03 * fbm(d * 12.0 + 4.0));
    float frost = smoothstep(0.8, 0.9, abs(d.y)) * 0.25;
    col = mix(col, vec3(0.93, 0.91, 0.88), max(max(capN, capS), frost));
    // settlement lights: a few clustered provinces and the canyon floor
    float region = smoothstep(0.62, 0.72, fbm(d * 2.5 + 40.0)) * (1.0 - max(capN, capS));
    float pts = smoothstep(0.74, 0.86, noise(d * 110.0)) + 0.6 * smoothstep(0.8, 0.9, noise(d * 260.0));
    float lights = clamp(region * pts + canyon * smoothstep(0.55, 0.75, noise(d * 140.0)) * 1.5, 0.0, 1.0);
    gl_FragColor = vec4(col, lights);
  }`;

function bakePlanet(renderer) {
  const width = graphics.mobile ? 1024 : 2048;
  const rt = new THREE.WebGLRenderTarget(width, width / 2, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter });
  rt.texture.anisotropy = 4;
  rt.texture.wrapS = THREE.RepeatWrapping;
  const scene = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const mat = new THREE.ShaderMaterial({
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: BAKE_FRAG,
  });
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));
  const prevTarget = renderer.getRenderTarget(), prevXR = renderer.xr.enabled;
  renderer.xr.enabled = false;
  renderer.setRenderTarget(rt);
  renderer.render(scene, cam);
  renderer.setRenderTarget(prevTarget);
  renderer.xr.enabled = prevXR;
  scene.children[0].geometry.dispose();
  mat.dispose();
  return rt.texture;
}

// Lit sphere: lambert day side, settlement lights on the night side, a hazy rim.
const PLANET_VERT = /* glsl */`
  varying vec3 vN; varying vec3 vW; varying vec2 vUv; varying vec3 vP;
  void main() {
    vUv = uv; vP = position; vN = normalize(mat3(modelMatrix) * normal);
    vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz;
    vec3 transformed = position;
    #include <project_vertex>
  }`;
const PLANET_FRAG = /* glsl */`
  uniform sampler2D map; uniform vec3 sunDir; uniform float lights; uniform vec3 rimColor; uniform float gain; uniform float detail;
  varying vec3 vN; varying vec3 vW; varying vec2 vUv; varying vec3 vP;
  float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float noise(vec3 x) {
    vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  void main() {
    vec4 s = texture2D(map, vUv);
    if (detail > 0.0) {
      // fine structure the baked map cannot hold: cloud wisps and terrain grain
      vec3 q = normalize(vP) * 60.0;
      float d = noise(q) * 0.5 + noise(q * 2.1) * 0.3 + noise(q * 4.3) * 0.2;
      // Winds leave narrow bands of bright dust along the darker plains.
      // Warp them in object space so they turn with Mars at every zoom.
      vec3 drift = q * vec3(3., 11., 3.) + d * vec3(9., 18., 9.);
      float dunes = noise(drift) * .54 + noise(drift*2.45) * .26 + noise(drift*6.2)*.2;
      float relief = noise(q*12. + d*8.)*.64 + noise(q*33.)*.36;
      float bright = dot(s.rgb, vec3(0.33));
      s.rgb *= vec3(1.04,.95,.89) * (1. + (dunes-.5)*.35 + (relief-.5)*.32);
      s.rgb *= mix(1.0, 0.72 + d * 0.56, detail * (0.5 + bright));
      s.a *= smoothstep(0.3, 0.7, noise(q * 3.0));
    }
    vec3 n = normalize(vN), v = normalize(cameraPosition - vW);
    float ndl = dot(n, sunDir);
    float day = smoothstep(-0.12, 0.2, ndl);
    vec3 col = s.rgb * (max(ndl, 0.0) * 1.7 + 0.006) * gain;
    vec3 h = normalize(sunDir + v);
    col += vec3(1.0, 0.92, 0.8) * pow(max(dot(n, h), 0.0), 60.0) * 0.5 * (1.0 - step(0.05, s.r + s.g)) * day;
    col += vec3(1.0, 0.78, 0.5) * s.a * (1.0 - day) * 1.6 * lights;
    float rim = pow(1.0 - max(dot(n, v), 0.0), 2.5);
    col += rimColor * rim * smoothstep(-0.35, 0.4, ndl);
    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

// Halo just beyond the limb, computed from how close each view ray passes the centre.
const HALO_FRAG = /* glsl */`
  uniform vec3 center; uniform float radius; uniform float thickness; uniform vec3 sunDir; uniform vec3 rimColor;
  varying vec3 vN; varying vec3 vW; varying vec2 vUv;
  void main() {
    vec3 dir = normalize(vW - cameraPosition), oc = center - cameraPosition;
    float t = dot(oc, dir); vec3 closest = cameraPosition + dir * t;
    float b = length(closest - center);
    float k = 1.0 - clamp((b - radius) / thickness, 0.0, 1.0);
    float sun = smoothstep(-0.4, 0.5, dot(normalize(closest - center), sunDir));
    gl_FragColor = vec4(rimColor * pow(k, 3.0) * (0.15 + sun), 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

// Stereographic projection preserves circles anywhere in a wide viewfinder.
// A ray at angle a from the optical axis lands at 2 f tan(a/2), with the
// same central scale as the station's perspective camera. Apply it to the
// whole sky so the stars, moons and halo stay registered as we orbit.
const SKY_PROJECT = /* glsl */`
  #include <project_vertex>
  if (orbitLens) {
    float r = length(mvPosition.xyz);
    // Apply the poster's framing offset after stereographic projection.
    // Otherwise a lens shift stretches the planet near the image edges.
    float w = r - mvPosition.z;
    vec2 xy = 2.0 * vec2(projectionMatrix[0][0], projectionMatrix[1][1]) * mvPosition.xy;
    gl_Position = vec4(xy - projectionMatrix[2].xy * w, 0.04 * r, w);
  }`;

function moonTexture(base = '#6c5f56', seed = 77) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256;
  const g = c.getContext('2d'), r = rng(seed);
  g.fillStyle = base; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 320; i++) {
    const x = r() * 512, y = 16 + r() * 224, rad = 2 + r() * (r() < 0.08 ? 26 : 8);
    g.fillStyle = r() < 0.55 ? 'rgba(30,24,20,0.35)' : 'rgba(190,175,160,0.2)';
    g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
  // grooves, as on Phobos
  g.strokeStyle = 'rgba(25,20,16,0.25)'; g.lineWidth = 2;
  for (let i = 0; i < 14; i++) { const y = 60 + r() * 140; g.beginPath(); g.moveTo(r() * 200, y); g.lineTo(260 + r() * 250, y + (r() - 0.5) * 40); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// A small irregular moon: a sphere pushed into a potato and dented by big craters.
function lumpyGeometry(radius, seed, stretch) {
  const g = new THREE.SphereGeometry(radius, 48, 24);
  const p = g.attributes.position, r = rng(seed), v = new THREE.Vector3();
  const dents = Array.from({ length: 6 }, () => [new THREE.Vector3(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1).normalize(), 0.15 + r() * 0.35, 0.05 + r() * 0.12]);
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    let k = 1 + 0.07 * Math.sin(v.x * 3.1 + 1.3) * Math.sin(v.y * 2.7 + 0.4) + 0.05 * Math.sin(v.z * 4.3 + 2.1);
    for (const [dir, w, amp] of dents) {
      const a = 1 - v.dot(dir);
      if (a < w) k -= amp * Math.cos((a / w) * Math.PI / 2);
    }
    v.multiplyScalar(radius * k).multiply(stretch);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

// Mars hangs below the station, its limb rising to the south where the Atrium's
// windows look out; the sun is low in the east, so the west of the disc is night.
const PLANET_DIR = new THREE.Vector3(0, -0.8, 0.6).normalize();
const SUN_DIR = new THREE.Vector3(1, 0.3, -0.2).normalize();
const PHOBOS_DIR = new THREE.Vector3(-0.9, 0.13, 0.42).normalize();
const DEIMOS_DIR = new THREE.Vector3(0.62, 0.3, -0.72).normalize();

export class Sky {
  constructor(renderer) {
    this.group = new THREE.Group();
    this.group.name = 'sky';
    this.orbitLens = { value: false };
    const skyMat = params => ({
      depthTest: false, depthWrite: false, fog: false, ...params,
      onBeforeCompile: shader => {
        shader.uniforms.orbitLens = this.orbitLens;
        shader.vertexShader = 'uniform bool orbitLens;\n' +
          shader.vertexShader.replace('#include <project_vertex>', SKY_PROJECT);
      },
    });
    let order = -100;
    const add = (o) => { o.renderOrder = order++; o.frustumCulled = false; this.group.add(o); return o; };

    // nebula shell
    add(new THREE.Mesh(new THREE.SphereGeometry(SKY_R, 48, 24),
      new THREE.MeshBasicMaterial(skyMat({ map: nebulaTexture(), side: THREE.BackSide }))));

    // stars: many faint, a few bright
    const r = rng(31);
    const dot = radialTexture('rgba(255,255,255,1)', 'rgba(255,255,255,0)');
    for (const [n, size, bright] of [[5200, 1.6, 0.75], [520, 3.2, 1.6]]) {
      const pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        const u = r() * 2 - 1, a = r() * Math.PI * 2, s = Math.sqrt(1 - u * u);
        pos.set([Math.cos(a) * s * SKY_R * 0.95, u * SKY_R * 0.95, Math.sin(a) * s * SKY_R * 0.95], i * 3);
        const tint = r(), k = bright * (0.4 + r() * 0.6);
        col.set(tint < 0.15 ? [k, k * 0.82, k * 0.62] : tint < 0.3 ? [k * 0.75, k * 0.85, k] : [k, k, k], i * 3);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
      add(new THREE.Points(geo, new THREE.PointsMaterial(skyMat({
        size, sizeAttenuation: false, vertexColors: true, map: dot, blending: THREE.AdditiveBlending, alphaTest: 0.01,
      }))));
    }

    // Mars: a thin dusty halo first, the disc paints over its middle
    this.planetD = 170; this.planetR = this.planetD * Math.sin(THREE.MathUtils.degToRad(60));
    const tex = bakePlanet(renderer);
    const sunU = { value: new THREE.Vector3(1, 0, 0) };
    this.sunU = sunU;
    const rimColor = { value: new THREE.Color(0.95, 0.62, 0.42) };
    this.halo = add(new THREE.Mesh(new THREE.SphereGeometry(this.planetR * 1.05, 64, 32), new THREE.ShaderMaterial(skyMat({
      vertexShader: PLANET_VERT, fragmentShader: HALO_FRAG, side: THREE.BackSide, blending: THREE.AdditiveBlending,
      uniforms: { center: { value: new THREE.Vector3() }, radius: { value: this.planetR }, thickness: { value: this.planetR * 0.035 }, sunDir: sunU, rimColor },
    }))));
    this.planet = add(new THREE.Mesh(new THREE.SphereGeometry(this.planetR, 96, 48), new THREE.ShaderMaterial(skyMat({
      vertexShader: PLANET_VERT, fragmentShader: PLANET_FRAG,
      uniforms: { map: { value: tex }, sunDir: sunU, lights: { value: 1 }, rimColor: { value: new THREE.Color(0.5, 0.33, 0.24) }, gain: { value: 0.95 }, detail: { value: graphics.low ? 0 : 1 } },
    }))));
    // Spin around the planet's own polar axis, keeping its tilt and the
    // world-space light direction fixed as terrain crosses the terminator.
    this.planet.rotation.set(0.35, 0, 0.2, 'XZY');

    // Phobos, close and lumpy, off the Atrium's starboard windows; Deimos small and far
    const moonMat = (map, gain) => new THREE.ShaderMaterial(skyMat({
      vertexShader: PLANET_VERT, fragmentShader: PLANET_FRAG,
      uniforms: { map: { value: map }, sunDir: sunU, lights: { value: 0 }, rimColor: { value: new THREE.Color(0, 0, 0) }, gain: { value: gain }, detail: { value: 0 } },
    }));
    this.phobos = add(new THREE.Mesh(lumpyGeometry(5.0, 11, new THREE.Vector3(1.3, 0.95, 1.05)), moonMat(moonTexture('#6c5f56', 77), 1.25)));
    this.deimos = add(new THREE.Mesh(lumpyGeometry(1.5, 23, new THREE.Vector3(1.2, 1, 0.9)), moonMat(moonTexture('#7d6e63', 5), 1.2)));

    this.planet.position.copy(PLANET_DIR).multiplyScalar(this.planetD);
    this.halo.position.copy(this.planet.position);
    sunU.value.copy(SUN_DIR);
    this.phobos.position.copy(PHOBOS_DIR).multiplyScalar(160);
    this.phobos.rotation.set(0.4, 1.1, 0.2);
    this.deimos.position.copy(DEIMOS_DIR).multiplyScalar(176);
  }

  // Follow the eye; the halo shader needs the world-space centre each frame.
  update(eye, t, orbit = false) {
    this.orbitLens.value = orbit;
    this.group.position.copy(eye);
    this.group.updateMatrixWorld();
    this.halo.material.uniforms.center.value.copy(this.planet.position).add(eye);
    this.planet.rotation.y = 0.6 + t * 0.004;
    this.phobos.rotation.y = 1.1 + t * 0.01;
  }
}
