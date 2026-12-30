import * as THREE from 'three';

const threads = [
  { noun: 'laptop', color: '#42e3ff', word: 'screen', weights: [87, 9, 4] },
  { noun: 'desk', color: '#ff946a', word: 'drawer', weights: [12, 83, 5] },
  { noun: 'rug', color: '#c194ff', word: 'fringe', weights: [4, 6, 90] },
];

// The fibre mesh and the moving beads share one parametric curve. Their position
// buffer holds (fraction of a turn, offset within a ribbon, ribbon number).
function weave(beads, uniforms) {
  const samples = beads ? 14 : 240, half = beads ? 3 : 10;
  const params = [], indices = [];
  for (let k = 0; k < threads.length; k++) {
    for (let i = -half; i <= half; i++) {
      const first = params.length / 3;
      for (let j = 0; j < samples; j++) {
        params.push(j / samples, i / half, k);
        if (!beads) indices.push(first + j, first + (j + 1) % samples);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(params, 3));
  if (!beads) geometry.setIndex(indices);
  // Use the physical envelope for the gallery's ray tests, reader and culling.
  geometry.boundingBox = new THREE.Box3(new THREE.Vector3(-2.65, -2.45, -1.6), new THREE.Vector3(2.65, 2.8, 1.6));
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 3.3);

  const material = new THREE.ShaderMaterial({
    uniforms, defines: beads ? { BEADS: 1 } : {},
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      uniform vec3 inks[3];
      uniform vec3 weights;
      uniform float clock, height;
      varying vec3 light;
      void main() {
        float k = position.z, across = position.y;
        float w = weights[int(k)];
        float speed = .052 + .006*k;
        float u = position.x;
        #ifdef BEADS
          u += speed*clock + k*.21 + across*.08;
        #endif
        float t = u * 6.2831853;
        float twist = 4.*t + k*2.094395 + clock*.44 + across*.94;
        float swell = .34 + .09*sin(6.*t - clock*1.1) + .13*w;
        float r = 1.53 + .68*cos(3.*t) + swell*cos(twist);
        float a = 2.*t + .105*sin(twist + t);
        vec3 p = vec3(-r*sin(a), r*cos(a), .98*sin(3.*t) + swell*sin(twist));
        vec4 eye = modelViewMatrix * vec4(p, 1.);
        gl_Position = projectionMatrix * eye;
        // A distant ribbon covers fewer pixels with the same number of
        // additive threads. Compensate to keep its individual colours.
        float scale = height * projectionMatrix[1][1] / -eye.z;
        vec3 ink = inks[int(k)];
        float shuttle = .5 + .5*cos(18.849556*(u - speed*clock - k*.21 - across*.08));
        float pulse = pow(shuttle, 14.);
        #ifdef BEADS
          gl_PointSize = clamp((.03 + .033*pulse + .036*w)*scale, 1., 32.);
          light = (ink + .32) * (.36 + w*3.) * (.7 + 2.*pulse);
        #else
          float edge = abs(across) > .95 ? 1.65 : .31;
          light = ink * clamp(scale/155., .33, 1.) * (.16 + 1.5*w) * (edge + 1.1*pulse);
        #endif
      }`,
    fragmentShader: `
      varying vec3 light;
      void main() {
        float falloff = 1.;
        #ifdef BEADS
          vec2 d = gl_PointCoord * 2. - 1.;
          falloff = pow(max(0., 1. - dot(d,d)), 3.);
        #endif
        gl_FragColor = vec4(light, falloff);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  return beads ? new THREE.Points(geometry, material) : new THREE.LineSegments(geometry, material);
}

export function makeLoom() {
  const cloth = new THREE.Group();
  const weights = new THREE.Vector3(.4, .3, .3), target = weights.clone();
  const uniforms = {
    height: { value: 720 }, weights: { value: weights }, clock: { value: 0 },
    inks: { value: threads.map(t => new THREE.Color(t.color)) },
  };
  cloth.add(weave(false, uniforms), weave(true, uniforms));
  let reading = false;
  return {
    cloth,
    update(t, dt, ex, { player, renderer }) {
      uniforms.height.value = renderer.domElement.height;
      uniforms.clock.value = t;
      cloth.rotation.y = .32 * Math.sin(t * .32);
      if (!reading) {
        for (let i = 0; i < 3; i++) target.setComponent(i, (1 + .68*Math.cos(.75*t - i*2*Math.PI/3))/3);
      }
      weights.lerp(target, player.reduceMotion ? 1 : 1 - Math.exp(-5*dt));
    },
    widget(el) {
      reading = true;
      el.innerHTML = `
        <p class="loom-sentence">A laptop slid off a desk onto a rug. We repaired its <strong></strong>.</p>
        <div class="loom-words" role="group" aria-label="Choose the last word"></div>
        <p>Which object does “its” refer to? Change the last word and follow the brightest thread.</p>
        <div class="loom-weights" aria-live="polite" aria-atomic="true"></div>
        <p class="small">These three weights illustrate one possible reading. The museum chose the numbers for this sculpture.</p>`;
      const choices = el.querySelector('.loom-words'), chart = el.querySelector('.loom-weights');
      const select = index => {
        const { word, color, weights } = threads[index];
        target.fromArray(weights).multiplyScalar(.01);
        const ending = el.querySelector('strong');
        ending.textContent = word;
        ending.style.color = color;
        threads.forEach((t, i) => {
          choices.children[i].setAttribute('aria-pressed', String(i === index));
          const row = chart.children[i];
          row.style.setProperty('--weight', weights[i]+'%');
          row.lastChild.textContent = weights[i]+'%';
        });
      };
      threads.forEach(({ noun, word, color }, i) => {
        const button = document.createElement('button');
        button.textContent = word;
        button.onclick = () => select(i);
        choices.append(button);
        const row = document.createElement('div');
        row.style.setProperty('--thread', color);
        row.append(noun, document.createElement('i'), document.createElement('span'));
        chart.append(row);
      });
      select(0);
      return () => { reading = false; };
    },
  };
}
