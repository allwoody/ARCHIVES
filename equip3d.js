/* ============================================================
   equip3d.js  -  the Equipment page's 3D models.
   A small WebGL renderer written for this site (no libraries): smooth surfaces of revolution for the lenses, rounded boxes for the
   bodies, and a studio-lit, reflective material model, so the glossy parts catch real reflections as they turn.
   ============================================================ */
(function () {
'use strict';
const TAU = Math.PI * 2, D2R = Math.PI / 180;

/* ---------- materials: colour, metalness, roughness, emission, texture kind (fx) ---------- */
// fx: 0 plain, 1 ribbed rubber, 2 knurl, 3 leatherette, 4 decal (a printed label), 5 glass, 6 screen, 7 bead-blasted metal
const MT = {
  plastic:  { c: [0.150, 0.153, 0.165], m: 0,   r: 0.70, fx: 0 },
  barrel:   { c: [0.125, 0.128, 0.140], m: 0,   r: 0.44, fx: 7 },
  whiteB:   { c: [0.78, 0.74, 0.62],    m: 0,   r: 0.45, fx: 7 },
  dchrome:  { c: [0.78, 0.30, 0.07],    m: 0.8, r: 0.24, fx: 0 },
  whiteRib: { c: [0.78, 0.74, 0.62],    m: 0,   r: 0.5,  fx: 1 },
  rodeBlk:  { c: [0.062, 0.064, 0.070], m: 0,   r: 0.46, fx: 7 },
  fur:      { c: [0.20, 0.20, 0.215],   m: 0,   r: 0.95, fx: 8 },
  rubber:   { c: [0.070, 0.070, 0.078], m: 0,   r: 0.72, fx: 1 },
  rubberF:  { c: [0.075, 0.075, 0.083], m: 0,   r: 0.64, fx: 1 },
  void:     { c: [0.004, 0.004, 0.005], m: 0, r: 0.9, fx: 0 },
  felt:     { c: [0.020, 0.020, 0.023], m: 0,   r: 0.95, fx: 0 },
  metal:    { c: [0.86, 0.87, 0.90],    m: 1,   r: 0.16, fx: 0 },
  brushed:  { c: [0.74, 0.75, 0.78],    m: 1,   r: 0.34, fx: 7 },
  anod:     { c: [0.150, 0.155, 0.170], m: 0.85, r: 0.46, fx: 7 },
  gold:     { c: [1.00, 0.76, 0.32],    m: 1,   r: 0.26, fx: 0 },
  red:      { c: [0.72, 0.035, 0.03],   m: 0.6, r: 0.30, fx: 0 },
  glass:    { c: [0.01, 0.01, 0.02],    m: 0,   r: 0.03, fx: 5 },
  glassND:  { c: [0.004, 0.075, 0.04],  m: 0,   r: 0.03, fx: 5 },
  screen:   { c: [0.008, 0.008, 0.011], m: 0,   r: 0.04, fx: 6 },
  leather:  { c: [0.105, 0.108, 0.118], m: 0,   r: 0.62, fx: 3 },
  topplate: { c: [0.130, 0.133, 0.147], m: 0.1, r: 0.44, fx: 7 },
  decal:    { c: [1, 1, 1],             m: 0,   r: 0.5,  fx: 4 },
  decalM:   { c: [1, 1, 1],             m: 0.6, r: 0.28, fx: 4 },
  led:      { c: [0.1, 1.0, 0.3],       m: 0,   r: 0.3,  fx: 0, e: 1 },
  orangeR:  { c: [0.85, 0.27, 0.05],    m: 0.6, r: 0.3,  fx: 0 },
  snow:     { c: [0.92, 0.92, 0.94],    m: 0,   r: 0.3,  fx: 0 },
  decalG:   { c: [1, 1, 1],             m: 0,   r: 0.1,  fx: 4 },
  ledB:     { c: [0.25, 0.75, 1.0],     m: 0,   r: 0.3,  fx: 0, e: 2.0 },
  ledB2:    { c: [0.25, 0.75, 1.0],     m: 0,   r: 0.3,  fx: 0, e: 2.6 },
  ledB3:    { c: [0.25, 0.75, 1.0],     m: 0,   r: 0.3,  fx: 0, e: 3.3 },
  sensorG:  { c: [0.02, 0.015, 0.05],   m: 0,   r: 0.03, fx: 5, e: 0.6 },
  bodyM:    { c: [0.088, 0.091, 0.100],  m: 0.05, r: 0.68,  fx: 7 },
  bezel:    { c: [0.150, 0.155, 0.168],  m: 0.05, r: 0.55, fx: 7 },
  panelB:   { c: [0.040, 0.041, 0.046],  m: 0,   r: 0.6,  fx: 7 },
  rubE:     { c: [0.048, 0.048, 0.054],  m: 0,   r: 0.72, fx: 0 },
  rodeGloss:{ c: [0.050, 0.052, 0.058],  m: 0,   r: 0.2,  fx: 10 },
  caseG:    { c: [0.27, 0.272, 0.28],  m: 0,   r: 0.58, fx: 0 },
  caseL:    { c: [0.30, 0.304, 0.312],  m: 0,   r: 0.5,  fx: 0 },
  pouch:    { c: [0.20, 0.205, 0.215], m: 0, r: 0.9, fx: 0 },
  sgrip:    { c: [0.03, 0.03, 0.035], m: 0, r: 0.82, fx: 0 },
  caseT:    { c: [0.030, 0.031, 0.035],  m: 0,   r: 0.5,  fx: 0 },
  felt2:    { c: [0.20, 0.205, 0.22],    m: 0,   r: 0.97, fx: 0 },
  fabricB:  { c: [0.022, 0.022, 0.026],  m: 0,   r: 0.92, fx: 0 },
  meshG:    { c: [0.075, 0.077, 0.085],  m: 0,   r: 0.9,  fx: 0 },
  patch:    { c: [0.06, 0.062, 0.07],    m: 0,   r: 0.5,  fx: 3 },
  redA:     { c: [0.72, 0.04, 0.03],     m: 0.7, r: 0.28, fx: 7 },
  rubG:     { c: [0.035, 0.035, 0.04],   m: 0,   r: 0.7,  fx: 1 },
  carbon:   { c: [0.035, 0.036, 0.042],  m: 0.3, r: 0.34, fx: 7 },
  strapM:   { c: [0.018, 0.018, 0.021],  m: 0,   r: 0.85, fx: 0 },
  cageA:    { c: [0.24, 0.245, 0.26],  m: 0.7, r: 0.42, fx: 7 },
  nutG:     { c: [0.42, 0.46, 0.52],     m: 1,   r: 0.38, fx: 7 },
  pcb:      { c: [0.03, 0.20, 0.10],    m: 0.2, r: 0.42, fx: 0 },
  copper:   { c: [0.72, 0.38, 0.20],    m: 1,   r: 0.3,  fx: 0 },
  gear:     { c: [0.62, 0.63, 0.67],    m: 0.9, r: 0.34, fx: 1 }
};

/* ---------- geometry: a mesh is a flat list of 16-float vertices ---------- */
// pos3 nrm3 col3 (metal, rough, emissive)3 uv2 (rib count, fx kind)2
function Mesh() { this.v = []; this.i = []; }
Mesh.prototype.vert = function (p, n, mat, u, w, cnt) {
  this.v.push(p[0], p[1], p[2], n[0], n[1], n[2], mat.c[0], mat.c[1], mat.c[2], mat.m, mat.r, mat.e || 0, u, w, cnt || 0, mat.fx + 16 * (this.part || 0));
  return this.v.length / 16 - 1;
};
const rotX = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
const rotY = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
const rotZ = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
const mmul = (A, B) => { const R = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) R.push(A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j]); return R; };
const mv = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
const nrm = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

// A "Scene" collects meshes; every shape is placed with a rotation matrix + translation as it is added.
function Scene() { this.m = new Mesh(); this.d = new Mesh(); this.atlas = null; }
Scene.prototype.place = function (mesh, from, to, M, t) {      // copy vertices [from..to) transformed
  const v = mesh.v;
  for (let k = from; k < to; k++) {
    const o = k * 16, p = mv(M, [v[o], v[o + 1], v[o + 2]]), n = mv(M, [v[o + 3], v[o + 4], v[o + 5]]);
    v[o] = p[0] + t[0]; v[o + 1] = p[1] + t[1]; v[o + 2] = p[2] + t[2]; v[o + 3] = n[0]; v[o + 4] = n[1]; v[o + 5] = n[2];
  }
};
const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
Scene.prototype.setPart = function (k) { this.m.part = k; this.d.part = k; return this; };
Scene.prototype.partBounds = function () {
  const out = [], v = this.m.v;
  for (let k = 0; k < v.length; k += 16) { const pt = Math.floor(v[k + 15] / 16 + 0.01), b = out[pt] || (out[pt] = { ymin: 1e9, ymax: -1e9 }); b.ymin = Math.min(b.ymin, v[k + 1]); b.ymax = Math.max(b.ymax, v[k + 1]); }
  return out;
};

/* A profile is a list of {r, y, f, m} points (radius, height, fillet radius at that corner, material of the piece that follows). Corners with a
   fillet are rounded; sharp corners stay sharp (the normals split there), so a lens barrel gets crisp edges and softly rounded ones where wanted. */
function roundPath(pts0) {
  const pts = []; pts0.forEach(P => { const L = pts[pts.length - 1]; if (L && Math.hypot(L.r - P.r, L.y - P.y) < 1e-5) { L.m = L.m || P.m; L.f = Math.max(L.f || 0, P.f || 0); L.cnt = L.cnt || P.cnt; } else pts.push(Object.assign({}, P)); });   // no zero-length pieces
  const out = [];
  pts.forEach((P, i) => {
    if (!(P.f > 0) || i === 0 || i === pts.length - 1) { out.push({ r: P.r, y: P.y, m: P.m, cnt: P.cnt, hard: !!P.hard }); return; }
    const A = pts[i - 1], B = pts[i + 1];
    let ax = A.r - P.r, ay = A.y - P.y, bx = B.r - P.r, by = B.y - P.y;
    const la = Math.hypot(ax, ay), lb = Math.hypot(bx, by);
    const t = Math.min(P.f, la * 0.48, lb * 0.48); ax /= la; ay /= la; bx /= lb; by /= lb;
    const K = 6;
    for (let k = 0; k <= K; k++) {
      const m = k <= K / 2 ? (A.m || P.m) : (P.m || A.m), s = k / K, u = 1 - s, x0 = P.r + ax * t, y0 = P.y + ay * t, x1 = P.r + bx * t, y1 = P.y + by * t;
      out.push({ r: u * u * x0 + 2 * u * s * P.r + s * s * x1, y: u * u * y0 + 2 * u * s * P.y + s * s * y1, m, cnt: P.cnt });
    }
  });
  return out;
}
/* surface of revolution about the y axis (theta 0 faces +z). o: seg, a0/a1 (angle range), pet {y0, amp} (scalloped top for hoods) */
Scene.prototype.lathe = function (pts, o, M, t) {
  o = o || {}; const S = o.seg || 96, a0 = o.a0 === undefined ? 0 : o.a0, a1 = o.a1 === undefined ? TAU : o.a1;
  const P = roundPath(pts), n = P.length, mesh = this.m, from = mesh.v.length / 16;
  // segment normals (outward = to the right of the direction of travel)
  const sn = []; for (let k = 0; k < n - 1; k++) { const dr = P[k + 1].r - P[k].r, dy = P[k + 1].y - P[k].y, l = Math.hypot(dr, dy); sn.push(l < 1e-6 ? null : [dy / l, -dr / l]); }
  const rows = []; let dist = 0;
  for (let k = 0; k < n; k++) {
    const prev = sn[k - 1], next = sn[k];
    if (k > 0 && sn[k - 1]) dist += Math.hypot(P[k].r - P[k - 1].r, P[k].y - P[k - 1].y);
    let split = false; if (prev && next && !P[k].hard) split = prev[0] * next[0] + prev[1] * next[1] < Math.cos(28 * D2R);
    if (P[k].hard) split = true;
    const mk = (nn) => ({ r: P[k].r, y: P[k].y, n: nn || [0, 1], m: P[k].m, d: dist, cnt: P[k].cnt });
    if (split && prev && next) { rows.push(mk(prev)); rows.push(mk(next)); }
    else if (split) rows.push(mk(prev || next));
    else if (prev && next) rows.push(mk(nrm2([prev[0] + next[0], prev[1] + next[1]])));
    else rows.push(mk(prev || next));
  }
  // material of a row = the material of the piece that follows it (or the one before, at the end)
  let cur = null; for (let k = rows.length - 1; k >= 0; k--) { if (rows[k].m) cur = rows[k].m; else rows[k].m = cur; }
  cur = null; rows.forEach(r => { if (r.m) cur = r.m; else r.m = cur; });
  const idx = [];
  for (let k = 0; k < rows.length; k++) {
    const R = rows[k], base = mesh.v.length / 16; idx.push(base);
    for (let s = 0; s <= S; s++) {
      const th = a0 + (a1 - a0) * s / S, sn_ = Math.sin(th), cs = Math.cos(th);
      let y = R.y; if (o.pet && R.y > o.pet.y0) y = o.pet.y0 + (R.y - o.pet.y0) * (1 - o.pet.amp * 0.5 * (1 - Math.cos(2 * th)));
      mesh.vert([R.r * sn_, y, R.r * cs], [R.n[0] * sn_, R.n[1], R.n[0] * cs], R.m, s / S, R.d, R.cnt);
    }
  }
  for (let k = 0; k < rows.length - 1; k++) {
    const b0 = idx[k], b1 = idx[k + 1];
    for (let s = 0; s < S; s++) mesh.i.push(b0 + s, b1 + s, b0 + s + 1, b0 + s + 1, b1 + s, b1 + s + 1);
  }
  this.place(mesh, from, mesh.v.length / 16, M || I3, t || [0, 0, 0]);
};
const nrm2 = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };

/* rounded box, centred at the origin. matFn(normal) picks the material per face. */
const axisCoords = (e, r, nIn, K) => {
  const a = [-e, e]; for (let i = 0; i <= nIn; i++) a.push(-(e - r) + 2 * (e - r) * i / nIn);
  for (let k = 1; k <= K; k++) { const d = r * Math.tan(k / K * Math.PI / 4); a.push(e - r + d, -(e - r) - d); }
  a.sort((x, y) => x - y); return a.filter((v, i) => i === 0 || v - a[i - 1] > 1e-6);
};
Scene.prototype.rbox = function (w, h, d, r, mat, M, t) {
  const mesh = this.m, from = mesh.v.length / 16, ex = [w / 2, h / 2, d / 2], inner = ex.map(e => Math.max(0, e - r));
  const co = ex.map(e => axisCoords(e, Math.min(r, e * 0.99), 4, 5));
  for (let a = 0; a < 3; a++) for (const sg of [1, -1]) {
    const u = (a + 1) % 3, v = (a + 2) % 3, cu = co[u], cv = co[v], base = mesh.v.length / 16, mfn = typeof mat === 'function' ? mat : () => mat;
    for (let i = 0; i < cu.length; i++) for (let j = 0; j < cv.length; j++) {
      const p = [0, 0, 0]; p[a] = sg * ex[a]; p[u] = cu[i]; p[v] = cv[j];
      const cl = p.map((x, k) => Math.max(-inner[k], Math.min(inner[k], x))), n = nrm(sub(p, cl));
      mesh.vert([cl[0] + n[0] * r, cl[1] + n[1] * r, cl[2] + n[2] * r], n, mfn(n), p[(a + 1) % 3] * 0.7 + 50, p[(a + 2) % 3] * 0.7 + 50, 0);
    }
    const nv = cv.length, flip = (sg > 0) === (a !== 1) ? 0 : 1;      // winding is not important (two-sided), kept consistent anyway
    for (let i = 0; i < cu.length - 1; i++) for (let j = 0; j < nv - 1; j++) { const A = base + i * nv + j, B = A + 1, C = A + nv, D = C + 1; mesh.i.push(A, B, C, B, D, C); }
  }
  this.place(mesh, from, mesh.v.length / 16, M || I3, t || [0, 0, 0]);
};
/* a tube along a curve (cables, antennas) */
Scene.prototype.tube = function (pts, rad, mat, seg, caps) {
  const mesh = this.m, S = seg || 12, n = pts.length; let prevN = null;
  const rows = [];
  for (let k = 0; k < n; k++) {
    const t = nrm(sub(pts[Math.min(n - 1, k + 1)], pts[Math.max(0, k - 1)]));
    let a = prevN ? prevN : (Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]);
    let b = nrm(cross(t, a)); a = nrm(cross(b, t)); prevN = a;
    const base = mesh.v.length / 16;
    for (let s = 0; s <= S; s++) { const th = s / S * TAU, c = Math.cos(th), sn = Math.sin(th), nn = [a[0] * c + b[0] * sn, a[1] * c + b[1] * sn, a[2] * c + b[2] * sn]; mesh.vert([pts[k][0] + nn[0] * rad, pts[k][1] + nn[1] * rad, pts[k][2] + nn[2] * rad], nn, mat, s / S, k, 0); }
    rows.push(base);
  }
  for (let k = 0; k < n - 1; k++) for (let s = 0; s < S; s++) mesh.i.push(rows[k] + s, rows[k + 1] + s, rows[k] + s + 1, rows[k] + s + 1, rows[k + 1] + s, rows[k + 1] + s + 1);
};
/* printed labels: patches that hug a surface, textured from the label atlas.  rect = [u0, v0, u1, v1] in the atlas */
Scene.prototype.decalArc = function (r, y0, y1, a0, a1, rect, mat, M, t) {      // on the side of a cylinder (angles in degrees, 0 faces +z)
  const mesh = this.d, from = mesh.v.length / 16, S = Math.max(6, Math.round(Math.abs(a1 - a0) / 3)), base = from;
  for (let s = 0; s <= S; s++) for (let j = 0; j <= 1; j++) {
    const th = (a0 + (a1 - a0) * s / S) * D2R, y = j ? y1 : y0;
    mesh.vert([(r + 0.06) * Math.sin(th), y, (r + 0.06) * Math.cos(th)], [Math.sin(th), 0, Math.cos(th)], mat || MT.decal, rect[0] + (rect[2] - rect[0]) * s / S, rect[3] + (rect[1] - rect[3]) * j, 0);
  }
  for (let s = 0; s < S; s++) { const A = base + s * 2; mesh.i.push(A, A + 1, A + 2, A + 1, A + 3, A + 2); }
  this.place(mesh, from, mesh.v.length / 16, M || I3, t || [0, 0, 0]);
};
Scene.prototype.decalDisc = function (r0, r1, y, a0, a1, up, rect, mat, M, t) {       // on a flat ring (annulus) facing +y (up=1) or -y
  const mesh = this.d, from = mesh.v.length / 16, S = Math.max(6, Math.round(Math.abs(a1 - a0) / 3)), base = from;
  for (let s = 0; s <= S; s++) for (let j = 0; j <= 1; j++) {
    const th = (a0 + (a1 - a0) * s / S) * D2R, r = j ? r1 : r0;
    mesh.vert([r * Math.sin(th), y + 0.05 * up, r * Math.cos(th)], [0, up, 0], mat || MT.decal, rect[0] + (rect[2] - rect[0]) * s / S, rect[1] + (rect[3] - rect[1]) * (j ? 0 : 1), 0);
  }
  for (let s = 0; s < S; s++) { const A = base + s * 2; mesh.i.push(A, A + 1, A + 2, A + 1, A + 3, A + 2); }
  this.place(mesh, from, mesh.v.length / 16, M || I3, t || [0, 0, 0]);
};
Scene.prototype.decalQuad = function (w, h, rect, mat, M, t) {                         // a flat label facing +z
  const mesh = this.d, from = mesh.v.length / 16, base = from;
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, y]) => mesh.vert([x * w / 2, y * h / 2, 0], [0, 0, 1], mat || MT.decal, x < 0 ? rect[0] : rect[2], y < 0 ? rect[3] : rect[1], 0));
  mesh.i.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
  this.place(mesh, from, mesh.v.length / 16, M || I3, t || [0, 0, 0]);
};
Scene.prototype.tray = function (w, d, h, r, wall, floor, mat, matIn, M, t) {       // open at the top (y = h); walls, rim, floor, underside
  const mesh = this.m, from = mesh.v.length / 16, S = 8;
  const ring = (rw, rd, rr) => { const o = []; [[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]].forEach(([sx, sz, a0]) => { for (let k = 0; k <= S; k++) { const a = (a0 + 90 * k / S) * D2R, c = Math.cos(a), sn = Math.sin(a); o.push({ x: sx * (rw / 2 - rr) + rr * c, z: sz * (rd / 2 - rr) + rr * sn, n: [c, 0, sn] }); } }); o.push(o[0]); return o; };
  const OUT = ring(w, d, r), INN = ring(w - 2 * wall, d - 2 * wall, Math.max(0.5, r - wall));
  const band = (A, y0, y1, flip, m) => { const b = mesh.v.length / 16; A.forEach((q, i) => { const n = flip ? [-q.n[0], 0, -q.n[2]] : q.n; mesh.vert([q.x, y0, q.z], n, m, i / 8, 0); mesh.vert([q.x, y1, q.z], n, m, i / 8, 1); });
    for (let i = 0; i < A.length - 1; i++) { const a = b + i * 2; mesh.i.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } };
  const flat = (A, B, y, up, m) => { const b = mesh.v.length / 16; A.forEach((q, i) => { mesh.vert([q.x, y, q.z], [0, up, 0], m, i / 8, 0); mesh.vert([B[i].x, y, B[i].z], [0, up, 0], m, i / 8, 1); });
    for (let i = 0; i < A.length - 1; i++) { const a = b + i * 2; mesh.i.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } };
  const fan = (A, y, up, m) => { const c = mesh.v.length / 16; mesh.vert([0, y, 0], [0, up, 0], m, 0.5, 0.5); A.forEach(q => mesh.vert([q.x, y, q.z], [0, up, 0], m, 0.5, 0.5)); for (let i = 0; i < A.length - 1; i++) mesh.i.push(c, c + 1 + i, c + 2 + i); };
  band(OUT, 0, h, false, mat); band(INN, floor < 0 ? 0 : floor, h, true, matIn); flat(OUT, INN, h, 1, mat); if (floor >= 0) { fan(INN, floor, 1, matIn); fan(OUT, 0, -1, mat); }
  this.place(mesh, from, mesh.v.length / 16, M || I3, t || [0, 0, 0]);
};
Scene.prototype.dome = function (w, h, bulge, mat, M, t) {
  const mesh = this.m, from = mesh.v.length / 16, NU = 24, NV = 18;
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
    const u = i / NU * 2 - 1, v = j / NV * 2 - 1, z = bulge * (1 - u * u) * (1 - v * v);
    const dzx = -bulge * 2 * u * (1 - v * v) / (w / 2), dzy = -bulge * 2 * v * (1 - u * u) / (h / 2), n = nrm([-dzx, -dzy, 1]);
    mesh.vert([u * w / 2, v * h / 2, z], n, mat, i / NU, j / NV, 0);
  }
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const A = from + j * (NU + 1) + i, B = A + 1, C = A + NU + 1, D = C + 1; mesh.i.push(A, B, C, B, D, C); }
  this.place(mesh, from, mesh.v.length / 16, M || I3, t || [0, 0, 0]);
};
/* ---------- shaped solids: rounded polygons extruded with a bevel, and rounded-rectangle lofts ---------- */
function roundPoly(pts, r, seg) {                       // round every corner of a closed polygon with a radius r (or a per-corner list)
  const out = [], n = pts.length; seg = seg || 6;
  for (let i = 0; i < n; i++) {
    const P = pts[i], A = pts[(i + n - 1) % n], B = pts[(i + 1) % n], rr = Array.isArray(r) ? r[i] : r;
    if (!(rr > 0)) { out.push(P); continue; }
    let ax = A[0] - P[0], ay = A[1] - P[1], bx = B[0] - P[0], by = B[1] - P[1];
    const la = Math.hypot(ax, ay), lb = Math.hypot(bx, by); ax /= la; ay /= la; bx /= lb; by /= lb;
    const ang = Math.acos(Math.max(-1, Math.min(1, ax * bx + ay * by)));
    let t = rr / Math.tan(ang / 2); t = Math.min(t, la * 0.49, lb * 0.49);
    const p0 = [P[0] + ax * t, P[1] + ay * t], p1 = [P[0] + bx * t, P[1] + by * t];
    for (let k = 0; k <= seg; k++) { const s = k / seg, u = 1 - s; out.push([u * u * p0[0] + 2 * u * s * P[0] + s * s * p1[0], u * u * p0[1] + 2 * u * s * P[1] + s * s * p1[1]]); }
  }
  return out;
}
function earclip(P) {                                   // triangulate a simple CCW polygon: returns index triples
  const n = P.length, idx = P.map((_, i) => i), tri = [];
  const area = (a, b, c) => (P[b][0] - P[a][0]) * (P[c][1] - P[a][1]) - (P[b][1] - P[a][1]) * (P[c][0] - P[a][0]);
  const inside = (p, a, b, c) => { const d1 = area(a, b, p), d2 = area(b, c, p), d3 = area(c, a, p); return d1 >= -1e-9 && d2 >= -1e-9 && d3 >= -1e-9; };
  let guard = 0;
  while (idx.length > 3 && guard++ < 20000) {
    let cut = false;
    for (let i = 0; i < idx.length; i++) {
      const a = idx[(i + idx.length - 1) % idx.length], b = idx[i], c = idx[(i + 1) % idx.length];
      if (area(a, b, c) <= 1e-9) continue;
      let ok = true; for (const q of idx) { if (q === a || q === b || q === c) continue; const same = [a, b, c].some(z => Math.abs(P[z][0] - P[q][0]) < 1e-7 && Math.abs(P[z][1] - P[q][1]) < 1e-7); if (same) continue; if (inside(q, a, b, c)) { ok = false; break; } }
      if (ok) { tri.push(a, b, c); idx.splice(i, 1); cut = true; break; }
    }
    if (!cut) { tri.push(idx[0], idx[1], idx[2]); idx.splice(1, 1); }
  }
  if (idx.length === 3) tri.push(idx[0], idx[1], idx[2]);
  return tri;
}
/* a polygon in the local x/y plane, pushed out along z (centred) with bevelled edges. matC (optional) colours the caps.
   holes: a list of polygons cut right through the plate (real openings, with walls) */
