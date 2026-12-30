// A solid centimetre-wide lamp can wink out between pixel centres. Draw a ribbon
// around its centreline and integrate the light over a soft pixel footprint.
// The normal slot carries the line direction through static batching.
import * as THREE from 'three';

function stripMaterial(reflect, inlay = false) {
  const material = new THREE.ShaderMaterial({
    defines: { INLAY: inlay, FILTER_RADIUS: 1.6 },
    vertexColors: true, side: THREE.DoubleSide, transparent: true, depthWrite: false,
    uniforms: { viewport: { value: new THREE.Vector4() } },
    vertexShader: /* glsl */`
      uniform vec4 viewport;
      varying vec2 band;
      varying vec3 radiance;
      void main() {
        vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        #ifdef INLAY
          band = uv;
        #else
          vec4 d = projectionMatrix * vec4(normalMatrix * normal, 0.);
          vec2 along = (d.xy * p.w - p.xy * d.w) * viewport.zw;
          vec2 across = vec2(-along.y, along.x) * inversesqrt(max(dot(along, along), 1e-12));
          // Work in clip space so lines crossing the near plane stay continuous.
          float radius = uv.y * .5 * viewport.w * projectionMatrix[1][1];
          float offset = uv.x * (radius + FILTER_RADIUS * p.w);
          p.xy += across * (2. * offset) / viewport.zw;
          band = vec2(offset, radius);
        #endif
        radiance = color;
        gl_Position = p;
      }`,
    fragmentShader: /* glsl */`
      varying vec2 band;
      varying vec3 radiance;
      void main() {
        #ifdef INLAY
          vec2 px = band / max(length(vec2(dFdx(band.x), dFdy(band.x))), 1e-6);
        #else
          vec2 px = band * gl_FragCoord.w;
        #endif
        float coverage = smoothstep(-FILTER_RADIUS, FILTER_RADIUS, px.x + px.y)
                       - smoothstep(-FILTER_RADIUS, FILTER_RADIUS, px.x - px.y);
        gl_FragColor = vec4(radiance, coverage);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  material.userData.reflectStrip = reflect;
  // The floor mirror, main view and XR eyes can all have different resolutions.
  if (!inlay) material.onBeforeRender = renderer => renderer.getCurrentViewport(material.uniforms.viewport.value);
  return material;
}

const bright = stripMaterial(true), dim = stripMaterial(false);
const inlay = stripMaterial(false, true);
const axes = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };

function ribbon(path, radius, lamp, flat = false) {
  const { r, g, b } = lamp.color;
  const reflect = !lamp.userData.noReflect && .2126*r + .7152*g + .0722*b > .9;
  const geometry = new THREE.BufferGeometry();
  const points = [], normals = [], uv = [], colors = [], indices = [];
  for (const [x, y, z, dx, dy, dz] of path) {
    const i = points.length / 3;
    if (i) indices.push(i-2, i, i-1, i-1, i, i+1);
    for (const side of [-1, 1]) {
      // A recessed track must stay coplanar with the deck at grazing angles.
      // Leave room either side to filter across its edges in the fragment shader.
      const offset = flat ? side * (radius + .32) : 0;
      points.push(x - dz * offset, y, z + dx * offset);
      normals.push(dx, dy, dz);
      uv.push(flat ? offset : side, radius);
      colors.push(r, g, b);
    }
  }
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  const mesh = new THREE.Mesh(geometry, flat ? inlay : reflect ? bright : dim);
  mesh.renderOrder = -1; // under glass and the pulses moving along the deck
  return mesh;
}

function straight(length, axis) {
  const [x, y, z] = axes[axis];
  return [-length / 2, length / 2].map(t => [x*t, y*t, z*t, x, y, z]);
}

export function strip(length, width, lamp, axis = 'x') {
  return ribbon(straight(length, axis), width / 2, lamp);
}

export function deckStrip(length, width, lamp, axis = 'x') {
  return ribbon(straight(length, axis), width / 2, lamp, true);
}

export function lightRing(radius, tube, lamp, segments = 96, flat = false) {
  const path = Array.from({ length: segments + 1 }, (_, i) => {
    const a = i * 2 * Math.PI / segments, x = Math.cos(a), y = Math.sin(a);
    return flat ? [x*radius, 0, y*radius, -y, 0, x] : [x*radius, y*radius, 0, -y, x, 0];
  });
  return ribbon(path, tube, lamp, flat);
}

export function lightTube(points, radius, lamp, segments = 48) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
  const path = curve.getSpacedPoints(segments).map((p, i) =>
    [...p.toArray(), ...curve.getTangentAt(i / segments).toArray()]);
  return ribbon(path, radius, lamp);
}
