// 2D/3D helpers for a building whose walls are not all axis-aligned: oriented boxes
// for collision and inspection rays, and point-in-polygon tests for hall membership.
//
// Yaw follows three.js: rotating local (x, z) by yaw gives
//   world = (x cos + z sin, -x sin + z cos).

// An oriented box: centre, half extents, yaw, vertical range.
export function obb(cx, cz, hx, hz, yaw = 0, y0 = 0, y1 = 3) {
  return { cx, cz, hx, hz, c: Math.cos(yaw), s: Math.sin(yaw), y0, y1, br: Math.hypot(hx, hz) };
}

// From an axis-aligned rectangle.
export function obbFromRect(minX, minZ, maxX, maxZ, y0 = 0, y1 = 3) {
  return obb((minX + maxX) / 2, (minZ + maxZ) / 2, (maxX - minX) / 2, (maxZ - minZ) / 2, 0, y0, y1);
}

// World -> box-local (x, z).
function toLocal(b, x, z) {
  const dx = x - b.cx, dz = z - b.cz;
  return [dx * b.c - dz * b.s, dx * b.s + dz * b.c];
}
function toWorldDir(b, lx, lz) {
  return [lx * b.c + lz * b.s, -lx * b.s + lz * b.c];
}

// Push the visitor out of a solid footprint. Return null if clear.
export function pushCircle(b, x, z, r) {
  const dx = x - b.cx, dz = z - b.cz;
  const reach = b.br + r;
  if (dx * dx + dz * dz >= reach * reach) return null;
  if (b.radius) {
    const d = Math.hypot(dx, dz);
    if (d < 1e-9) return [b.cx + reach, b.cz];
    return [b.cx + dx * reach/d, b.cz + dz * reach/d];
  }
  const [lx, lz] = toLocal(b, x, z);
  const qx = Math.max(-b.hx, Math.min(lx, b.hx)), qz = Math.max(-b.hz, Math.min(lz, b.hz));
  let ox = lx - qx, oz = lz - qz;
  const d2 = ox * ox + oz * oz;
  if (d2 >= r * r) return null;
  let nx, nz;
  if (d2 > 1e-9) {
    const d = Math.sqrt(d2), k = (r - d) / d;
    nx = lx + ox * k; nz = lz + oz * k;
  } else {
    // centre inside: leave by the nearest face
    const ex = b.hx - Math.abs(lx), ez = b.hz - Math.abs(lz);
    if (ex < ez) { nx = Math.sign(lx || 1) * (b.hx + r); nz = lz; }
    else { nx = lx; nz = Math.sign(lz || 1) * (b.hz + r); }
  }
  const [wx, wz] = toWorldDir(b, nx, nz);
  return [b.cx + wx, b.cz + wz];
}

// Ray (o, d: THREE.Vector3-like) against the box as a 3D slab test.
// Returns the entry distance, 0 if the origin is inside, or -1 for a miss.
export function rayBox(b, o, d, maxT = Infinity) {
  const [ox, oz] = toLocal(b, o.x, o.z);
  const dx = d.x * b.c - d.z * b.s, dz = d.x * b.s + d.z * b.c;
  let t0 = 0, t1 = maxT;
  const slab = (p, v, lo, hi) => {
    if (Math.abs(v) < 1e-9) return p >= lo && p <= hi;
    let a = (lo - p) / v, c = (hi - p) / v;
    if (a > c) [a, c] = [c, a];
    t0 = Math.max(t0, a); t1 = Math.min(t1, c);
    return t0 <= t1;
  };
  if (!slab(ox, dx, -b.hx, b.hx) || !slab(oz, dz, -b.hz, b.hz) || !slab(o.y, d.y, b.y0, b.y1)) return -1;
  return t0;
}

export function inPoly(poly, x, z) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i], [xj, zj] = poly[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}

// ---- the station's plan: an 11-sided ring ------------------------------------------
// Facet k faces outward along n_k = (sin phi_k, cos phi_k) with phi_k = -k * 2pi/11:
// facet 0 is due south (+z), and k increases clockwise on a north-up map.
export const SIDES = 11;
export const STEP = (Math.PI * 2) / SIDES;
export const phi = (k) => -k * STEP;
export const normal = (k) => [Math.sin(phi(k)), Math.cos(phi(k))];
// Regular polygon with the given apothem; vertex i sits between facet i and facet i+1.
export function ngon(apothem, rot = 0) {
  const R = apothem / Math.cos(STEP / 2);
  const pts = [];
  for (let i = 0; i < SIDES; i++) {
    const a = phi(i) - STEP / 2 + rot;
    pts.push([Math.sin(a) * R, Math.cos(a) * R]);
  }
  return pts;
}
// Half length of a facet at this apothem.
export const halfSide = (apothem) => apothem * Math.tan(STEP / 2);