function segHit(a, b, c, d) {                                   // do the open segments ab and cd cross?
  const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  const d1 = o(a, b, c), d2 = o(a, b, d), d3 = o(c, d, a), d4 = o(c, d, b);
  return d1 * d2 < -1e-9 && d3 * d4 < -1e-9;
}
function bridgeHoles(outer, holes) {                          // join every hole to the outline with a zero-width bridge so that one ear-clip handles it all
  let P = outer.map(p => p.slice());
  const hs = holes.map(h => { let q = h.map(p => p.slice()), ar = 0; for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; ar += a[0] * b[1] - b[0] * a[1]; } if (ar > 0) q.reverse(); return q; });
  hs.sort((A, B) => Math.max(...B.map(p => p[0])) - Math.max(...A.map(p => p[0])));
  hs.forEach((H, hi) => {
    let hv = 0; H.forEach((p, i) => { if (p[0] > H[hv][0]) hv = i; });
    const rest = hs.slice(hi + 1), edges = []; const addE = Q => { for (let i = 0; i < Q.length; i++) edges.push([Q[i], Q[(i + 1) % Q.length]]); }; addE(P); rest.forEach(addE); addE(H);
    const cand = P.map((p, i) => [Math.hypot(p[0] - H[hv][0], p[1] - H[hv][1]), i]).sort((x, y) => x[0] - y[0]);
    let ci = cand[0][1];
    for (const [, i] of cand) { let ok = true; for (const [e0, e1] of edges) { if (segHit(H[hv], P[i], e0, e1)) { ok = false; break; } } if (ok) { ci = i; break; } }
    const ring = []; for (let k = 0; k <= H.length; k++) ring.push(H[(hv + k) % H.length].slice());
    P = P.slice(0, ci + 1).concat(ring, [P[ci].slice()], P.slice(ci + 1));
  });
  return P;
}
Scene.prototype.extrude = function (poly, depth, bev, mat, M, t, matC, holes) {
  const mesh = this.m, from = mesh.v.length / 16; let P = poly.map(p => [p[0], p[1]]);
  let ar = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; ar += a[0] * b[1] - b[0] * a[1]; }
  if (ar < 0) P = P.reverse();
  const n = P.length, en = [];                          // outward edge normals
  for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; en.push([dy / l, -dx / l]); }
  const vn = P.map((_, i) => { const e0 = en[(i + n - 1) % n], e1 = en[i]; return (e0[0] * e1[0] + e0[1] * e1[1] > 0.72) ? nrm2([e0[0] + e1[0], e0[1] + e1[1]]) : null; });
  bev = Math.min(bev, depth / 2 - 0.01);
  const inset = P.map((p, i) => { const e0 = en[(i + n - 1) % n], e1 = en[i]; const cs = Math.max(0.5, (e0[0] * e1[0] + e0[1] * e1[1] + 1) / 2); const k = bev / Math.sqrt(cs) * 0.9; const bl = Math.hypot(e0[0] + e1[0], e0[1] + e1[1]) || 1; return [p[0] - (e0[0] + e1[0]) / bl * k, p[1] - (e0[1] + e1[1]) / bl * k]; });
  const rings = [[inset, -depth / 2, -1], [P, -depth / 2 + bev, 0], [P, depth / 2 - bev, 0], [inset, depth / 2, 1]];
  for (let r = 0; r < 3; r++) {
    const [A, za] = rings[r], [B, zb] = rings[r + 1];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, base = mesh.v.length / 16, e = en[i];
      const nA = vn[i] || e, nB = vn[j] || e, tz = r === 0 ? -0.8 : r === 2 ? 0.8 : 0;
      [[A[i], za, nA], [A[j], za, nB], [B[i], zb, nA], [B[j], zb, nB]].forEach(([p, z, nn]) => mesh.vert([p[0], p[1], z], nrm([nn[0], nn[1], tz]), mat, p[0] * 0.05, z * 0.05, 0));
      mesh.i.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
    }
  }
  const hl = (holes || []).filter(h => h && h.length > 2);
  const capPoly = hl.length ? bridgeHoles(inset, hl) : inset;
  const tri = earclip(capPoly);
  [[-depth / 2, -1], [depth / 2, 1]].forEach(([z, s]) => { const base = mesh.v.length / 16; capPoly.forEach(p => mesh.vert([p[0], p[1], z], [0, 0, s], matC || mat, p[0] * 0.05, p[1] * 0.05, 0)); for (let k = 0; k < tri.length; k += 3) mesh.i.push(base + tri[k], base + tri[k + 1], base + tri[k + 2]); });
  hl.forEach(H0 => {                                      // the walls of each opening
    let H = H0.map(p => [p[0], p[1]]), a2 = 0; for (let i = 0; i < H.length; i++) { const a = H[i], b = H[(i + 1) % H.length]; a2 += a[0] * b[1] - b[0] * a[1]; } if (a2 < 0) H.reverse();
    const m = H.length, hn = H.map((p, i) => { const a = H[(i + m - 1) % m], b = H[(i + 1) % m]; const nn = nrm2([b[1] - a[1], -(b[0] - a[0])]); return [-nn[0], -nn[1]]; });
    for (let i = 0; i < m; i++) { const j = (i + 1) % m, base = mesh.v.length / 16; [[H[i], hn[i], -1], [H[j], hn[j], -1], [H[i], hn[i], 1], [H[j], hn[j], 1]].forEach(([p, nn, sz]) => mesh.vert([p[0], p[1], sz * depth / 2], [nn[0], nn[1], 0], matC || mat, i / m, sz, 0)); mesh.i.push(base, base + 1, base + 2, base + 1, base + 3, base + 2); }
  });
  this.place(mesh, from, mesh.v.length / 16, M || I3, t || [0, 0, 0]);
};
const circP = (cx, cy, r, n) => { const o = []; n = n || 16; for (let k = 0; k < n; k++) { const a = TAU * k / n; o.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return o; };
const rectP = (x0, y0, x1, y1, r, seg) => roundPoly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], r || 0, seg || 4);
/* a solid whose cross-sections are rounded rectangles stacked up y. secs: [{y, x0, x1, z0, z1, r}]; a repeated y makes a crisp edge */
Scene.prototype.loft = function (secs, mat, M, t, capTop) {
  const mesh = this.m, from = mesh.v.length / 16, S = 5;
  const ring = s => { const o = [], r = Math.max(0.01, Math.min(s.r, (s.x1 - s.x0) / 2 - 0.01, (s.z1 - s.z0) / 2 - 0.01));
    [[s.x1 - r, s.z1 - r, 0], [s.x0 + r, s.z1 - r, 90], [s.x0 + r, s.z0 + r, 180], [s.x1 - r, s.z0 + r, 270]].forEach(([cx, cz, a0]) => { for (let k = 0; k <= S; k++) { const a = (a0 + 90 * k / S) * D2R; o.push([cx + r * Math.cos(a), s.y, cz + r * Math.sin(a)]); } }); return o; };
  const R = secs.map(ring), m = R[0].length;
  for (let k = 0; k < secs.length - 1; k++) {
    if (Math.abs(secs[k + 1].y - secs[k].y) < 1e-6) continue;
    const base = mesh.v.length / 16;
    for (let q = 0; q < 2; q++) for (let i = 0; i < m; i++) {
      const p = R[k + q][i], i2 = (i + 1) % m, i0 = (i + m - 1) % m, tg = sub(R[k + q][i2], R[k + q][i0]), up = sub(R[k + 1][i], R[k][i]);
      let nn = nrm(cross(up, tg)); if (nn[0] * (p[0] - (secs[k].x0 + secs[k].x1) / 2) + nn[2] * (p[2] - (secs[k].z0 + secs[k].z1) / 2) < 0) nn = [-nn[0], -nn[1], -nn[2]];
      mesh.vert(p, nn, mat, i / m, q, 0);
    }
    for (let i = 0; i < m; i++) { const i2 = (i + 1) % m, a = base + i, b = base + i2, c = base + m + i, d = base + m + i2; mesh.i.push(a, b, c, b, d, c); }
  }
  [[0, -1], [secs.length - 1, 1]].forEach(([k, s]) => { if (s > 0 && capTop === false) return; const base = mesh.v.length / 16, c = secs[k]; mesh.vert([(c.x0 + c.x1) / 2, c.y, (c.z0 + c.z1) / 2], [0, s, 0], mat, 0.5, 0.5, 0); R[k].forEach(p => mesh.vert(p, [0, s, 0], mat, 0.5, 0.5, 0)); for (let i = 0; i < m; i++) mesh.i.push(base, base + 1 + i, base + 1 + (i + 1) % m); });
  this.place(mesh, from, mesh.v.length / 16, M || I3, t || [0, 0, 0]);
};
/* a smooth solid swept along a curve: a rounded-rectangle section (w across the up hint side, h along up) with soft rounded ends.
   pts: [x,y,z] or [x,y,z,scale]; the curve is Catmull-Rom smoothed, normals are smooth, so bent arms read as one moulded part */
Scene.prototype.sweep = function (pts, w, h, mat, o) {
  o = o || {}; const mesh = this.m, from = mesh.v.length / 16, n = o.n || 14, S = o.seg || 40, pw = o.p || 4, up0 = o.up || [0, 0, 1];
  const P = k => pts[Math.max(0, Math.min(pts.length - 1, k))], cr = (a, b, c, d, u) => 0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (-a + 3 * b - 3 * c + d) * u * u * u);
  const cv = [];
  for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < n; j++) { const u = j / n, a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2);
    cv.push([0, 1, 2, 3].map(k => cr(a[k] ?? 1, b[k] ?? 1, c[k] ?? 1, d[k] ?? 1, u))); }
  const L = pts[pts.length - 1]; cv.push([L[0], L[1], L[2], L[3] ?? 1]);
  const rings = [], T = k => nrm(sub(cv[Math.min(cv.length - 1, k + 1)], cv[Math.max(0, k - 1)]).slice(0, 3));
  let up = up0;
  cv.forEach((c, k) => { const t = T(k); let sd = cross(up, t); if (Math.hypot(...sd) < 1e-4) sd = cross([0, 1, 0], t); sd = nrm(sd); up = nrm(cross(t, sd)); rings.push({ c: c.slice(0, 3), t, sd, up, s: c[3], e: 0 }); });
  const cap = h * 0.5, NC = 6, ends = [];
  for (let q = 1; q <= NC; q++) { const a = q / NC * Math.PI / 2, f = Math.cos(a), dd = Math.sin(a) * cap;
    const r0 = rings[0], r1 = rings[rings.length - 1];
    ends.push([{ ...r0, c: sub(r0.c, r0.t.map(x => x * dd)), s: r0.s * Math.max(0.02, f), e: -Math.sin(a) }, { ...r1, c: r1.c.map((x, i) => x + r1.t[i] * dd), s: r1.s * Math.max(0.02, f), e: Math.sin(a) }]); }
  const all = ends.map(e => e[0]).reverse().concat(rings, ends.map(e => e[1]));
  all.forEach((R, k) => { for (let j = 0; j <= S; j++) { const th = j / S * TAU, c = Math.cos(th), sn = Math.sin(th);
    const ex = Math.sign(c) * Math.pow(Math.abs(c), 2 / pw), ey = Math.sign(sn) * Math.pow(Math.abs(sn), 2 / pw);
    const hw = w / 2 * R.s, hh = h / 2 * R.s, gx = Math.sign(c) * Math.pow(Math.abs(c), 2 - 2 / pw) / (w / 2), gy = Math.sign(sn) * Math.pow(Math.abs(sn), 2 - 2 / pw) / (h / 2);
    const p = [0, 1, 2].map(i => R.c[i] + R.sd[i] * ex * hw + R.up[i] * ey * hh);
    const g = nrm([0, 1, 2].map(i => R.sd[i] * gx + R.up[i] * gy)), ee = R.e, nn = nrm(g.map((x, i) => x * Math.sqrt(1 - ee * ee) + R.t[i] * ee));
    mesh.vert(p, nn, mat, j / S, k / all.length, 0); } });
  for (let k = 0; k < all.length - 1; k++) for (let j = 0; j < S; j++) { const a = from + k * (S + 1) + j, b = a + 1, c = a + S + 1, d = c + 1; mesh.i.push(a, c, b, b, c, d); }
  this.place(mesh, from, mesh.v.length / 16, o.M || I3, o.t || [0, 0, 0]);
};
/* a loft whose sections are smoothed between the given ones, for soft organic shapes (grips) */
Scene.prototype.loftS = function (secs, n, mat, M, t) {
  const keys = ['y', 'x0', 'x1', 'z0', 'z1', 'r'], out = [], cr = (p0, p1, p2, p3, u) => 0.5 * (2 * p1 + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u * u * u);
  for (let i = 0; i < n; i++) { const f = i / (n - 1) * (secs.length - 1), k = Math.min(secs.length - 2, Math.floor(f)), u = f - k, o = {};
    keys.forEach(key => { const g = j => secs[Math.max(0, Math.min(secs.length - 1, j))][key]; o[key] = cr(g(k - 1), g(k), g(k + 1), g(k + 2), u); }); out.push(o); }
  this.loft(out, mat, M, t);
};
/* a straight slab cut into rows so that it can bend (straps): w across x, len along y, th along z, centred */
Scene.prototype.slab = function (w, len, th, ny, mat, M, t) {
  const mesh = this.m, from = mesh.v.length / 16, hw = w / 2, ht = th / 2;
  [[0, 0, 1, 'x', hw, ht], [0, 0, -1, 'x', hw, -ht], [1, 0, 0, 'z', ht, hw], [-1, 0, 0, 'z', ht, -hw]].forEach(([nx, ny0, nz, ax, a, b]) => {
    const base = mesh.v.length / 16;
    for (let j = 0; j <= ny; j++) { const y = -len / 2 + len * j / ny; for (let i = 0; i < 2; i++) { const q = i ? 1 : -1, p = nz !== 0 ? [q * hw, y, b] : [b, y, q * ht]; mesh.vert(p, [nx, 0, nz], mat, i, j / ny, 0); } }
    for (let j = 0; j < ny; j++) { const a0 = base + j * 2; mesh.i.push(a0, a0 + 1, a0 + 2, a0 + 1, a0 + 3, a0 + 2); }
  });
  [[1, 1], [-1, -1]].forEach(([s, n]) => { const base = mesh.v.length / 16; [[-hw, -ht], [hw, -ht], [-hw, ht], [hw, ht]].forEach(([x, z]) => mesh.vert([x, s * len / 2, z], [0, n, 0], mat, 0.5, 0.5, 0)); mesh.i.push(base, base + 1, base + 2, base + 1, base + 3, base + 2); });
  this.place(mesh, from, mesh.v.length / 16, M || I3, t || [0, 0, 0]);
};
Scene.prototype.decalStrip = function (w, h, rect, ny, mat, M, t) {                    // a label like decalQuad, but cut into rows along its width so that it bends with a strap
  const mesh = this.d, from = mesh.v.length / 16;
  for (let j = 0; j <= ny; j++) { const x = -w / 2 + w * j / ny, u = rect[0] + (rect[2] - rect[0]) * j / ny; [[-1, rect[3]], [1, rect[1]]].forEach(([q, v]) => mesh.vert([x, q * h / 2, 0], [0, 0, 1], mat || MT.decal, u, v, 0)); }
  for (let j = 0; j < ny; j++) { const a = from + j * 2; mesh.i.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  this.place(mesh, from, mesh.v.length / 16, M || I3, t || [0, 0, 0]);
};
Scene.prototype.fur = function (c, rad, len, layers, M, t) {          // a furry ellipsoid: a dark core plus shells of hair
  const mesh = this.m, from = mesh.v.length / 16, SEG = 56, RNG = 32;
  for (let l = 0; l < layers; l++) {
    const tt = l / (layers - 1), base = mesh.v.length / 16;
    for (let i = 0; i <= RNG; i++) {
      const ph = Math.PI * i / RNG;
      for (let j = 0; j <= SEG; j++) {
        const th = TAU * j / SEG, d = [Math.sin(ph) * Math.sin(th), Math.cos(ph), Math.sin(ph) * Math.cos(th)];
        const n = nrm([d[0] / rad[0], d[1] / rad[1], d[2] / rad[2]]);
        mesh.vert([d[0] * rad[0] + n[0] * len * tt, d[1] * rad[1] + n[1] * len * tt, d[2] * rad[2] + n[2] * len * tt], n, { c: d, m: 0, r: 0.85, fx: 9 }, tt, 0);
      }
    }
    for (let i = 0; i < RNG; i++) for (let j = 0; j < SEG; j++) { const a = base + i * (SEG + 1) + j, b = a + SEG + 1; mesh.i.push(a, b, a + 1, a + 1, b, b + 1); }
  }
  this.place(mesh, from, mesh.v.length / 16, M || I3, t || [0, 0, 0]);
};
Scene.prototype.bounds = function () {
  let ymin = 1e9, ymax = -1e9, rad = 0, v = this.m.v;
  for (let k = 0; k < v.length; k += 16) { ymin = Math.min(ymin, v[k + 1]); ymax = Math.max(ymax, v[k + 1]); rad = Math.max(rad, Math.hypot(v[k], v[k + 2])); }
  return { ymin, ymax, rad };
};

/* ---------- the label atlas (all printed text is drawn once on a canvas) ---------- */
const EQIMG = src => (typeof Image !== 'undefined') ? (() => { const im = new Image(); im.src = src; return im; })() : null;
const EQLOGO = EQIMG('images/allwood.png'), EQLID = EQIMG('images/equip/macbook-lid.jpg');
function Atlas() { this.cv = document.createElement('canvas'); this.cv.width = 2048; this.cv.height = 1024; this.cx = this.cv.getContext('2d'); this.x = 0; this.y = 0; this.rowH = 0; this.live = []; this.cv.__atlas = this; }
Atlas.prototype.add = function (w, h, draw) {                 // w,h in atlas pixels; returns the rect as [u0,v0,u1,v1]
  if (this.x + w > 2048) { this.x = 0; this.y += this.rowH + 4; this.rowH = 0; }
  const x = this.x, y = this.y; this.x += w + 4; this.rowH = Math.max(this.rowH, h);
  const c = this.cx; c.save(); c.translate(x, y); c.beginPath(); c.rect(0, 0, w, h); c.clip(); draw(c, w, h); c.restore();
  return [x / 2048, y / 1024, (x + w) / 2048, (y + h) / 1024];
};
const FONT = '"Helvetica Neue", Helvetica, Arial, "Segoe UI", sans-serif';
function spaced(c, str, cx, cy, spacing, maxW) {              // centred text with letter spacing, shrunk to fit maxW
  const chars = [...str]; let tw = 0; const ws = chars.map(ch => { const w = c.measureText(ch).width; tw += w + spacing; return w; }); tw -= spacing;
  let k = tw > maxW ? maxW / tw : 1; c.save(); c.translate(cx, cy); c.scale(k, 1);
  let x = -tw / 2; chars.forEach((ch, i) => { c.fillText(ch, x + ws[i] / 2, 0); x += ws[i] + spacing; }); c.restore();
}
Atlas.prototype.addLive = function (w, h, draw) { const r = this.add(w, h, draw); this.live.push({ x: Math.round(r[0] * 2048), y: Math.round(r[1] * 1024), w, h, draw }); return r; };
Atlas.prototype.refresh = function () { this.live.forEach(o => { const c = this.cx; c.save(); c.translate(o.x, o.y); c.beginPath(); c.rect(0, 0, o.w, o.h); c.clip(); c.clearRect(0, 0, o.w, o.h); o.draw(c, o.w, o.h); c.restore(); }); };
Atlas.prototype.text = function (w, h, str, o) {
  o = o || {};
  return this.add(w, h, (c, W, H) => {
    if (o.bg) { c.fillStyle = o.bg; if (o.round) { c.beginPath(); c.roundRect ? c.roundRect(0, 0, W, H, o.round) : c.rect(0, 0, W, H); c.fill(); } else c.fillRect(0, 0, W, H); }
    c.fillStyle = o.color || '#e8e8ec'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `${o.weight || 600} ${o.size || Math.round(H * 0.62)}px ${o.font || FONT}`;
    spaced(c, str, W / 2, H / 2 + (o.dy || 0), o.spacing === undefined ? (o.size || H * 0.62) * 0.08 : o.spacing, W * 0.94);
  });
};

/* ---------- the renderer ---------- */
const VS = `#version 300 es
in vec3 aPos; in vec3 aNrm; in vec3 aCol; in vec3 aMat; in vec2 aUV; in vec2 aFx;
uniform float uAng, uTilt, uD, uF, uAsp, uCy, uRoll, uExp;
uniform float uOff[12]; uniform float uGh[12]; uniform vec4 uHg[12]; uniform float uSw; uniform float uTime;
out vec3 vW; out vec3 vN; out vec3 vC; out vec3 vM; out vec2 vUV; out vec2 vFx; out vec3 vL; out float vGh;
void main() {
  float part = floor(aFx.y / 16.0 + 0.01); int pi = int(part);
  vec3 pos = aPos + vec3(0.0, uOff[pi] * uExp, 0.0), nl = aNrm;
  vec4 hg = uHg[pi];
  if (hg.w > 4.5) {                                                    // gimbal motors: tilt inside roll inside pan, each pivoting on its own motor and swaying on its own
    float t = uTime; vec3 pv; float a, c, s;
    if (pi >= 3) { pv = uHg[3].xyz; a = 0.2 * sin(t * 0.55 + 2.0); c = cos(a); s = sin(a); vec3 d = pos - pv;
      pos = pv + vec3(d.x, d.y * c - d.z * s, d.y * s + d.z * c); nl = vec3(nl.x, nl.y * c - nl.z * s, nl.y * s + nl.z * c); }
    if (pi >= 2) { pv = uHg[2].xyz; a = 0.13 * sin(t * 0.7 + 1.0); c = cos(a); s = sin(a); vec3 d = pos - pv;
      pos = pv + vec3(d.x * c - d.y * s, d.x * s + d.y * c, d.z); nl = vec3(nl.x * c - nl.y * s, nl.x * s + nl.y * c, nl.z); }
    { pv = uHg[1].xyz; a = 0.45 * sin(t * 0.38); c = cos(a); s = sin(a); vec3 d = pos - pv;
      pos = pv + vec3(d.x * c + d.z * s, d.y, -d.x * s + d.z * c); nl = vec3(nl.x * c + nl.z * s, nl.y, -nl.x * s + nl.z * c); }
  } else if (hg.w > 2.5) {                                                    // a hanging strap: it swings in a breeze that is not there, and lags behind the spin
    { float dd = clamp(hg.y - pos.y, 0.0, hg.z), sr0 = sin(uRoll), cr0 = cos(uRoll), ca1 = cos(uAng), sa1 = sin(uAng);
      vec3 gdn = vec3(-sr0 * ca1, -cr0, -sr0 * sa1);                    // straight down in the room, whatever the monopod's lean and spin
      pos += dd * (gdn - vec3(0.0, -1.0, 0.0)); }
    float k = clamp((hg.y - pos.y) / hg.z, 0.0, 1.0); k *= k;
    float t = uTime, wr = 0.035 * sin(t * 1.3 + pos.y * 0.012) + 0.02 * sin(t * 2.3 + 1.7), wt = 0.025 * sin(t * 1.7 + 0.6 + pos.y * 0.01);
    float fl = 0.022 * sin(t * 2.4 - pos.y * 0.045) + 0.012 * sin(t * 3.7 - pos.y * 0.08 + 1.3);       // a ripple running down the fabric on its own
    float lat = clamp(wr + uSw + fl * (0.4 + 0.6 * k), -0.1, 0.1), dep = clamp(wt + 0.4 * fl, -0.055, 0.055);
    float ca0 = cos(uAng), sa0 = sin(uAng);
    pos += k * hg.z * (vec3(ca0, 0.0, sa0) * lat + vec3(-sa0, 0.0, ca0) * dep);
    pos += (pos.x - (-6.0)) * 0.0 + vec3(0.0);
    float tw = (0.5 * sin(t * 1.6 + pos.y * 0.03) + uSw * 6.0) * k;                                   // the strap twists a little as it swings
    vec3 rel = pos - vec3(-6.0, pos.y, pos.z); pos.z += rel.x * tw * 0.35; pos.x -= 0.0;
    pos.y -= k * hg.z * (lat * lat + dep * dep) * 0.5;
    if (pos.y < hg.y + 20.0) { float rr = length(pos.xz); if (rr < 19.0) pos.xz *= 19.0 / max(rr, 0.01); }   // rest against the grip, never through it
  } else if (abs(hg.x) > 0.0001) {
    float ee = hg.w > 0.5 ? smoothstep(0.4, 1.0, uExp) : (hg.w < -0.5 ? smoothstep(0.0, 0.45, uExp) : uExp);
    float ha = hg.x * ee, hc = cos(ha), hs = sin(ha); vec3 dd = pos - vec3(0.0, hg.y, hg.z);
    pos = vec3(dd.x, dd.y * hc - dd.z * hs + hg.y, dd.y * hs + dd.z * hc + hg.z); nl = vec3(nl.x, nl.y * hc - nl.z * hs, nl.y * hs + nl.z * hc);
    if (hg.w < -1.5) {                                                  // a part carried on the lid (the latches): after its own swing it rides up with the lid
      vec4 h1 = uHg[1]; float a1 = h1.x * smoothstep(0.4, 1.0, uExp), c1 = cos(a1), s1 = sin(a1); vec3 d1 = pos - vec3(0.0, h1.y, h1.z);
      pos = vec3(d1.x, d1.y * c1 - d1.z * s1 + h1.y, d1.y * s1 + d1.z * c1 + h1.z); nl = vec3(nl.x, nl.y * c1 - nl.z * s1, nl.y * s1 + nl.z * c1); } }
  float ca = cos(uAng), sa = sin(uAng);
  float cr = cos(uRoll), sr = sin(uRoll);
  mat3 R = mat3(cr, sr, 0.0, -sr, cr, 0.0, 0.0, 0.0, 1.0) * mat3(ca, 0.0, -sa, 0.0, 1.0, 0.0, sa, 0.0, ca);
  vec3 w = R * (pos - vec3(0.0, uCy, 0.0));
  vW = w; vN = R * nl; vC = aCol; vM = aMat; vUV = aUV; vFx = vec2(aFx.x, aFx.y - 16.0 * part); vL = aPos; vGh = uGh[pi];
  float ct = cos(uTilt), st = sin(uTilt);
  vec3 q = vec3(w.x, w.y * ct - w.z * st, w.y * st + w.z * ct - uD);
  float n = 20.0, f = 4000.0;
  gl_Position = vec4(q.x * uF / uAsp, q.y * uF, (f + n) / (n - f) * q.z + 2.0 * f * n / (n - f), -q.z);
}`;
const FS = `#version 300 es
precision highp float;
in vec3 vW; in vec3 vN; in vec3 vC; in vec3 vM; in vec2 vUV; in vec2 vFx; in vec3 vL; in float vGh;
uniform sampler2D uAtlas; uniform float uTilt, uD, uExp; uniform int uPass; uniform float uTime;
out vec4 oCol;
const float PI = 3.14159265;
float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float hash2(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
float vnoise(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash2(i), hash2(i + vec3(1,0,0)), f.x), mix(hash2(i + vec3(0,1,0)), hash2(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash2(i + vec3(0,0,1)), hash2(i + vec3(1,0,1)), f.x), mix(hash2(i + vec3(0,1,1)), hash2(i + vec3(1,1,1)), f.x), f.y), f.z); }
// a studio: dim room, a big soft box up-left, a tall strip on each side and a light overhead, so shiny parts show long reflections as they turn
float rect(vec3 d, vec3 c, vec3 up, vec2 hs, float soft) {
  float dc = dot(d, c); if (dc < 0.04) return 0.0;
  vec3 r = normalize(cross(up, c)); vec3 u = cross(c, r);
  vec2 p = vec2(dot(d, r), dot(d, u)) / dc, q = abs(p) - hs;
  return smoothstep(soft, -soft, max(q.x, q.y)) * smoothstep(0.04, 0.2, dc);
}
vec3 env(vec3 d, float rough) {
  float soft = 0.02 + rough * rough * 1.1, dim = 1.0 / (1.0 + rough * 3.5);
  vec3 col = mix(vec3(0.02, 0.02, 0.024), vec3(0.2, 0.205, 0.225), smoothstep(-0.5, 0.95, d.y));
  col += vec3(0.07, 0.062, 0.055) * smoothstep(0.05, -0.9, d.y);
  col += vec3(1.0, 0.975, 0.94) * 3.4 * dim * rect(d, normalize(vec3(-0.55, 0.62, 0.56)), vec3(0, 1, 0), vec2(0.62, 0.4), soft);
  col += vec3(0.78, 0.88, 1.0) * 2.6 * dim * rect(d, normalize(vec3(0.95, 0.12, 0.25)), vec3(0, 1, 0), vec2(0.09, 0.8), soft);
  col += vec3(1.0, 0.94, 0.88) * 1.9 * dim * rect(d, normalize(vec3(-0.92, 0.08, -0.3)), vec3(0, 1, 0), vec2(0.07, 0.85), soft);
  col += vec3(1.0, 1.0, 1.0) * 1.6 * dim * rect(d, normalize(vec3(0.1, 1.0, -0.1)), vec3(0, 0, 1), vec2(0.5, 0.36), soft);
  col += vec3(0.9, 0.95, 1.0) * 1.3 * dim * rect(d, normalize(vec3(0.25, 0.3, -0.9)), vec3(0, 1, 0), vec2(0.5, 0.06), soft);
  return col;
}
vec3 irradiance(vec3 n) {
  vec3 a = mix(vec3(0.045, 0.045, 0.052), vec3(0.2, 0.205, 0.225), n.y * 0.5 + 0.5);
  a += vec3(1.0, 0.97, 0.92) * 1.15 * max(dot(n, normalize(vec3(-0.55, 0.65, 0.55))), 0.0);
  a += vec3(0.55, 0.65, 0.85) * 0.5 * max(dot(n, normalize(vec3(0.9, 0.1, 0.3))), 0.0);
  a += vec3(0.8, 0.8, 0.85) * 0.35 * max(dot(n, normalize(vec3(0.2, 0.4, -0.9))), 0.0);
  return a;
}
vec3 bump(vec3 N, vec3 p, float h, float amp) {
  vec3 dpx = dFdx(p), dpy = dFdy(p); float hx = dFdx(h), hy = dFdy(h);
  vec3 r1 = cross(dpy, N), r2 = cross(N, dpx); float det = dot(dpx, r1);
  vec3 g = sign(det) * (hx * r1 + hy * r2); return normalize(abs(det) * N - amp * g);
}
vec3 aces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
void main() {
  if (uPass == 0 && vGh > 0.5 && uExp > 0.003) discard;               // the outer shells are drawn as glass while the lens is apart
  if (uPass == 2 && vGh < 0.5) discard;
  vec3 N = normalize(vN);
  float cy = cos(uTilt), sy = sin(uTilt);
  vec3 camPos = vec3(0.0, uD * sy, uD * cy);
  vec3 V = normalize(camPos - vW);
  if (dot(N, V) < 0.0 && uPass != 1) N = -N;                    // two-sided
  vec3 albedo = pow(vC, vec3(2.2));
  float metal = vM.x, rough = vM.y, emis = vM.z, alpha = 1.0, fx = vFx.y, cnt = vFx.x, ao = 1.0;
  vec3 extra = vec3(0.0);
  if (fx > 0.5 && fx < 1.5) {                                       // ribbed rubber: ridges around the ring
    float ph = vUV.x * cnt, fw = fwidth(ph), h = 0.5 + 0.5 * sin(ph * 6.2831853);
    float fade = 1.0 - smoothstep(0.09, 0.3, fw);
    N = bump(N, vW, h, 1.1 * fade); ao = mix(0.86, mix(0.55, 1.0, h), fade); rough = mix(rough, 0.45, h * fade * 0.5);
  } else if (fx > 2.5 && fx < 3.5) {                                // leatherette: fine pebbling
    float fw = length(fwidth(vL)), k = 1.0 - smoothstep(0.4, 1.4, fw);
    float h = vnoise(vL * 2.2) * 0.65 + vnoise(vL * 4.6) * 0.35;
    N = bump(N, vW, h, 0.2 * k); ao = mix(0.92, mix(0.85, 1.0, h), k);
  } else if (fx > 6.5 && fx < 7.5) {                                // bead-blasted / satin finish
    float h = vnoise(vL * 2.6) * 0.75 + vnoise(vL * 6.0) * 0.25, k = 1.0 - smoothstep(0.35, 1.2, length(fwidth(vL)));
    N = bump(N, vW, h, 0.08 * k * (1.0 - 0.9 * metal)); rough = clamp(rough + (h - 0.5) * 0.08 * (1.0 - 0.8 * metal), 0.05, 1.0); ao = mix(1.0, mix(0.94, 1.0, h), k * (1.0 - metal));
  } else if (fx < 0.5) {                                            // moulded plastic: a fine grain
    float h = vnoise(vL * 3.0) * 0.75 + vnoise(vL * 7.0) * 0.25, k = 1.0 - smoothstep(0.35, 1.2, length(fwidth(vL)));
    N = bump(N, vW, h, 0.05 * k); rough = clamp(rough + (h - 0.5) * 0.07, 0.05, 1.0);
  } else if (fx > 7.5 && fx < 8.5) {                                            // a furry wind screen
    float h = vnoise(vL * 2.6) * 0.55 + vnoise(vL * 7.0) * 0.45;
    N = bump(N, vW, h, 0.7); albedo *= 0.55 + 0.9 * h; ao = mix(0.7, 1.0, h);
  }
  if (fx > 8.5 && fx < 9.5) {                                       // fur: strands standing out of the surface, shell by shell
    float t = vUV.x; vec3 p = vC * 26.0, id = floor(p), f = fract(p) - 0.5;
    if (t > 0.001) { if (hash(id + 2.0) < t * 0.9 || length(f) > 0.4 * (1.0 - 0.75 * t)) discard; }
    albedo = mix(vec3(0.012), vec3(0.20, 0.20, 0.215), t) * (0.7 + 0.6 * hash(id + 5.0));
    ao = mix(0.22, 1.0, t); rough = 0.85;
  }
  float grime = 0.0, dust = 0.0;                                    // handling: smudges, a few fingerprints and specks of dust
  if (fx < 3.5 || fx > 4.5) {
    vec3 q = vL * 0.05;
    float sm = vnoise(q + 3.1) * 0.6 + vnoise(q * 2.7 + 9.0) * 0.4;
    float smudge = smoothstep(0.50, 0.78, sm);
    vec3 cp = vL / 24.0, cid = floor(cp), lf = cp - cid;
    vec3 ctr = vec3(0.3 + 0.4 * hash(cid + 1.7), 0.3 + 0.4 * hash(cid + 4.1), 0.3 + 0.4 * hash(cid + 8.9));
    float d = length((lf - ctr) * vec3(1.0, 1.35, 1.0));
    float print = step(0.70, hash(cid + 7.3)) * smoothstep(0.34, 0.14, d);
    float ridges = 0.5 + 0.5 * sin(d * 85.0 + vnoise(vL * 0.35) * 5.0);
    float kf = 1.0 - smoothstep(0.35, 1.2, length(fwidth(vL)));
    grime = clamp(smudge * 0.5 + print * (0.45 + 0.4 * ridges), 0.0, 1.0) * mix(0.6, 1.0, kf);
    N = bump(N, vW, ridges * print, (fx > 9.5 && fx < 10.5 ? 0.02 : 0.14) * kf);
    float dk = 1.0 - smoothstep(0.25, 0.7, length(fwidth(vL)) * 2.5);
    dust = step(0.997, hash2(floor(vL * 2.6) + vec3(5.0))) * dk;
    if (fx > 9.5 && fx < 10.5) { grime *= 0.22; dust = 0.0; }            // clean gloss: only the faintest smudge
    rough = clamp(rough + grime * 0.3, 0.02, 1.0);
    albedo += dust * 0.08;
  }
  if (fx > 3.5 && fx < 4.5) {                                       // a printed label
    vec4 t = texture(uAtlas, vUV); if (t.a < 0.02) discard;
    albedo = pow(t.rgb / max(t.a, 0.001), vec3(2.2)); alpha = t.a; if (emis > 0.5) emis = 1.0;
    ao = 1.0;
  }
  if (emis > 1.5 && fx < 3.5) emis = 0.12 + 0.88 * smoothstep(-0.2, 0.25, sin(uTime * 4.2 + emis * 9.0));   // a blinking light
  float NV = max(dot(N, V), 0.0);
  vec3 R = reflect(-V, N);
  vec3 F0 = mix(vec3(0.06), albedo, metal);
  float fr = pow(1.0 - NV, 5.0);
  vec3 F = F0 + (max(vec3(1.0 - rough), F0) - F0) * fr;
  vec3 spec, diff;
  if (fx > 4.5 && fx < 5.5) {                                       // glass with a coating: dark, a purple-green sheen that shifts with the angle, and strong reflections
    float ang = 1.0 - NV;
    vec3 sheen = 0.5 + 0.5 * cos(6.2831 * (vec3(0.0, 0.33, 0.67) + ang * 1.35 + 0.1));
    vec3 tint = albedo + sheen * (0.012 + 0.16 * pow(ang, 1.6)) * vec3(0.8, 0.5, 1.0) * (1.0 - 0.8 * step(0.04, albedo.g));
    spec = env(R, 0.04 + grime * 0.4) * (0.04 + 0.6 * fr + 0.05) * (1.0 - grime * 0.35); spec += env(R, 0.6) * grime * 0.05;
    if (emis > 0.3 && emis < 1.5) { float pv = vL.x * 0.03 + vL.y * 0.05; float w = 0.5 + 0.5 * sin(pv * 6.0 + ang * 2.5 + 1.0); tint += mix(vec3(0.45, 0.16, 0.70), vec3(0.10, 0.55, 0.36), w) * (0.10 + 0.10 * ang); }   // the coated sensor: bands of purple and green
    diff = tint;
    spec *= 0.55 + 0.45 * smoothstep(0.0, 0.5, NV);
    if (albedo.g > 0.03) { spec *= vec3(0.3, 1.0, 0.65) * 2.2; diff += vec3(0.0, 0.05, 0.03) * (0.4 + 2.2 * pow(1.0 - NV, 2.0)); }
  } else if (fx > 5.5 && fx < 6.5) {                                // the screen
    spec = env(R, 0.05) * (0.07 + 0.93 * fr) * 1.05 + env(R, 0.05) * 0.06; diff = albedo * 0.8;
  } else {
    spec = env(R, rough) * F * (1.0 + (1.0 - metal) * 0.3);
    if (fx > 8.5 && fx < 9.5) spec += pow(1.0 - NV, 2.2) * vec3(0.5, 0.5, 0.55) * 0.55;
    diff = albedo * (1.0 - metal) * irradiance(N) * ao * (1.0 - F0.r * 0.6) * 1.25;
    spec *= mix(0.55, 1.0, ao);
  }
  vec3 col = diff + spec + albedo * emis * 1.6;
  col = aces(col * 0.95);
  col = pow(col, vec3(1.0 / 2.2));
  if (uPass == 2) { float rim = pow(1.0 - NV, 2.2); alpha = clamp(mix(1.0, 0.17, uExp) + rim * 0.85 * uExp, 0.0, 1.0); col = mix(col, col * 0.8 + vec3(0.30, 0.36, 0.44) * rim, uExp); }
  else if (uPass == 1 && vGh > 0.5) alpha *= mix(1.0, 0.8, uExp);
  oCol = vec4(col * alpha, alpha);
}`;

function compile(gl, type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
function Renderer(canvas, scene, atlasCanvas) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true });
  if (!gl) throw new Error('no webgl2');
  this.gl = gl; this.canvas = canvas; this.scene = scene;
  const pr = gl.createProgram(); gl.attachShader(pr, compile(gl, gl.VERTEX_SHADER, VS)); gl.attachShader(pr, compile(gl, gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
  this.pr = pr; gl.useProgram(pr);
  const U = n => gl.getUniformLocation(pr, n); this.u = { ang: U('uAng'), tilt: U('uTilt'), d: U('uD'), f: U('uF'), asp: U('uAsp'), cy: U('uCy'), roll: U('uRoll'), exp: U('uExp'), off: U('uOff[0]'), gh: U('uGh[0]'), hg: U('uHg[0]'), pass: U('uPass'), atlas: U('uAtlas'), time: U('uTime'), sw: U('uSw') };
  const mk = (mesh) => {
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mesh.v), gl.STATIC_DRAW);
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(mesh.i), gl.STATIC_DRAW);
    [['aPos', 3, 0], ['aNrm', 3, 3], ['aCol', 3, 6], ['aMat', 3, 9], ['aUV', 2, 12], ['aFx', 2, 14]].forEach(([nm, sz, off]) => { const l = gl.getAttribLocation(pr, nm); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, sz, gl.FLOAT, false, 64, off * 4); });
    return { vao, n: mesh.i.length };
  };
  this.mainM = mk(scene.m); this.decM = scene.d.i.length ? mk(scene.d) : null;
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlasCanvas);
  this.tex = tex; this.acv = atlasCanvas;
  gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  const ext = gl.getExtension('EXT_texture_filter_anisotropic'); if (ext) gl.texParameterf(gl.TEXTURE_2D, ext.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  gl.activeTexture(gl.TEXTURE0); gl.uniform1i(this.u.atlas, 0);
  const b = scene.bounds(); this.cy = (b.ymin + b.ymax) / 2; this.hy = (b.ymax - b.ymin) / 2; this.rad = b.rad;
  this.tilt = 11 * D2R; this.fov = 26 * D2R; this.roll = -15 * D2R; this.ref = null; this.fit = 0.9; this.ex = null;
}
Renderer.prototype.resize = function () {
  const c = this.canvas, dpr = Math.min(2, window.devicePixelRatio || 1), w = Math.max(2, Math.round(c.clientWidth * dpr)), h = Math.max(2, Math.round(c.clientHeight * dpr));
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  this.asp = w / h;
};
Renderer.prototype.setExplode = function (ex, pb) {          // ex: {off:[mm per part], ghost:[0/1 per part]}; pb: the bounds of each part
  const gl = this.gl, off = new Float32Array(12), gh = new Float32Array(12); ex.off.forEach((v, i) => { off[i] = v; }); ex.ghost.forEach((v, i) => { gh[i] = v; });
  const hg = new Float32Array(48); (ex.hinge || []).forEach((v, i) => { hg[i * 4] = v[0]; hg[i * 4 + 1] = v[1]; hg[i * 4 + 2] = v[2]; hg[i * 4 + 3] = v[3] || 0; });
  gl.useProgram(this.pr); gl.uniform1fv(this.u.off, off); gl.uniform1fv(this.u.gh, gh); gl.uniform4fv(this.u.hg, hg);
  let lo = 1e9, hi = -1e9; pb.forEach((b, i) => { if (b) { lo = Math.min(lo, b.ymin + off[i]); hi = Math.max(hi, b.ymax + off[i]); } });
  this.ex = ex.bounds || { cy: (lo + hi) / 2, hy: (hi - lo) / 2 };
};
Renderer.prototype.refreshAtlas = function () {
  const gl = this.gl, at = this.acv && this.acv.__atlas; if (!at) return; at.refresh();
  gl.useProgram(this.pr); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.acv); gl.generateMipmap(gl.TEXTURE_2D);
};
Renderer.prototype.draw = function (ang, exp, vel) {
  exp = exp || 0;
  { const now = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000, dt = Math.min(0.05, Math.max(0, now - (this.swT || now))); this.swT = now;          // a spring: the strap is pushed back by the spin and settles when it stops
    const sp = this.sp || (this.sp = { x: 0, v: 0 }), tg = -Math.max(-3, Math.min(3, vel || 0)) * 0.03;
    sp.v += (-60 * (sp.x - tg) - 5.5 * sp.v) * dt; sp.x += sp.v * dt; }
  const gl = this.gl, c = this.canvas; if (!this.asp) this.resize();
  const tf = Math.tan(this.fov / 2), F = 1 / tf, asp = this.asp;
  let hy = this.ref ? this.ref.hy : this.hy, cyv = this.cy; const rad = this.ref ? this.ref.rad : this.rad;
  let fit = this.fit;
  if (this.ex && exp > 0) { hy += (this.ex.hy - hy) * exp; cyv += (this.ex.cy - cyv) * exp + exp * 0.1 * this.ex.hy; fit += (1.02 - fit) * exp; }       // taken apart: zoom out to fit, and leave room for the pop-up                     // lenses share one scale, so their real sizes compare
  const radV = this.ref ? this.ref.radV : rad, hv0 = hy * Math.cos(this.tilt) + radV * Math.sin(this.tilt), wv0 = rad, cr = Math.cos(this.roll), sr = Math.abs(Math.sin(this.roll));
  const hv = hv0 * cr + radV * sr, wv = wv0 * cr + hv0 * sr;                                        // what the model takes up on screen, leaning over
  const D = Math.max(hv * fit / tf, wv * fit / (tf * asp)) + rad;                           // far enough away that all of it fits
  gl.viewport(0, 0, c.width, c.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.CULL_FACE);
  gl.useProgram(this.pr);
  const u = this.u; gl.uniform1f(u.ang, ang); gl.uniform1f(u.tilt, this.tilt); gl.uniform1f(u.d, D); gl.uniform1f(u.f, F); gl.uniform1f(u.asp, asp); gl.uniform1f(u.cy, cyv); gl.uniform1f(u.exp, exp); gl.uniform1f(u.sw, this.sp ? this.sp.x : 0); gl.disable(gl.POLYGON_OFFSET_FILL); gl.uniform1f(u.roll, this.roll); gl.uniform1f(u.time, (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000 % 1000);
  gl.disable(gl.BLEND); gl.uniform1i(u.pass, 0); gl.bindVertexArray(this.mainM.vao); gl.drawElements(gl.TRIANGLES, this.mainM.n, gl.UNSIGNED_INT, 0);
  if (this.decM) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-1, -2); gl.uniform1i(u.pass, 1); gl.bindVertexArray(this.decM.vao); gl.drawElements(gl.TRIANGLES, this.decM.n, gl.UNSIGNED_INT, 0); gl.disable(gl.POLYGON_OFFSET_FILL); gl.disable(gl.BLEND); }
  if (this.ex && exp > 0.003) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.uniform1i(u.pass, 2); gl.bindVertexArray(this.mainM.vao); gl.drawElements(gl.TRIANGLES, this.mainM.n, gl.UNSIGNED_INT, 0); gl.disable(gl.BLEND); }     // the outer shells, as glass
};

