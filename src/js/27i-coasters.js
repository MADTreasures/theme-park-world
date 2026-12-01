/* ----- new coasters: loops, a vertical drop, the highest drop of the island, a train that hangs under its track, a wild
   mouse and an alpine coaster ----- */
// Which way is up for a car on a track that turns over: an "up" for every sample of the track, carried along with as
// little twist as possible (parallel transport). Whatever twist is left when the track closes is spread over the round.
function trackFrames(tr) {
  const K = tr.K, up = new Array(K), q = new T.Quaternion(), t0 = tr.TG[0].clone().normalize();
  let u = new T.Vector3(0, 1, 0); u.addScaledVector(t0, -u.dot(t0)).normalize(); up[0] = u.clone();
  for (let i = 1; i < K; i++) { const a = tr.TG[i - 1].clone().normalize(), b = tr.TG[i].clone().normalize(); q.setFromUnitVectors(a, b); u = u.clone().applyQuaternion(q); u.addScaledVector(b, -u.dot(b)).normalize(); up[i] = u; }
  const tl = tr.TG[K - 1].clone().normalize(); q.setFromUnitVectors(tl, t0); const ue = up[K - 1].clone().applyQuaternion(q); ue.addScaledVector(t0, -ue.dot(t0)).normalize();
  let tw = Math.acos(clamp(ue.dot(up[0]), -1, 1)); if (new T.Vector3().crossVectors(ue, up[0]).dot(t0) < 0) tw = -tw;
  for (let i = 0; i < K; i++) up[i].applyAxisAngle(tr.TG[i].clone().normalize(), tw * i / K);
  tr.UP = up; tr.SDF = up.map((v, i) => new T.Vector3().crossVectors(v, tr.TG[i].clone().normalize()).normalize());
  return tr;
}
// a car on such a track: position along it, turned with the track's own up
function onTrackF(obj, tr, u, lift) {
  u = ((u % 1) + 1) % 1; tr.curve.getPointAt(u, _tp); tr.curve.getTangentAt(u, _tt);
  const f = u * tr.K, i = Math.floor(f) % tr.K, j = (i + 1) % tr.K, k = f - Math.floor(f);
  _bz.copy(_tt).normalize(); _by.copy(tr.UP[i]).lerp(tr.UP[j], k); _by.addScaledVector(_bz, -_by.dot(_bz)).normalize(); _bx.crossVectors(_by, _bz);
  _bm.makeBasis(_bx, _by, _bz); obj.quaternion.setFromRotationMatrix(_bm); obj.position.copy(_tp).addScaledVector(_by, lift);
}
function railIntoF(b, tr, off, dy, rad, col, rs) {
  const c = new T.CatmullRomCurve3(tr.P.map((p, i) => new T.Vector3(p.x + tr.SDF[i].x * off + tr.UP[i].x * dy, p.y + tr.SDF[i].y * off + tr.UP[i].y * dy, p.z + tr.SDF[i].z * off + tr.UP[i].z * dy)), true);
  c.arcLengthDivisions = 1200; b.add(new T.TubeGeometry(c, tr.K, rad, rs || 5, true), col);
}
// ties across the rails, turned with the track
const _fe = new T.Euler(), _fm4 = new T.Matrix4();
function tiesIntoF(b, tr, every, w, col, dy) {
  for (let i = 0; i < tr.K; i += every) {
    const p = tr.P[i], up = tr.UP[i]; _fm4.makeBasis(tr.SDF[i], up, tr.TG[i].clone().normalize()); _fe.setFromRotationMatrix(_fm4, 'YXZ');
    b.box(w, 0.024, 0.04, col, p.x + up.x * dy, p.y + up.y * dy, p.z + up.z * dy, { rx: _fe.x, ry: _fe.y, rz: _fe.z });
  }
}
// columns from the ground; where the track hangs (inverted), beside it with an arm across
function supportsIntoF(b, tr, every, col, rad, side) {
  for (let i = 0; i < tr.K; i += every) {
    const p = tr.P[i], up = tr.UP[i]; if (up.y < 0.6) continue;
    const sx = side ? tr.SDF[i].x * side : 0, sz = side ? tr.SDF[i].z * side : 0, top = side ? p.y + 0.3 : p.y - 0.08; if (top < 0.6) continue;
    let ok = true; for (let j = 0; j < tr.K; j += 2) { const q = tr.P[j]; if (q.y < top - 0.3 && Math.hypot(q.x - p.x - sx, q.z - p.z - sz) < 0.45) { ok = false; break; } }
    if (!ok) continue;
    b.cyl(rad, rad * 1.25, top, col, p.x + sx, top / 2, p.z + sz, { seg: 6 });
    if (side) beamInto(b, p.x + sx, top, p.z + sz, p.x, p.y + 0.22, p.z, rad * 1.6, rad * 1.6, col);
  }
}
// A train on such a track; like trackRide, but the cars follow the track's own up. o.advance: optional physics of its own.
function trackRideF(o) {
  const g = new T.Group(), b = new Builder(), tr = trackFrames(makeTrack(o.pts, o.K || 420));
  o.base(b, tr); g.add(b.mesh());
  const cb = new Builder(); o.car(cb); const car0 = cb.mesh(), cars = [], seats = [];
  for (let i = 0; i < o.cars; i++) { const c = i ? car0.clone() : car0; g.add(c); cars.push(c); for (const p of o.seats) { const s = seatAt(c, p[0], p[1], p[2], p[3] || 0); if (o.pose) s.userData.pose = o.pose; seats.push(s); } }
  const st = { s: 0, v: 0, hold: 0 }; let running = false, fin = false;
  const lift = o.lift === undefined ? 0.09 : o.lift, adv = o.advance || coasterAdvance;
  const pose = () => { for (let i = 0; i < cars.length; i++) onTrackF(cars[i], tr, (CO.home + st.s - i * o.gap) / tr.len, lift); };
  pose();
  return { group: g, seats, tr, start() { st.s = 0; st.v = 0; st.hold = 0; running = true; fin = false; }, done() { return fin; }, update(dt) {
    if (!running) return;
    if (adv(st, dt, tr.curve, tr.len)) { st.s = 0; running = false; fin = true; }
    pose();
  } };
}
// physics with other numbers: faster on the big drops, and optionally a stop above the drop (vertical coaster)
function advanceWith(P) {
  return (st, dt, curve, len) => {
    if (P.holdPt !== undefined && P.holdAt === undefined) { const lens = curve.getLengths(); P.holdAt = lens[Math.round(P.holdPt / P.n * (lens.length - 1))] - CO.home - 0.25; }
    if (P.holdAt !== undefined && st.s > P.holdAt && st.hold < P.hold) { st.hold += dt; st.v = 0; return false; }
    curve.getTangentAt(((CO.home + st.s) / len) % 1, _tt);
    st.v += (-P.g * _tt.y - CO.fric * st.v) * dt;
    st.v = clamp(st.v, st.s < 1 ? 0.6 + st.s * 0.8 : P.chain, P.max);
    const left = len - st.s; if (left < CO.brake) st.v = Math.min(st.v, 0.8 + 6 * left / CO.brake);
    st.s += st.v * dt; return st.s >= len;
  };
}
// a station at the front: platform, posts and a striped roof over the track
function stationInto(b, x0, x1, z, c1, c2, y) {
  y = y || 0; const w = x1 - x0, cx = (x0 + x1) / 2;
  b.box(w, 0.36 + y, 0.36, K.stone, cx, (0.36 + y) / 2, z + 0.42);
  for (const x of [x0 + 0.1, cx, x1 - 0.1]) b.cyl(0.035, 0.035, 1.5, K.paper, x, y + 0.75 + 0.18, z + 0.58, { seg: 6 });
  const n = Math.max(4, Math.round(w / 0.45)); for (let i = 0; i < n; i++) b.box(w / n, 0.05, 1.05, i % 2 ? c2 : c1, x0 + (i + 0.5) * w / n, y + 1.72, z + 0.05, { rx: 0.12 });
  for (let i = 0; i < n * 2; i++) b.sph(0.035, K.bulb, x0 + (i + 0.5) * w / (n * 2), y + 1.62, z + 0.6, { glow: true, seg: 5, seg2: 4 });
}
// a car of a steel coaster: a body, two rows, lap bars
const coasterCar = (c, col, trim, w) => {
  w = w || 0.32;
  c.box(w, 0.12, 0.42, col, 0, 0.07, 0); c.box(w + 0.015, 0.03, 0.4, trim, 0, 0.13, 0); c.box(w - 0.02, 0.13, 0.05, col, 0, 0.18, 0.2);
  for (const z of [-0.19, 0.0]) c.box(w - 0.04, 0.15, 0.04, 0x2b2b33, 0, 0.2, z);
  for (const z of [0.13, -0.06]) c.box(w - 0.06, 0.022, 0.022, 0xc0c6d0, 0, 0.26, z);
  for (const x of [-w / 2 + 0.03, w / 2 - 0.03]) for (const z of [-0.13, 0.13]) c.cyl(0.04, 0.04, 0.03, K.inkD, x, 0, z, { rz: Math.PI / 2, seg: 8 });
};
const LAY_LOOPER = [[-1.6,0.55,2.45],[0,0.55,2.45],[1.6,0.55,2.45],[2.8,0.62,2.35],[3.9,0.8,1.85],[4.45,1.3,0.9],[4.45,2.6,-0.3],[4.4,3.9,-1.45],[4.1,4.5,-2.3],[3.3,4.35,-2.65],[2.5,2.4,-2.6],[1.75,0.75,-2.45],[0.19,0.83,-2.4],[-0.15,1.31,-2.34],[-0.15,1.89,-2.29],[0.19,2.37,-2.23],[0.75,2.55,-2.17],[1.31,2.37,-2.12],[1.65,1.89,-2.06],[1.65,1.31,-2.01],[1.31,0.83,-1.96],[0.75,0.65,-1.9],[-0.5,0.68,-1.9],[-2.28,0.85,-1.96],[-2.61,1.3,-2.01],[-2.61,1.86,-2.06],[-2.28,2.31,-2.12],[-1.75,2.48,-2.17],[-1.22,2.31,-2.23],[-0.89,1.86,-2.29],[-0.89,1.3,-2.34],[-1.22,0.85,-2.4],[-1.75,0.68,-2.45],[-3.1,0.75,-2.45],[-4,1,-2],[-4.5,1.15,-1.2],[-4.4,1.15,-0.5],[-3.7,0.85,-0.05],[-3,0.68,-0.05],[-1.6,0.84,0.01],[-1.29,1.27,0.06],[-1.29,1.79,0.12],[-1.6,2.22,0.17],[-2.1,2.38,0.23],[-2.6,2.22,0.28],[-2.91,1.79,0.34],[-2.91,1.27,0.39],[-2.6,0.84,0.45],[-2.1,0.68,0.5],[-0.8,0.7,0.5],[0.77,0.85,0.45],[1.06,1.25,0.39],[1.06,1.75,0.34],[0.77,2.15,0.28],[0.3,2.3,0.23],[-0.17,2.15,0.17],[-0.46,1.75,0.12],[-0.46,1.25,0.06],[-0.17,0.85,0.01],[0.3,0.7,-0.05],[1.4,0.8,-0.05],[2.5,1.05,0.05],[3.25,1.2,0.75],[2.7,1.25,1.35],[1,1.05,1.4],[-1,1,1.4],[-2.8,0.95,1.45],[-3.6,0.75,2],[-2.7,0.58,2.45]];
const LAY_HYPER = [[2,0.55,3],[0,0.55,3],[-2,0.55,3],[-3.6,0.65,2.8],[-5.1,0.85,1.8],[-5.5,1.15,0.2],[-5.3,1.6,-1.6],[-4.4,2.2,-2.95],[-3,3.6,-3.05],[0,6.6,-3.05],[3,9.6,-3.05],[4.4,11,-3],[5.3,11.45,-2.5],[5.6,11.35,-1.85],[5.6,9,-1.45],[5.6,4.6,-1.05],[5.6,1.4,-0.55],[5.55,0.7,0.25],[5.2,1.1,1.3],[4.3,2.2,1.9],[2.8,5.6,1.85],[1.4,6.8,1.75],[0,5.4,1.65],[-1.4,1.6,1.55],[-2.6,0.75,1.45],[-3.6,2.2,1.2],[-4.2,3.4,0.3],[-3.9,3.6,-0.75],[-3,3,-1.2],[-1.6,1,-1.25],[0,3.4,-1.25],[1.6,0.9,-1.2],[2.8,1.6,-0.8],[3.5,2.2,0],[3.1,1.9,0.75],[2.5,0.9,0.75],[3.4,0.62,2],[3.2,0.56,2.85]];
const LAY_VERTICAL = [[-1.5,0.55,2],[0,0.55,2],[1.5,0.55,2],[2.7,0.65,1.85],[3.5,0.9,1.1],[3.55,1.6,0.1],[3.45,3.6,-0.9],[3.2,6.6,-1.75],[2.75,7.35,-1.95],[2.2,7.4,-1.95],[1.75,7,-1.95],[1.62,5,-1.95],[1.6,2,-1.95],[1.45,0.85,-1.9],[0.9,0.62,-1.85],[-0.59,0.81,-1.79],[-0.95,1.31,-1.74],[-0.95,1.93,-1.69],[-0.59,2.43,-1.63],[0,2.62,-1.57],[0.59,2.43,-1.52],[0.95,1.93,-1.47],[0.95,1.31,-1.41],[0.59,0.81,-1.35],[0,0.62,-1.3],[-1.2,0.7,-1.3],[-2.4,2.4,-1.3],[-3.1,2.6,-0.95],[-3.55,1.9,-0.2],[-3.4,1.2,0.6],[-2.7,0.75,1.3],[-3.3,0.7,1.75],[-2.6,0.58,2]];
const LAY_INVERTED = [[-1.6,2.6,2.4],[0,2.6,2.4],[1.6,2.6,2.4],[2.9,2.7,2.2],[3.9,2.9,1.4],[4.1,3.4,0.2],[4.05,5,-0.9],[3.8,6,-1.85],[3.1,6.25,-2.45],[2.2,5.8,-2.55],[1.2,3.2,-2.5],[0.3,2.35,-2.4],[-1.37,2.55,-2.35],[-1.75,3.08,-2.29],[-1.75,3.72,-2.23],[-1.37,4.25,-2.18],[-0.75,4.45,-2.12],[-0.13,4.25,-2.07],[0.25,3.72,-2.02],[0.25,3.08,-1.96],[-0.13,2.55,-1.91],[-0.75,2.35,-1.85],[-2,2.45,-1.85],[-3.2,3,-1.6],[-3.9,3.4,-0.7],[-3.7,3.2,0.3],[-2.9,2.8,0.55],[-2,3.1,0.2],[-1.3,3.5,-0.4],[-0.3,3.6,-0.6],[0.7,3.3,-0.35],[1.6,2.95,0.3],[2.2,2.8,1.1],[1.6,2.7,1.6],[-1,2.75,1.55],[-3,2.75,1.6],[-3.6,2.65,2.15],[-2.7,2.6,2.4]];
const LAY_MOUSE = [[-1.2,0.55,2.1],[0,0.55,2.1],[1.2,0.55,2.1],[2.4,0.62,2],[3,0.9,1.3],[3,2,0.2],[3,3.3,-0.9],[2.8,3.55,-1.8],[2.2,3.55,-2.05],[1.4,3.5,-2.05],[-2.3,3.45,-2.05],[-2.9,3.4,-1.75],[-2.4,3.35,-1.4],[-1.6,2.7,-1.4],[1.6,2.6,-1.4],[2.25,2.55,-1.1],[1.8,2.5,-0.75],[1,1.9,-0.75],[-1.6,1.85,-0.75],[-2.3,1.8,-0.45],[-1.85,1.75,-0.1],[-1,1.3,-0.1],[1.2,1.2,-0.1],[1.9,1.1,0.4],[1.5,0.95,0.95],[0.4,0.85,1.05],[-1.3,0.8,1.1],[-2.3,0.75,1.3],[-2.4,0.62,1.9],[-1.8,0.56,2.1]];
const LAY_ALPINE = [[-2,0.5,2.1],[-0.8,0.5,2.1],[0.4,0.55,2],[1.2,0.8,1.4],[1.45,1.4,0.6],[1.6,2.2,-0.3],[1.75,2.7,-1.05],[2.4,2.8,-1.6],[3.2,2.6,-1.85],[3.6,2.35,-1.2],[3.3,2.15,-0.4],[3.6,1.95,0.5],[3.35,1.75,1.4],[2.6,1.6,1.85],[2,1.55,1.3],[2.7,1.4,0.6],[2.7,1.25,-0.2],[2.2,1.15,-0.6],[1,1.25,-1.3],[0,1.35,-1.75],[-1.2,1.2,-1.85],[-2.3,1.05,-1.6],[-3.2,0.95,-1],[-3.6,0.85,-0.1],[-3.2,0.75,0.6],[-2.4,0.7,0.72],[-1.6,0.85,0.3],[-0.9,0.95,-0.4],[-0.4,0.8,0.5],[-1.1,0.65,1.3],[-2.3,0.6,1.55],[-3.4,0.55,1.75],[-3,0.5,2.1]];
/* Looping-Achterbahn: four vertical loops, two on the way out and two on the way back */
function mLooper() {
  return trackRideF({ pts: LAY_LOOPER, K: 520, cars: 4, gap: 0.47, seats: [[-0.07, 0.11, 0.09], [0.07, 0.11, 0.09], [-0.07, 0.11, -0.1], [0.07, 0.11, -0.1]],
    base(b, tr) {
      plate(b, 10, 6, LAWN);
      railIntoF(b, tr, 0.1, 0, 0.022, K.red); railIntoF(b, tr, -0.1, 0, 0.022, K.red); railIntoF(b, tr, 0, -0.09, 0.04, K.yel, 6); tiesIntoF(b, tr, 3, 0.22, K.inkD, -0.04);
      supportsIntoF(b, tr, 7, K.yel, 0.04);
      stationInto(b, -1.8, 1.8, 2.45, K.red, K.paper);
    },
    car(c) { coasterCar(c, K.blue, K.yel); } });
}
/* Mega-Achterbahn: the highest and steepest of the island: 57 m up, 86 degrees down, two big hills */
function mHyper() {
  return trackRideF({ pts: LAY_HYPER, K: 640, cars: 5, gap: 0.47, seats: [[-0.07, 0.11, 0.09], [0.07, 0.11, 0.09], [-0.07, 0.11, -0.1], [0.07, 0.11, -0.1]],
    advance: advanceWith({ g: 4.6, chain: 1.35, max: 9.5 }),
    base(b, tr) {
      plate(b, 12, 7, LAWN);
      railIntoF(b, tr, 0.1, 0, 0.024, 0xffffff); railIntoF(b, tr, -0.1, 0, 0.024, 0xffffff); railIntoF(b, tr, 0, -0.1, 0.05, K.ora, 6); tiesIntoF(b, tr, 3, 0.24, K.inkD, -0.045);
      supportsIntoF(b, tr, 6, K.ora, 0.055);
      // the lift is carried by a lattice of crossed struts
      for (let i = 0; i < tr.K; i += 14) { const p = tr.P[i]; if (p.y < 3 || tr.P[i].z > -2.5) continue; for (const s of [-1, 1]) beamInto(b, p.x - 0.7, 0, p.z + s * 0.35, p.x + 0.7, p.y - 0.2, p.z + s * 0.35, 0.03, 0.03, 0xd9d9d9); }
      stationInto(b, -2.2, 2.2, 3.0, K.ora, K.paper);
    },
    car(c) { coasterCar(c, 0xff4f64, 0xffffff); c.box(0.32, 0.05, 0.05, K.yel, 0, 0.29, 0.21); } });
}
/* Vertikalachterbahn: up to 37 m, a stop right over the edge, then straight down, a loop and a hill */
function mVertical() {
  const pts = LAY_VERTICAL;
  return trackRideF({ pts, K: 480, cars: 2, gap: 0.5, seats: [[-0.16, 0.11, 0.07], [0, 0.11, 0.07], [0.16, 0.11, 0.07], [-0.16, 0.11, -0.12], [0, 0.11, -0.12], [0.16, 0.11, -0.12]],
    advance: advanceWith({ g: 4.6, chain: 1.3, max: 8.5, holdPt: 9, n: pts.length, hold: 2.6 }),   // a stop right over the edge
    base(b, tr) {
      plate(b, 8, 5, LAWN);
      railIntoF(b, tr, 0.12, 0, 0.024, K.inkD); railIntoF(b, tr, -0.12, 0, 0.024, K.inkD); railIntoF(b, tr, 0, -0.1, 0.045, K.mint, 6); tiesIntoF(b, tr, 3, 0.28, K.paper, -0.045);
      supportsIntoF(b, tr, 7, K.paper, 0.05);
      for (const z of [-2.25, -1.65]) b.cyl(0.08, 0.1, 7.3, K.mint, 1.6, 3.65, z, { seg: 8 }); b.box(0.2, 0.2, 0.8, K.mint, 1.6, 7.35, -1.95);
      stationInto(b, -1.8, 1.8, 2.0, K.mint, K.ink);
    },
    car(c) { coasterCar(c, 0x232861, K.mint, 0.52); } });
}
/* Hängeachterbahn: the train hangs under the track, high on posts; a loop and a helix */
function mInverted() {
  return trackRideF({ pts: LAY_INVERTED, K: 480, cars: 4, gap: 0.5, lift: -0.48, seats: [[-0.08, -0.2, 0.08], [0.08, -0.2, 0.08], [-0.08, -0.2, -0.1], [0.08, -0.2, -0.1]],
    base(b, tr) {
      plate(b, 9, 6, LAWN);
      railIntoF(b, tr, 0.1, 0, 0.024, K.blue); railIntoF(b, tr, -0.1, 0, 0.024, K.blue); railIntoF(b, tr, 0, 0.1, 0.045, 0x2b2b33, 6); tiesIntoF(b, tr, 3, 0.22, K.inkD, 0.05);
      supportsIntoF(b, tr, 8, K.blue, 0.05, 0.5);
      // the station stands high: stairs up to a platform under the track
      b.box(3.8, 1.55, 0.6, K.stone, 0, 0.78, 2.95); b.box(3.8, 0.06, 0.8, K.paper, 0, 1.58, 2.85);
      for (let i = 0; i < 8; i++) b.box(0.5, 0.06, 0.2, K.stoneD, 2.3, 0.2 + i * 0.19, 3.3 - i * 0.12);
      for (const x of [-1.8, 0, 1.8]) b.cyl(0.05, 0.05, 1.7, K.paper, x, 2.45, 3.1, { seg: 6 }); for (let i = 0; i < 8; i++) b.box(0.48, 0.05, 1.0, i % 2 ? K.paper : K.blue, -1.7 + i * 0.48, 3.3, 2.5, { rx: 0.1 });
    },
    car(c) {
      c.box(0.08, 0.3, 0.08, 0x2b2b33, 0, -0.02, 0); c.box(0.36, 0.06, 0.4, 0x2b2b33, 0, 0.12, 0);
      c.box(0.34, 0.08, 0.4, K.yel, 0, -0.28, 0); for (const z of [-0.1, 0.08]) c.box(0.3, 0.2, 0.04, K.blue, 0, -0.14, z - 0.08);
      for (const z of [0.12, -0.06]) c.box(0.28, 0.022, 0.022, 0xc0c6d0, 0, -0.08, z);
    } });
}
/* Wilde Maus: small cars on sharp, flat hairpins, with little drops in between */
function mMouse() {
  return trackRide({ pts: LAY_MOUSE, K: 420, cars: 2, gap: 0.62, seats: [[-0.07, 0.11, 0.09], [0.07, 0.11, 0.09], [-0.07, 0.11, -0.1], [0.07, 0.11, -0.1]],
    base(b, tr) {
      plate(b, 7, 5, LAWN);
      railInto(b, tr, 0.11, 0, 0.02, 0xc0c6d0); railInto(b, tr, -0.11, 0, 0.02, 0xc0c6d0); railInto(b, tr, 0, -0.07, 0.035, K.yel, 6);
      for (let i = 0; i < tr.K; i += 3) { const p = tr.P[i], t = tr.TG[i]; b.box(0.26, 0.022, 0.035, K.inkD, p.x, p.y - 0.035, p.z, { ry: Math.atan2(t.x, t.z) }); }
      supportsInto(b, tr, 6, K.yel, 0.03);
      stationInto(b, -1.5, 1.5, 2.1, K.yel, K.ink);
    },
    car(c) { c.box(0.34, 0.16, 0.5, 0xb9bdd0, 0, 0.09, 0); c.box(0.3, 0.2, 0.05, 0xb9bdd0, 0, 0.2, -0.23); c.sph(0.07, 0xb9bdd0, -0.12, 0.28, 0.2, { seg: 8, seg2: 5 }); c.sph(0.07, 0xb9bdd0, 0.12, 0.28, 0.2, { seg: 8, seg2: 5 }); c.sph(0.04, 0xff8fc7, 0, 0.12, 0.27, { seg: 6, seg2: 4 }); for (const x of [-0.05, 0.05]) c.sph(0.022, 0x1b1530, x, 0.17, 0.26, { seg: 5, seg2: 4 }); c.cyl(0.012, 0.004, 0.4, 0xb9bdd0, 0, 0.12, -0.42, { rx: 1.3, seg: 4 }); for (const z of [0.12, -0.07]) c.box(0.28, 0.022, 0.022, 0xc0c6d0, 0, 0.25, z); } });
}
/* Rodelbahn: up the hill on a towed sledge, then down on a single rail that winds round the hill */
function mAlpine() {
  return trackRide({ pts: LAY_ALPINE, K: 420, cars: 4, gap: 0.62, seats: [[0, 0.1, 0.07], [0, 0.1, -0.13]], lift: 0.06,
    base(b, tr) {
      plate(b, 8, 5, LAWN);
      b.sph(1, 0x6fbf5a, 2.4, -0.4, -0.3, { sx: 1.9, sy: 2.7, sz: 1.9, seg: 20, seg2: 12 });
      railInto(b, tr, 0, -0.02, 0.035, 0xc0c6d0, 6); railInto(b, tr, 0.07, -0.02, 0.012, K.inkD); railInto(b, tr, -0.07, -0.02, 0.012, K.inkD);
      supportsInto(b, tr, 7, 0xc79a5e, 0.025);
      for (const [x, z] of [[-2.6, -0.4], [0.6, 0.4], [-0.5, -1.0], [3.2, 0.9]]) addPine(b, x, z, 0.7);
      stationInto(b, -2.4, 0.6, 2.1, K.red, K.paper);
    },
    car(c) { c.box(0.2, 0.06, 0.46, K.red, 0, 0.04, 0); c.box(0.2, 0.16, 0.04, K.red, 0, 0.12, -0.22); c.box(0.18, 0.12, 0.04, K.red, 0, 0.1, -0.02); c.box(0.03, 0.03, 0.16, 0x2b2b33, 0.08, 0.14, 0.18); c.box(0.03, 0.03, 0.16, 0x2b2b33, -0.08, 0.14, 0.18); } });
}
