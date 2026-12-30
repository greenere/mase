// The station's own reflection environment. Glossy floors, metal and glass reflect this
// instead of a generic photo studio: a dark interior lined with thin strips of light under
// the ceiling and along the deck, a few dim ceiling panels, and the warm glow of Mars low
// on one side. So a polished deck shows streaks of strip light, not a white haze.
import * as THREE from 'three';

export function stationEnvironment(renderer) {
  const scene = new THREE.Scene();
  const basic = (r, g, b) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b), side: THREE.DoubleSide });
  const add = (w, h, d, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); scene.add(m); };

  // the room: dark hull, a slightly lighter deck
  const room = new THREE.Mesh(new THREE.BoxGeometry(24, 9, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.016, 0.019, 0.024), side: THREE.BackSide }));
  scene.add(room);
  add(23.8, 0.02, 23.8, basic(0.03, 0.033, 0.038), 0, -4.48, 0);

  // light strips: under the ceiling (cool white) and along the deck (cyan), round all four walls
  const cove = basic(3.2, 3.4, 3.6), base = basic(0.5, 1.6, 2.2);
  for (const [x, z, w, d] of [[0, -11.8, 23, 0.12], [0, 11.8, 23, 0.12], [-11.8, 0, 0.12, 23], [11.8, 0, 0.12, 23]]) {
    add(w, 0.12, d, cove, x, 3.9, z);
    add(w, 0.06, d, base, x, -4.3, z);
  }
  // dim ceiling panels: the soft overhead light that gives tops their sheen
  const panel = basic(0.55, 0.58, 0.62);
  for (const [x, z] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) add(3.2, 0.05, 1.2, panel, x, 4.45, z);
  // Mars, low through the windows on one side
  add(0.05, 2.6, 14, basic(0.9, 0.42, 0.22), 11.9, -1.2, 0);
  // a cooler glow of starlight and Earthshine opposite
  add(0.05, 2.0, 10, basic(0.08, 0.11, 0.16), -11.9, 0.6, 0);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const tex = pmrem.fromScene(scene, 0.03).texture;
  pmrem.dispose();
  scene.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
  return tex;
}