/* ---------- profile helper: stack rings from the mount (bottom) to the front, like turning a lens on a lathe ---------- */
function Prof() { this.p = []; this.y = 0; this.r = 0; }
Prof.prototype.start = function (r, m) { this.p.push({ r: 0, y: 0, f: 0, m }); this.p.push({ r, y: 0, f: 0, m }); this.r = r; return this; };
Prof.prototype.band = function (r, h, m, o) {
  o = o || {}; const last = this.p[this.p.length - 1];
  if (r > this.r + 1e-6) last.m = m;                              // stepping out: the flat underside belongs to the new ring (stepping in: it is the old ring's top)
  this.p.push({ r, y: this.y, f: o.fb === undefined ? 0.35 : o.fb, m, cnt: o.cnt });
  this.y += h; this.p.push({ r, y: this.y, f: o.ft === undefined ? 0.35 : o.ft, m, cnt: o.cnt }); this.r = r; return this;
};
Prof.prototype.at = function (r, y, m, f) { const last = this.p[this.p.length - 1]; last.m = last.m || m; this.p.push({ r, y, f: f || 0, m }); this.r = r; this.y = y; return this; };

/* ---------- the insides of the 70-200 (from the cut-away pictures): rear group and board, the OSS stabiliser unit, the cam and gear ring, the focus group and the front element ---------- */
function hollow(sc, rOut, rIn, y0, y1, mOut, mIn, f) {            // a plain hollow ring
  sc.lathe([{ r: rIn, y: y0, f: 0, m: mOut }, { r: rOut, y: y0, f: f || 0.3, m: mOut }, { r: rOut, y: y1, f: f || 0.3, m: mOut }, { r: rIn, y: y1, f: 0, m: mIn || MT.felt }, { r: rIn, y: y0, f: 0, m: mIn || MT.felt }], { seg: 96 });
}
function glassEl(sc, r, y, dome, edge) {                           // a lens element: a domed disc in a thin black rim
  const g = []; for (let k = 0; k <= 14; k++) { const t = k / 14; g.push({ r: r * (1 - t), y: y + dome * (1 - (1 - t) * (1 - t)), f: 0, m: MT.glass }); }
  sc.lathe(g, { seg: 80 }); hollow(sc, r + (edge || 1.6), r - 0.2, y - 0.8, y + 0.9, MT.plastic, MT.plastic, 0.25);
}
function radialPin(sc, ang, rBase, y, len, r, mat) {
  const R = rotY(ang), pp = new Prof(); pp.start(r, mat); pp.band(r, len, mat, { ft: 0.5, fb: 0.1 });
  const v = mv(R, [rBase, 0, 0]); sc.lathe(pp.p, { seg: 20 }, mmul(R, rotZ(-Math.PI / 2)), [v[0], y, v[2]]);
}
function internals70200(sc, A) {
  const M = MT;
  // I0: the rear group and the board behind it
  sc.setPart(6);
  hollow(sc, 21.5, 18.8, 5, 33, M.anod, M.felt); hollow(sc, 26.2, 21.5, 4.6, 6.6, M.brushed, M.felt);
  glassEl(sc, 17.4, 11, 3.2); glassEl(sc, 16.2, 22, 2.4);
  sc.lathe([{ r: 21.8, y: 8.6, f: 0, m: M.pcb }, { r: 26.2, y: 8.6, f: 0, m: M.pcb }, { r: 26.2, y: 9.8, f: 0.2, m: M.pcb }, { r: 21.8, y: 9.8, f: 0, m: M.pcb }, { r: 21.8, y: 8.6, f: 0, m: M.pcb }], { seg: 96 });
  for (let k = 0; k < 9; k++) { const a = (40 + k * 36) * D2R; sc.rbox(3.4 + (k % 3), 1.3, 2.4, 0.3, k % 2 ? M.plastic : M.brushed, rotY(a), [Math.sin(a) * 24.0, 10.4, Math.cos(a) * 24.0]); }
  for (let k = 0; k < 8; k++) { const a = (-35 + k * 10) * D2R; sc.rbox(1.6, 1.0, 1.6, 0.25, M.gold, rotY(a), [Math.sin(a) * 19.8, 2.2, Math.cos(a) * 19.8]); }
  sc.tube([[24.5, 9.2, 0], [26, 14, 0], [26, 24, 0], [24, 34, 0]], 0.9, M.copper, 8);
  // I1: the OSS unit: two plates on four rails, a floating ring holding a lens and four coils, and the S plate on top
  sc.setPart(7);
  sc.rbox(46, 3, 46, 1.4, M.anod, I3, [0, 42.5, 0]); sc.rbox(46, 3, 46, 1.4, M.anod, I3, [0, 66.5, 0]);
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([sx, sz]) => { sc.rbox(2.6, 26, 2.6, 1.0, M.brushed, I3, [sx * 19.5, 54.5, sz * 19.5]); sc.rbox(9, 12, 9, 1.4, M.copper, I3, [sx * 15, 54.5, sz * 15]); });
  hollow(sc, 21, 16.6, 52, 58, M.brushed, M.felt, 0.5); glassEl(sc, 16.6, 54.6, 2.6, 1.2);
  sc.rbox(30, 2.2, 30, 1.0, M.brushed, I3, [0, 69.2, 0]); sc.decalQuad(22, 22, A.ossS, MT.decal, rotX(-Math.PI / 2), [0, 70.4, 0]);
  // I2: the cam barrel with its pins, the toothed ring and the zoom elements
  sc.setPart(8);
  hollow(sc, 33.4, 31.0, 78, 116, M.anod, M.felt); hollow(sc, 35.4, 32.6, 86, 94, M.gear, M.felt, 0.4);
  { const gp = new Prof(); gp.start(35.8, M.gear); gp.band(35.8, 7, M.gear, { cnt: 110, fb: 0.3, ft: 0.3 }); sc.lathe([{ r: 33.0, y: 96, f: 0, m: M.gear }].concat(gp.p.slice(1).map(q => ({ r: q.r, y: q.y + 96, f: q.f, m: q.m, cnt: q.cnt }))).concat([{ r: 33.0, y: 103, f: 0, m: M.felt }, { r: 33.0, y: 96, f: 0, m: M.felt }]), { seg: 120 }); }
  for (let k = 0; k < 3; k++) { radialPin(sc, (k * 120 + 20) * D2R, 33.0, 106, 4.2, 1.5, M.brushed); radialPin(sc, (k * 120 + 80) * D2R, 33.0, 84, 3.4, 1.1, M.gold); }
  glassEl(sc, 28.6, 90, 3.6); glassEl(sc, 26.4, 106, -2.2);
  // I3: the focus group: a barrel, three elements, a retaining ring with screws and bayonet tabs
  sc.setPart(9);
  hollow(sc, 37.2, 34.6, 128, 170, M.barrel, M.felt); hollow(sc, 38.6, 33.6, 168, 174, M.brushed, M.felt, 0.4);
  for (let k = 0; k < 3; k++) { const a = (k * 120 + 10) * D2R; sc.rbox(8, 3, 4, 0.8, M.brushed, rotY(a), [Math.sin(a) * 36.4, 131, Math.cos(a) * 36.4]); }
  for (let k = 0; k < 6; k++) { const a = (k * 60 + 15) * D2R, sp = new Prof(); sp.start(1.5, M.metal); sp.band(1.5, 0.8, M.metal, { ft: 0.3 }); sc.lathe(sp.p, { seg: 14 }, I3, [Math.sin(a) * 36.2, 174, Math.cos(a) * 36.2]); }
  glassEl(sc, 33, 140, 5.2); glassEl(sc, 31, 152, 3.4); glassEl(sc, 29.2, 162, 2.2);
  // I4: the front element, in a silver retaining ring (the glass itself is added by the caller)
  sc.setPart(10);
  hollow(sc, 40.1, 36.5, 187.6, 190.8, M.brushed, M.anod, 0.3);
}

