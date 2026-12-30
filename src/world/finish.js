// The camera's finish: a colour grade, lens fringing toward the edges, a vignette and fine
// film grain, applied after tone mapping. And dust: motes drifting in the air around the
// visitor, so the light has something to fall through.
import * as THREE from 'three';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

export function createBloom(width, height) {
  const pass = new UnrealBloomPass(new THREE.Vector2(width, height), .21, .28, .52);
  pass.materialHighPassFilter.fragmentShader = bloomPrefilter;
  return pass;
}

// UnrealBloomPass starts at half resolution. Extract light before averaging the
// four source pixels, so straddling two bloom texels doesn't switch a lamp off.
const bloomPrefilter = /* glsl */`
  uniform sampler2D tDiffuse;
  uniform float luminosityThreshold;
  varying vec2 vUv;

  vec3 lightAt(vec2 uv) {
    vec3 c = clamp(texture2D(tDiffuse, uv).rgb, 0., 65504.);
    float l = dot(c, vec3(.2126, .7152, .0722));
    float knee = .5 * luminosityThreshold;
    float x = clamp(l - luminosityThreshold + knee, 0., 2. * knee);
    float bright = max(l - luminosityThreshold, x * x / (4. * knee));
    return c * (bright / max(l, .0001));
  }
  void main() {
    vec2 d = .5 / vec2(textureSize(tDiffuse, 0));
    vec3 sum = lightAt(vUv + d) + lightAt(vUv - d)
             + lightAt(vUv + vec2(d.x, -d.y)) + lightAt(vUv + vec2(-d.x, d.y));
    gl_FragColor = vec4(.25 * sum, 1.);
  }`;

export const FinishShader = {
  name: 'FinishShader',
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uRes: { value: new THREE.Vector2(1, 1) },
  },
  vertexShader: /* glsl */`
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform vec2 uRes;
    varying vec2 vUv;
    float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    void main() {
      vec2 d = vUv - 0.5;
      float r2 = dot(d, d);
      // lens fringing: red and blue part a little toward the edges, none at the centre
      vec2 off = d * r2 * 0.001;
      vec3 c = vec3(texture2D(tDiffuse, vUv - off).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv + off).b);
      // grade: cool shadows, faintly warm highlights, a gentle S-curve
      float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
      c += vec3(-0.012, 0.002, 0.02) * (1.0 - smoothstep(0.0, 0.4, l));
      c += vec3(0.014, 0.006, -0.01) * smoothstep(0.55, 1.0, l);
      c = mix(c, c * c * (3.0 - 2.0 * c), 0.16);
      // vignette
      c *= mix(1.0, smoothstep(0.92, 0.2, length(d * vec2(1.0, 0.82)) * 1.2), 0.16);
      // grain, finer than a pixel at high density
      c += (hash(floor(vUv * uRes) + fract(uTime * 7.3) * 113.0) - 0.5) * 0.006;
      gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
    }`,
};

// Dust: a tile of motes that wraps around the eye, so they surround the visitor wherever
// they walk. One draw call; motion lives in the vertex shader.
export class Dust {
  constructor(count = 1400, size = 11) {
    const L = size, pos = new Float32Array(count * 3), seed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = Math.random() * L;
      pos[i * 3 + 1] = Math.random() * L;
      pos[i * 3 + 2] = Math.random() * L;
      seed[i] = Math.random();
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    this.uniforms = {
      uEye: { value: new THREE.Vector3() },
      uTime: { value: 0 },
      uScale: { value: 600 },
      uL: { value: L },
    };
    const mat = new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */`
        attribute float aSeed;
        uniform vec3 uEye; uniform float uTime, uScale, uL;
        varying float vA;
        void main() {
          vec3 p = position;
          float s = aSeed * 6.2831;
          p += vec3(sin(uTime * 0.11 + s * 3.0), 0.6 * sin(uTime * 0.07 + s * 5.0), cos(uTime * 0.09 + s * 2.0)) * 0.45;
          p.y += uTime * (0.012 + 0.02 * aSeed);
          p = mod(p - uEye + 0.5 * uL, uL) - 0.5 * uL + uEye;
          vec4 mv = viewMatrix * vec4(p, 1.0);
          float dist = length(mv.xyz);
          // only near the eye, never in its face, never under the deck, twinkling as they turn
          vA = smoothstep(5.5, 2.0, dist) * smoothstep(0.35, 0.9, dist) * step(0.05, p.y)
             * (0.35 + 0.65 * pow(0.5 + 0.5 * sin(uTime * (0.6 + aSeed) + s * 7.0), 3.0));
          gl_PointSize = max(1.5, (0.006 + 0.006 * aSeed) * uScale / dist);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */`
        varying float vA;
        void main() {
          float r = length(gl_PointCoord - 0.5);
          float a = smoothstep(0.5, 0.05, r) * vA * 0.55;
          gl_FragColor = vec4(vec3(1.0, 0.94, 0.84) * a, a);
        }`,
    });
    this.points = new THREE.Points(geo, mat);
    this.points.frustumCulled = false;
    this.points.renderOrder = 5;
  }

  update(eye, t, camera, heightPx) {
    this.uniforms.uEye.value.copy(eye);
    this.uniforms.uTime.value = t;
    this.uniforms.uScale.value = (heightPx / 2) * camera.projectionMatrix.elements[5];
  }
}
