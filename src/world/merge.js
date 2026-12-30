// Static batching: after the museum is built, fold every mesh that never moves into one
// mesh per material (per hall), so the renderer issues tens of draw calls per room instead
// of hundreds. Materials stay the same objects, so texture redraws keep working; anything
// that animates by transform or visibility must be listed in `skip`.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const baseCompile = THREE.Material.prototype.onBeforeCompile;
const sigCache = new WeakMap();

// Two materials that agree on everything the shader and blend state can see may share a batch.
function materialKey(m) {
  let s = sigCache.get(m);
  if (s) return s;
  const plain = (m.isMeshBasicMaterial || (m.isMeshStandardMaterial && !m.isMeshPhysicalMaterial))
    && m.onBeforeCompile === baseCompile && !m.userData.noMerge;
  if (!plain) s = m.uuid;
  else {
    const u = (t) => (t ? t.uuid : '-');
    s = [
      m.type, u(m.map), u(m.emissiveMap), u(m.normalMap), u(m.roughnessMap), u(m.metalnessMap), u(m.alphaMap), u(m.aoMap), u(m.envMap),
      m.color.toArray().join(), m.emissive ? m.emissive.toArray().join() : '', m.emissiveIntensity ?? '', m.roughness ?? '', m.metalness ?? '',
      m.envMapIntensity ?? '', m.flatShading ?? '', m.opacity, m.transparent, m.blending, m.depthWrite, m.depthTest, m.side,
      m.toneMapped, m.vertexColors, m.alphaTest, m.polygonOffset, m.polygonOffsetFactor, m.polygonOffsetUnits, m.wireframe, m.fog,
    ].join('|');
  }
  sigCache.set(m, s);
  return s;
}

function geometryKey(g) {
  const names = Object.keys(g.attributes).sort();
  for (const n of names) if (g.attributes[n].isInterleavedBufferAttribute) return null;
  if (Object.keys(g.morphAttributes).length) return null;
  return names.map((n) => `${n}${g.attributes[n].itemSize}`).join(',') + (g.index ? '+i' : '');
}

// A multi-material mesh (a wall slab whose faces differ inside and out) draws once per
// face group. Split it into one single-material mesh per material so each part can join
// an ordinary batch. Returns the parts, or null if the mesh cannot be split.
function explode(mesh) {
  const g = mesh.geometry;
  if (!g.index || !g.groups.length || Object.keys(g.morphAttributes).length) return null;
  const byMat = new Map();
  for (const grp of g.groups) {
    if (!byMat.has(grp.materialIndex)) byMat.set(grp.materialIndex, []);
    byMat.get(grp.materialIndex).push(grp);
  }
  const parts = [];
  for (const [mi, grps] of byMat) {
    const m = mesh.material[mi];
    if (!m) continue;
    const idx = [];
    for (const grp of grps) for (let i = grp.start; i < grp.start + grp.count; i++) idx.push(g.index.getX(i));
    const ng = new THREE.BufferGeometry();
    for (const name of Object.keys(g.attributes)) ng.setAttribute(name, g.attributes[name]);
    ng.setIndex(idx);
    const part = new THREE.Mesh(ng, m);
    part.matrix.copy(mesh.matrix);
    part.matrix.decompose(part.position, part.quaternion, part.scale);
    part.renderOrder = mesh.renderOrder;
    parts.push(part);
  }
  return parts;
}

/**
 * Merge static meshes under `root` into batches parented to `root`.
 * `skip(o)` returns true for subtrees that must be left alone.
 * Returns the number of meshes removed.
 */
export function mergeStatic(root, skip) {
  // split multi-material meshes first, so their faces can batch with everything else
  const multi = [];
  const find = (o) => {
    if (o !== root && (skip(o) || !o.visible)) return;
    for (const c of o.children) find(c);
    if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && Array.isArray(o.material) && !o.children.length && !o.userData.noMerge) multi.push(o);
  };
  find(root);
  for (const mesh of multi) {
    mesh.updateMatrix();
    const parts = explode(mesh);
    if (!parts) continue;
    const parent = mesh.parent;
    for (const p of parts) parent.add(p);
    mesh.removeFromParent();
  }
  root.updateMatrixWorld(true);
  const toRoot = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const batches = new Map();

  const visit = (o) => {
    if (o !== root && (skip(o) || !o.visible)) return;
    for (const c of o.children) visit(c);
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.children.length || o.userData.noMerge) return;
    if (Array.isArray(o.material)) return;
    const m = o.material;
    if (m.transparent && m.depthWrite) return; // sorted glass: leave to the renderer
    if (o.matrixWorld.determinant() < 0) return; // mirrored: winding would flip
    const gk = geometryKey(o.geometry);
    if (!gk) return;
    const key = `${materialKey(m)}#${gk}#${o.renderOrder}`;
    let b = batches.get(key);
    if (!b) batches.set(key, (b = { material: m, renderOrder: o.renderOrder, meshes: [] }));
    b.meshes.push(o);
  };
  visit(root);

  let removed = 0;
  const rel = new THREE.Matrix4();
  for (const b of batches.values()) {
    if (b.meshes.length < 2) continue;
    const geos = b.meshes.map((mesh) => {
      rel.multiplyMatrices(toRoot, mesh.matrixWorld);
      return mesh.geometry.clone().applyMatrix4(rel);
    });
    const merged = mergeGeometries(geos, false);
    for (const g of geos) g.dispose();
    if (!merged) continue;
    const batch = new THREE.Mesh(merged, b.material);
    batch.renderOrder = b.renderOrder;
    batch.name = 'static-batch';
    root.add(batch);
    for (const mesh of b.meshes) mesh.removeFromParent();
    removed += b.meshes.length - 1;
  }
  root.updateMatrixWorld(true);
  return removed;
}