function screws(sc, n, r, y, a0) { for (let k = 0; k < n; k++) { const a = (a0 + k * 360 / n) * D2R, sp = new Prof(); sp.start(1.5, MT.metal); sp.band(1.5, 0.8, MT.metal, { ft: 0.3 }); sc.lathe(sp.p, { seg: 14 }, I3, [Math.sin(a) * r, y, Math.cos(a) * r]); } }
function rearBoard(sc, r0, r1, y, n, rc) {                           // a green board ring with a few chips, and gold contacts at the mount
  const M = MT; sc.lathe([{ r: r0, y, f: 0, m: M.pcb }, { r: r1, y, f: 0, m: M.pcb }, { r: r1, y: y + 1.2, f: 0.2, m: M.pcb }, { r: r0, y: y + 1.2, f: 0, m: M.pcb }, { r: r0, y, f: 0, m: M.pcb }], { seg: 96 });
  for (let k = 0; k < n; k++) { const a = (40 + k * 360 / n) * D2R; sc.rbox(3.4 + (k % 3), 1.3, 2.4, 0.3, k % 2 ? M.plastic : M.brushed, rotY(a), [Math.sin(a) * (r0 + r1) / 2, y + 1.6, Math.cos(a) * (r0 + r1) / 2]); }
  for (let k = 0; k < 8; k++) { const a = (-35 + k * 10) * D2R; sc.rbox(1.6, 1.0, 1.6, 0.25, M.gold, rotY(a), [Math.sin(a) * rc, 2.2, Math.cos(a) * rc]); }
}
function internals2470(sc, A) {
  const M = MT;
  sc.setPart(6);                                                     // rear group
  hollow(sc, 23.6, 21.0, 5, 26, M.anod, M.felt); hollow(sc, 26.2, 23.6, 4.6, 6.6, M.brushed, M.felt);
  glassEl(sc, 20, 11, 3.0); glassEl(sc, 18.8, 20, 2.2); rearBoard(sc, 22.5, 26, 8.2, 8, 20.6);
  sc.setPart(7);                                                     // the aperture, the toothed cam ring and the zoom elements
  hollow(sc, 31.2, 28.6, 30, 54, M.anod, M.felt);
  { const gp = new Prof(); gp.start(33.8, M.gear); gp.band(33.8, 7, M.gear, { cnt: 100, fb: 0.3, ft: 0.3 }); sc.lathe([{ r: 31.2, y: 36, f: 0, m: M.gear }].concat(gp.p.slice(1).map(q => ({ r: q.r, y: q.y + 36, f: q.f, m: q.m, cnt: q.cnt }))).concat([{ r: 31.2, y: 43, f: 0, m: M.felt }, { r: 31.2, y: 36, f: 0, m: M.felt }]), { seg: 110 }); }
  hollow(sc, 30, 25, 29, 31.2, M.brushed, M.felt, 0.3);
  for (let k = 0; k < 9; k++) { const a = k * 40 * D2R; sc.rbox(14, 0.5, 6, 0.2, M.anod, mmul(rotY(a), rotY(0)), [Math.sin(a) * 19, 30.2 + (k % 2) * 0.55, Math.cos(a) * 19]); }
  glassEl(sc, 25, 40, 3); glassEl(sc, 23.5, 50, -2);
  sc.setPart(8);                                                     // the linear focus motors on their rails
  hollow(sc, 33.2, 30.6, 57, 73, M.anod, M.felt); glassEl(sc, 27.8, 62, 4);
  [[1, 1], [-1, -1]].forEach(([sx, sz]) => { const a = (sx > 0 ? 0 : 180) * D2R; sc.rbox(8, 14, 6, 1.2, M.copper, rotY(a), [Math.sin(a) * 29, 66, Math.cos(a) * 29]); sc.rbox(1.6, 18, 1.6, 0.6, M.metal, rotY(a), [Math.sin(a) * 29, 66, Math.cos(a) * 29 + (sx > 0 ? 5 : -5)]); });
  sc.rbox(22, 1, 10, 0.4, M.pcb, rotY(90 * D2R), [-28, 68, 0]);
  sc.setPart(9);                                                     // the focus group
  hollow(sc, 35.6, 33.0, 76, 104, M.barrel, M.felt); hollow(sc, 35.9, 31.5, 100, 105, M.brushed, M.felt, 0.4); screws(sc, 6, 33.8, 105, 15);
  glassEl(sc, 31.5, 84, 5); glassEl(sc, 30, 92, 3); glassEl(sc, 28.5, 99, 2);
  sc.setPart(10); hollow(sc, 39.6, 36, 109.4, 112.6, M.brushed, M.anod, 0.3);
}
function internals1635(sc, A) {
  const M = MT;
  sc.setPart(6);                                                     // the EF mount end: rear elements and board
  hollow(sc, 26, 23, 4, 24, M.anod, M.felt); hollow(sc, 30, 24, 3, 5.5, M.brushed, M.felt);
  glassEl(sc, 22, 10, 3); glassEl(sc, 21, 18, -3); rearBoard(sc, 26, 33, 8, 9, 24.5);
  sc.setPart(7);                                                     // the zoom group in its cam ring
  hollow(sc, 33.2, 30.6, 19, 33, M.anod, M.felt);
  { const gp = new Prof(); gp.start(35, M.gear); gp.band(35, 6, M.gear, { cnt: 100, fb: 0.3, ft: 0.3 }); sc.lathe([{ r: 33, y: 24 - 0, f: 0, m: M.gear }].concat(gp.p.slice(1).map(q => ({ r: q.r, y: q.y + 24, f: q.f, m: q.m, cnt: q.cnt }))).concat([{ r: 33, y: 30, f: 0, m: M.felt }, { r: 33, y: 24, f: 0, m: M.felt }]), { seg: 110 }); }
  glassEl(sc, 27, 24, 4);
  sc.setPart(8);                                                     // the ring-type ultrasonic motor: coil ring under a fine-toothed rotor
  hollow(sc, 33.8, 31.6, 36, 58, M.anod, M.felt); hollow(sc, 35.4, 31.0, 36, 40, M.copper, M.felt, 0.3);
  { const gp = new Prof(); gp.start(35.6, M.gear); gp.band(35.6, 6, M.gear, { cnt: 150, fb: 0.3, ft: 0.3 }); sc.lathe([{ r: 31.6, y: 42, f: 0, m: M.gear }].concat(gp.p.slice(1).map(q => ({ r: q.r, y: q.y + 42, f: q.f, m: q.m, cnt: q.cnt }))).concat([{ r: 31.6, y: 48, f: 0, m: M.felt }, { r: 31.6, y: 42, f: 0, m: M.felt }]), { seg: 130 }); }
  glassEl(sc, 28, 50, 4); glassEl(sc, 26, 55, 2);
  sc.setPart(9);                                                     // the focus group
  hollow(sc, 36.8, 34.4, 61, 84, M.barrel, M.felt); hollow(sc, 37.4, 33, 80, 85, M.brushed, M.felt, 0.4); screws(sc, 6, 35.2, 85, 15);
  glassEl(sc, 33, 68, 5); glassEl(sc, 31, 76, 3);
  sc.setPart(10); hollow(sc, 40.2, 36, 94.0, 97.0, M.brushed, M.anod, 0.3);
}

/* ---------- the models ---------- */
const GM = { plastic: MT.plastic };
function buildLens(S, spec, atlasRects) {
  const sc = new Scene(), p = new Prof(), A = atlasRects; sc.atlasL = A;
  const rub = (n) => Object.assign({}, MT.rubber), grooveM = MT.felt;
  p.start(spec.flange, MT.plastic);
  p.band(spec.flange, spec.flangeH, spec.flangeMat || MT.metal, { ft: 0.3, fb: 0.2 });
  const marks = {}, PS = spec.parts, starts = { 0: 0 }; let curPart = 0;
  spec.bands.forEach(b => {
    const bp = PS ? (PS.of[b.id] === undefined ? curPart : PS.of[b.id]) : 0;
    if (PS && bp !== curPart) { curPart = bp; starts[bp] = p.p.length; }
    if (b.g) { p.band(b.r, b.g, MT.felt, { fb: 0.1, ft: 0.1 }); return; }
    if (b.cone) { p.at(b.r, p.y + b.cone, b.m, b.f === undefined ? 0.4 : b.f); return; }
    const y0 = p.y; p.band(b.r, b.h, b.m, { cnt: b.cnt, fb: b.fb, ft: b.ft }); marks[b.id || ('b' + y0)] = { y0, y1: p.y, r: b.r, part: bp };
  });
  const top = p.y, rimR = spec.rim;
  p.at(spec.rimIn, top, spec.rimM || MT.barrel, 0.25);
  if (!PS) {
  p.at(spec.rimIn, top - spec.depth, MT.void, 0);
  p.at(0, top - spec.depth, MT.void, 0);
  sc.lathe(p.p, { seg: 128 });
  } else {                                                          // every outer section becomes its own hollow shell, so they can slide apart
    const ids = Object.keys(starts).map(Number).sort((a, b) => a - b), shells = [];
    ids.forEach((k, n) => { const a = starts[k], b = n + 1 < ids.length ? starts[ids[n + 1]] : p.p.length; shells.push({ k, pts: p.p.slice(k === 0 ? 1 : a, b) }); });
    shells.forEach(sh => {
      const pts = sh.pts.map(q => Object.assign({}, q)), rin = PS.inner[sh.k], y0 = pts[0].y, y1 = pts[pts.length - 1].y;
      const st = sh.k === 0 && PS.step;
      const loop = st ? [{ r: st.lo, y: y0, f: 0, m: pts[0].m }].concat(pts, [{ r: st.hi, y: y1, f: 0, m: MT.felt }, { r: st.hi, y: st.y, f: 0, m: MT.felt }, { r: st.lo, y: st.y, f: 0, m: MT.felt }, { r: st.lo, y: y0, f: 0, m: MT.felt }])
        : [{ r: rin, y: y0, f: 0, m: pts[0].m }].concat(pts, [{ r: rin, y: y1, f: 0, m: MT.felt }, { r: rin, y: y0, f: 0, m: MT.felt }]);
      sc.setPart(sh.k); sc.lathe(loop, { seg: 128 });
    });
    PS.build(sc, A);
  }
  // the front glass: a slightly domed disc with a coating, sitting down inside the barrel
  if (PS) sc.setPart(PS.glass);
  const gy = top - spec.depth + 0.2, gr = spec.rimIn - 0.6, g = [];
  for (let k = 0; k <= 16; k++) { const s = k / 16, r = gr * (1 - s); g.push({ r, y: gy + spec.dome * (1 - (1 - s) * (1 - s)) * (1 - 0.0), f: 0, m: MT.glass }); }
  sc.lathe(g, { seg: 96 });
  // a ring of black around the glass, and a deeper second element
  const g2 = []; for (let k = 0; k <= 10; k++) { const s = k / 10, r = gr * 0.62 * (1 - s); g2.push({ r, y: gy - 6 + spec.dome * 0.5 * (1 - (1 - s) * (1 - s)), f: 0, m: MT.glass }); }
  sc.lathe(g2, { seg: 64 });
  // the hood (flared, with a scalloped top)
  if (spec.hood) {
    const h = spec.hood, y0 = top - h.sink, hp = [];
    hp.push({ r: h.inB, y: y0, f: 0, m: MT.felt }); hp.push({ r: h.inT, y: y0 + h.h, f: 0.6, m: MT.felt });
    hp.push({ r: h.outT, y: y0 + h.h, f: 1.0, m: MT.plastic }); hp.push({ r: h.outB, y: y0, f: 0, m: MT.plastic });
    sc.lathe(hp, { seg: 128, pet: { y0: y0 + 5, amp: h.pet } });
  }
  // printed text
  (spec.labels || []).forEach(L => {
    const mk = marks[L.on]; if (!mk) return;
    if (PS) sc.setPart(mk.part);
    sc.decalArc(mk.r, mk.y0 + L.y0, mk.y0 + L.y1, L.a0, L.a1, A[L.rect], L.mat || MT.decal);
  });
  (spec.extra || []).forEach(fn => fn(sc, marks, top));
  if (PS) { sc.setPart(0); sc.explode = { off: PS.off, ghost: PS.ghost }; }
  return sc;
}

/* ---------- labels ---------- */
function makeAtlas() {
  const at = new Atlas(), DEFS = {}, made = {};
  const L = new Proxy(made, { get(t, k) { if (k === 'rectOf') return at; if (!(k in t) && DEFS[k]) t[k] = DEFS[k](); return t[k]; } });   // each label is drawn only when a model asks for it
  const arc = (name, text, r, mm, span, o) => { const W = 1024, H = Math.max(28, Math.round(W * mm / (r * span * D2R))); DEFS[name] = () => at.text(W, H, text, o); };
  const lab = (name, str, w, h, o) => { DEFS[name] = () => at.text(Math.round(w * 22), Math.round(h * 22), str, o || {}); };
  const SERIF = 'Georgia, "Times New Roman", serif', LT = '#e9eaed';
  lab('gRonin', 'RONIN', 44, 12, { color: '#17181a', weight: 800, spacing: 1.5 }); lab('gRs4', 'RS4 MINI', 22, 4, { color: '#2a2b2e', weight: 800, spacing: 0.5 });
  lab('gAuto', 'AUTO LOCK', 16, 2.6, { color: '#3a3b3e', weight: 700, spacing: 1 }); lab('gDji', 'dji', 8, 4, { color: '#a9abae', weight: 'italic 800', spacing: 0 }); lab('gDjiL', 'dji', 9, 4.5, { color: '#b9bbbe', weight: 'italic 800', spacing: 0 });
  lab('cSony', 'SONY', 26, 5.6, { color: LT, weight: 700, font: SERIF, spacing: 2 });
  lab('cAlpha', 'α', 9, 10, { color: LT, weight: 'italic 700', font: SERIF, spacing: 0 });
  lab('cEmount', 'E-mount', 15, 3.8, { color: '#40424a', weight: 700 });
  lab('rC3', 'C3', 5, 3, { color: LT, weight: 700 }); lab('rMenu', 'MENU', 7.5, 3, { color: LT, weight: 800, spacing: 1 }); lab('rAfon', 'AF-ON', 6, 2.6, { color: LT, weight: 800, spacing: 0.5 });
  lab('rAel', 'AEL', 5.5, 3, { color: LT, weight: 800 }); lab('rFn', 'Fn', 4.4, 3, { color: LT, weight: 700 }); lab('rDisp', 'DISP', 7, 2.4, { color: LT, weight: 800, spacing: 1 }); lab('rC4', 'C4', 5, 3.2, { color: LT, weight: 700 });
  lab('rSony', 'SONY', 12, 3.2, { color: LT, weight: 700, font: SERIF, spacing: 1.4 }); lab('rAlpha7', 'α7 III', 11, 3.6, { color: LT, weight: 'italic 700', font: SERIF, spacing: 1 });
  DEFS.c7 = () => at.add(240, 116, (c, W, H) => { c.fillStyle = '#050506'; c.beginPath(); c.roundRect ? c.roundRect(3, 3, W - 6, H - 6, 12) : c.rect(3, 3, W - 6, H - 6); c.fill(); c.strokeStyle = '#8f9096'; c.lineWidth = 5; c.stroke(); c.fillStyle = LT; c.textBaseline = 'middle'; c.textAlign = 'center'; c.font = `800 ${H * 0.7}px ${SERIF}`; c.fillText('7', W * 0.38, H * 0.54); c.font = `800 ${H * 0.4}px ${SERIF}`; c.fillText('III', W * 0.7, H * 0.62); });
  DEFS.iPlay = () => at.add(120, 120, (c, W, H) => { c.strokeStyle = LT; c.lineWidth = 7; c.beginPath(); c.roundRect ? c.roundRect(10, 14, W - 20, H - 28, 10) : c.rect(10, 14, W - 20, H - 28); c.stroke(); c.fillStyle = LT; c.beginPath(); c.moveTo(44, 36); c.lineTo(44, 84); c.lineTo(86, 60); c.closePath(); c.fill(); });
  DEFS.iTrash = () => at.add(120, 120, (c, W, H) => { c.strokeStyle = LT; c.lineWidth = 7; c.lineJoin = 'round'; c.beginPath(); c.moveTo(34, 40); c.lineTo(86, 40); c.lineTo(80, 96); c.lineTo(40, 96); c.closePath(); c.moveTo(28, 40); c.lineTo(92, 40); c.moveTo(48, 40); c.lineTo(48, 28); c.lineTo(72, 28); c.lineTo(72, 40); c.stroke(); });
  DEFS.sens = () => at.add(512, 352, (c, W, H) => { const g = c.createLinearGradient(0, 0, W, H * 0.35); g.addColorStop(0, '#8a5ba0'); g.addColorStop(0.3, '#5b5f98'); g.addColorStop(0.55, '#3c7a8c'); g.addColorStop(1, '#3f7a62'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.strokeStyle = '#6fe0a6'; c.lineWidth = 6; c.strokeRect(3, 3, W - 6, H - 6); });
  DEFS.vf = () => at.add(256, 128, (c, W, H) => { c.fillStyle = '#020303'; c.fillRect(0, 0, W, H); const g = c.createRadialGradient(W * 0.62, H * 0.55, 4, W * 0.62, H * 0.55, 70); g.addColorStop(0, '#d6e84a'); g.addColorStop(0.5, '#4f7a1c'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = '#e8f0ff'; c.fillRect(W * 0.36, H * 0.2, 6, 28); });
  lab('rRode', 'RØDE', 22, 7, { color: '#f4f5f7', weight: 800, spacing: 2 }); lab('rWgo', 'WIRELESS GO II', 24, 2.8, { color: '#eaebee', weight: 700, spacing: 1.2 });
  DEFS.rxScr = () => at.add(480, 300, (c, W, H) => {                            // the receiver's colour screen
    c.fillStyle = '#04070a'; c.fillRect(0, 0, W, H); c.fillStyle = '#f2f6fb'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.font = `800 46px ${FONT}`; c.fillText('L', 22, 52); c.fillText('R', 22, 128);
    for (let r = 0; r < 2; r++) { for (let k = 0; k < 12; k++) { c.fillStyle = k < 7 ? '#dfe9f4' : '#39424d'; c.fillRect(80 + k * 33, r ? 108 : 32, 24, 40); } }
    c.fillStyle = '#f2f6fb'; c.font = `800 52px ${FONT}`; c.fillText('1', 26, 238); c.fillText('2', 262, 238);
    c.strokeStyle = '#38a6ff'; c.lineWidth = 7; [[100, 238], [336, 238]].forEach(([x, y]) => { for (let k = 1; k <= 3; k++) { c.beginPath(); c.arc(x, y + 14, 10 + k * 11, -2.2, -0.94); c.stroke(); } });
    c.strokeStyle = '#38a6ff'; c.lineWidth = 6; [[170, 236], [406, 236]].forEach(([x, y]) => { c.strokeRect(x, y - 16, 44, 30); c.fillStyle = '#38a6ff'; c.fillRect(x + 4, y - 12, 30, 22); });
  });
  arc('hoodTxt', 'ALC-SH148', 51.0, 3.2, 26.8, { color: '#8d897d', weight: 600, spacing: 2 });
  DEFS.hoodWin = () => at.add(1024, 552, (c, W, H) => {                          // the window in the hood: a dark slot with a flap
    c.fillStyle = '#121316'; c.beginPath(); c.roundRect ? c.roundRect(0, 0, W, H, 46) : c.rect(0, 0, W, H); c.fill();
    c.fillStyle = '#c9c3b1'; c.beginPath(); c.roundRect ? c.roundRect(46, 34, W - 92, H * 0.46, 26) : c.rect(46, 34, W - 92, H * 0.46); c.fill();
    c.fillStyle = '#a49e8d'; c.fillRect(W * 0.3, H * 0.42, W * 0.4, 14);
    c.fillStyle = '#3b3c40'; c.beginPath(); c.roundRect ? c.roundRect(W * 0.2, H * 0.62, W * 0.6, H * 0.26, 18) : c.rect(W * 0.2, H * 0.62, W * 0.6, H * 0.26); c.fill();
    c.strokeStyle = '#6b6c72'; c.lineWidth = 6; c.stroke();
  });
  DEFS.ossS = () => at.add(256, 256, (c, W, H) => {                              // the S on the stabiliser unit
    c.fillStyle = '#2b2d32'; c.beginPath(); c.roundRect ? c.roundRect(4, 4, W - 8, H - 8, 26) : c.rect(4, 4, W - 8, H - 8); c.fill(); c.strokeStyle = '#7c7e86'; c.lineWidth = 6; c.stroke();
    c.fillStyle = '#e4e5e9'; c.font = `700 ${H * 0.72}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('S', W / 2, H * 0.54);
  });
  lab('rC1', 'C1', 5, 3, { color: LT, weight: 700 }); lab('rC2', 'C2', 5, 3, { color: LT, weight: 700 }); lab('rIso', 'ISO', 5.2, 2.6, { color: LT, weight: 800, spacing: 0.6 });
  DEFS.modeDial = () => at.add(256, 256, (c, W, H) => {                          // the mode dial's markings
    c.translate(W / 2, H / 2); c.scale(W / 360, W / 360); c.textAlign = 'center'; c.textBaseline = 'middle';
    [['AUTO', 6, '#7db4ff', 30], ['P', 50, LT, 54], ['A', 84, LT, 54], ['S', 118, LT, 54], ['M', 152, LT, 54], ['S&Q', 196, LT, 34], ['MR', 238, LT, 38], ['C2', 276, LT, 36], ['C1', 314, LT, 36]].forEach(([t, a, col, sz]) => {
      c.save(); c.rotate(a * D2R); c.translate(0, -128); c.fillStyle = col; c.font = `800 ${sz}px ${FONT}`; c.fillText(t, 0, 0); c.restore(); });
    c.strokeStyle = LT; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, 70, 0, TAU); c.stroke();
  });
  DEFS.expDial = () => at.add(220, 220, (c, W, H) => {                           // the exposure compensation dial
    c.translate(W / 2, H / 2); c.scale(W / 300, W / 300); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = LT;
    ['3', '2', '1', '0', '1', '2', '3'].forEach((t, k) => { const a = (-78 + k * 26) * D2R; c.save(); c.rotate(a); c.translate(0, -108); c.font = `800 ${k === 3 ? 46 : 38}px ${FONT}`; c.fillText(t, 0, 0); c.restore(); });
    c.font = `800 44px ${FONT}`; c.fillText('+', -96, -52); c.fillText('−', 96, -52);
  });
  DEFS.iKey = () => at.add(120, 120, (c, W, H) => { c.strokeStyle = LT; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.arc(34, 60, 16, 0, TAU); c.moveTo(50, 60); c.lineTo(100, 60); c.moveTo(84, 60); c.lineTo(84, 76); c.moveTo(98, 60); c.lineTo(98, 74); c.stroke(); });
  DEFS.iZoom = () => at.add(120, 120, (c, W, H) => { c.strokeStyle = LT; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.arc(60, 60, 34, 0, TAU); c.moveTo(34, 60); c.lineTo(86, 60); c.moveTo(60, 34); c.lineTo(60, 86); c.stroke(); });
  DEFS.iChk = () => at.add(120, 120, (c, W, H) => { c.fillStyle = LT; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2 === 0) c.fillRect(14 + i * 23, 14 + j * 23, 22, 22); c.strokeStyle = LT; c.lineWidth = 5; c.strokeRect(14, 14, 92, 92); });
  DEFS.iImp = () => at.add(120, 120, (c, W, H) => { c.strokeStyle = LT; c.lineWidth = 8; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(70, 18); c.lineTo(100, 18); c.lineTo(100, 100); c.lineTo(70, 100); c.moveTo(14, 60); c.lineTo(78, 60); c.moveTo(58, 40); c.lineTo(78, 60); c.lineTo(58, 80); c.stroke(); });
  DEFS.wifi = () => at.add(240, 120, (c, W, H) => { c.fillStyle = '#05060a'; c.beginPath(); c.roundRect ? c.roundRect(4, 14, W - 8, H - 28, 30) : c.rect(4, 14, W - 8, H - 28); c.fill(); c.strokeStyle = '#8f9096'; c.lineWidth = 4; c.stroke();
    c.fillStyle = LT; c.font = `700 40px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('Wi-Fi', 100, H / 2); c.strokeStyle = LT; c.lineWidth = 6; for (let k = 1; k <= 3; k++) { c.beginPath(); c.arc(54, 78, 10 + k * 11, -2.3, -0.84); c.stroke(); } });
  DEFS.nfc = () => at.add(120, 120, (c, W, H) => { c.strokeStyle = '#a9aab0'; c.lineWidth = 6; c.strokeRect(12, 12, 96, 96); c.fillStyle = '#a9aab0'; c.font = `800 74px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('N', 60, 64); });
  DEFS.rLabel = () => at.add(760, 430, (c, W, H) => {                            // the regulatory label on the back, where the screen folds away from
    c.fillStyle = '#9b9ca2'; c.textBaseline = 'top'; c.textAlign = 'left';
    const lines = ['The surface of the camera may get warm when the power', 'is on for a long time - this is normal.', "La surface de l'appareil peut chauffer lorsqu'il est allumé", "pendant une durée prolongée. Ceci n'est pas un signe de", 'dysfonctionnement.', 'EU Importer: Sony Europe Limited, Da Vincilaan 7-D1,', '1935 Zaventem, Belgium', 'ILCE-7M3   Interchangeable Lens Digital Camera'];
    c.font = `500 22px ${FONT}`; lines.forEach((t, k) => c.fillText(t, 16, 18 + k * 30));
    c.font = `800 54px ${FONT}`; c.fillText('CE', 560, 270); c.font = `700 26px ${FONT}`; c.fillText('FC', 650, 286);
    c.strokeStyle = '#9b9ca2'; c.lineWidth = 3; [30, 112, 194, 276].forEach(x => c.strokeRect(x, 280, 56, 56));
    c.font = `500 19px ${FONT}`; c.fillText('IC:772C-LB1DR   CAN ICES-3 B/NMB-3 B   MCC ID: VPYLB1DR', 16, 366); c.fillText('Made in Thailand', 16, 396);
  });
  const netDef = (w, h) => () => at.add(w, h, (c, W, H) => { c.clearRect(0, 0, W, H); c.strokeStyle = '#030304'; c.lineWidth = 2.6; c.beginPath(); for (let k = -H; k < W + H; k += 11) { c.moveTo(k, 0); c.lineTo(k + H, H); c.moveTo(k, 0); c.lineTo(k - H, H); } c.stroke(); c.lineWidth = 9; c.strokeRect(2, 2, W - 4, H - 4); });
  DEFS.netL = netDef(130, 350); DEFS.netS = netDef(150, 150);
  DEFS.scrLogo = () => at.addLive(400, 300, (c, W, H) => {                          // the Allwood logo, centred on the camera's screen
    c.fillStyle = '#030405'; c.fillRect(0, 0, W, H);
    if (EQLOGO && EQLOGO.complete && EQLOGO.naturalWidth) { const k = Math.min(W * 0.72 / EQLOGO.naturalWidth, H * 0.72 / EQLOGO.naturalHeight), w = EQLOGO.naturalWidth * k, h = EQLOGO.naturalHeight * k; c.drawImage(EQLOGO, (W - w) / 2, (H - h) / 2, w, h); }
    else { c.fillStyle = '#d9dade'; c.font = `700 64px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Allwood', W / 2, H / 2); }
  });
  DEFS.mbLid = () => at.addLive(1160, 820, (c, W, H) => { c.clearRect(0, 0, W, H); c.save(); c.beginPath(); c.roundRect ? c.roundRect(0, 0, W, H, 37) : c.rect(0, 0, W, H); c.clip(); c.fillStyle = '#121214'; c.fillRect(0, 0, W, H); if (EQLID && EQLID.complete && EQLID.naturalWidth) c.drawImage(EQLID, 0, 0, W, H); c.restore(); });
  DEFS.mbScreen = () => at.addLive(440, 300, (c, W, H) => {                                  // the display: black glass, the notch, my logo in the middle
    c.fillStyle = '#020203'; c.fillRect(0, 0, W, H); c.fillStyle = '#000'; c.beginPath(); c.roundRect ? c.roundRect(W / 2 - 28, -8, 56, 22, 6) : c.rect(W / 2 - 28, 0, 56, 14); c.fill();
    if (EQLOGO && EQLOGO.complete && EQLOGO.naturalWidth) { const k = Math.min(W * 0.42 / EQLOGO.naturalWidth, H * 0.42 / EQLOGO.naturalHeight), w = EQLOGO.naturalWidth * k, h = EQLOGO.naturalHeight * k; c.drawImage(EQLOGO, (W - w) / 2, (H - h) / 2, w, h); } });
  DEFS.mbKeys = () => at.add(420, 180, (c, W, H) => {                                      // the keyboard: black keys with grey legends-free caps
    c.fillStyle = '#0b0b0c'; c.fillRect(0, 0, W, H); c.fillStyle = '#1a1a1c';
    const rows = [[14, 0.62], [14, 1], [14, 1], [13, 1], [12, 1], [10, 1]], kh = H / 6.4;
    rows.forEach(([n, hk], r) => { const y = 4 + r * (kh + 2) - (r ? kh * 0.38 : 0); const kw = (W - 12 - (n - 1) * 3) / n; for (let i = 0; i < n; i++) { const w = (r === 5 && i === 4) ? kw * 4 : kw; const x = 6 + i * (kw + 3) - (r === 5 && i > 4 ? -kw * 3 : 0); if (r === 5 && i > 4 && i < 8) continue; c.beginPath(); c.roundRect ? c.roundRect(x, y, w, kh * hk, 3) : c.rect(x, y, w, kh * hk); c.fill(); } });
  });
  DEFS.c1Label = () => at.add(520, 300, (c, W, H) => {                            // the Condition 1 case label
    c.fillStyle = '#2a2b2e'; c.beginPath(); c.roundRect ? c.roundRect(2, 2, W - 4, H - 4, 22) : c.rect(2, 2, W - 4, H - 4); c.fill();
    c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.fillStyle = '#f2f2f4'; c.font = `700 70px ${FONT}`; c.fillText('condition', 26, 100);
    c.strokeStyle = '#e03a2e'; c.lineWidth = 11; c.beginPath(); c.arc(440, 76, 40, 0, TAU); c.stroke(); c.fillStyle = '#f2f2f4'; c.font = `800 58px ${FONT}`; c.textAlign = 'center'; c.fillText('1', 441, 96);
    c.textAlign = 'left'; c.fillStyle = '#f2f2f4'; c.font = `800 34px ${FONT}`; c.fillText('CASE #300', 30, 168);
    c.fillStyle = '#a7a8ad'; c.font = `600 19px ${FONT}`; c.fillText('INT: 19.66" x 11.18" x 7.5"', 30, 204); c.fillText('EXT: 21.84" x 13.82" x 9"', 30, 232);
    c.strokeStyle = '#6a6b70'; c.lineWidth = 2; c.beginPath(); c.moveTo(318, 150); c.lineTo(318, 262); c.stroke();
    for (let k = 0; k < 7; k++) { c.fillStyle = k % 2 ? '#f2f2f4' : '#d94a3f'; c.fillRect(334, 162 + k * 5.5, 58, 4); } c.fillStyle = '#2a4a8a'; c.fillRect(334, 162, 24, 20);
    c.fillStyle = '#f2f2f4'; c.font = `600 17px ${FONT}`; c.fillText('built', 404, 176); c.fillText('in the', 404, 197); c.fillText('USA', 404, 218);
  });
  lab('srLogo', 'SmallRig', 18, 3.4, { color: '#f0f0f2', weight: 700, spacing: 0.2 });
  lab('mShaft', 'Manfrotto', 38, 5, { color: '#c9ccd1', weight: 800, spacing: 0.4 });
  lab('mStrap', 'Manfrotto', 64, 8.4, { color: '#a9adb3', weight: 800, spacing: 0.3 });
  arc('mFluid', 'FLUID DRAG SYSTEM', 20, 5.2, 300, { color: '#2a0806', weight: 800, spacing: 1 });
  DEFS.mLogo = () => at.add(160, 160, (c, W, H) => { c.fillStyle = '#d7231b'; c.beginPath(); c.arc(80, 80, 74, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.font = `800 92px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('M', 80, 86); });
  lab('mbFoot', 'metabones', 24, 5.6, { color: '#f1f1f3', weight: 700, font: '"Trebuchet MS", Helvetica, Arial, sans-serif', spacing: 0.4 });
  arc('mbRing', 'EF-E mount T', 33.4, 3.2, 52, { color: '#dcdde0', weight: 600, spacing: 4 }); arc('mbBrand', 'metabones', 33.4, 2.8, 36, { color: '#cfd0d4', weight: 600, spacing: 3 });
  arc('c2', 'CANON ZOOM LENS EF 16-35mm 1:2.8 L II USM', 43.2, 3.4, 170, { color: '#e6e7ea', weight: 600, spacing: 3 });
  arc('c1635', '16-35mm', 41.8, 5.0, 30, { color: '#f0f0f2', weight: 800, spacing: 4 });
  arc('cScale', '35     28     24     20     16', 40.6, 3.4, 56, { color: '#e6e7ea', weight: 600, spacing: 6 });
  DEFS.cWin = () => at.add(768, 288, (c, W, H) => {                               // the distance window (text runs along the barrel)
    c.fillStyle = '#080909'; c.beginPath(); c.roundRect ? c.roundRect(4, 4, W - 8, H - 8, 22) : c.rect(4, 4, W - 8, H - 8); c.fill(); c.strokeStyle = '#34363a'; c.lineWidth = 8; c.stroke();
    c.save(); c.translate(0, H); c.rotate(-Math.PI / 2); c.textBaseline = 'middle'; c.textAlign = 'center'; c.font = `700 40px ${FONT}`;
    const rows = [['ft', 'm'], ['L—∞', ''], ['3', '1'], ['1.5', '0.5']];
    rows.forEach((r, k) => { const yc = W * (0.14 + k * 0.24); c.fillStyle = k === 0 ? '#79c98a' : '#79c98a'; c.fillText(r[0], H * 0.3, yc); c.fillStyle = '#eceef0'; c.fillText(r[1], H * 0.7, yc); });
    c.restore();
  });
  DEFS.cAFMF = () => at.add(260, 200, (c, W, H) => { c.fillStyle = '#0c0d0e'; c.beginPath(); c.roundRect ? c.roundRect(4, 4, W - 8, H - 8, 18) : c.rect(4, 4, W - 8, H - 8); c.fill(); c.fillStyle = '#e8e9ec'; c.fillRect(30, 90, 100, 22); c.font = `800 44px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('AF', 150, 62); c.fillText('MF', 150, 144); });
  arc('z2470', '70        50        35        28        24', 36.6, 3.2, 70, { color: '#e2e3e6', weight: 600, spacing: 6 });
  arc('i2470', 'A     22     16     11     8     5.6     4', 35.8, 2.8, 70, { color: '#e2e3e6', weight: 600, spacing: 5 });
  arc('lock2470', '▲ IRIS LOCK', 30, 2.8, 36, { color: '#e2e3e6', weight: 600, spacing: 3 });
  arc('emt2470', 'E-mount ●', 30, 2.8, 34, { color: '#e2e3e6', weight: 600, spacing: 3 });
  arc('fe2470', 'FE 2.8/24-70 GM', 30, 2.8, 36, { color: '#a9abb1', weight: 600, spacing: 3 });
  arc('i200', 'A     22     16     11     8     5.6', 41.7, 2.6, 60, { color: '#2a2b2f', weight: 600, spacing: 5 });
  arc('emt200', 'E-mount ●', 29.3, 2.8, 34, { color: '#2a2b2f', weight: 600, spacing: 3 });
  arc('sony2470', 'FE 24-70mm F2.8 GM', 43.2, 4.6, 70, { color: '#ecedf0', size: 0, weight: 600, spacing: 5 });
  arc('sony2470b', 'ø82    MADE IN THAILAND', 42.6, 2.4, 66, { color: '#a9abb1', weight: 600, spacing: 3 });
  arc('sony70200', 'FE 70-200mm F2.8 GM OSS', 40.6, 4.6, 76, { color: '#222327', weight: 600, spacing: 5 });
  arc('sony70200b', 'ø77    MADE IN THAILAND', 40.6, 2.4, 64, { color: '#4a4c52', weight: 600, spacing: 3 });
  DEFS.sonyD = () => at.text(600, 140, 'SONY', { color: '#2b2c2f', weight: 800, spacing: 40 });
  DEFS.gm = () => at.add(640, 190, (c, W, H) => {                                        // the gold G MASTER badge
    c.fillStyle = '#0b0b0c'; c.beginPath(); c.roundRect ? c.roundRect(2, 2, W - 4, H - 4, 14) : c.rect(2, 2, W - 4, H - 4); c.fill();
    const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#9a6a12'); g.addColorStop(0.35, '#ffe27a'); g.addColorStop(0.6, '#e0a620'); g.addColorStop(1, '#fff0a8');
    c.strokeStyle = g; c.lineWidth = 5; c.beginPath(); c.roundRect ? c.roundRect(6, 6, W - 12, H - 12, 12) : c.rect(6, 6, W - 12, H - 12); c.stroke();
    c.fillStyle = g; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${H * 0.5}px ${FONT}`; spaced(c, 'G MASTER', W / 2, H / 2 + 3, H * 0.09, W * 0.86);
  });
  DEFS.switch = () => at.add(256, 110, (c, W, H) => { c.fillStyle = '#17181b'; c.beginPath(); c.roundRect ? c.roundRect(2, 2, W - 4, H - 4, 20) : c.rect(2, 2, W - 4, H - 4); c.fill(); c.strokeStyle = '#4a4c52'; c.lineWidth = 4; c.stroke(); c.fillStyle = '#c9cace'; c.font = `700 ${H * 0.36}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('AF  MF', W / 2, H / 2); });
  arc('scale', '24     28     35     50     70', 43.6, 3.0, 60, { color: '#d8d8dc', weight: 500, spacing: 10 });
  arc('scale2', '70        100        135        200', 41.7, 3.0, 66, { color: '#2a2b2f', weight: 600, spacing: 6 });
  const sw = (name, text) => { DEFS[name] = () => at.add(256, 110, (c, W, H) => { c.fillStyle = '#17181b'; c.beginPath(); c.roundRect ? c.roundRect(2, 2, W - 4, H - 4, 20) : c.rect(2, 2, W - 4, H - 4); c.fill(); c.strokeStyle = '#6a6c72'; c.lineWidth = 4; c.stroke(); c.fillStyle = '#d4d5d9'; c.font = `700 ${H * 0.34}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, W / 2, H / 2); }); };
  sw('swRange', 'FULL  3m-∞'); sw('swOSS', 'OSS ON  OFF');
  arc('canon', 'CANON', 44.2, 5.0, 44, { color: '#f0f0f2', weight: 700, spacing: 12 });
  arc('canon2', 'ZOOM LENS EF 16-35mm 1:2.8 L II USM', 44.2, 3.6, 120, { color: '#e2e3e6', weight: 600, spacing: 3 });
  arc('canon3', 'ULTRASONIC    ø82', 44.2, 2.4, 60, { color: '#d2ac55', weight: 600, spacing: 4 });
  arc('canon4', 'MADE IN JAPAN', 44.3, 2.4, 56, { color: '#a9abb0', weight: 600, spacing: 3 });
  arc('scaleC', '16        20        24        28        35', 44.2, 3.0, 56, { color: '#e2e3e6', weight: 500, spacing: 8 });
  arc('meta', 'METABONES', 33.6, 4.8, 70, { color: '#e6e7ea', weight: 700, spacing: 10 });
  arc('meta2', 'Smart Adapter T', 33.6, 3.0, 56, { color: '#a9abb0', weight: 500, spacing: 6 });
  arc('meta3', 'EF - E mount', 33.6, 3.0, 44, { color: '#a9abb0', weight: 500, spacing: 6 });
  DEFS.kf = () => at.add(1024, 150, (c, W, H) => { c.fillStyle = '#d9dade'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${H * 0.52}px ${FONT}`; spaced(c, 'K&F CONCEPT', W / 2, H * 0.5, H * 0.12, W * 0.95); });
  DEFS.kf2 = () => at.add(1024, 100, (c, W, H) => { c.fillStyle = '#b9bbc0'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `600 ${H * 0.48}px ${FONT}`; spaced(c, 'TRUE COLOR VARIABLE ND', W / 2, H * 0.5, H * 0.12, W * 0.95); });
  DEFS.ticks = () => at.add(1024, 100, (c, W, H) => { c.strokeStyle = '#c4c6ca'; c.lineWidth = 4; for (let i = 0; i <= 18; i++) { const x = 30 + (W - 60) * i / 18, h = i % 3 === 0 ? 62 : 34; c.beginPath(); c.moveTo(x, H - 8); c.lineTo(x, H - 8 - h); c.stroke(); } });
  DEFS.sonyTxt = () => at.text(600, 140, 'SONY', { color: '#dedfe3', weight: 800, spacing: 40 });
  DEFS.gBadge = () => at.add(256, 256, (c, W, H) => {                                   // the orange G badge
    const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#f0642a'); g.addColorStop(1, '#cf3f10');
    c.fillStyle = '#7a2a0c'; c.beginPath(); c.roundRect ? c.roundRect(2, 2, W - 4, H - 4, 34) : c.rect(2, 2, W - 4, H - 4); c.fill();
    c.fillStyle = g; c.beginPath(); c.roundRect ? c.roundRect(10, 10, W - 20, H - 20, 28) : c.rect(10, 10, W - 20, H - 20); c.fill();
    c.fillStyle = '#fbfaf8'; c.font = `800 ${H * 0.74}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('G', W / 2, H * 0.54);
  });
  DEFS.sw24 = () => at.add(360, 420, (c, W, H) => {                                      // the AF / MF slider and its label
    c.fillStyle = '#0d0e10'; c.beginPath(); c.roundRect ? c.roundRect(6, 6, W * 0.5, H - 12, 26) : c.rect(6, 6, W * 0.5, H - 12); c.fill();
    c.strokeStyle = '#3d3f45'; c.lineWidth = 6; c.stroke();
    c.fillStyle = '#26272b'; c.beginPath(); c.roundRect ? c.roundRect(24, 30, W * 0.5 - 36, H * 0.46, 18) : c.rect(24, 30, W * 0.5 - 36, H * 0.46); c.fill();
    c.fillStyle = '#9a9ca2'; c.fillRect(24, 30 + H * 0.23 - 3, W * 0.5 - 36, 6);
    c.fillStyle = '#dcdde0'; c.font = `700 62px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('AF', W * 0.6, H * 0.2);
    c.fillRect(W * 0.62, H * 0.38, 12, H * 0.24); c.fillText('MF', W * 0.6, H * 0.82);
  });
  DEFS.panel = () => at.add(1024, 334, (c, W, H) => {                                    // the white switch panel (text runs along the barrel)
    c.fillStyle = '#d3c9ae'; c.beginPath(); c.roundRect ? c.roundRect(2, 2, W - 4, H - 4, 30) : c.rect(2, 2, W - 4, H - 4); c.fill(); c.strokeStyle = '#a79d83'; c.lineWidth = 5; c.stroke();
    c.save(); c.translate(0, H); c.rotate(-Math.PI / 2);                            // x' runs along the barrel, y' around it
    const rows = [['AF  ❘  MF'], ['FULL TIME DMF', 'ON  ❘  OFF'], ['FULL  ❘  ∞-3m'], ['OSS', 'ON  ❘  OFF'], ['MODE', '1 2 3'], ['◂ IRIS LOCK']];
    rows.forEach((ln, k) => {
      const yc = (k + 0.5) * W / rows.length; c.fillStyle = '#1b1c1f'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 36px ${FONT}`;
      ln.forEach((t, i) => c.fillText(t, H * 0.5, yc - 34 + i * 38 - (ln.length > 1 ? 0 : -8)));
      c.fillStyle = '#25272b'; c.beginPath(); c.roundRect ? c.roundRect(H * 0.5 - 90, yc + 28, 180, 34, 8) : c.rect(H * 0.5 - 90, yc + 28, 180, 34); c.fill();
      c.fillStyle = '#c9c6ba'; c.fillRect(H * 0.5 - 6 + (k % 2 ? 40 : -40), yc + 30, 12, 30);
    });
    c.restore();
  });
  DEFS.rode = () => at.text(512, 150, 'RØDE', { color: '#eceef0', weight: 800, spacing: 18 });
  DEFS.kf3 = () => at.add(1024, 44, (c, W, H) => { c.fillStyle = '#c9cbd0'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${H * 0.62}px ${FONT}`; spaced(c, 'True Color Variable ND2-32&CPL', W / 2, H * 0.52, 3, W * 0.97); });
  DEFS.lcdRx = () => at.add(512, 256, (c, W, H) => {                                    // the receiver's little screen
    c.fillStyle = '#06080a'; c.fillRect(0, 0, W, H); c.fillStyle = '#e6f1ff'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = `700 ${H * 0.2}px "Courier New", monospace`;
    c.fillText('TX1', W * 0.06, H * 0.2); c.fillText('TX2', W * 0.06, H * 0.58);
    c.fillStyle = '#9ad7ff'; for (let r = 0; r < 2; r++) for (let k = 0; k < 8; k++) c.fillRect(W * 0.3 + k * W * 0.075, H * (r ? 0.5 : 0.12), W * 0.05, H * 0.16);
    c.strokeStyle = '#e6f1ff'; c.lineWidth = 5; c.strokeRect(W * 0.8, H * 0.78, W * 0.14, H * 0.14); c.fillStyle = '#e6f1ff'; c.fillRect(W * 0.8, H * 0.78, W * 0.1, H * 0.14);
  });
  DEFS.white = () => at.add(8, 8, (c, W, H) => { c.fillStyle = '#f2f2f4'; c.fillRect(0, 0, W, H); });
  DEFS.red = () => at.add(8, 8, (c, W, H) => { c.fillStyle = '#d4281f'; c.fillRect(0, 0, W, H); });
  return L;
}
const MTE = Object.assign({}, MT.decal, { e: 1 });
const MTW = Object.assign({}, MT.decal, { r: 0.35 });

/* ---------- the lens models ---------- */

// a round button standing on a cylinder at an angle (0 = facing +z)
function roundButton(sc, mk, ang, yc, r, ringM, faceM) {
  const a = ang * D2R, R = rotY(a), F = mmul(R, rotX(Math.PI / 2)), v = mv(R, [0, 0, mk.r - 0.5]), p = new Prof();
  p.start(r, ringM); p.band(r, 1.3, ringM, { fb: 0.2, ft: 0.6 }); p.at(r - 1.4, 1.3, faceM, 0.4); p.at(r - 1.4, 1.0, faceM); p.at(0, 1.0, faceM);
  sc.lathe(p.p, { seg: 48 }, F, [v[0], yc, v[2]]);
}
function lensSpec(kind, L) {
  const M = MT;
  if (kind === 'gm2470') return {                                                       // profile measured from the reference photo (narrow at the mount, widest at the front)
    flange: 27.5, flangeH: 3.6, rimIn: 40.0, depth: 7, dome: 3.0, rimM: M.plastic,
    parts: { of: { base: 0, cone: 0, irisnum: 0, iris: 1, scale: 1, zoom: 1, mid: 2, focusB: 3, focusA: 3, step: 3, front: 4 }, inner: [0, 34.6, 35.5, 36.3, 40.0], step: { lo: 22, hi: 26.5, y: 3.6 },
      off: [-26, -13, 0, 13, 26, 0, -34, -16, 2, 18, 34], ghost: [1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0], glass: 10, build: internals2470 },
    bands: [
      { id: 'base', r: 30.0, h: 11.6, m: M.barrel, fb: 0.6, ft: 0.3 }, { id: 'cone', cone: 7.8, r: 35.4, m: M.barrel },
      { id: 'irisnum', r: 35.8, h: 4.2, m: M.barrel, fb: 0.3, ft: 0.2 }, { id: 'iris', r: 36.2, h: 5, m: M.rubberF, cnt: 240, fb: 0.2, ft: 0.3 },
      { id: 'scale', r: 36.6, h: 11, m: M.barrel, fb: 0.3, ft: 0.3 }, { id: 'zoom', r: 38.4, h: 13.1, m: M.rubber, cnt: 92, fb: 0.6, ft: 0.4 },
      { id: 'mid', r: 38.4, h: 17.5, m: M.barrel, fb: 0.3, ft: 0.3 }, { g: 1.0, r: 37.2 },
      { id: 'focusB', r: 38.4, h: 9.5, m: M.rubber, cnt: 92 }, { id: 'focusA', r: 39.5, h: 16.5, m: M.rubber, cnt: 95 },
      { id: 'step', r: 39.5, h: 5, m: M.barrel }, { id: 'front', r: 43.9, h: 14, m: M.barrel, fb: 0.5, ft: 0.6 }],
    labels: [
      { on: 'scale', y0: 4, y1: 7.2, a0: -35, a1: 35, rect: 'z2470' }, { on: 'irisnum', y0: 0.7, y1: 3.5, a0: -35, a1: 35, rect: 'i2470' },
      { on: 'base', y0: 7.6, y1: 10.4, a0: -18, a1: 18, rect: 'lock2470' }, { on: 'base', y0: 1.2, y1: 4.0, a0: -50, a1: -16, rect: 'emt2470' }, { on: 'base', y0: 4.6, y1: 7.4, a0: 36, a1: 72, rect: 'fe2470' },
      { on: 'mid', y0: 4.75, y1: 12.75, a0: 20, a1: 31.6, rect: 'gBadge', mat: MT.decal }, { on: 'mid', y0: 1.75, y1: 15.75, a0: -35, a1: -17.1, rect: 'sw24', mat: MT.decal }],
    extra: [(sc, mk) => { sc.setPart(mk.mid.part); roundButton(sc, mk.mid, 0, mk.mid.y0 + 8.75, 7.8, MT.anod, MT.plastic); sc.setPart(mk.base.part); sc.rbox(5.6, 4.4, 1.4, 0.6, MT.anod, I3, [0, mk.base.y0 + 5.5, 30.0 + 0.2]); }]
  };
  if (kind === 'gm70200') return {                                                      // the white version, from the reference photo (with its tripod foot)
    flange: 24, flangeH: 3.5, rimIn: 40.4, depth: 8, dome: 3.4, rimM: M.plastic,
    parts: {                                                                            // 0-4 outer shells, 5 hood, 6-10 the insides, 10 also holds the front glass
      of: { base: 0, collar: 1, sw: 1, iris: 2, scale: 2, gap: 2, zoom: 2, wfront: 3, focus: 3, front: 4 }, inner: [0, 36.2, 38.8, 39.0, 40.4], step: { lo: 20.5, hi: 27.0, y: 3.5 },
      off: [-36, -18, 0, 18, 36, 84, -46, -22, 2, 26, 50], ghost: [1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0], glass: 10, build: internals70200 },
    bands: [
      { id: 'base', r: 29.3, h: 19.5, m: M.whiteB, fb: 0.5, ft: 0.3 }, { id: 'cone', cone: 15.5, r: 39.2, m: M.whiteB, f: 0.6 },
      { id: 'collar', r: 39.2, h: 9.5, m: M.whiteB, fb: 0.3, ft: 0.3 }, { id: 'sw', r: 40.4, h: 22.8, m: M.whiteB, fb: 0.4, ft: 0.3 },
      { id: 'iris', r: 41.6, h: 12.2, m: M.whiteRib, cnt: 220, fb: 0.3, ft: 0.3 }, { id: 'scale', r: 41.7, h: 9.5, m: M.whiteB, fb: 0.3, ft: 0.3 },
      { id: 'gap', r: 41.8, h: 2.8, m: M.whiteB }, { id: 'zoom', r: 42.3, h: 26.4, m: M.rubber, cnt: 130, fb: 0.5, ft: 0.5 },
      { id: 'wfront', r: 42.8, h: 21.3, m: M.whiteB, fb: 0.4, ft: 0.4 }, { id: 'focus', r: 44, h: 40, m: M.rubberF, cnt: 160, fb: 0.5, ft: 0.4 },
      { id: 'front', r: 44, h: 16, m: M.barrel, fb: 0.2, ft: 0.6 }],
    labels: [
      { on: 'sw', y0: 0.6, y1: 22.2, a0: -47, a1: 47, rect: 'panel', mat: MT.decal },
      { on: 'scale', y0: 5.2, y1: 8.2, a0: -33, a1: 33, rect: 'scale2' }, { on: 'scale', y0: 1.2, y1: 3.8, a0: -30, a1: 30, rect: 'i200' },
      { on: 'base', y0: 2.0, y1: 4.8, a0: -50, a1: -16, rect: 'emt200' },
      { on: 'wfront', y0: 5.65, y1: 15.65, a0: 20, a1: 33.4, rect: 'gBadge', mat: MT.decal }],
    extra: [(sc, mk) => {
      sc.setPart(3); roundButton(sc, mk.wfront, 0, mk.wfront.y0 + 10.65, 8.4, MT.whiteB, MT.whiteB);
      sc.setPart(1);
      sc.rbox(30, 16, 10, 2.5, MT.whiteB, I3, [0, 42, 43]); sc.rbox(30, 30, 9, 2.5, MT.whiteB, rotX(0.75), [0, 56, 52]);      // the tripod foot: neck, plate and knob
      sc.rbox(34, 62, 7, 2.5, MT.whiteB, I3, [0, 76, 62]);
      const kp = new Prof(); kp.start(10.5, MT.whiteRib); kp.band(10.5, 6, MT.whiteRib, { cnt: 40, ft: 0.8, fb: 0.3 }); sc.lathe(kp.p, { seg: 48 }, rotZ(-Math.PI / 2), [15, 34, 48]);
      // the hood (ALC-SH148), turned round and seated over the focus ring: nearly straight sides, a slot window near its base, scalloped at the sides
      sc.setPart(5);
      const hp = [{ r: 44.8, y: 0, f: 0, m: M.whiteB }, { r: 49.6, y: 0, f: 0.4, m: M.whiteB }, { r: 49.9, y: 8, f: 0, m: M.whiteB }, { r: 51.9, y: 77, f: 0.9, m: M.whiteB },
        { r: 50.1, y: 77, f: 0.3, m: M.felt }, { r: 47.9, y: 12, f: 0, m: M.felt }, { r: 44.8, y: 12, f: 0, m: M.felt }, { r: 44.8, y: 0, f: 0, m: M.felt }];
      sc.lathe(hp, { seg: 144, pet: { y0: 38, amp: 0.5 } }, rotX(Math.PI), [0, 201, 0]);
      sc.decalArc(50.4, 201 - 27, 201 - 13, -14.8, 14.8, sc.atlasL.hoodWin, MT.decal);
      sc.decalArc(51.5, 201 - 52, 201 - 48.8, -13.4, 13.4, sc.atlasL.hoodTxt, MT.decal);
    }]
  };
  return {                                                                              // canon1635, from the reference photo
    flange: 31, flangeH: 2.6, rimIn: 40.6, depth: 14, dome: 9,
    parts: { of: { rear: 0, zoom: 1, mid: 2, focus: 3, tband: 4, red: 4, front: 4 }, inner: [0, 36.5, 37.5, 38.5, 40.6], step: { lo: 25, hi: 36, y: 2.6 },
      off: [-26, -13, 0, 13, 26, 0, -34, -16, 2, 18, 34], ghost: [1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0], glass: 10, build: internals1635 },
    bands: [{ id: 'rear', r: 40.6, h: 14, m: M.barrel, fb: 0.9, ft: 0.4 }, { g: 0.8, r: 39.0 }, { id: 'zoom', r: 41.4, h: 16.5, m: M.rubber, cnt: 88 }, { g: 0.8, r: 39.4 },
      { id: 'mid', r: 41.8, h: 24, m: M.barrel }, { g: 0.8, r: 40 }, { id: 'focus', r: 42.8, h: 26, m: M.rubberF, cnt: 100 },
      { id: 'tband', r: 43.2, h: 7, m: M.barrel }, { id: 'red', r: 44.2, h: 3, m: M.red, fb: 0.3, ft: 0.3 }, { id: 'front', r: 44.3, h: 16, m: M.barrel, ft: 0.6 }],
    labels: [
      { on: 'tband', y0: 1.8, y1: 5.2, a0: -85, a1: 85, rect: 'c2' }, { on: 'mid', y0: 11, y1: 16, a0: 40, a1: 70, rect: 'c1635' },
      { on: 'mid', y0: 6, y1: 18, a0: -22, a1: 22, rect: 'cWin', mat: MT.decal }, { on: 'mid', y0: 2, y1: 11.5, a0: 26, a1: 36, rect: 'cAFMF', mat: MT.decal },
      { on: 'rear', y0: 5.2, y1: 8.6, a0: -28, a1: 28, rect: 'cScale' }, { on: 'rear', y0: 2.6, y1: 10.4, a0: -0.6, a1: 0.6, rect: 'white', mat: MT.decal }],
    extra: [(sc, mk) => { sc.setPart(mk.rear.part); roundButton(sc, mk.rear, 28, mk.rear.y0 + 6, 1.7, MT.red, MT.red); }]
  };
}

/* ---------- the Sony A7 III body (front and back, from the reference photos) ---------- */
function buildBody(L) {
  const sc = new Scene(), M = MT, blk = M.bodyM, lea = M.leather, KN = { c: [0.07, 0.07, 0.08], m: 0.85, r: 0.4, fx: 1 }, R180 = rotY(Math.PI);
  const MX = 13, MY = 3.6, MZ = 12, Z0 = 0;                                                        // the lens mount's centre, and the front face of the body
  sc.rbox(127, 73, 43, 5, n => (n[1] > 0.85 ? M.topplate : blk), I3, [0, 0, -9.5]);           // main body
  sc.rbox(36.5, 73, 62.7, 8, blk, I3, [-45.4, 0, 0]);                                         // the grip
  // the finder housing: one sloped block (wide at the top plate, narrower and shorter at the top, front sloping back), not stacked layers
  { const X = 13.2, cx = (w, d0, d1, y, r) => ({ y, x0: X - w, x1: X + w, z0: d0, z1: d1, r });
    sc.loft([cx(24.3, -21, 14, 35, 5), cx(24.3, -21, 14, 41, 5), cx(18.6, -21, 5.4, 53.2, 4.4), cx(17.2, -21, 4.4, 54, 3.4)], blk, I3, [0, 0, 0]);
    sc.rbox(46, 26, 9.2, 4, blk, I3, [X, 40.5, -25.4]);                                      // the eyepiece housing behind it
    sc.tray(48, 28, 8.2, 7, 4.2, 1.2, M.rubE, M.rubE, rotX(-Math.PI / 2), [X, 40.5, Z0 - 30]);         // the rubber eyecup, its opening facing back
    sc.rbox(30, 17.5, 0.5, 1.4, M.screen, I3, [X, 40.5, Z0 - 31.6]); }
  sc.rbox(25.7, 3.4, 19, 0.8, M.plastic, I3, [14.6, 55.6, -8]); sc.rbox(26.4, 1.4, 19.8, 0.65, M.panelB, I3, [14.6, 57.7, -8]); sc.rbox(18, 0.5, 12, 0.2, M.brushed, I3, [14.6, 58.4, -8]);   // hot shoe with its plastic cover
  sc.decalQuad(26, 5.6, L.cSony, MT.decal, rotX(-34.7 * D2R), [12.9, 47.6, 9.64]);                // SONY on the sloped front
  const dial = (x, y, z, r, h, cnt, rm) => { const p = new Prof(); p.start(r, rm); p.band(r, h, rm, { cnt, fb: 0.2, ft: 0.5 }); p.at(r - 1.0, h, M.plastic, 0.3); p.at(0, h, M.plastic); sc.lathe(p.p, { seg: 72 }, I3, [x, y, z]); };
  dial(-21.1, 36.5, -8, 9.8, 8.1, 64, KN); dial(-54, 36.5, -14, 8.4, 4.6, 56, KN);               // mode dial, exposure dial
  { const p = new Prof(); p.start(8.2, M.plastic); p.band(8.2, 2.6, M.plastic, { ft: 0.8 }); p.band(5.6, 2.2, M.plastic, { ft: 1.1 }); p.at(0, p.y, M.brushed); sc.lathe(p.p, { seg: 48 }, I3, [-41.8, 36.5, 18]); }   // shutter button
  { const p = new Prof(); p.start(6.8, KN); p.band(6.8, 17.9, KN, { cnt: 56, fb: 0.3, ft: 0.3 }); sc.lathe(p.p, { seg: 40 }, rotZ(-Math.PI / 2), [-53.3, 22.7, 26]); }   // front command dial
  { const p = new Prof(); p.start(2.7, M.brushed); p.band(2.7, 0.9, M.brushed, { ft: 0.3 }); p.at(1.7, 0.9, M.glass, 0.2); sc.lathe(p.p, { seg: 24 }, rotX(Math.PI / 2), [-20.4, 32.9, MZ]); }    // AF lamp
  [-1, 1].forEach(k => sc.rbox(7, 8, 2.2, 1.1, M.brushed, I3, [k * 66.8, 31.8, -4]));       // strap eyelets
  // leatherette only where the photos show it: the grip front, and the two panels on the grip side (card door and grip)
  sc.rbox(22, 40, 0.5, 0.2, lea, I3, [-45.4, -8, 31.35 + 0.1]);
  sc.rbox(0.5, 50, 17, 0.2, lea, I3, [-63.65 - 0.1, -2, 13]); sc.rbox(0.5, 50, 17, 0.2, lea, I3, [-63.65 - 0.1, -2, -13.5]);
  sc.decalQuad(7.6, 3.8, L.wifi, MT.decal, rotY(-Math.PI / 2), [-63.65 - 0.5, 20.5, -13.5]); sc.decalQuad(3.6, 3.6, L.nfc, MT.decal, rotY(-Math.PI / 2), [-63.65 - 0.5, 20.5, -4.6]);
  // top controls: ON/OFF ring and lever round the shutter button, C1 / C2 buttons, markings on the two dials
  sc.lathe([{ r: 8.3, y: 0, f: 0, m: M.plastic }, { r: 10.6, y: 0, f: 0, m: M.plastic }, { r: 10.6, y: 1.9, f: 0.5, m: M.plastic }, { r: 8.3, y: 1.9, f: 0.2, m: M.plastic }, { r: 8.3, y: 0, f: 0, m: M.plastic }], { seg: 64 }, I3, [-41.8, 35.4, 18]);
  sc.rbox(3.4, 1.8, 6.2, 0.8, M.plastic, I3, [-34.6, 36.4, 24.2]);
  [[-34, 'rC1'], [-48, 'rC2']].forEach(([x, nm]) => { const p = new Prof(); p.start(2.3, M.plastic); p.band(2.3, 1.4, M.plastic, { ft: 0.6 }); sc.lathe(p.p, { seg: 24 }, I3, [x, 36.5, 3]); sc.decalQuad(4.6, 2.6, L[nm], MT.decal, rotX(-Math.PI / 2), [x, 36.55, -1.6]); });
  sc.decalQuad(17.2, 17.2, L.modeDial, MT.decal, rotX(-Math.PI / 2), [-21.1, 36.5 + 8.1 + 0.06, -8]);
  sc.decalQuad(14.6, 14.6, L.expDial, MT.decal, rotX(-Math.PI / 2), [-54, 36.5 + 4.6 + 0.06, -14]);
  // the lens mount: orange rim, silver ring with six screws, the dark throat, the sensor with its colour sheen, contacts
  sc.lathe([{ r: 29.8, y: 0, f: 0, m: M.orangeR }, { r: 31.9, y: 0, f: 0, m: M.orangeR }, { r: 31.9, y: 1.0, f: 0.3, m: M.orangeR }, { r: 29.8, y: 1.0, f: 0, m: M.orangeR }], { seg: 128 }, rotX(Math.PI / 2), [MX, MY, MZ - 0.2]);
  sc.lathe([{ r: 30.7, y: 0, f: 0, m: M.brushed }, { r: 30.7, y: 3.4, f: 0.6, m: M.brushed }, { r: 24.3, y: 3.4, f: 0.5, m: M.brushed }, { r: 24.3, y: -18, f: 0, m: M.void }, { r: 0, y: -18, f: 0, m: M.void }], { seg: 128 }, rotX(Math.PI / 2), [MX, MY, MZ]);
  sc.lathe([{ r: 0, y: 0, f: 0, m: M.void }, { r: 24.4, y: 0, f: 0, m: M.void }], { seg: 96 }, rotX(Math.PI / 2), [MX, MY, MZ + 0.3]);         // the dark opening of the mount, in front of the body face
  sc.rbox(39.4, 27.6, 0.3, 0.1, M.void, I3, [MX, MY, MZ + 0.5]);
  sc.dome(36.8, 25, 1.7, M.glass, I3, [MX, MY, MZ + 0.95]);                                         // the sensor: a gently curved plate of the same coated glass as the lens elements, so its sheen moves with the view
  [[26.8, 0], [-26.8, 0], [18.9, 18.9], [-18.9, 18.9], [18.9, -18.9], [-18.9, -18.9]].forEach(([dx, dy]) => {                  // six screws
    const p = new Prof(); p.start(1.9, M.metal); p.band(1.9, 0.5, M.metal, { ft: 0.25 }); sc.lathe(p.p, { seg: 20 }, rotX(Math.PI / 2), [MX + dx, MY + dy, MZ + 3.4]);
    sc.rbox(3.0, 0.45, 0.3, 0.1, M.void, I3, [MX + dx, MY + dy, MZ + 3.95]); sc.rbox(0.45, 3.0, 0.3, 0.1, M.void, I3, [MX + dx, MY + dy, MZ + 3.95]);
  });
  { const p = new Prof(); p.start(1.0, M.snow); p.band(1.0, 0.4, M.snow, { ft: 0.2 }); sc.lathe(p.p, { seg: 16 }, rotX(Math.PI / 2), [MX + 15.6, MY + 21.8, MZ + 3.4]); }   // the white index dot
  sc.decalQuad(15, 3.8, L.cEmount, MT.decal, I3, [MX, MY + 27.4, MZ + 3.46]);                                                      // "E-mount"
  for (let k = 0; k < 10; k++) { const a = (-38 + k * 76 / 9) * D2R; sc.rbox(1.3, 1.3, 0.8, 0.3, M.gold, I3, [MX + 22.8 * Math.sin(a), MY - 22.8 * Math.cos(a), MZ + 3.4 - 2.2]); }   // gold contacts
  [[118, 168], [-22, 24], [236, 304]].forEach(([a0, a1]) => sc.lathe([{ r: 21.9, y: 0, f: 0, m: M.brushed }, { r: 24.3, y: 0, f: 0, m: M.brushed }, { r: 24.3, y: 1.5, f: 0.4, m: M.brushed }, { r: 21.9, y: 1.5, f: 0.3, m: M.brushed }, { r: 21.9, y: 0, f: 0, m: M.brushed }], { seg: 24, a0: (a0 + 90) * D2R, a1: (a1 + 90) * D2R }, rotX(Math.PI / 2), [MX, MY, MZ + 1.9]));   // the three curved bayonet lugs, tucked against the ring so the sensor stays clear
  { const p = new Prof(); p.start(1.1, M.metal); p.band(1.1, 0.8, M.metal, { ft: 0.3 }); sc.lathe(p.p, { seg: 16 }, rotX(Math.PI / 2), [MX + 27.6 * Math.cos(213 * D2R), MY + 27.6 * Math.sin(213 * D2R), MZ + 3.4]); }   // the lens lock pin
  sc.rbox(9.5, 6.4, 2.4, 1.1, M.plastic, rotZ(0.6), [-16.8, -15.3, MZ + 0.9]);                                             // lens release button
  sc.decalQuad(9, 10, L.cAlpha, MT.decal, I3, [49.3, 28.6, MZ + 0.06]); sc.decalQuad(10.4, 5, L.c7, MT.decal, I3, [49, 21.4, MZ + 0.06]);   // α and "7 III"
  // ---- the back
  const Z = -31, btn = (x, y, r, m, h) => { const p = new Prof(); p.start(r, m); p.band(r, h || 1.8, m, { ft: 0.7 }); sc.lathe(p.p, { seg: 40 }, rotX(-Math.PI / 2), [x, y, Z - 0.5]); };
  const lbl = (name, w, h, x, y, zz) => sc.decalQuad(w, h, L[name], MT.decal, R180, [x, y, zz === undefined ? Z - 2.4 : zz]);
  // the screen sits in a recess in the back (a raised frame round the printed panel); a thin plate from the bottom of the recess folds out to the back of the screen's top edge, so it can tilt up or down
  sc.rbox(79.6, 56.6, 0.3, 0.1, M.panelB, I3, [17.9, -5.2, Z - 0.15]); sc.decalQuad(62, 35.1, L.rLabel, MT.decal, R180, [17.9, -5.2, Z - 0.34]);
  sc.extrude(rectP(-26.2, -37.4, 62, 27.8, 3.5, 4).concat([]), 6.4, 1.4, blk, I3, [0, 0, Z - 3.0], null, [rectP(-21.9, -33.5, 57.7, 23.1, 1.6, 3)]);
  { const S = [17.9, -31.6, Z + 0.4], H0 = [17.9, -24, Z - 38], F0 = rotX(44 * D2R), e0 = mv(F0, [0, -3.4, 2.3]), E0 = [H0[0] + e0[0], H0[1] + e0[1], H0[2] + e0[2]];
    const ev = mv(rotX(20 * D2R), [0, E0[1] - S[1], E0[2] - S[2]]), E = [17.9, S[1] + ev[1], S[2] + ev[2]];        // the plate swung up 20 degrees at the camera
    const FR = rotX(36 * D2R), eh = mv(FR, [0, -3.4, 2.3]), H = [17.9, E[1] - eh[1], E[2] - eh[2]], T = rel => { const v = mv(FR, rel); return [H[0] + v[0], H[1] + v[1], H[2] + v[2]]; };
    sc.rbox(78.5, 55, 2.4, 1.15, M.plastic, FR, T([0, -27.5, -1.2])); sc.rbox(62, 46, 0.5, 0.24, M.screen, FR, T([0, -27.5, -2.65]));
    sc.decalQuad(62, 46, L.scrLogo, MT.decal, mmul(FR, R180), T([0, -27.5, -2.95]));
    sc.decalQuad(12, 3.2, L.rSony, MT.decal, mmul(FR, R180), T([0, -52.7, -2.46]));
    const dy = E[1] - S[1], dz = E[2] - S[2], len = Math.hypot(dy, dz), ang = Math.atan2(dz, dy);
    sc.rbox(46, len, 1.5, 0.7, M.bezel, rotX(ang), [17.9, (S[1] + E[1]) / 2, (S[2] + E[2]) / 2]);          // the thin link plate
    sc.rbox(60, 2.4, 2.2, 0.9, M.bezel, FR, T([0, -3.4, 2.3]));                                          // the strip on the back of the screen it hinges from
    sc.tube([[17.9 - 23, S[1], S[2]], [17.9 + 23, S[1], S[2]]], 1.7, M.brushed, 16, true);                 // hinge at the bottom of the recess
    sc.tube([[17.9 - 23, E[1], E[2]], [17.9 + 23, E[1], E[2]]], 1.7, M.brushed, 16, true);                 // hinge at the screen
  }
  lbl('rAlpha7', 11, 3.6, 51.4, 33.4, Z - 0.06);
  sc.decalQuad(26, 13.5, L.vf, MT.decalG, R180, [13.2, 40.5, -31.95]);                         // the finder glass, in the recess of the eyecup
  sc.rbox(19, 56, 2.5, 1.2, lea, I3, [-49.5, -5, Z - 1.2]);                                       // the rear thumb grip (leatherette)
  btn(40.4 - 0, 28, 0.01, M.plastic); sc.rbox(10, 4.6, 2.2, 2, M.plastic, I3, [40.4, 28, Z - 1.1]); lbl('rMenu', 7.5, 3, 40.4, 28, Z - 2.24);
  [[52.5, 28, 3.3, 'rC3', 5, 3], [-26.6, 28, 3.5, 'rAfon', 6, 2.6], [-50, 28, 3.5, 'rAel', 5.5, 3], [-29.4, 2.5, 3.9, 'rFn', 4.4, 3]].forEach(([x, y, r, nm, w, h]) => { btn(x, y, r, M.plastic, 2); lbl(nm, w, h, x, y, Z - 2.55); });
  btn(-13.3, 30, 3.1, M.plastic, 2); btn(-13.3, 30, 1.5, M.red, 2.6);                             // the record button
  { const p = new Prof(); p.start(5.2, KN); p.band(5.2, 2.2, KN, { cnt: 30, fb: 0.2, ft: 0.8 }); p.at(3.6, 2.2, M.plastic, 0.3); p.at(0, 1.8, M.plastic); sc.lathe(p.p, { seg: 40 }, rotX(-Math.PI / 2), [-30, 14.7, Z - 0.5]); }   // multi-selector
  { const p = new Prof(); p.start(9.8, KN); p.band(9.8, 2.6, KN, { cnt: 42, fb: 0.3, ft: 0.7 }); p.at(6.6, 2.6, M.plastic, 0.4); p.at(6.6, 2.1, M.plastic); p.at(0, 2.1, M.plastic); sc.lathe(p.p, { seg: 64 }, rotX(-Math.PI / 2), [-33.8, -13, Z - 0.5]); }
  { const p = new Prof(); p.start(5.4, M.brushed); p.band(5.4, 3.0, M.brushed, { ft: 1.1 }); sc.lathe(p.p, { seg: 40 }, rotX(-Math.PI / 2), [-33.8, -13, Z - 0.5]); }
  [['iKey', 57.5, 28, 3.2], ['iZoom', -32.6, 28, 3.4], ['iChk', -44.4, 28, 3.2], ['iImp', -36.4, 2.5, 3.2]].forEach(([nm, x, y, w]) => lbl(nm, w, w, x, y, Z - 0.06));
  lbl('rIso', 4.4, 2.2, -25.6, -4.2, Z - 0.06);
  lbl('rDisp', 7, 2.4, -33.8, -1.5, Z - 2.1); lbl('rC4', 5, 3.2, -44.5, -24.9, Z - 2.1);
  btn(-29.4, -29.8, 4.2, M.plastic, 2); sc.decalQuad(5, 5, L.iPlay, MT.decal, R180, [-29.4, -29.8, Z - 2.55]); btn(-41.6, -29.8, 4.2, M.plastic, 2); sc.decalQuad(5, 5, L.iTrash, MT.decal, R180, [-41.6, -29.8, Z - 2.55]);
  return sc;
}

/* ---------- the Metabones adapter (from the reference photo) ---------- */
function buildAdapter(L) {
  const sc = new Scene(), M = MT, p = new Prof(), R = 33.4;
  p.start(31.2, M.brushed); p.band(31.2, 3.0, M.brushed, { ft: 0.3 });                              // the camera-side flange
  p.band(R - 0.4, 5.0, M.rodeBlk, { fb: 0.5, ft: 0.4 }); p.band(R, 14.2, M.rubberF, { cnt: 230, fb: 0.5, ft: 0.4 });   // smooth band, then the finely ribbed ring
  p.band(R + 0.2, 3.8, M.brushed, { fb: 0.4, ft: 0.5 });                                             // the silver lens-side ring
  const top = p.y; p.at(24.4, top, M.brushed, 0.5); p.at(24.4, top - 9, M.void); p.at(0, top - 9, M.void);
  sc.lathe(p.p, { seg: 128 });
  for (let k = 0; k < 6; k++) { const a = (20 + k * 60) * D2R, x = Math.sin(a) * 29, z = Math.cos(a) * 29;                   // six screws
    const sp = new Prof(); sp.start(1.8, M.metal); sp.band(1.8, 0.45, M.metal, { ft: 0.2 }); sc.lathe(sp.p, { seg: 18 }, I3, [x, top - 0.05, z]);
    sc.rbox(3.0, 0.4, 0.3, 0.1, M.void, rotY(a), [x, top + 0.42, z]); sc.rbox(0.3, 0.4, 3.0, 0.1, M.void, rotY(a), [x, top + 0.42, z]); }
  { const a = -22 * D2R, dp = new Prof(); dp.start(1.3, M.red); dp.band(1.3, 0.4, M.red, { ft: 0.2 }); sc.lathe(dp.p, { seg: 20 }, I3, [Math.sin(a) * 26.8, top - 0.05, Math.cos(a) * 26.8]); }   // red dot
  for (let k = 0; k < 8; k++) { const a = (180 + (-30 + k * 60 / 7)) * D2R; sc.rbox(1.3, 0.8, 1.3, 0.3, M.gold, rotY(a), [Math.sin(a) * 22.6, top - 7.5, Math.cos(a) * 22.6]); }   // gold contacts
  { const pp = new Prof(); pp.start(1.4, M.metal); pp.band(1.4, 2.0, M.metal, { ft: 0.5 }); sc.lathe(pp.p, { seg: 16 }, rotZ(-Math.PI / 2), [R + 0.2, 3.0 + 5 + 8, 0]); }   // the lock pin
  sc.rbox(32, 21, 9, 1.4, M.rodeBlk, I3, [0, 3 + 9, -(R + 3.6)]);                                   // the tripod foot
  sc.decalQuad(24, 5.6, L.mbFoot, MT.decal, rotY(Math.PI), [0, 3 + 9, -(R + 8.12)]);
  sc.decalArc(R + 0.02, 3.0 + 5 + 8.2, 3.0 + 5 + 11.4, 20, 72, L.mbRing, MT.decal);
  sc.decalArc(R + 0.02, 3.0 + 5 + 1.2, 3.0 + 5 + 4.0, -18, 18, L.mbBrand, MT.decal);
  return sc;
}

/* ---------- the K&F Concept True Color variable ND + CPL filter (from the reference photo) ---------- */
function buildND(L) {
  const sc = new Scene(), M = MT, KN = { c: [0.07, 0.07, 0.08], m: 0.85, r: 0.36, fx: 1 }, X = rotX(Math.PI / 2);
  const fr = new Prof(); fr.p.push({ r: 36.0, y: -3.5, f: 0, m: M.anod }); fr.p.push({ r: 41.8, y: -3.5, f: 0.7, m: KN, cnt: 190 }); fr.p.push({ r: 41.8, y: 2.0, f: 0.7, m: KN, cnt: 190 }); fr.p.push({ r: 40.6, y: 2.0, f: 0.3, m: M.anod });
  fr.p.push({ r: 40.6, y: 3.4, f: 0.5, m: M.anod }); fr.p.push({ r: 36.8, y: 3.4, f: 0.3, m: M.rodeBlk }); fr.p.push({ r: 36.8, y: 3.0, f: 0, m: M.rodeBlk }); fr.p.push({ r: 36.2, y: 3.0, f: 0, m: M.anod }); fr.p.push({ r: 36.2, y: -3.5, f: 0, m: M.anod });
  sc.lathe(fr.p, { seg: 144 }, X);
  const gl = (y, up) => { const pts = up ? [{ r: 36.4, y, f: 0, m: M.glassND }, { r: 0, y, f: 0, m: M.glassND }] : [{ r: 0, y, f: 0, m: M.glassND }, { r: 36.4, y, f: 0, m: M.glassND }]; sc.lathe(pts, { seg: 96 }, X); };
  gl(1.4, true); gl(-1.4, false);
  sc.decalDisc(37.6, 40.2, 3.4, 40, 150, 1, L.kf3, MT.decal, X);                                  // "True Color Variable ND2-32&CPL"
  [0.95, 0.95 + Math.PI].forEach(a => {                                                          // the two orange tabs
    const fin = roundPoly([[-9, 0], [-6.3, 4.5], [-5, 9], [-4.6, 13], [4.6, 13], [5, 9], [6.3, 4.5], [9, 0]], [0, 2.5, 3, 3.4, 3.4, 3, 2.5, 0], 5);      // the tab is a curved fin: wide where it leaves the ring, waisted, with a rounded tip
    sc.extrude(fin, 6.0, 1.5, M.dchrome, rotZ(-a), [Math.sin(a) * 40.2, Math.cos(a) * 40.2, -0.6]);
    if (a > 3) for (let k = 0; k < 5; k++) sc.rbox(8.4 - k * 0.4, 0.7, 0.5, 0.2, M.void, rotZ(-a), [Math.sin(a) * (45.5 + k * 1.5) , Math.cos(a) * (45.5 + k * 1.5), 2.6]);       // the ridged thumb grip on the lower tab
    const sp = new Prof(); sp.start(1.3, M.metal); sp.band(1.3, 0.5, M.metal, { ft: 0.2 }); sc.lathe(sp.p, { seg: 16 }, rotX(Math.PI / 2), [Math.sin(a) * 43.2, Math.cos(a) * 43.2, 2.4]);
  });
  return sc;
}

/* ---------- the RØDE Wireless GO II: two transmitters with furry wind screens, and the receiver (from the reference photo) ---------- */
function buildMic(L) {
  const sc = new Scene(), M = MT, blk = M.rodeGloss;
  const unit = (x, z, ang, rx, led) => {
    const R = rotY(ang), F = mmul(R, rotX(Math.PI / 2)), P = (a, b, c) => { const v = mv(R, [a, b, c]); return [x + v[0], v[1], z + v[2]]; };
    sc.rbox(44.5, 45, 13.9, 3.4, blk, R, P(0, 0, 0));
    sc.rbox(20, 34, 4, 1.6, blk, R, P(0, -4, -8.7)); sc.rbox(20, 4.5, 9, 1.2, blk, R, P(0, -22, -10.9));         // the clip on the back
    { const bp = new Prof(); bp.start(3.8, M.brushed); bp.band(3.8, 0.9, M.brushed, { ft: 0.3 }); bp.at(2.6, 0.9, blk, 0.2); sc.lathe(bp.p, { seg: 24 }, F, P(rx ? -14 : 16, 22.2, 0)); }   // the round power button, on the top edge
    { const lp = new Prof(); lp.start(1.5, led); lp.band(1.5, 0.4, led, { ft: 0.2 }); sc.lathe(lp.p, { seg: 16 }, rotX(0) && mmul(R, I3), P(-17, 22.3, 3)); }   // a status light (blinks)
    sc.decalQuad(22, 7, L.rRode, MT.decal, R, P(0, rx ? 6 : 5, 7.01));
    sc.decalQuad(24, 2.8, L.rWgo, MT.decal, R, P(0, rx ? -1 : -14, 7.01));
    { const gp = new Prof(); gp.start(1.5, M.gold); gp.band(1.5, 0.4, M.gold, { ft: 0.2 }); sc.lathe(gp.p, { seg: 16 }, F, P(0, rx ? 0.5 : -5, 6.95)); }   // the gold dot
    if (rx) {
      sc.rbox(30, 17, 0.5, 0.25, n => (n[2] > 0.7 ? M.screen : blk), R, P(0, -12.4, 7.0)); sc.decalQuad(27, 15, L.rxScr, MT.decal, R, P(0, -12.4, 7.28));
      sc.rbox(1.2, 5, 3, 0.6, M.void, R, P(-22.3, -2, 0));                                                     // the mic input
    } else {
      sc.fur([0, 0, 0], [7.4, 6.2, 7.4], 3.2, 26, R, P(0, 22.5 + 6.0, 0));                                      // a furry wind screen sitting on top of the capsule
    }
  };
  unit(-36, -10, 0.12, false, M.ledB); unit(36, -10, -0.12, false, M.ledB2); unit(0, 14, 0, true, M.ledB3);
  return sc;
}

/* ---------- shared bits for the new gear ---------- */
const hole = (sc, rot, pos, r, ring) => { sc.lathe([{ r: 0, y: 0, m: MT.void }, { r, y: 0, m: MT.void }], { seg: 16 }, rot, pos); if (ring) sc.lathe([{ r, y: 0, m: MT.brushed }, { r: r + 0.9, y: 0, m: MT.brushed }], { seg: 16 }, rot, [pos[0], pos[1], pos[2]]); };
const FACE = { top: I3, front: rotX(Math.PI / 2), back: rotX(-Math.PI / 2), right: rotZ(-Math.PI / 2), left: rotZ(Math.PI / 2) };

/* ---------- Condition 1 Case #300 (closed on show, opens on hover): x long, y up, z deep; the lid swings on its back edge ---------- */
function buildCase(L) {
  // Condition 1 #300, rebuilt from the photos: ext 554.7 x 351 x 228.6 mm (21.84" x 13.82" x 9"). x runs along the length, z is the depth (+z = front), y is up.
  const sc = new Scene(), M = MT, W = 554.7, D = 351, HB = 131, HL = 65, Rr = 60, RB = 20, RT = 30, BI = 4;
  const lidY = HB + HL, FL = rotX(Math.PI), TOPR = rotX(-Math.PI / 2), YZ = rotY(-Math.PI / 2), G = M.caseG, GL = M.caseL;
  const rrPath = (w, d, r, y) => { const o = []; [[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]].forEach(([sx, sz, a0]) => { for (let k = 0; k <= 8; k++) { const a = (a0 + 90 * k / 8) * D2R; o.push([sx * (w / 2 - r) + r * Math.cos(a), y, sz * (d / 2 - r) + r * Math.sin(a)]); } }); return [o[o.length - 2], o[o.length - 1]].concat(o, [o[0], o[1]]); };
  const oct = (w, d, c, r) => roundPoly([[-w / 2 + c, -d / 2], [w / 2 - c, -d / 2], [w / 2, -d / 2 + c], [w / 2, d / 2 - c], [w / 2 - c, d / 2], [-w / 2 + c, d / 2], [-w / 2, d / 2 - c], [-w / 2, -d / 2 + c]], r, 4);
  const ball = (y0, up, R, bi) => { const S = []; for (let t = 0; t <= 8; t++) { const a = t / 8 * Math.PI / 2, ins = R * (1 - Math.cos(a)), y = y0 + (up ? 1 : -1) * R * Math.sin(a), w = W - 6 - 2 * bi - 2 * ins, d = D - 6 - 2 * bi - 2 * ins; S.push({ y, x0: -w / 2, x1: w / 2, z0: -d / 2, z1: d / 2, r: Math.max(4, Rr - 3 - bi - ins) }); } if (!up) S.reverse(); sc.loft(S, G, I3, [0, 0, 0]); };   // a rounded edge that rolls over like a ball, top or bottom
  const rib = (x, z, nz, h, y0) => sc.rbox(10, h, 7, 3.2, G, I3, [x, y0 + h / 2, z + nz * 3]);                       // a vertical moulded rib standing off a long wall
  const erib = (z, x, nx, h, y0) => sc.rbox(7, h, 10, 3.2, G, I3, [x + nx * 3, y0 + h / 2, z]);                      // the same on an end wall
  // ================= part 0: the base =================
  sc.setPart(0);
  sc.tray(W - 6 - 2 * BI, D - 6 - 2 * BI, HB - RB, Rr - 3 - BI, 9, 10, G, M.felt2, I3, [0, RB, 0]);
  ball(RB, false, RB, BI);                                                                                       // the rounded underside
  sc.tube(rrPath(W + 2, D + 2, Rr + 1, HB - 5), 5.5, G, 14, false);                                           // the base half of the thick seam band
  // long-wall ribs: pairs near each end on the front and back, as in the photos
  [-125, 125].forEach(x => rib(x, D / 2 - 3 - BI, 1, HB - 30, 20));
  [-170, -150, 150, 170].forEach(x => rib(x, -D / 2 + 3 + BI, -1, HB - 30, 20));
  // end-wall ribs
  [-1, 1].forEach(nx => [-70, -52, 52, 70].forEach(z => erib(z, nx * (W / 2 - 3 - BI), nx, HB - 40, 24)));
  // the front: a rail along the seam, the carry handle folded down from it, the pressure valve under it
  sc.tube([[-172, HB - 10, D / 2 + 13], [172, HB - 10, D / 2 + 13]], 7, G, 16, true);                    // the rail along the seam
  [-1, 1].forEach(k => sc.rbox(20, 26, 12, 5, G, I3, [k * 172, HB - 10, D / 2 + 6]));
  // the carry handle, folded down: two big angular brackets per side hung on the rail, the grip low on the wall
  const truss = roundPoly([[-11, 10], [11, 10], [13, -8], [9, -40], [22, -78], [20, -96], [-20, -96], [-22, -78], [-9, -40], [-13, -8]], [6, 6, 4, 6, 6, 6, 6, 6, 6, 4], 4);
  const twin = [roundPoly([[-3, -48], [3, -48], [12, -78], [-12, -78]], 2.5, 3)];
  [-1, 1].forEach(k => [-8, 8].forEach(o => sc.extrude(truss, 6, 2, GL, I3, [k * 100 + o * 0, HB - 10, D / 2 + 20 + o * 0.9], null, twin)));
  [-1, 1].forEach(k => sc.extrude(truss, 14, 3.4, GL, YZ, [k * 100, HB - 10, D / 2 + 20], null, twin));
  { const g = new Prof(); g.p.push({ r: 0, y: -100, m: GL }, { r: 10, y: -100, m: GL }, { r: 10, y: -82, m: GL }, { r: 13.5, y: -78, f: 3, m: M.rubG }, { r: 13.5, y: 78, f: 3, m: M.rubG }, { r: 10, y: 82, m: GL }, { r: 10, y: 100, m: GL }, { r: 0, y: 100, m: GL });
    sc.lathe(g.p, { seg: 28 }, rotZ(Math.PI / 2), [0, HB - 100, D / 2 + 20]); }
  sc.extrude(roundPoly([[-14, 10], [14, 10], [10, -12], [-10, -12]], 3, 3), 4, 1.2, G, I3, [0, HB - 44, D / 2 + 2 - BI]); sc.lathe([{ r: 0, y: 0, m: M.caseT }, { r: 5.5, y: 0, f: 1, m: M.caseT }, { r: 5.5, y: 4, f: 1.4, m: M.caseT }, { r: 0, y: 4, m: M.caseT }], { seg: 20 }, rotX(Math.PI / 2), [0, HB - 45, D / 2 + 3.5 - BI]);
  [-1, 1].forEach(k => sc.rbox(34, 12, 10, 3, G, I3, [k * (W / 2 - 122), HB - 62, D / 2 + 5 - BI]));            // the keepers the latches hook under
  // the back: a hinge bar along the seam with six knuckle blocks
  sc.tube([[-176, HB, -D / 2 - 11], [176, HB, -D / 2 - 11]], 5, G, 14, true);
  [-170, -130, -50, 0, 50, 130, 170].forEach(x => sc.rbox(18, 22, 14, 5, G, I3, [x, HB - 9, -D / 2 - 6]));
  // the wheel end: two off-road wheels, each sitting in its own pocket (a dark recess with a moulded hood) so nothing passes through the shell
  [-1, 1].forEach(sz => { const z = sz * (D / 2 - 25 - 16), rc = Rr - 3 - BI, dz = Math.max(0, Math.abs(z) - (D / 2 - 3 - BI - rc)), x = -(W / 2 - 3 - BI) + (rc - Math.sqrt(rc * rc - dz * dz));          // the axle sits right at the end wall, so half the tyre is inside the case and half shows
    const p = new Prof(); p.start(36, M.rubber); p.band(36, 32, M.rubber, { cnt: 24, fb: 7, ft: 7 }); p.at(27, 32, M.rubber, 3); p.at(17, 27, M.rubber, 2); p.at(0, 27, M.rubber); sc.lathe(p.p, { seg: 44 }, rotX(Math.PI / 2), [x, 37, z - 16]);
    sc.extrude(roundPoly([[-21, 0], [21, 0], [21, 44], [-21, 44]], [2, 2, 10, 10], 5), 36, 0.6, M.void, I3, [x + 10, 0, z]);   // the cut-out the tyre sits in
    sc.lathe([{ r: 0, y: 0, m: M.brushed }, { r: 7, y: 0, m: M.brushed }, { r: 7, y: 48, m: M.brushed }, { r: 0, y: 48, m: M.brushed }], { seg: 14 }, rotX(Math.PI / 2), [x, 37, z - 24]); });
  // the other end: the top handle (it is on top when the case stands on its wheels), its grip running across the end
  [-1, 1].forEach(e => sc.extrude(roundPoly([[0, -16], [30, -9], [30, 9], [0, 16]], [0, 4, 4, 0], 3), 16, 3.4, GL, I3, [W / 2 - 3 - BI, HB * 0.52, e * 92]));
  { const g = new Prof(); g.p.push({ r: 0, y: -100, m: GL }, { r: 10, y: -100, m: GL }, { r: 10, y: -84, m: GL }, { r: 12.5, y: -78, f: 3, m: M.rubG }, { r: 12.5, y: 78, f: 3, m: M.rubG }, { r: 10, y: 84, m: GL }, { r: 10, y: 100, m: GL }, { r: 0, y: 100, m: GL }); sc.lathe(g.p, { seg: 26 }, rotX(Math.PI / 2), [W / 2 + 24, HB * 0.52, 0]); }
  // the padded divider insert
  const dv = (w, d, x, z, h) => { h = (h || 100) - 22; sc.rbox(w, h, d, 3.5, M.felt2, I3, [x, RB + 10 + h / 2, z]); };
  dv(510, 10, 0, -56); dv(510, 10, 0, 56);
  [-190, -80, 30, 140, 230].forEach(x => dv(10, 104, x, -110, 92)); [-150, -20, 120].forEach(x => dv(10, 102, x, 0, 100)); [-200, -95, 15, 125, 232].forEach(x => dv(10, 104, x, 110, 92));
  [-180, 0, 180].forEach(x => { sc.rbox(26, 5, 22, 1.6, M.caseT, I3, [x, 112, -56]); sc.rbox(26, 5, 22, 1.6, M.caseT, I3, [x, 112, 56]); });
  [-1, 1].forEach(k => [-29, 29].forEach(o => sc.rbox(8, 70, 14, 3.2, G, I3, [k * (W / 2 - 122) + o, HB - 48, D / 2 + 6])));   // the guard ribs either side of each latch, on the base
  // ================= part 1: the lid =================
  sc.setPart(1);
  sc.tray(W - 6, D - 6, HL - RT, Rr - 3, 9, 8, G, M.fabricB, FL, [0, lidY - RT, 0]);
  ball(lidY - RT, true, RT, 0);                                                                                 // the rounded top edge
  sc.tube(rrPath(W + 2, D + 2, Rr + 1, HB + 5), 5.5, G, 14, false);                                           // the lid's lip
  sc.extrude(oct(W - 30, D - 30, 92, 34), 6, 2.4, G, TOPR, [0, lidY + 0.5, 0]);                             // the deck
  // the moulding on top: thin raised ribs drawn round the octagon, the deck edge and the corner diamonds (the big areas stay flat)
  const ring = (outer, inner, h, y) => sc.extrude(outer, h, 0.9, G, TOPR, [0, y, 0], null, [inner]);
  ring(oct(W - 136, D - 126, 34, 12), oct(W - 146, D - 136, 31, 9), 4, lidY + 5.4);
  ring(oct(W - 48, D - 48, 70, 40), oct(W - 56, D - 56, 67, 36), 3.2, lidY + 5);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => { const x = sx * (W / 2 - 62), z = sz * (D / 2 - 62);
    sc.extrude(roundPoly([[0, -24], [24, 0], [0, 24], [-24, 0]], 4, 3), 4, 0.9, G, TOPR, [x, lidY + 5.4, z], null, [roundPoly([[0, -18], [18, 0], [0, 18], [-18, 0]], 3, 3)]); });
  [-1, 1].forEach(sx => sc.lathe([{ r: 0, y: 0, m: GL }, { r: 9, y: 0, f: 1, m: GL }, { r: 9, y: 2.4, f: 1, m: GL }, { r: 0, y: 2.4, m: GL }], { seg: 24 }, I3, [sx * (W / 2 - 98), lidY + 3, -(D / 2 - 36)]));   // the two purge vents at the back
  sc.decalQuad(96, 55.4, L.c1Label, MT.decal, TOPR, [120, lidY + 3.62, 38]);
  [-1, 1].forEach(k => { sc.rbox(46, 24, 12, 4, G, I3, [k * (W / 2 - 122), HB + 30, D / 2 + 2]); sc.tube([[k * (W / 2 - 122) - 20, HB + 26, D / 2 + 11], [k * (W / 2 - 122) + 20, HB + 26, D / 2 + 11]], 3.2, M.brushed, 12, true); });   // the latch seats on the lid
  [-150, -90, 90, 150].forEach(x => sc.rbox(30, 20, 12, 5, G, I3, [x, HB + 9, -D / 2 - 6]));
  [-1, 1].forEach(k => [-29, 29].forEach(o => sc.extrude(roundPoly([[0, -2], [17, -2], [17, 24], [0, 40]], [0, 2, 4, 0], 3), 8, 2.4, G, YZ, [k * (W / 2 - 122) + o, HB + 2, D / 2 - 2])));   // the guard wings either side of each latch, on the lid
  const lidC = lidY - RT;
  // the organizer in the lid
  const oy = lidC - 12;
  sc.rbox(498, 3, 300, 1.4, M.fabricB, I3, [0, lidC - 9.5, 0]);
  const zip = (x, z0, z1) => { sc.rbox(5, 3, z1 - z0, 1.2, M.caseT, I3, [x, oy - 3, (z0 + z1) / 2]); sc.rbox(5.6, 4, 26, 1.8, M.redA, I3, [x, oy - 5.5, z1 - 14]); };
  [-215, -29].forEach(cx => { sc.rbox(70, 3, 288, 1.4, M.fabricB, I3, [cx, oy - 2, 0]); zip(cx + 22, -138, 138); sc.extrude(roundPoly([[-12, -60], [12, -52], [14, 50], [-12, 60]], 8, 4), 2.4, 0.9, M.patch, rotX(-Math.PI / 2), [cx - 6, oy - 5.6, -10]); });
  [[-122, 100], [64, 100]].forEach(([cx, w]) => { sc.rbox(w, 22, 266, 10, M.pouch, I3, [cx, lidC - 22, 0]); sc.decalQuad(w - 8, 260, L.netL, MT.decal, rotX(Math.PI / 2), [cx, lidC - 33.15, 0]); sc.rbox(w + 4, 4, 270, 2, M.caseT, I3, [cx, lidC - 11.5, 0]); });
  [-68, 68].forEach(z => { sc.rbox(122, 20, 116, 9, M.pouch, I3, [186, lidC - 21, z]); sc.decalQuad(114, 108, L.netS, MT.decal, rotX(Math.PI / 2), [186, lidC - 31.15, z]); sc.rbox(126, 5, 120, 2, M.caseT, I3, [186, lidC - 12, z]); sc.rbox(5.6, 4, 24, 1.8, M.redA, I3, [130, lidC - 32, z + (z > 0 ? -38 : 38)]); });
  // ================= part 2: the two latches. They swing up off the keepers first, then ride up with the lid =================
  sc.setPart(2);
  [-1, 1].forEach(k => { const x = k * (W / 2 - 122), z = D / 2 + 15;
    sc.extrude(roundPoly([[-21, 14], [21, 14], [22, -60], [17, -84], [-17, -84], [-22, -60]], [5, 5, 5, 7, 7, 5], 4), 10, 2.8, GL, I3, [x, HB + 26, z]);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2 === 0) sc.rbox(10, 8, 2, 0.8, GL, I3, [x - 11 + j * 11, HB + 14 - i * 9, z + 5.2]);   // the checkered grip at the top
    sc.rbox(28, 18, 4, 2, M.caseT, I3, [x, HB - 44, z + 5.8]); for (let i = 0; i < 3; i++) sc.rbox(22, 1.6, 1.2, 0.5, GL, I3, [x, HB - 50 + i * 5, z + 8]);   // the thumb pad at the bottom
    sc.rbox(30, 6, 8, 2, GL, I3, [x, HB - 57, z - 3]); });                                                     // the hook that catches the keeper
  sc.setPart(0);
  sc.explode = { off: [0, 0, 0], ghost: [0, 0, 0], hinge: [[0, 0, 0, 0], [-1.9, HB, -D / 2 - 11, 1], [-2.5, HB + 26, D / 2 + 11, -2]], bounds: { cy: 262, hy: 300 } };
  return sc;
}


/* ---------- Manfrotto MVMXPRO500 monopod with its fluid head and foot (the long middle shaft is shortened so it fits) ---------- */
function buildMono(L) {
  const sc = new Scene(), M = MT, SH = 380, G = 230;
  // the three-legged foot
  [0, 1, 2].forEach(k => { const a = (k * 120 + 30) * D2R, c = Math.cos(a), s = Math.sin(a);
    sc.tube([[c * 14, 52, s * 14], [c * 62, 30, s * 62], [c * 104, 9, s * 104]], 6, M.carbon, 10, true);
    sc.lathe([{ r: 0, y: 0, m: M.rubber }, { r: 9, y: 0, f: 2, m: M.rubber }, { r: 9, y: 9, f: 1, m: M.rubber }, { r: 0, y: 9, m: M.rubber }], { seg: 16 }, I3, [c * 104, 0, s * 104]);
    sc.rbox(16, 7, 40, 2.5, M.brushed, rotY(-a + Math.PI / 2), [c * 30, 40, s * 30]); });
  { const p = new Prof(); p.start(21, M.anod); p.band(21, 26, M.anod, { ft: 1 }); p.band(26, 18, M.redA, { fb: 1, ft: 1.6, cnt: 40 }); p.band(21, 26, M.anod, { ft: 1 }); p.band(13, 8, M.anod); sc.lathe(p.p, { seg: 48 }, I3, [0, 30, 0]); }   // the foot hub with its red ring
  // the shaft: thin lower sections, a cluster of flip locks, thicker upper section
  sc.lathe([{ r: 0, y: 108, m: M.anod }, { r: 11.5, y: 108, m: M.anod }, { r: 11.5, y: 250, m: M.anod }, { r: 13.5, y: 250, f: 0.8, m: M.anod }, { r: 13.5, y: SH, m: M.anod }, { r: 0, y: SH, m: M.anod }], { seg: 40 }, I3, [0, 0, 0]);
  [[135, 0.3], [172, 1.6], [209, 3.0], [246, 4.4]].forEach(([y, a], i) => { const R = rotY(a), P = (x, yy, z) => { const v = mv(R, [x, yy, z]); return [v[0], y + yy, v[2]]; };
    sc.rbox(30, 18, 14, 4, M.caseT, R, P(0, 0, 18)); sc.rbox(8, 30, 6, 2, M.anod, R, P(0, 0, 27)); sc.lathe([{ r: 0, y: 0, m: M.brushed }, { r: 2.4, y: 0, m: M.brushed }, { r: 2.4, y: 1, m: M.brushed }, { r: 0, y: 1, m: M.brushed }], { seg: 12 }, rotX(Math.PI / 2), P(0, 0, 30.2)); });
  sc.decalQuad(38, 5, L.mShaft, MT.decal, rotZ(Math.PI / 2), [0, 320, 13.8]);
  // the grip, with the red M, and the strap
  { const p = new Prof(); p.start(15, M.leather); p.band(15, G, M.leather, { fb: 1.5, ft: 2 }); p.band(17.5, 14, M.anod, { ft: 1 }); sc.lathe(p.p, { seg: 40 }, I3, [0, SH, 0]); }
  sc.decalQuad(14, 14, L.mLogo, MT.decal, I3, [0, SH + G / 2, 15.1]);
  { const AY = SH + G - 14, SL = 200, ZO = 40;                                                          // the tag: a short cord from the grip, then a wide strap that hangs and flutters on its own
    sc.tube([[-6, SH + G - 4, 15], [-6, SH + G - 8, 30], [-6, AY, ZO]], 1.8, M.strapM, 6, true);
    sc.setPart(1);
    sc.slab(34, SL, 1.8, 44, M.strapM, I3, [-6, AY - SL / 2, ZO]);
    sc.decalStrip(150, 15, L.mStrap, 44, MT.decal, rotZ(Math.PI / 2), [-6, AY - SL / 2, ZO + 1.05]);
    sc.explode = { off: [0, 0], ghost: [0, 0], hinge: [[0, 0, 0, 0], [0, AY, SL, 3]] };
    sc.setPart(0); }
  // the fluid head
  const HY = SH + G + 14;
  sc.lathe([{ r: 0, y: 0, m: M.anod }, { r: 22, y: 0, m: M.anod }, { r: 22, y: 14, f: 3, m: M.anod }, { r: 0, y: 14, m: M.anod }], { seg: 36 }, I3, [0, HY, 0]);
  sc.rbox(78, 70, 84, 20, M.caseT, I3, [0, HY + 48, 0]);                                           // the drum
  { const p = new Prof(); p.start(24, M.redA); p.band(24, 5, M.redA, { ft: 1 }); p.band(17, 3, M.rubber); p.at(0, p.y, M.rubber); sc.lathe(p.p, { seg: 48 }, FACE.front, [0, HY + 48, 42]); }   // the red drag ring
  sc.decalDisc(17.5, 23.5, 0, -150, 150, 1, L.mFluid, MT.decal, mmul(FACE.front, I3), [0, HY + 48, 47.6]);
  sc.rbox(120, 10, 70, 3, M.anod, I3, [0, HY + 88, 0]);                                              // the head platform
  sc.rbox(112, 4, 60, 1.2, M.caseT, I3, [0, HY + 95, 0]); sc.rbox(7, 1.2, 40, 0.5, M.void, I3, [0, HY + 97.4, 0]);       // the slide plate and its slot
  sc.lathe([{ r: 0, y: 0, m: M.brushed }, { r: 5, y: 0, f: 0.6, m: M.brushed }, { r: 5, y: 7, f: 0.6, m: M.brushed }, { r: 0, y: 7, m: M.brushed }], { seg: 16 }, I3, [0, HY + 97, 23]);   // the 1/4" screw
  [[-48, -26], [48, -26], [-48, 26], [48, 26]].forEach(([x, z]) => sc.lathe([{ r: 0, y: 0, m: M.metal }, { r: 3.6, y: 0, f: 0.5, m: M.metal }, { r: 3.6, y: 1.4, f: 0.5, m: M.metal }, { r: 0, y: 1.4, m: M.metal }], { seg: 14 }, I3, [x, HY + 98.5, z]));
  sc.rbox(14, 10, 24, 2, M.brushed, I3, [-58, HY + 94, 14]);                                          // the plate stop
  // the pan bar on the left: a sleeve, a lock knob, the bent arm and the foam grip
  sc.lathe([{ r: 0, y: 0, m: M.caseT }, { r: 9, y: 0, f: 1.2, m: M.caseT }, { r: 9, y: 30, f: 1.2, m: M.caseT }, { r: 0, y: 30, m: M.caseT }], { seg: 24 }, FACE.left, [-34, HY + 56, 0]);
  sc.rbox(30, 22, 10, 4, M.caseT, rotZ(-0.3), [-52, HY + 74, 16]);                                    // the locking wing knob
  sc.tube([[-62, HY + 56, 0], [-105, HY + 46, 0], [-138, HY + 18, 0], [-164, HY - 14, 0]], 6, M.caseT, 12, true);
  sc.tube([[-168, HY - 18, 0], [-250, HY - 120, 0]], 12.5, M.leather, 16, true);
  return sc;
}

/* ---------- SmallRig cage for the Sony A7 III ---------- */
function buildCage(L) {
  const sc = new Scene(), M = MT, A = M.cageA, TOPR = rotX(-Math.PI / 2), YZ = rotY(-Math.PI / 2), PL = pts => pts.map(([x, z]) => [x, -z]);   // plan shapes are drawn as (x, z)
  // the base plate: cut with its arch, a tripod slot and threaded holes, over an Arca-Swiss dovetail
  sc.extrude(roundPoly(PL([[-73, -33], [68.5, -33], [68.5, 33], [26, 33], [26, 14], [-26, 14], [-26, 33], [-73, 33]]), [7, 9, 4, 5, 5, 4, 5, 7], 5), 4, 1.3, A, TOPR, [0, -41.5, 0], null,
    [circP(-48, 12, 3, 14), circP(48, 12, 3, 14), circP(0, 22, 3.6, 14), rectP(-22, -3, 22, 3, 2.8, 4), circP(-56, -18, 2.6, 12), circP(56, -18, 2.6, 12)]);
  sc.extrude(roundPoly([[-21, -43.5], [21, -43.5], [26, -49], [-26, -49]], [0, 0, 1.4, 1.4], 3), 118, 2, A, YZ, [0, 0, 0]);
  // the right wall: one plate with the big port opening, a strap slot and a column of 1/4"-20 holes cut right through
  sc.extrude(roundPoly([[-29, -43], [32, -43], [32, 52], [-29, 52]], [4, 5, 12, 4], 6), 6, 1.4, A, YZ, [66.5, 0, 0], null,
    [rectP(-25, -6, -5, 25, 4, 4), rectP(-11, 27, 3, 36.5, 3, 3), circP(13, -32, 2.7, 14), circP(13, -19, 2.7, 14), circP(13, -6, 2.7, 14), circP(13, 7, 2.7, 14), circP(13, 20, 2.7, 14), circP(13, 33, 2.7, 14)]);
  sc.extrude(roundPoly([[56, -43.5], [70, -43.5], [70, 52], [56, 52]], [3, 3, 9, 3], 5), 7.6, 1.5, A, I3, [0, 0, 29.8], null, [0, 1, 2, 3, 4, 5, 6, 7].map(k => circP(63, -34 + k * 11.5, 2.6, 14)));   // the front rail
  // the top bar with its row of threaded holes (the first is the 3/8" ARRI locating hole)
  sc.extrude(roundPoly(PL([[-39, 15.5], [68.5, 15.5], [68.5, 34], [-39, 34]]), [3.5, 6, 10, 3.5], 5), 9, 2.2, A, TOPR, [0, 47, 0], null,
    [circP(-26, -25, 3.6, 16)].concat([1, 2, 3, 4, 5, 6].map(k => circP(-26 + k * 15, -25, 2.6, 14)), [circP(-30, -19, 2, 12), circP(60, -19, 2, 12)]));
  sc.rbox(56, 9, 4, 1.6, A, I3, [20, 47, 36]); for (let k = 0; k < 6; k++) sc.rbox(2.2, 9.4, 1.2, 0.4, M.void, I3, [-2 + k * 8.4, 47, 38.1]);   // the NATO rail on the front of the bar
  // the left ear that carries the cold shoe, with a strap slot
  sc.extrude(roundPoly([[-73, -43], [-65, -43], [-65, 50], [-39, 50], [-39, 57], [-73, 57]], [3, 3, 2, 2, 3, 5], 4), 18.5, 3.5, A, I3, [0, 0, 24.75], null, [rectP(-71, -20, -67, 8, 1.8, 3), circP(-69, 20, 2.4, 12), circP(-69, 32, 2.4, 12)]);   // the left arm, down past the grip to the base plate
  sc.rbox(16, 5, 18, 1.6, A, I3, [-60, 59.5, 24.75]); sc.rbox(10, 0.6, 12, 0.25, M.void, I3, [-60, 62.3, 24.75]);
  [[-34], [40]].forEach(([y]) => sc.lathe([{ r: 0, y: 0, m: M.brushed }, { r: 2.2, y: 0, f: 0.3, m: M.brushed }, { r: 2.2, y: 1.3, f: 0.4, m: M.brushed }, { r: 0, y: 1.3, m: M.brushed }], { seg: 14 }, FACE.right, [70, y, -20]));   // the two M2.5 locking screws
  sc.decalQuad(19, 3.6, L.srLogo, MT.decal, I3, [48, -41.5, 33.15]);
  return sc;
}

/* ---------- SmallRig side handle ---------- */
function buildSide(L) {
  const sc = new Scene(), M = MT, A = M.cageA, TOPR = rotX(-Math.PI / 2);
  // the grip: a smooth tapered shape, thin at the waist and full through the belly, in black rubber-coated plastic
  const q = (y, hx, hz, r) => ({ y, x0: -hx, x1: hx, z0: -hz, z1: hz, r });
  sc.loftS([q(3, 17, 15, 9), q(12, 21, 18, 11), q(30, 20, 17, 11), q(50, 18.5, 15.5, 10), q(70, 20, 16.5, 10), q(86, 23.5, 21, 9), q(92.5, 24, 23, 6)], 34, M.sgrip, I3, [0, 0, 0]);
  [-1, 1].forEach(k => { sc.rbox(27, 58, 1.4, 0.65, M.leather, I3, [0, 46, k * 16.3]); sc.rbox(1.4, 56, 8, 0.65, M.void, I3, [k * 19.3, 50, 0]); });   // the textured grip panels, and the slot down each side
  sc.rbox(14, 3, 8, 1.2, M.void, I3, [0, 4.2, 0]);                                                        // the lanyard slot
  // the top plate, with its four threaded holes and the angled cold-shoe slot cut right through
  sc.extrude(roundPoly([[-26, -27], [26, -27], [26, 27], [-26, 27]], 8, 5), 12, 3.2, A, TOPR, [0, 98.5, 0], null, [circP(-9, -13, 3.1, 16), circP(9, -13, 3.1, 16), circP(0, 0, 3.4, 16), circP(0, 14, 3.1, 16), rectP(6, 17, 19, 24, 2.6, 3)]);
  // the L-shaped arm and its clamp with two thumb screws
  sc.extrude(roundPoly([[14, 45], [56, 45], [56, 77], [43, 77], [43, 58], [14, 58]], [2, 5, 5, 3, 3, 2], 4), 14, 3.6, A, I3, [0, 0, 0]);
  sc.lathe([{ r: 0, y: 0, m: A }, { r: 8, y: 0, f: 1.2, m: A }, { r: 8, y: 30, f: 1.2, m: A }, { r: 0, y: 30, m: A }], { seg: 24 }, I3, [64, 52, 0]);
  [58, 74].forEach(y => sc.lathe([{ r: 0, y: 0, m: M.nutG }, { r: 4.4, y: 0, f: 0.5, m: M.nutG, cnt: 24 }, { r: 4.4, y: 8, f: 0.9, m: M.nutG, cnt: 24 }, { r: 3, y: 8, m: M.void }, { r: 0, y: 6.6, m: M.void }], { seg: 20 }, FACE.right, [71.5, y, 0]));
  sc.decalQuad(16, 3.4, L.srLogo, MT.decal, I3, [36, 52, 7.08]);
  return sc;
}

/* ---------- SmallRig ARRI locating top handle (Lite) ---------- */
function buildTop(L) {
  const sc = new Scene(), M = MT, A = M.cageA, TOPR = rotX(-Math.PI / 2), YZ = rotY(-Math.PI / 2);
  // the body: the bar running along the top, a swept-down rear leg with the ARRI rosette, a foot, and two open windows through the bar
  sc.extrude(roundPoly([[-52, 69], [84, 61], [92, 58], [92, 48], [-24, 52], [-30, 14], [24, 9], [26, 1], [-46, -2], [-56, 20]], [7, 9, 9, 8, 9, 6, 2, 2, 4, 9], 6), 24, 5, A, I3, [0, 0, 0], null,
    [rectP(-10, 54, 26, 62, 3.5, 4), rectP(38, 52, 82, 58.5, 3.2, 4), rectP(-47, 26, -37, 46, 4, 4)]);
  // the top face: a flat plate that follows the bar, with the 3/8" boss and a row of six threaded holes cut into it
  sc.extrude(roundPoly([[-70, -11], [70, -11], [70, 11], [-70, 11]], 5, 4), 5, 1.4, A, mmul(rotZ(-3.4 * D2R), TOPR), [16, 67.4, 0], null,
    [circP(-50, 0, 7.6, 24), rectP(-68, -6, -60, 6, 1.6, 3)].concat([0, 1, 2, 3, 4, 5].map(k => circP(-26 + k * 15, 0, 4.0, 18))));
  { const PM = rotZ(-3.4 * D2R), at = x => { const v = mv(PM, [x, 2.5, 0]); return [16 + v[0], 67.4 + v[1], v[2]]; };
    [0, 1, 2, 3, 4, 5].forEach(k => sc.lathe([{ r: 4.0, y: 0, m: A }, { r: 2.5, y: -1.7, m: A }, { r: 2.5, y: -4.6, m: M.void }, { r: 0, y: -4.6, m: M.void }], { seg: 20 }, PM, at(-26 + k * 15)));   // countersunk 1/4"-20 holes
    sc.lathe([{ r: 7.6, y: -5, m: A }, { r: 7.6, y: -0.6, f: 0.4, m: A }, { r: 4.3, y: -0.6, f: 0.3, m: A }, { r: 4.3, y: -5, m: M.void }, { r: 0, y: -5, m: M.void }], { seg: 28 }, PM, at(-50));   // the 3/8" boss
    [0, 1, 2, 3].forEach(i => { const a = (i * 90 + 45) * D2R, p = at(-50 + 5.9 * Math.cos(a)); sc.rbox(2.2, 1, 2.2, 0.3, M.void, PM, [p[0], p[1] - 0.5, 5.9 * Math.sin(a)]); });
    sc.rbox(7, 0.6, 11, 0.3, M.void, PM, at(-64).map((v, i) => i === 1 ? v - 4.5 : v)); }
  sc.rbox(100, 5, 18, 2.4, M.sgrip, I3, [30, 48.2, 0]);                                                   // the silicone grip under the bar
  // the ARRI rosette on the rear of the leg: a toothed ring with a real centre hole
  sc.extrude(circP(0, 0, 13.5, 36), 3, 0.8, M.brushed, YZ, [-55.6, 40, 0], null, [circP(0, 0, 4, 16)]);
  [0, 90, 180, 270].forEach(a => { const r = (a + 45) * D2R; sc.rbox(1.2, 3.4, 3.4, 0.4, M.void, I3, [-57.6, 40 + 8.8 * Math.cos(r), 8.8 * Math.sin(r)]); });
  // the cold-shoe foot with its knurled thumb nut (recessed centre) and locating pin
  sc.lathe([{ r: 0, y: 0, m: M.nutG }, { r: 9.5, y: 0, f: 0.6, m: M.nutG, cnt: 48 }, { r: 9.5, y: 8.4, f: 1.2, m: M.nutG, cnt: 48 }, { r: 6.6, y: 8.4, m: M.nutG }, { r: 6.6, y: 3.6, m: M.void }, { r: 0, y: 3.6, m: M.void }], { seg: 40 }, I3, [-14, 9.6, 4]);
  [-34, -8].forEach(x => sc.lathe([{ r: 0, y: 0, m: M.metal }, { r: 1.6, y: 0, m: M.metal }, { r: 1.6, y: 8, m: M.metal }, { r: 0, y: 8, m: M.metal }], { seg: 10 }, I3, [x, -7, 0]));
  sc.decalQuad(20, 3.8, L.srLogo, MT.decal, I3, [-18, 4.5, 12.1]);
  return sc;
}

/* ---------- build everything and hand back drawing handles ---------- */
/* ---------- my MacBook Pro 14" (M5), Space Black, in a clear hard shell with my stickers (the lid is a straightened photo of it) ---------- */
function buildLaptop(L) {
  const sc = new Scene(), M = MT, W = 312.6, D = 221.2, HB = 9.2, TOPR = rotX(-Math.PI / 2);
  const AL = { c: [0.055, 0.056, 0.062], m: 0.85, r: 0.36, fx: 7 }, SH = { c: [0.07, 0.07, 0.075], m: 0, r: 0.08, fx: 10 };
  // the base, wrapped in the clear shell, with the clear shell's white feet
  sc.setPart(0);
  const RC = 9, slabR = (w, d, h, bev, mat, y) => sc.extrude(roundPoly(rectP(-w / 2, -d / 2, w / 2, d / 2), RC + (w - W) / 2, 8), h, bev, mat, TOPR, [0, y, 0]);   // rounded corners, like the real one
  slabR(W, D, HB, 3.4, AL, HB / 2);
  slabR(W + 2.2, D + 2.2, 2.2, 1, SH, 1.1);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => sc.lathe([{ r: 0, y: 0, m: M.snow }, { r: 8, y: 0, f: 1.4, m: M.snow }, { r: 8, y: 2.4, f: 1, m: M.snow }, { r: 0, y: 2.4, m: M.snow }], { seg: 24 }, rotX(Math.PI), [sx * (W / 2 - 26), 0, sz * (D / 2 - 24)]));
  // ports: MagSafe, two Thunderbolt and the headphone jack on the left; HDMI, SD and Thunderbolt on the right
  const port = (x, z, w, h) => sc.rbox(0.6, h, w, Math.min(h, w) / 2 - 0.05, M.void, I3, [x, 4.8, z]);
  port(-W / 2 - 0.2, -64, 14, 2.6); port(-W / 2 - 0.2, -38, 9, 3.2); port(-W / 2 - 0.2, -20, 9, 3.2); sc.lathe([{ r: 0, y: 0, m: M.void }, { r: 1.9, y: 0, m: M.void }], { seg: 14 }, FACE.left, [-W / 2 - 0.3, 4.8, 2]);
  port(W / 2 + 0.2, -40, 15, 4.2); port(W / 2 + 0.2, -10, 24, 1.6); port(W / 2 + 0.2, 34, 9, 3.2);
  // inside: keyboard, speaker grilles and trackpad (seen when the lid is up)
  sc.decalQuad(272, 116, L.mbKeys, MT.decal, TOPR, [0, HB + 0.05, -24]);
  sc.rbox(118, 0.3, 58, 1.5, { c: [0.07, 0.07, 0.078], m: 0.4, r: 0.3, fx: 7 }, I3, [0, HB + 0.05, 71]);
  // the lid: aluminium, then the clear shell with the stickers on it
  sc.setPart(1);
  slabR(W, D, 5.4, 2.6, AL, HB + 2.8);
  slabR(W + 2.2, D + 2.2, 1.2, 0.55, SH, HB + 6.1);
  sc.decalQuad(W, D, L.mbLid, MT.decal, mmul(rotY(Math.PI), TOPR), [0, HB + 6.74, 0]);   // turned round so the stickers read the right way up from the hinge side
  sc.decalQuad(W - 8, D - 8, L.mbScreen, MT.decal, rotX(Math.PI / 2), [0, HB + 0.05, 0]);           // the display, facing down while the lid is shut
  sc.setPart(0);
  sc.explode = { off: [0, 0], ghost: [0, 0], hinge: [[0, 0, 0, 0], [-1.92, HB, -D / 2 + 2, 0]], bounds: { cy: 110, hy: 128 } };
  return sc;
}

/* ---------- DJI RS 4 Mini gimbal, matte light grey with dark grey anodised arms, tripod out, side grip on; no camera.
   Measured off DJI's straight-on rear and side product shots. +z is the back (the screen side), the lens would point -z.
   pan: the arm sits in the clamp on the handle and runs back, then kinks up into the roll motor, which sits behind and above the handle, disc facing back;
   roll: the RONIN arm leaves the back of the roll motor, runs out to the right, then sweeps up and forward into the tilt motor (disc facing right);
   tilt: the dark bracket hangs inside the tilt motor, the camera rail runs left from its foot, with the clamp on top and the long plate under it. ---------- */
function buildGimbal(L) {
  const sc = new Scene(), M = MT;
  const W = { c: [0.80, 0.805, 0.80], m: 0, r: 0.82, fx: 0 }, WG = { c: [0.76, 0.765, 0.76], m: 0, r: 0.92, fx: 3 }, ARM = { c: [0.50, 0.51, 0.53], m: 0.45, r: 0.42, fx: 0 },
        CAP = { c: [0.85, 0.855, 0.85], m: 0, r: 0.55, fx: 0 }, DK = { c: [0.36, 0.37, 0.385], m: 0.4, r: 0.45, fx: 0 }, GV = { c: [0.30, 0.305, 0.31], m: 0, r: 0.9, fx: 0 }, STL = { c: [0.72, 0.73, 0.74], m: 0.9, r: 0.32, fx: 0 }, BLK = { c: [0.05, 0.05, 0.055], m: 0, r: 0.5, fx: 0 };
  const drum = (r, y0, y1, R, t, capR, mat) => { const m = mat || W; sc.lathe([{ r: 0, y: y0, m }, { r: r - 5, y: y0, f: 4, m }, { r, y: y0 + 6, f: 5, m }, { r, y: y0 + (y1 - y0) * 0.42, m }, { r: r - 0.9, y: y0 + (y1 - y0) * 0.42 + 0.3, m: GV }, { r: r - 0.9, y: y0 + (y1 - y0) * 0.42 + 0.9, m: GV }, { r, y: y0 + (y1 - y0) * 0.42 + 1.2, m }, { r, y: y1 - 7, f: 5, m },
      { r: r - 3, y: y1, f: 4, m }, { r: capR + 1.5, y: y1, m }, { r: capR, y: y1 + 0.6, f: 0.6, m: CAP }, { r: capR - 1.5, y: y1 + 1.6, f: 2, m: CAP }, { r: 0, y: y1 + 2, m: CAP }], { seg: 112 }, R, t); };
  const disc = (r, len, mat, R, t, cnt) => sc.lathe([{ r: 0, y: 0, m: mat }, { r, y: 0, f: 1, m: mat, cnt }, { r, y: len, f: 1.2, m: mat, cnt }, { r: 0, y: len, m: mat }], { seg: 64 }, R, t);
  sc.setPart(0);
  // tripod: three flat paddle legs, one straight back and two out to the sides, on a round foot under the grip
  sc.lathe([{ r: 0, y: 30, m: W }, { r: 21, y: 30, f: 4, m: W }, { r: 23.5, y: 66, f: 3, m: W }, { r: 0, y: 66, m: W }], { seg: 96 }, I3, [0, 0, 0]);
  [90, 210, 330].forEach(d => { const a = d * D2R, c = Math.cos(a), s = Math.sin(a);
    sc.sweep([[c * 14, 40, s * 14, 1.05], [c * 60, 26, s * 60, 1], [c * 140, 8, s * 140, 0.92]], 30, 11, W, { up: [0, 1, 0], p: 5, n: 14 });
    sc.sweep([[c * 70, 16.5, s * 70], [c * 138, 2.4, s * 138]], 24, 3, M.rubber, { up: [0, 1, 0], p: 6, n: 6 }); });
  // handle: textured grip, then the control head with the big screen, joystick, M and record buttons on the back face
  sc.lathe([{ r: 0, y: 64, m: WG }, { r: 22, y: 64, f: 3, m: WG }, { r: 23, y: 80, m: WG }, { r: 23, y: 184, f: 3, m: WG }, { r: 24, y: 196, f: 4, m: W }, { r: 0, y: 196, m: W }], { seg: 112 }, I3, [0, 0, 0]);
  sc.rbox(54, 84, 50, 17, W, I3, [0, 228, 0]);
  sc.rbox(44, 49, 1.2, 5, BLK, I3, [0, 243, 25.2]);
  sc.rbox(40, 45, 1, 4, M.screen, I3, [0, 243, 25.6]);
  sc.lathe([{ r: 0, y: 0, m: W }, { r: 9.5, y: 0, f: 1, m: W }, { r: 9.5, y: 1.2, f: 0.6, m: W }, { r: 0, y: 1.2, m: W }], { seg: 64 }, FACE.front, [-9, 201, 24.8]);
  disc(6.5, 4, DK, FACE.front, [-9, 201, 25.5], 36);                                                            // the joystick
  [[15, 208, CAP], [11, 193, M.red]].forEach(([x, y, m]) => { disc(5.2, 2.2, CAP, FACE.front, [x, y, 24.8]); if (m === M.red) disc(1.5, 2.4, M.red, FACE.front, [x, y, 24.9]); });
  // pan motor ring on top of the head
  sc.lathe([{ r: 0, y: 268, m: W }, { r: 25, y: 268, f: 2, m: W }, { r: 25, y: 274, m: DK }, { r: 24, y: 281, f: 1.5, m: DK }, { r: 0, y: 281, m: DK }], { seg: 96 }, I3, [0, 0, 0]);
  // side grip: a dark cut-out bracket off the left of the head, a pivot, and the padded grip angled up and back
  sc.sweep([[-29, 236, 6], [-36, 226, 50], [-41, 214, 112]], 22, 6, ARM, { up: [1, 0, 0], p: 6, n: 10 });
  disc(14, 10, ARM, FACE.left, [-36, 210, 124]);
  sc.lathe([{ r: 0, y: 0, m: W }, { r: 17, y: 0, f: 3, m: W }, { r: 20, y: 14, m: W }, { r: 21, y: 22, m: WG }, { r: 21, y: 160, m: WG }, { r: 20.5, y: 166, f: 3, m: W }, { r: 19, y: 180, f: 6, m: W }, { r: 0, y: 180, m: W }],
    { seg: 96 }, rotX(21 * D2R), [-42, 206, 128]);

  // ---- details: seams, labels, buttons, ports, screws, cut-outs
  const screw = (R, t, r) => { disc(r || 1.6, 0.6, STL, R, t, 0); disc((r || 1.6) * 0.45, 0.8, BLK, R, [t[0] + (R === FACE.left ? -0.1 : R === FACE.right ? 0.1 : 0), t[1], t[2] + (R === FACE.front ? 0.1 : 0)]); };
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], orient = (X, N) => { X = nrm(X); N = nrm(sub(N, X.map(v => v * dot(X, N)))); const Y = cross(N, X); return [X[0], Y[0], N[0], X[1], Y[1], N[1], X[2], Y[2], N[2]]; };
  sc.lathe([{ r: 23.6, y: 189.5, m: GV }, { r: 23.6, y: 190.5, m: GV }], { seg: 112 }, I3, [0, 0, 0]);            // seam where the grip meets the head
  sc.lathe([{ r: 23.6, y: 81, m: GV }, { r: 23.6, y: 82, m: GV }], { seg: 112 }, I3, [0, 0, 0]);
  sc.decalQuad(8, 4, L.gDji, MT.decal, I3, [-12, 214, 25.3]);
  sc.decalQuad(9, 4.5, L.gDjiL, MT.decal, rotY(Math.PI), [0, 110, -23.3]);
  disc(4.5, 1.6, CAP, FACE.right, [27, 214, 10]); disc(2, 1.8, GV, FACE.right, [27, 214, 10]);                       // power button on the side
  sc.rbox(2.5, 18, 7, 1.2, GV, I3, [27.2, 246, 4]); sc.rbox(3.4, 6, 5, 1.4, CAP, I3, [27.8, 250, 4]);                // mode slider in its track
  sc.rbox(1.2, 3, 8, 1.2, BLK, I3, [27.2, 228, -12]);                                                              // USB-C
  disc(9, 6, GV, FACE.left, [-27, 226, -10], 56);                                                                  // the knurled side wheel
  [[-28.5, 232, 9], [-28.5, 239, 3]].forEach(t => screw(FACE.left, t, 1.4));
  // the cut-outs in the side-grip bracket
  [[-35.8, 226, 44, 16], [-39.4, 219, 80, 20]].forEach(([x, y, z, l]) => { sc.rbox(1, 9, l, 3.5, BLK, orient([0, -10, 62], [-1, 0, 0]), [x - 2.6, y, z]); sc.rbox(1, 9, l, 3.5, BLK, orient([0, -10, 62], [-1, 0, 0]), [x + 2.6, y, z]); });
  screw(FACE.left, [-47, 210, 124], 2.6);
  // the side grip's top: white cap with a cold shoe and a 1/4" thread
  { const R = rotX(21 * D2R), top = [-42, 206 + Math.cos(21 * D2R) * 180, 128 + Math.sin(21 * D2R) * 180];
    sc.rbox(16, 3, 12, 1, CAP, R, [top[0], top[1] + 0.5, top[2] - 0.6]); disc(2.2, 0.6, STL, R, [top[0], top[1] + 0.4, top[2] + 3]); }
  // the tripod: hinge seams and a rubber tread under each foot
  sc.lathe([{ r: 23.8, y: 44, m: GV }, { r: 23.8, y: 45, m: GV }], { seg: 96 }, I3, [0, 0, 0]);
  // pan: the clamp, the arm running back and kinking up, and the roll motor's housing
  sc.setPart(1);
  sc.rbox(56, 11, 118, 4, W, I3, [0, 286.5, 15]);
  sc.rbox(10, 9, 12, 2.5, DK, I3, [-32, 287, -32]);
  sc.rbox(10, 9, 12, 2.5, DK, I3, [32, 287, 52]);
  sc.sweep([[0, 297, -32], [0, 297, 20], [0, 298, 50], [0, 306, 70], [0, 322, 88], [0, 334, 100]], 28, 10, ARM, { up: [0, 1, 0], p: 6, n: 16 });
  sc.sweep([[0, 322, 100, 0.85], [0, 336, 110, 1], [0, 352, 116, 1.12]], 34, 30, W, { up: [0, 0, 1], p: 3, n: 10 });     // the housing's neck down to the arm
  drum(31, 100, 138, FACE.front, [0, 363, 0], 26);                                                              // the roll motor, disc facing back
  sc.rbox(12, 5, 14, 2, CAP, I3, [0, 395, 110]);                                                                  // the AUTO LOCK tab on top

  sc.decalQuad(22, 4, L.gRs4, MT.decal, mmul(rotY(Math.PI / 2), rotX(-Math.PI / 2)), [0, 302.2, 24]);
  sc.decalQuad(16, 2.6, L.gAuto, MT.decal, rotY(Math.PI / 2), [28.2, 286.5, 30]);
  for (let k = 0; k < 5; k++) sc.rbox(0.6, 6, 1, 0.2, GV, I3, [-32, 287, -38.5 + k * 3]);                          // grips on the clamp levers
  screw(FACE.front, [-9, 340, 119.6], 1.5); screw(FACE.front, [9, 340, 119.6], 1.5);
  sc.lathe([{ r: 31.2, y: 104, m: GV }, { r: 31.2, y: 104.8, m: GV }], { seg: 112 }, FACE.front, [0, 363, 0]);
  // roll: the rotor at the motor's front and the RONIN arm out to the right, sweeping up and forward to the tilt motor
  sc.setPart(2);
  sc.lathe([{ r: 0, y: 88, m: W }, { r: 26, y: 88, f: 3, m: W }, { r: 28, y: 100.5, m: W }, { r: 0, y: 100.5, m: W }], { seg: 96 }, FACE.front, [0, 363, 0]);
  sc.sweep([[6, 392, 92], [34, 398, 84], [62, 400, 64], [84, 404, 38], [96, 418, 14], [100, 434, -2]], 22, 9, ARM, { up: [0, 0.3, 1], p: 6, n: 16 });
  sc.sweep([[98, 426, 4, 0.85], [101, 442, -12, 1], [103, 458, -24, 1.1]], 30, 26, W, { up: [1, 0, 0], p: 3, n: 10 });    // the tilt housing's neck
  drum(29, 80, 124, FACE.right, [0, 473, -28], 24);                                                             // the tilt motor, disc facing right

  sc.decalQuad(44, 12, L.gRonin, MT.decal, orient([50, 6, -46], [0, 0.3, 1]), [62, 400, 64].map((v, i) => v + nrm([0.57, 0.44, 0.69])[i] * 4.65));
  screw(FACE.right, [104.6, 440, -6], 1.5); screw(FACE.right, [104.6, 449, -14], 1.5);
  // tilt: bracket, camera rail with its knurled knob, the clamp and lever on top, the long plate underneath
  sc.setPart(3);
  disc(16, 8, DK, FACE.right, [74, 473, -28]);
  sc.rbox(16, 140, 46, 4, DK, I3, [67, 446, -28]);
  sc.rbox(1, 9, 5, 1, BLK, I3, [75.2, 470, -8]);                                                                  // USB-C port
  sc.rbox(172, 17, 26, 4, DK, I3, [-29, 414, -28]);
  disc(8, 24, ARM, FACE.left, [-93, 414, -28], 48);
  sc.rbox(80, 24, 46, 5, DK, I3, [-58, 434, -28]);
  sc.rbox(72, 5, 40, 2, ARM, I3, [-58, 447.5, -28]);
  sc.rbox(14, 9, 8, 3, CAP, I3, [-40, 434, -3]);                                                                  // the lock lever
  sc.rbox(56, 28, 134, 5, DK, I3, [-59, 390, -42]);
  sc.rbox(46, 6, 2, 2, BLK, I3, [-59, 388, 25.4]);                                                                // the slot in its end

  for (let k = 0; k < 17; k++) sc.rbox(0.5, k % 4 ? 3 : 6, 0.4, 0.15, GV, I3, [-104 + k * 9, 409 + (k % 4 ? 1.5 : 3), -14.8]);      // ruler on the rail
  [[67, 505, -6.5], [67, 395, -6.5]].forEach(t => screw(FACE.front, [t[0], t[1], -4.6], 1.6));
  sc.rbox(14, 2, 10, 1, STL, I3, [-58, 450.8, -28]);                                                                // the plate's locating stud
  for (let k = 0; k < 6; k++) sc.rbox(2, 0.5, 34, 0.2, GV, I3, [-84 + k * 10, 404.3, -50]);                        // grooves on the long plate
  [-80, -38].forEach(x => screw(FACE.front, [x, 390, 25.2], 1.8));
  sc.setPart(0);
  sc.explode = { off: [0, 0, 0, 0], ghost: [0, 0, 0, 0], hinge: [[0, 0, 0, 0], [0, 281, 0, 5], [0, 363, 0, 5], [0, 473, -28, 5]], bounds: { cy: 258, hy: 262 } };
  return sc;
}

function build(item, L) {
  if (item.model === 'gimbal') return buildGimbal(L);
  if (item.model === 'body') return buildBody(L);
  if (item.model === 'adapter') return buildAdapter(L);
  if (item.model === 'nd') return buildND(L);
  if (item.model === 'mic') return buildMic(L);
  if (item.model === 'case') return buildCase(L);
  if (item.model === 'mono') return buildMono(L);
  if (item.model === 'cage') return buildCage(L);
  if (item.model === 'side') return buildSide(L);
  if (item.model === 'top') return buildTop(L);
  if (item.model === 'laptop') return buildLaptop(L);
  const spec = lensSpec(item.spec, L); spec.labels = (spec.labels || []).map(l => Object.assign({}, l)); 
  return buildLens(null, spec, L);
}
function mountAll(list) {                                       // list: [{canvas, item}]
  const made = list.map(e => { const L = makeAtlas(); return { sc: build(e.item, L), cv: L.rectOf.cv }; });   // every model gets a small atlas of its own
  return list.map((e, i) => {
    let R = null; try { R = new Renderer(e.canvas, made[i].sc, made[i].cv); const m = e.item.model || 'lens'; if (m === 'body' || m === 'mic') { R.roll = 0; if (m === 'body') R.fit = 1.12; } else if (m === 'mono') { R.tilt = 10 * D2R; R.roll = -20 * D2R; } else if (m === 'case' || m === 'laptop') { R.tilt = 26 * D2R; R.roll = -6 * D2R; } else if (m === 'gimbal') { R.tilt = 12 * D2R; R.roll = 0; R.fit = 0.95; } else if (m === 'cage' || m === 'side' || m === 'top') { R.tilt = 18 * D2R; R.roll = -8 * D2R; } else R.tilt = 22 * D2R; if (m === 'lens') R.fit = 0.8; if (made[i].sc.explode) R.setExplode(made[i].sc.explode, made[i].sc.partBounds()); } catch (err) { console.warn('3D unavailable', err); return null; }
    [EQLOGO, EQLID].forEach(im => { if (R && im && !(im.complete && im.naturalWidth)) im.addEventListener('load', () => { try { R.refreshAtlas(); } catch (_) {} }, { once: true }); });
    return { draw: (a, e, v) => R.draw(a, e, v), resize: () => R.resize(), r: R, canExplode: !!(R && R.ex) };
  });
}
window.EQ3D = { mountAll, ok: (function () { try { return !!document.createElement('canvas').getContext('webgl2'); } catch (e) { return false; } })() };
})();
