/* ----- new rides without a track of their own ----- */
// a stand-in for a ride that has no ride object yet (the tray thumbnails, the ghost while building)
const RIDE0 = { state: 'idle', runT: 0, animT: 0, spin: 0, def: { dur: 16 } };
// where a seat sits on a ring, looking out (out = 1) or in (out = -1)
function ringSeat(parent, a, r, y, out) { return seatAt(parent, Math.cos(a) * r, y, Math.sin(a) * r, out > 0 ? Math.PI / 2 - a : -Math.PI / 2 - a); }

/* Sessellift: a cable loop up a hill, double chairs that hang level */
function mChairlift() {
  const g = new T.Group(), b = new Builder();
  const pts = [[-3.3, 1.2, 0.32], [-2.4, 1.35, 0.32], [-0.6, 1.95, 0.32], [1.4, 2.55, 0.32], [3.0, 2.8, 0.3], [3.42, 2.8, 0], [3.0, 2.8, -0.3], [1.4, 2.55, -0.32], [-0.6, 1.95, -0.32], [-2.4, 1.35, -0.32], [-3.3, 1.2, -0.3], [-3.62, 1.2, 0]];
  const tr = makeTrack(pts, 200);
  plate(b, 8, 2, LAWN);
  b.sph(1, 0x6fbf5a, 2.5, -0.2, 0, { sx: 1.9, sy: 1.75, sz: 0.95, seg: 18, seg2: 10 });   // the hill at the top
  railInto(b, tr, 0, 0, 0.014, K.inkD, 4);
  b.box(1.2, 0.45, 1.5, K.stone, -3.2, 0.25, 0); for (const z of [-0.7, 0.7]) for (const x of [-3.7, -2.7]) b.cyl(0.04, 0.04, 1.3, K.paper, x, 1.15, z, { seg: 6 });
  b.box(1.3, 0.08, 1.6, K.blue, -3.2, 1.84, 0); b.cyl(0.36, 0.36, 0.05, K.yel, -3.3, 1.26, 0, { seg: 14 });
  b.box(1.0, 0.3, 1.3, K.stone, 3.15, 1.55, 0); for (const z of [-0.6, 0.6]) b.cyl(0.04, 0.04, 1.1, K.paper, 3.15, 2.2, z, { seg: 6 }); b.box(1.1, 0.07, 1.4, K.blue, 3.15, 3.2, 0); b.cyl(0.32, 0.32, 0.05, K.yel, 3.2, 2.85, 0, { seg: 14 });
  for (const [x, h] of [[-1.3, 1.75], [0.6, 2.3]]) { b.cyl(0.06, 0.1, h, K.stone, x, h / 2, 0, { seg: 8 }); b.box(0.08, 0.06, 0.8, K.stone, x, h + 0.04, 0); }
  addPine(b, 2.0, 0.75, 0.6); addPine(b, 1.2, -0.75, 0.55); addTree(b, -0.4, 0.75, 0.6);
  g.add(b.mesh());
  const c = circuit(g, { tr, n: 8, speed: 0.75, level: true, seats: [[-0.1, -0.52, 0.03], [0.1, -0.52, 0.03]], veh(v) {
    v.box(0.025, 0.42, 0.025, K.inkD, 0, -0.2, 0); v.box(0.025, 0.025, 0.28, K.inkD, 0, -0.4, -0.12);
    v.box(0.38, 0.04, 0.2, K.red, 0, -0.56, 0.03); v.box(0.38, 0.2, 0.035, K.red, 0, -0.45, -0.07); v.box(0.4, 0.02, 0.02, K.inkD, 0, -0.38, 0.17);
  } });
  return { group: g, seats: c.seats, update(dt, r) { if (r.spin > 0.01) c.step(dt, r.spin); } };
}
/* Break Dance: a tilted turntable; on it four crosses that turn the other way; on them cars that swing freely */
function mBreakDance() {
  const g = new T.Group(), b = new Builder();
  plate(b, 4, 4, 0x2a2350);
  b.box(3.7, 1.9, 0.14, K.vio, 0, 0.95, -1.82); b.box(3.4, 1.55, 0.15, 0x2a2350, 0, 1.0, -1.81);
  for (let i = 0; i < 14; i++) b.sph(0.045, i % 2 ? K.bulb : 0xff6bd6, -1.7 + i * 0.26, 1.88, -1.72, { glow: true, seg: 5, seg2: 4 });
  for (let i = 0; i < 5; i++) b.box(0.5, 0.08, 0.02, [K.yel, K.mint, K.pink, K.ora, K.blue][i], -1.2 + i * 0.6, 1.0 + (i % 2) * 0.35, -1.72, { rz: (i - 2) * 0.25, glow: true });
  g.add(b.mesh());
  const tilt = new T.Group(); tilt.position.y = 0.22; tilt.rotation.x = 0.13; g.add(tilt);
  const base = new T.Group(); tilt.add(base);
  const bb = new Builder(); bb.cyl(1.7, 1.75, 0.12, 0xffd23f, 0, 0, 0, { seg: 28 }); bb.cyl(1.4, 1.4, 0.13, 0xff4f64, 0, 0, 0, { seg: 28 }); bb.cyl(0.32, 0.36, 0.5, K.paper, 0, 0.25, 0, { seg: 12 });
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU; bb.box(1.1, 0.08, 0.14, K.paper, Math.cos(a) * 0.6, 0.12, Math.sin(a) * 0.6, { ry: -a }); }
  base.add(bb.mesh());
  const seats = [], crosses = [], cars = [], cols = [K.mint, K.pink, K.yel, K.blue];
  for (let i = 0; i < 4; i++) {
    const a = i / 4 * TAU, cr = new T.Group(); cr.position.set(Math.cos(a) * 1.1, 0.12, Math.sin(a) * 1.1); base.add(cr); crosses.push(cr);
    const cb = new Builder(); cb.cyl(0.08, 0.1, 0.2, K.inkD, 0, 0.1, 0, { seg: 8 }); for (let k = 0; k < 4; k++) cb.box(0.9, 0.05, 0.08, K.inkD, 0, 0.12, 0, { ry: k * Math.PI / 4 }); cr.add(cb.mesh());
    for (let k = 0; k < 4; k++) {
      const ka = k / 4 * TAU, car = new T.Group(); car.position.set(Math.cos(ka) * 0.44, 0.14, Math.sin(ka) * 0.44); cr.add(car); cars.push({ car, ph: rnd(TAU) });
      const vb = new Builder(); vb.cyl(0.2, 0.17, 0.16, cols[i], 0, 0.08, 0, { seg: 12 }); vb.box(0.34, 0.22, 0.05, cols[i], 0, 0.2, -0.15); vb.box(0.3, 0.03, 0.03, K.paper, 0, 0.27, 0.12); car.add(vb.mesh());
      seats.push(seatAt(car, 0, 0.12, 0, 0));
    }
  }
  return { group: g, seats, update(dt, r) {
    if (r.spin < 0.01) return;
    base.rotation.y += dt * 0.9 * r.spin;
    for (const cr of crosses) cr.rotation.y -= dt * 2.3 * r.spin;
    for (const c of cars) c.car.rotation.y = Math.sin(r.animT * 1.7 + c.ph) * 2.2;
  } };
}
/* Teufelsrad: everybody sits on a spinning disc; the further out, the sooner they slide off against the padded wall */
function mDevilWheel() {
  const g = new T.Group(), b = new Builder();
  plate(b, 3, 3, K.stoneD);
  b.add(new T.CylinderGeometry(1.42, 1.42, 0.5, 28, 1, true), K.red, 0, 0.3, 0); b.add(new T.CylinderGeometry(1.36, 1.36, 0.46, 28, 1, true), 0xff8fa0, 0, 0.3, 0, { sx: 1, sz: 1 });
  b.tor(1.4, 0.06, K.yel, 0, 0.56, 0, { rx: Math.PI / 2, seg: 28, rs: 5 });
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; b.cyl(0.03, 0.03, 0.9, K.paper, Math.cos(a) * 1.46, 0.45, Math.sin(a) * 1.46, { seg: 4 }); b.sph(0.04, K.bulb, Math.cos(a) * 1.46, 0.92, Math.sin(a) * 1.46, { glow: true, seg: 5, seg2: 4 }); }
  b.box(0.8, 0.5, 0.1, K.inkD, 0, 1.3, -1.45); b.box(0.7, 0.36, 0.11, K.red, 0, 1.3, -1.44);
  g.add(b.mesh());
  const disc = new T.Group(); disc.position.y = 0.12; g.add(disc);
  const db = new Builder(); db.cyl(1.2, 1.2, 0.08, K.yel, 0, 0, 0, { seg: 32 }); for (let i = 0; i < 4; i++) db.tor(0.25 + i * 0.25, 0.02, i % 2 ? K.red : K.paper, 0, 0.045, 0, { rx: Math.PI / 2, seg: 28, rs: 3 }); db.cyl(0.12, 0.12, 0.1, K.red, 0, 0.05, 0, { seg: 12 });
  disc.add(db.mesh());
  const seats = [], st = [];
  for (let i = 0; i < 10; i++) { const s = new T.Object3D(); g.add(s); seats.push(s); st.push({ a: i / 10 * TAU + rnd(-0.2, 0.2), r0: rnd(0.2, 0.6), delay: rnd(0, 6) * (1 - i / 14) }); }
  const place = (t, spin, ang) => {
    for (let i = 0; i < seats.length; i++) {
      const q = st[i], r = Math.min(1.24, q.r0 + Math.max(0, t - 3 - q.delay) * 0.16 * spin), off = r >= 1.24, a = q.a + (off ? q.offA || ang : ang);
      if (off && q.offA === undefined) q.offA = ang;
      seats[i].position.set(Math.cos(a) * r, 0.16, Math.sin(a) * r); seats[i].rotation.set(0, Math.PI / 2 - a, off ? 0.25 : 0);
    }
  };
  let ang = 0;
  return { group: g, seats, update(dt, r) {
    if (r.state !== 'run') { for (const q of st) q.offA = undefined; ang = 0; place(0, 0, 0); return; }
    ang += dt * 2.6 * r.spin; disc.rotation.y = -ang; place(r.runT, r.spin, ang);
  } };
}
/* Wellenrutschbahn: up the tower, then four lanes of waves down to the front */
function mWaveSlide() {
  const g = new T.Group(), b = new Builder(), TOPZ = -2.0, H = 2.55, cols = [K.yel, K.red, K.blue, K.mint];
  plate(b, 3, 5, LAWN);
  b.box(2.8, 0.12, 0.7, K.stone, 0, H, TOPZ); for (const x of [-1.35, 1.35]) for (const z of [TOPZ - 0.3, TOPZ + 0.3]) b.cyl(0.05, 0.05, H, K.paper, x, H / 2, z, { seg: 6 });
  b.box(2.8, 0.5, 0.06, K.red, 0, H + 0.3, TOPZ - 0.34); b.box(1.6, 0.3, 0.07, K.yel, 0, H + 0.62, TOPZ - 0.34);
  for (let i = 0; i < 10; i++) b.box(0.5, 0.05, 0.22, K.woodD, 1.55, 0.15 + i * 0.24, TOPZ + 0.7 - i * 0.17, { rx: 0.6 });
  const yOf = (z) => { const u = (z - TOPZ) / (2.3 - TOPZ); return lerp(H, 0.15, u) + Math.sin(u * Math.PI * 4) * 0.16 * (1 - u * 0.6); };
  for (let l = 0; l < 4; l++) {
    const x = -1.05 + l * 0.7;
    for (let k = 0; k < 40; k++) {
      const z0 = TOPZ + 0.35 + k * (2.3 - TOPZ - 0.35) / 40, z1 = z0 + (2.3 - TOPZ - 0.35) / 40, y0 = yOf(z0), y1 = yOf(z1);
      b.box(0.56, 0.04, Math.hypot(z1 - z0, y1 - y0) + 0.01, cols[l], x, (y0 + y1) / 2, (z0 + z1) / 2, { rx: -Math.atan2(y1 - y0, z1 - z0) });
      if (k % 8 === 0) b.cyl(0.03, 0.03, (y0 + y1) / 2, K.paper, x, (y0 + y1) / 4, (z0 + z1) / 2, { seg: 4 });
    }
    for (const sx of [-0.3, 0.3]) for (let k = 0; k < 40; k += 4) { const z = TOPZ + 0.4 + k * 0.1; b.box(0.03, 0.08, 0.42, 0xffffff, x + sx, yOf(z) + 0.05, z, { rx: -Math.atan2(yOf(z + 0.1) - yOf(z), 0.1) }); }
  }
  g.add(b.mesh());
  const seats = []; for (let i = 0; i < 8; i++) { const s = new T.Object3D(); g.add(s); seats.push(s); }
  const place = (t) => {
    for (let i = 0; i < 8; i++) {
      const s = seats[i], l = i % 4, x = -1.05 + l * 0.7, t0 = 4 + (i >> 2) * 5 + l * 0.6, u = clamp((t - t0) / 2.6, 0, 1);
      if (t < t0) { s.position.set(x, H + 0.06, TOPZ + (i >> 2) * 0.25 - 0.1); s.rotation.set(0, 0, 0); s.userData.pose = 'stand'; }
      else if (u < 1) { const z = lerp(TOPZ + 0.35, 2.3, u * u * (1.4 - 0.4 * u)), dz = 0.05; s.position.set(x, yOf(z) + 0.2, z); s.rotation.set(-Math.atan2(yOf(z + dz) - yOf(z), dz), 0, 0); s.userData.pose = ''; }
      else { s.position.set(x + (i >> 2) * 0.25 - 0.12, 0, 2.15); s.rotation.set(0, Math.PI, 0); s.userData.pose = 'stand'; }
    }
  };
  place(0);
  return { group: g, seats, update(dt, r) { place(r.state === 'run' ? r.runT : 0); } };
}
/* Boxautomat: a punching ball that flips up; the score lights up */
function mBoxer() {
  const g = new T.Group(), b = new Builder();
  b.box(0.9, 0.05, 0.9, K.stoneD, 0, 0.025, 0);
  b.box(0.5, 1.2, 0.36, K.red, 0, 0.65, -0.18); b.box(0.46, 0.36, 0.04, 0x1c1c22, 0, 1.0, 0.01);
  b.box(0.52, 0.1, 0.4, K.yel, 0, 1.3, -0.18); b.sph(0.12, K.yel, 0, 1.47, -0.2, { seg: 10, seg2: 7 }); b.box(0.36, 0.08, 0.02, 0xffffff, 0, 1.47, -0.08, { glow: true });
  for (const x of [-0.28, 0.28]) b.box(0.05, 1.2, 0.05, K.paper, x, 0.62, 0.02);
  b.box(0.3, 0.18, 0.12, 0x2b2b33, 0, 0.62, 0.05); b.box(0.12, 0.08, 0.05, K.yel, 0.13, 0.42, 0.06);
  g.add(b.mesh());
  const arm = new T.Group(); arm.position.set(0, 0.72, 0.12); g.add(arm);
  const ab = new Builder(); ab.box(0.04, 0.04, 0.2, 0x8a8fa8, 0, 0, 0.1); ab.sph(0.1, K.red, 0, 0, 0.24, { seg: 12, seg2: 9 }); arm.add(ab.mesh());
  const segs = []; for (let i = 0; i < 6; i++) { const m = new T.Mesh(new T.BoxGeometry(0.05, 0.22, 0.01), new T.MeshBasicMaterial({ color: [0x55c26a, 0x9fd84a, 0xffd23f, 0xffa23f, 0xff6b3d, 0xff3d5a][i] })); m.position.set(-0.15 + i * 0.06, 1.0, 0.035); m.visible = false; g.add(m); segs.push(m); }
  let hit = 0, score = 0;
  return { group: g, seats: [], play(v) { hit = 1.2; score = v; }, update(dt) {
    hit = Math.max(0, hit - dt); arm.rotation.x = hit > 0.9 ? -1.4 * (hit - 0.9) / 0.3 : hit > 0 ? 0.6 * Math.sin((0.9 - hit) * 8) * hit : 0;
    const n = hit > 0 ? Math.ceil(score * 6 * Math.min(1, (1.2 - hit) * 3)) : 0; for (let i = 0; i < 6; i++) segs[i].visible = i < n;
  } };
}
/* Bull Riding: a mechanical bull in an inflatable ring; it bucks, and in the end it throws its rider onto the mat */
function mBull() {
  const g = new T.Group(), b = new Builder();
  b.cyl(0.95, 0.95, 0.12, K.blue, 0, 0.06, 0, { seg: 24 }); b.tor(0.92, 0.12, K.red, 0, 0.18, 0, { rx: Math.PI / 2, seg: 24, rs: 8 });
  b.cyl(0.08, 0.12, 0.42, 0x2b2b33, 0, 0.3, 0, { seg: 8 });
  g.add(b.mesh());
  const bull = new T.Group(); bull.position.y = 0.52; g.add(bull);
  const bb = new Builder(), C = 0x5a3a22;
  bb.sph(1, C, 0, 0.05, 0, { sx: 0.2, sy: 0.18, sz: 0.36, seg: 14, seg2: 10 }); bb.sph(0.13, C, 0, 0.12, 0.36, { seg: 10, seg2: 8 }); bb.sph(0.07, 0xd9b38c, 0, 0.08, 0.47, { seg: 8, seg2: 6 });
  for (const x of [-1, 1]) { bb.cone(0.03, 0.18, 0xfff6dc, x * 0.14, 0.24, 0.36, { rz: -x * 1.0, seg: 6 }); bb.sph(0.02, 0x1c1c22, x * 0.07, 0.16, 0.46, { seg: 5, seg2: 4 }); }
  bb.box(0.24, 0.05, 0.22, K.red, 0, 0.21, -0.02); bb.cyl(0.015, 0.015, 0.14, 0x2b2b33, 0, 0.3, 0.1, { seg: 5 });
  for (const [x, z] of [[-0.12, 0.22], [0.12, 0.22], [-0.12, -0.24], [0.12, -0.24]]) bb.cyl(0.04, 0.035, 0.2, C, x, -0.15, z, { seg: 6 });
  bull.add(bb.mesh());
  const seat = seatAt(bull, 0, 0.24, -0.02); seat.userData.pose = 'straddle';
  const fall = new T.Object3D(); fall.position.set(0.55, 0.14, 0.15); fall.rotation.set(-1.4, 0.8, 0); fall.userData.pose = 'stand'; g.add(fall);
  const ride = { seats: [seat] };
  return { group: g, seats: ride.seats, update(dt, r) {
    if (r.state !== 'run') { bull.rotation.set(0, 0, 0); ride.seats[0] = seat; return; }
    const t = r.animT, k = r.spin; bull.rotation.set(Math.sin(t * 5.2) * 0.28 * k, Math.sin(t * 1.4) * 0.9 * k, Math.sin(t * 3.1) * 0.1 * k);
    const thrown = r.runT > r.def.dur - 3.2, g0 = r.riders && r.riders[0]; if (g0) g0.seat = thrown ? fall : seat;
  } };
}
/* Round Up: a wheel of standing places spins, and the arm under it lifts it almost upright */
function mRoundUp() {
  const g = new T.Group(), b = new Builder();
  plate(b, 3, 3, K.stoneD); b.cyl(0.5, 0.65, 0.35, 0x2a2350, 0, 0.18, 0, { seg: 14 }); b.box(0.3, 1.0, 0.3, K.inkD, 0, 0.7, -0.15);
  g.add(b.mesh());
  const tilt = new T.Group(); tilt.position.set(0, 1.15, 0); g.add(tilt);
  const wheel = new T.Group(); tilt.add(wheel);
  const wb = new Builder(); wb.cyl(1.32, 1.32, 0.08, K.yel, 0, -0.3, 0, { seg: 32 }); wb.add(new T.CylinderGeometry(1.36, 1.36, 0.34, 32, 1, true), K.red, 0, -0.13, 0); wb.tor(1.36, 0.04, K.paper, 0, 0.04, 0, { rx: Math.PI / 2, seg: 32, rs: 4 }); wb.tor(1.36, 0.025, K.yel, 0, 0.55, 0, { rx: Math.PI / 2, seg: 32, rs: 4 });   // a low wall and a rail at shoulder height: the riders stay in view
  wb.cyl(0.2, 0.2, 0.5, K.paper, 0, -0.05, 0, { seg: 10 });
  for (let i = 0; i < 16; i++) { const a = (i + 0.5) / 16 * TAU; wb.box(0.035, 0.86, 0.035, K.paper, Math.cos(a) * 1.34, 0.13, Math.sin(a) * 1.34); wb.sph(0.04, K.bulb, Math.cos(a) * 1.38, 0.58, Math.sin(a) * 1.38, { glow: true, seg: 5, seg2: 4 }); }
  wheel.add(wb.mesh());
  const seats = []; for (let i = 0; i < 16; i++) { const s = ringSeat(wheel, i / 16 * TAU, 1.18, -0.26, -1); s.userData.pose = 'stand'; seats.push(s); }
  let lift = 0;
  return { group: g, seats, update(dt, r) {
    const want = r.state === 'run' && r.spin > 0.9 && r.runT < r.def.dur - 3.5 ? 1.15 : 0;
    lift += clamp(want - lift, -dt * 0.45, dt * 0.45); tilt.rotation.x = -lift;
    if (r.spin > 0.01) wheel.rotation.y += dt * 2.6 * r.spin;
  } };
}
/* Irrgarten: hedges, a winding way through them and a fountain in the middle */
function mMaze() {
  const g = new T.Group(), b = new Builder(), HG = 0x3d8f45, HH = 0.55;
  plate(b, 4, 4, SANDY);
  const hedge = (x0, z0, x1, z1) => b.box(Math.abs(x1 - x0) + 0.18, HH, Math.abs(z1 - z0) + 0.18, HG, (x0 + x1) / 2, HH / 2, (z0 + z1) / 2);
  hedge(-1.85, 1.85, -0.35, 1.85); hedge(0.35, 1.85, 1.85, 1.85); hedge(-1.85, -1.85, 1.85, -1.85); hedge(-1.85, -1.85, -1.85, 1.85); hedge(1.85, -1.85, 1.85, 1.85);
  hedge(-1.85, 1.2, 0.9, 1.2); hedge(-0.9, 0.55, 1.85, 0.55); hedge(-1.85, -0.1, 0.9, -0.1); hedge(-0.9, -0.75, 1.85, -0.75);
  for (const [x, z] of [[-1.85, 1.85], [1.85, 1.85], [-1.85, -1.85], [1.85, -1.85]]) b.sph(0.16, 0x4caf50, x, HH + 0.1, z, { seg: 8, seg2: 6 });
  b.cyl(0.4, 0.45, 0.2, K.stone, 0, 0.1, -1.3, { seg: 14 }); b.cyl(0.34, 0.34, 0.05, WAT, 0, 0.18, -1.3, { seg: 14 }); b.cyl(0.05, 0.07, 0.55, K.stone, 0, 0.4, -1.3, { seg: 8 }); b.sph(0.1, 0x9fe0ff, 0, 0.72, -1.3, { seg: 8, seg2: 6 });
  b.cyl(0.015, 0.015, 1.1, K.inkD, 0.3, 0.75, -1.5, { seg: 4 }); b.box(0.24, 0.15, 0.01, K.red, 0.42, 1.22, -1.5);
  b.box(0.06, 0.9, 0.06, K.woodD, -0.38, 0.45, 2.0); b.box(0.06, 0.9, 0.06, K.woodD, 0.38, 0.45, 2.0); b.box(0.9, 0.2, 0.05, K.yel, 0, 0.95, 2.0); b.box(0.78, 0.12, 0.055, 0x3d8f45, 0, 0.95, 2.0);
  g.add(b.mesh());
  const P = [[0, 2.1], [0, 1.55], [1.4, 1.55], [1.4, 0.88], [-1.4, 0.88], [-1.4, 0.22], [1.4, 0.22], [1.4, -0.42], [-1.4, -0.42], [-1.4, -1.25], [-0.55, -1.25]];
  const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const seats = []; for (let i = 0; i < 8; i++) { const s = new T.Object3D(); g.add(s); seats.push(s); }
  const at = (d) => { let i = 1; while (i < P.length - 1 && L[i] < d) i++; const u = clamp((d - L[i - 1]) / (L[i] - L[i - 1]), 0, 1); return [lerp(P[i - 1][0], P[i][0], u), lerp(P[i - 1][1], P[i][1], u), Math.atan2(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])]; };
  const place = (t) => {
    for (let i = 0; i < 8; i++) {
      const d = clamp(t * 0.62 - i * 0.6, 0, L[L.length - 1]), q = at(d), done = d >= L[L.length - 1];
      if (done) { const a = i / 8 * TAU; seats[i].position.set(Math.cos(a) * 0.62, 0, -1.3 + Math.sin(a) * 0.5); seats[i].rotation.set(0, Math.PI / 2 - a + Math.PI, 0); seats[i].userData.pose = 'stand'; }
      else { seats[i].position.set(q[0], 0, q[1]); seats[i].rotation.set(0, q[2], 0); seats[i].userData.pose = t > 0 && d > 0 ? 'walk' : 'stand'; }
    }
  };
  place(0);
  return { group: g, seats, update(dt, r) { place(r.state === 'run' ? r.runT : 0); } };
}
/* Grosser Spielplatz: a climbing tower with a slide, swings, a seesaw, a roundabout, a sandpit */
function mPlayground() {
  const g = new T.Group(), b = new Builder();
  plate(b, 4, 4, SANDY);
  b.box(0.9, 0.06, 0.9, 0x8a5a2b, -1.1, 0.9, -1.1); for (const x of [-1.5, -0.7]) for (const z of [-1.5, -0.7]) b.cyl(0.05, 0.05, 1.6, K.red, x, 0.8, z, { seg: 6 });
  b.cone(0.65, 0.5, K.blue, -1.1, 1.85, -1.1, { seg: 4, ry: Math.PI / 4 }); for (let i = 0; i < 5; i++) b.box(0.4, 0.04, 0.05, K.yel, -1.1, 0.15 + i * 0.17, -0.62);
  const slide = []; for (let i = 0; i <= 12; i++) { const u = i / 12; slide.push(new T.Vector3(-0.55 + u * 1.2, lerp(0.92, 0.12, u) + Math.sin(u * Math.PI) * 0.05, -1.1 + u * 0.3)); }
  const sc = new T.CatmullRomCurve3(slide); b.add(new T.TubeGeometry(sc, 30, 0.13, 6, false), K.yel, 0, 0, 0, { sy: 0.5 });
  b.box(1.6, 0.06, 0.06, K.blue, 1.0, 1.25, -1.2); for (const x of [0.25, 1.75]) { b.cyl(0.04, 0.04, 1.3, K.blue, x, 0.62, -0.95, { rx: 0.25, seg: 6 }); b.cyl(0.04, 0.04, 1.3, K.blue, x, 0.62, -1.45, { rx: -0.25, seg: 6 }); }
  b.box(1.0, 0.1, 1.0, 0xf0dcae, 1.05, 0.06, 1.05); b.tor(0.52, 0.06, K.woodD, 1.05, 0.12, 1.05, { rx: Math.PI / 2, seg: 4, rs: 4, ry: Math.PI / 4 }); b.cone(0.18, 0.2, 0xe8cf8a, 1.15, 0.2, 1.0, { seg: 8 }); b.box(0.12, 0.08, 0.06, K.red, 0.85, 0.14, 1.2);
  b.cyl(0.08, 0.1, 0.25, K.paper, -1.1, 0.12, 1.1, { seg: 8 });
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; b.cyl(0.015, 0.015, 1.0, 0xc79a5e, -1.1 + Math.cos(a) * 0.3, 0.5, 1.1 + Math.sin(a) * 0.3, { rz: Math.cos(a) * 0.3, rx: -Math.sin(a) * 0.3, seg: 4 }); }
  g.add(b.mesh());
  const swings = [], seats = [];
  for (const z of [-0.95, -1.45]) { const piv = new T.Group(); piv.position.set(1.0, 1.25, z); g.add(piv); const sb = new Builder(); for (const x of [-0.12, 0.12]) sb.cyl(0.008, 0.008, 0.95, K.inkD, x, -0.47, 0, { seg: 3 }); sb.box(0.3, 0.03, 0.12, K.red, 0, -0.95, 0); piv.add(sb.mesh()); swings.push(piv); const s = seatAt(piv, 0, -0.68, 0, Math.PI / 2); seats.push(s); }
  const saw = new T.Group(); saw.position.set(-1.0, 0.22, 0.2); g.add(saw); const swb = new Builder(); swb.box(1.4, 0.05, 0.14, K.mint, 0, 0.06, 0); for (const x of [-0.6, 0.6]) swb.box(0.03, 0.15, 0.2, K.inkD, x, 0.15, 0); saw.add(swb.mesh());
  b.box(0.14, 0.22, 0.14, K.inkD, -1.0, 0.11, 0.2);
  seats.push(seatAt(saw, -0.55, 0.3, 0, Math.PI / 2), seatAt(saw, 0.55, 0.3, 0, -Math.PI / 2));
  const rnd0 = new T.Group(); rnd0.position.set(0.6, 0.1, 0.05); g.add(rnd0); const rb = new Builder(); rb.cyl(0.55, 0.55, 0.06, K.pink, 0, 0.04, 0, { seg: 20 }); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU; rb.box(0.03, 0.35, 0.03, K.yel, Math.cos(a) * 0.3, 0.22, Math.sin(a) * 0.3); } rb.tor(0.3, 0.02, K.yel, 0, 0.4, 0, { rx: Math.PI / 2, seg: 16, rs: 3 }); rnd0.add(rb.mesh());
  for (let i = 0; i < 4; i++) seats.push(ringSeat(rnd0, (i + 0.5) / 4 * TAU, 0.42, 0.28, 1));
  const sl = []; for (let i = 0; i < 2; i++) { const s = new T.Object3D(); g.add(s); sl.push(s); seats.push(s); }
  return { group: g, seats, update(dt, r) {
    const k = r.state === 'run' ? r.spin : 0, t = r.animT;
    swings[0].rotation.x = Math.sin(t * 2.6) * 0.75 * k; swings[1].rotation.x = Math.sin(t * 2.6 + 1.7) * 0.65 * k;
    saw.rotation.z = Math.sin(t * 1.9) * 0.3 * k; rnd0.rotation.y += dt * 1.6 * k;
    for (let i = 0; i < 2; i++) {
      const s = sl[i], u = ((t * 0.32 + i * 0.5) % 1);
      if (r.state !== 'run' || u > 0.55) { s.position.set(-1.1, 0.93, -1.1 + i * 0.2); s.rotation.set(0, Math.PI / 2, 0); s.userData.pose = 'stand'; }
      else { const v = u / 0.55; sc.getPointAt(v, _tp); sc.getTangentAt(v, _tt); s.position.set(_tp.x, _tp.y + 0.12, _tp.z); s.rotation.set(0, Math.atan2(_tt.x, _tt.z), 0); s.userData.pose = ''; }
    }
  } };
}
/* Flugfahrgeschäft: six little planes on arms round a tower; each one climbs and dives as if flown by its pilot */
function mPlanes() {
  const g = new T.Group(), b = new Builder();
  b.cyl(1.4, 1.45, 0.1, K.teal, 0, 0.05, 0, { seg: 24 }); b.scyl(0.18, 0.26, 2.2, [K.paper, K.blue], 8, 0, 1.2, 0); b.sph(0.25, K.yel, 0, 2.35, 0);
  b.cone(0.5, 0.35, K.red, 0, 2.65, 0, { seg: 8 }); b.sph(0.06, K.bulb, 0, 2.9, 0, { glow: true });
  g.add(b.mesh());
  const hub = new T.Group(); hub.position.y = 1.0; g.add(hub);
  const seats = [], arms = [], props = [], cols = [K.red, K.yel, K.blue, K.mint, K.pink, K.ora];
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * TAU, piv = new T.Group(); piv.rotation.y = -a; hub.add(piv);
    const arm = new T.Group(); piv.add(arm); arms.push(arm);
    const ab = new Builder(); ab.cyl(0.035, 0.035, 1.15, K.inkD, 0.58, 0, 0, { rz: Math.PI / 2, seg: 6 }); arm.add(ab.mesh());
    const plane = new T.Group(); plane.position.set(1.2, -0.05, 0); arm.add(plane);
    const pb = new Builder(), c = cols[i];
    pb.sph(1, c, 0, 0, 0, { sx: 0.13, sy: 0.12, sz: 0.36, seg: 10, seg2: 8 }); pb.box(0.82, 0.03, 0.16, c, 0, 0.0, 0.02); pb.box(0.3, 0.025, 0.1, c, 0, 0.05, -0.3); pb.box(0.025, 0.14, 0.1, c, 0, 0.12, -0.3);
    pb.cyl(0.05, 0.06, 0.06, 0x2b2b33, 0, 0, 0.36, { rx: Math.PI / 2, seg: 8 });
    plane.add(pb.mesh());
    const pr = new Builder(); pr.box(0.36, 0.035, 0.012, 0x2b2b33, 0, 0, 0); const prop = pr.mesh(false); prop.position.set(0, 0, 0.4); plane.add(prop); props.push(prop);
    seats.push(seatAt(plane, 0, 0.07, 0.1, 0), seatAt(plane, 0, 0.07, -0.12, 0));
  }
  return { group: g, seats, update(dt, r) {
    const k = r.spin; if (k > 0.01) hub.rotation.y -= dt * 1.5 * k;
    for (let i = 0; i < 6; i++) { arms[i].rotation.z = k * (0.15 + 0.32 * (0.5 + 0.5 * Math.sin(r.animT * 0.8 + i * 1.3))); props[i].rotation.z += dt * 30 * (0.2 + k); }
  } };
}
/* Seilpark: four posts with platforms, rope bridges between them, and a zip line back down */
function mRopes() {
  const g = new T.Group(), b = new Builder(), PH = 1.6, C = [[-1.4, 1.4], [1.4, 1.4], [1.4, -1.4], [-1.4, -1.4]];
  plate(b, 4, 4, LAWN);
  for (const [x, z] of C) { b.cyl(0.08, 0.1, PH + 0.9, 0x8a5a2b, x, (PH + 0.9) / 2, z, { seg: 8 }); b.cyl(0.42, 0.42, 0.07, 0xc79a5e, x, PH, z, { seg: 12 }); b.tor(0.4, 0.015, K.ora, x, PH + 0.5, z, { rx: Math.PI / 2, seg: 14, rs: 3 }); }
  const sag = (u) => -0.12 * Math.sin(u * Math.PI);
  for (let k = 0; k < 3; k++) {
    const [x0, z0] = C[k], [x1, z1] = C[k + 1];
    for (let i = 1; i < 14; i++) { const u = i / 14, x = lerp(x0, x1, u), z = lerp(z0, z1, u), y = PH + sag(u); b.box(x0 === x1 ? 0.28 : 0.12, 0.025, x0 === x1 ? 0.12 : 0.28, 0xc79a5e, x, y, z); }
    for (const s of [-0.16, 0.16]) for (let i = 0; i < 14; i++) { const u0 = i / 14, u1 = (i + 1) / 14, ox = x0 === x1 ? s : 0, oz = x0 === x1 ? 0 : s; beamInto(b, lerp(x0, x1, u0) + ox, PH + 0.45 + sag(u0), lerp(z0, z1, u0) + oz, lerp(x0, x1, u1) + ox, PH + 0.45 + sag(u1), lerp(z0, z1, u1) + oz, 0.014, 0.014, K.inkD); }
  }
  const zz0 = new T.Vector3(-1.4, PH + 0.75, -1.4), zz1 = new T.Vector3(-0.3, 0.75, 1.75);
  beamInto(b, zz0.x, zz0.y, zz0.z, zz1.x, zz1.y, zz1.z, 0.016, 0.016, K.inkD);   // the zip line
  b.cyl(0.06, 0.08, 1.0, 0x8a5a2b, -0.3, 0.5, 1.75, { seg: 6 }); for (let i = 0; i < 7; i++) b.box(0.3, 0.03, 0.05, 0x8a5a2b, -1.4, 0.2 + i * 0.22, 1.12);
  g.add(b.mesh());
  const seats = []; for (let i = 0; i < 8; i++) { const s = new T.Object3D(); g.add(s); seats.push(s); }
  const place = (t) => {
    for (let i = 0; i < 8; i++) {
      const s = seats[i], d = t * 0.42 - i * 0.55;
      if (d < 0) { s.position.set(-1.4 + (i % 3 - 1) * 0.18, PH + 0.04, 1.4 + ((i / 3) | 0) * 0.15 - 0.15); s.rotation.set(0, Math.PI / 2, 0); s.userData.pose = 'stand'; continue; }
      const seg = Math.floor(d / 2.8), u = (d % 2.8) / 2.8;
      if (seg < 3) { const [x0, z0] = C[seg], [x1, z1] = C[seg + 1]; s.position.set(lerp(x0, x1, u), PH + sag(u) + 0.02, lerp(z0, z1, u)); s.rotation.set(0, Math.atan2(x1 - x0, z1 - z0), 0); s.userData.pose = 'walk'; }
      else { const v = clamp((d - 8.4) / 1.5, 0, 1); s.position.lerpVectors(zz0, zz1, v); s.position.y -= v < 1 ? 0.62 : 0.75; s.rotation.set(v < 1 ? 0.2 : 0, Math.atan2(zz1.x - zz0.x, zz1.z - zz0.z), 0); s.userData.pose = 'stand'; }
    }
  };
  place(0);
  return { group: g, seats, update(dt, r) { place(r.state === 'run' ? r.runT : 0); } };
}
/* Musik-Express: cars race round a ring of three hills, forwards and then backwards, under a lit canopy */
function mExpress() {
  const g = new T.Group(), b = new Builder(), R = 1.45, Y = (a) => 0.42 + 0.26 * Math.sin(3 * a);
  plate(b, 4, 4, 0x2a2350);
  const pts = []; for (let i = 0; i < 36; i++) { const a = i / 36 * TAU; pts.push([Math.cos(a) * R, Y(a), Math.sin(a) * R]); }
  const tr = makeTrack(pts, 180);
  for (let i = 0; i < 72; i++) { const a0 = i / 72 * TAU, a1 = (i + 1) / 72 * TAU, y = (Y(a0) + Y(a1)) / 2, am = (a0 + a1) / 2; b.box(0.7, 0.05, R * TAU / 72 + 0.02, i % 2 ? 0xffd23f : 0xff4f64, Math.cos(am) * R, y - 0.04, Math.sin(am) * R, { ry: -am, rx: 0 }); }
  b.cyl(0.65, 0.7, 0.75, K.vio, 0, 0.38, 0, { seg: 16 }); b.cyl(0.12, 0.12, 2.2, K.paper, 0, 1.3, 0, { seg: 8 });
  b.scone(2.0, 0.55, [K.red, K.yel], 12, 0, 2.45, 0); bulbRing(b, 20, 1.95, 2.2);
  b.box(3.6, 1.7, 0.12, 0x2a2350, 0, 0.95, -1.88); for (let i = 0; i < 7; i++) b.box(0.42, 0.06, 0.02, [K.yel, K.mint, K.pink][i % 3], -1.4 + i * 0.47, 1.25 + Math.sin(i) * 0.3, -1.8, { glow: true, rz: 0.4 });
  g.add(b.mesh());
  const c = circuit(g, { tr, n: 10, speed: 3.4, lift: 0.03, seats: [[-0.08, 0.1, 0.02], [0.08, 0.1, 0.02]], veh(v) {
    v.box(0.36, 0.12, 0.42, K.blue, 0, 0.07, 0); v.box(0.36, 0.2, 0.05, K.paper, 0, 0.18, -0.2); v.box(0.34, 0.03, 0.04, K.yel, 0, 0.18, 0.2);
  } });
  return { group: g, seats: c.seats, update(dt, r) { if (r.spin > 0.01) c.step(dt, r.spin * (r.runT > r.def.dur * 0.55 ? -1 : 1)); } };
}
/* Polyp: a big octopus turns its six arms; they rise and fall in a wave, and the cars at their ends spin */
function mPolyp() {
  const g = new T.Group(), b = new Builder(), BODY = 0xf08a24, SP = 0xffc06b;
  b.cyl(1.9, 1.95, 0.1, 0x14957a, 0, 0.05, 0, { seg: 28 }); b.cyl(0.35, 0.5, 1.2, BODY, 0, 0.7, 0, { seg: 12 });
  g.add(b.mesh());
  const rot = new T.Group(); g.add(rot);
  const h = new Builder();
  h.sph(1, BODY, 0, 2.0, 0, { sx: 0.62, sy: 0.72, sz: 0.62, seg: 16, seg2: 11 }); for (let i = 0; i < 9; i++) h.sph(0.08, SP, Math.cos(i * 1.7) * 0.5, 2.2 + (i % 3) * 0.15, Math.sin(i * 1.7) * 0.5, { seg: 6, seg2: 4 });
  for (const x of [-1, 1]) { h.sph(0.15, 0xffffff, x * 0.22, 1.92, 0.5, { seg: 10, seg2: 7 }); h.sph(0.07, 0x1b1530, x * 0.23, 1.92, 0.62, { seg: 7, seg2: 5 }); }
  h.tor(0.13, 0.03, 0x1b1530, 0, 1.68, 0.54, { rz: Math.PI, rs: 4, seg: 10 });
  rot.add(h.mesh());
  const arms = [], cars = [], seats = [], cols = [K.mint, K.pink, K.yel, K.blue, K.red, K.vio];
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * TAU, piv = new T.Group(); piv.rotation.y = -a; piv.position.y = 1.3; rot.add(piv);
    const arm = new T.Group(); piv.add(arm); arms.push(arm);
    const ab = new Builder(); ab.cyl(0.06, 0.13, 1.6, BODY, 0.8, 0, 0, { rz: Math.PI / 2, seg: 8 }); for (let k = 0; k < 5; k++) ab.sph(0.05, SP, 0.3 + k * 0.28, -0.08, 0.06, { seg: 5, seg2: 4 }); arm.add(ab.mesh());
    const car = new T.Group(); car.position.set(1.62, -0.55, 0); arm.add(car);
    const cb = new Builder(); cb.cyl(0.015, 0.015, 0.5, K.inkD, 0, 0.27, 0, { seg: 4 }); cb.cyl(0.26, 0.2, 0.2, cols[i], 0, 0, 0, { seg: 12 }); cb.cyl(0.22, 0.22, 0.03, K.paper, 0, 0.09, 0, { seg: 12 }); car.add(cb.mesh());
    cars.push(car); seats.push(seatAt(car, 0, 0.06, 0.1, 0), seatAt(car, 0, 0.06, -0.1, Math.PI));
  }
  return { group: g, seats, update(dt, r) {
    const k = r.spin; if (k > 0.01) rot.rotation.y -= dt * 1.2 * k;
    for (let i = 0; i < 6; i++) { arms[i].rotation.z = 0.12 + k * 0.42 * Math.sin(r.animT * 1.5 + i * Math.PI / 3); cars[i].rotation.y += dt * 2.4 * k; cars[i].rotation.z = -arms[i].rotation.z; }
  } };
}
/* Pendel: a ring of outward-facing seats spins at the end of a giant pendulum that swings higher and higher */
function mPendulum() {
  const g = new T.Group(), b = new Builder(), PY = 4.1, ARM = 3.0;
  plate(b, 3, 3, K.stoneD);
  for (const z of [-1, 1]) for (const x of [-1, 1]) beamInto(b, x * 1.25, 0, z * 1.05, 0, PY, z * 0.34, 0.14, 0.14, K.red);   // the A-frame, clear of the swing
  b.cyl(0.13, 0.13, 0.8, K.yel, 0, PY, 0, { rx: Math.PI / 2, seg: 10 }); b.box(1.4, 0.3, 0.7, K.inkD, 0, 0.2, 1.1);
  g.add(b.mesh());
  const swing = new T.Group(); swing.position.y = PY; g.add(swing);
  const sb = new Builder(); sb.cyl(0.1, 0.13, ARM, K.yel, 0, -ARM / 2, 0, { seg: 8 }); swing.add(sb.mesh());
  const ring = new T.Group(); ring.position.y = -ARM; swing.add(ring);
  const rb = new Builder(); rb.cyl(0.85, 0.85, 0.12, K.blue, 0, 0, 0, { seg: 24 }); rb.cyl(0.3, 0.3, 0.25, K.paper, 0, 0.12, 0, { seg: 12 }); bulbRing(rb, 16, 0.86, 0.07);
  for (let i = 0; i < 16; i++) { const a = (i + 0.5) / 16 * TAU; rb.box(0.2, 0.3, 0.04, K.red, Math.cos(a) * 0.7, 0.2, Math.sin(a) * 0.7, { ry: Math.PI / 2 - a }); }
  ring.add(rb.mesh());
  const seats = []; for (let i = 0; i < 16; i++) seats.push(ringSeat(ring, (i + 0.5) / 16 * TAU, 0.82, 0.2, 1));
  let amp = 0;
  return { group: g, seats, update(dt, r) {
    const want = r.state === 'run' && r.runT < r.def.dur - 4 ? 2.0 : 0;
    amp += clamp(want - amp, -dt * 0.4, dt * 0.22); swing.rotation.z = amp * Math.sin(r.animT * 1.15);
    if (r.spin > 0.01) ring.rotation.y += dt * 1.4 * r.spin;
  } };
}
/* Tagada: a round bowl with a bench round its edge; it spins and bucks so that nobody stays in their seat */
function mTagada() {
  const g = new T.Group(), b = new Builder();
  plate(b, 3, 3, 0x2a2350);
  b.box(2.9, 1.5, 0.12, K.pink, 0, 0.8, -1.4); b.box(2.6, 1.2, 0.13, 0x2a2350, 0, 0.85, -1.39); b.box(0.7, 0.35, 0.4, K.inkD, 1.0, 0.18, -1.15);
  for (let i = 0; i < 6; i++) b.sph(0.12, [K.yel, K.mint, K.pink][i % 3], -1.0 + i * 0.4, 1.05 + Math.sin(i * 1.3) * 0.2, -1.3, { glow: true, seg: 8, seg2: 6 });
  g.add(b.mesh());
  const bowl = new T.Group(); bowl.position.y = 0.25; g.add(bowl);
  const wb = new Builder(); wb.cyl(1.25, 1.1, 0.25, K.yel, 0, 0, 0, { seg: 28 }); wb.add(new T.CylinderGeometry(1.3, 1.3, 0.38, 28, 1, true), K.red, 0, 0.3, 0); wb.cyl(0.95, 0.95, 0.12, K.blue, 0, 0.18, 0, { seg: 28 });
  wb.tor(1.18, 0.1, 0xff8fa0, 0, 0.3, 0, { rx: Math.PI / 2, seg: 28, rs: 6 });
  bowl.add(wb.mesh());
  const seats = []; for (let i = 0; i < 14; i++) seats.push(ringSeat(bowl, i / 14 * TAU, 1.06, 0.36, -1));
  return { group: g, seats, update(dt, r) {
    const k = r.state === 'run' ? r.spin : 0, t = r.animT;
    if (k > 0.01) bowl.rotation.y += dt * 1.3 * k;
    const jolt = Math.max(0, Math.sin(t * 4.3)) * Math.max(0, Math.sin(t * 1.1 + 1)) ; bowl.position.y = 0.25 + jolt * 0.35 * k; bowl.rotation.x = Math.sin(t * 1.7) * 0.12 * k; bowl.rotation.z = Math.cos(t * 1.3) * 0.08 * k;
  } };
}
/* Slingshot: a ball with two seats, catapulted between two towers on elastic cables */
function mSlingshot() {
  const g = new T.Group(), b = new Builder(), H = 6.6, X = 1.25;
  plate(b, 3, 3, K.stoneD);
  for (const x of [-X, X]) { b.cyl(0.1, 0.16, H, K.paper, x, H / 2, 0, { seg: 8 }); for (let i = 0; i < 9; i++) b.cyl(0.02, 0.02, 0.5, K.red, x, 0.5 + i * 0.7, 0, { rz: (i % 2 ? 1 : -1) * 0.6, seg: 4 }); b.sph(0.14, K.yel, x, H + 0.05, 0, { seg: 8, seg2: 6 }); b.sph(0.06, K.bulb, x, H + 0.22, 0, { glow: true }); }
  b.cyl(0.5, 0.6, 0.2, K.inkD, 0, 0.1, 0, { seg: 14 }); b.box(1.2, 0.08, 0.6, K.yel, 0, 0.22, 0.7);
  g.add(b.mesh());
  const ball = new T.Group(); g.add(ball);
  const bb = new Builder(); bb.sph(0.42, K.red, 0, 0, 0, { seg: 14, seg2: 10, sz: 0.8 }); bb.box(0.6, 0.04, 0.5, 0x2b2b33, 0, -0.05, 0); for (let i = 0; i < 4; i++) bb.tor(0.43, 0.02, K.yel, 0, 0, 0, { ry: i * Math.PI / 4, seg: 18, rs: 3 });
  ball.add(bb.mesh());
  const seats = [seatAt(ball, -0.14, 0.0, 0.05, 0), seatAt(ball, 0.14, 0.0, 0.05, 0)];
  const cords = []; for (const x of [-X, X]) { const m = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 1, 5), new T.MeshLambertMaterial({ color: 0x2b2b33 })); g.add(m); cords.push([m, x]); }
  const v = new T.Vector3(), up = new T.Vector3(0, 1, 0);
  return { group: g, seats, update(dt, r) {
    const t = r.state === 'run' ? r.runT - 2 : -1;
    const y = t < 0 ? 0.65 : 0.65 + 5.4 * Math.abs(Math.sin(t * 1.25)) * Math.exp(-t * 0.42);
    ball.position.set(0, y, 0); ball.rotation.x = t > 0 ? t * 2.6 * Math.exp(-t * 0.25) : 0;
    for (const [m, x] of cords) { v.set(x, H, 0).sub(ball.position); const L = v.length(); m.position.copy(ball.position).addScaledVector(v, 0.5); m.scale.set(1, L, 1); m.quaternion.setFromUnitVectors(up, v.normalize()); }
  } };
}
/* Riesenrad XXL: the biggest wheel on the island, twenty-four closed cabins */
function mWheel2() {
  const g = new T.Group(), b = new Builder(), R = 4.2, CY = 5.0, N = 24;
  plate(b, 6, 3, K.stoneD);
  const L = Math.hypot(1.6, CY), ang = Math.atan2(1.6, CY);
  for (const z of [-0.85, 0.85]) { b.cyl(0.1, 0.14, L, K.paper, 0.8, CY / 2, z, { rz: ang, seg: 8 }); b.cyl(0.1, 0.14, L, K.paper, -0.8, CY / 2, z, { rz: -ang, seg: 8 }); }
  b.cyl(0.16, 0.16, 1.9, K.blue, 0, CY, 0, { rx: Math.PI / 2, seg: 10 }); b.box(2.0, 0.25, 0.9, K.blue, 0, 0.2, 0.95); b.box(1.6, 0.08, 1.0, K.yel, 0, 1.0, 0.95);
  g.add(b.mesh());
  const wh = new T.Group(); wh.position.y = CY; g.add(wh);
  const w = new Builder();
  for (const z of [-0.5, 0.5]) {
    w.tor(R, 0.05, K.blue, 0, 0, z, { seg: 64, rs: 5 }); w.tor(R * 0.6, 0.035, K.yel, 0, 0, z, { seg: 48, rs: 5 }); w.tor(R * 0.25, 0.04, K.blue, 0, 0, z, { seg: 24, rs: 5 });
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; w.cyl(0.025, 0.025, R, K.paper, Math.cos(a) * R / 2, Math.sin(a) * R / 2, z, { rz: a - Math.PI / 2, seg: 5 }); }
  }
  for (let i = 0; i < 48; i++) { const a = i / 48 * TAU; w.sph(0.05, i % 3 ? K.bulb : 0x9fe0ff, Math.cos(a) * R, Math.sin(a) * R, 0.56, { glow: true, seg: 6, seg2: 4 }); }
  wh.add(w.mesh());
  const gon = [], seats = [], cols = [K.red, K.blue, K.yel, K.mint, K.pink, K.ora];
  for (let i = 0; i < N; i++) {
    const a = i / N * TAU, cb = new Builder(), c = cols[i % 6];
    cb.cyl(0.02, 0.02, 0.16, K.stoneD, 0, -0.08, 0, { seg: 4 }); cb.box(0.5, 0.06, 0.4, c, 0, -0.18, 0); cb.box(0.5, 0.36, 0.4, 0xcfeaff, 0, -0.38, 0); cb.box(0.52, 0.06, 0.42, c, 0, -0.59, 0);
    for (const x of [-0.24, 0.24]) for (const z of [-0.19, 0.19]) cb.box(0.025, 0.36, 0.025, c, x, -0.38, z);
    const m = cb.mesh(); const piv = new T.Group(); piv.position.set(Math.cos(a) * R, Math.sin(a) * R, 0); piv.add(m); wh.add(piv); gon.push(piv);
    seats.push(seatAt(m, -0.12, -0.5, 0.05, 0), seatAt(m, 0.12, -0.5, -0.05, Math.PI));
  }
  return { group: g, seats, update(dt, r) {
    if (r.spin > 0.01) wh.rotation.z -= dt * 0.22 * r.spin;
    for (const p of gon) p.rotation.z = -wh.rotation.z;
  } };
}
/* Lasershow: a stage with lasers and haze; the audience sits on a stand. At night it is at its best */
function mLaserShow() {
  const g = new T.Group(), b = new Builder();
  plate(b, 5, 5, 0x2a2350);
  b.box(4.4, 0.5, 1.4, 0x1c1c22, 0, 0.25, -1.6); b.box(4.0, 2.2, 0.1, 0x14121e, 0, 1.6, -2.3); b.cone(0.8, 1.2, 0x2a2350, 0, 1.15, -1.9, { seg: 4, ry: Math.PI / 4 });
  for (const x of [-1.9, 1.9]) { b.box(0.1, 2.6, 0.1, 0x8a8fa8, x, 1.3, -1.0); b.box(0.5, 0.5, 0.4, 0x2b2b33, x, 0.75, -1.2); }
  b.box(4.0, 0.1, 0.1, 0x8a8fa8, 0, 2.6, -1.0);
  for (let r = 0; r < 4; r++) { b.box(4.2, 0.18 + r * 0.22, 0.5, K.stone, 0, (0.18 + r * 0.22) / 2, 0.6 + r * 0.5); b.box(4.0, 0.06, 0.32, K.vio, 0, 0.2 + r * 0.22, 0.6 + r * 0.5); }
  g.add(b.mesh());
  const seats = []; for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) seats.push(seatAt(g, -1.6 + i * 0.64, 0.2 + r * 0.22 + 0.27, 0.6 + r * 0.5, Math.PI));
  const em = [[-1.2, 0.62, -1.35], [-0.4, 0.62, -1.35], [0.4, 0.62, -1.35], [1.2, 0.62, -1.35], [-1.9, 2.55, -1.0], [1.9, 2.55, -1.0]];
  const cols = [0x3dff7a, 0x3d8bfd, 0xff3dd5, 0xffe23d, 0x3dffe9, 0xff4f64];
  const beams = em.map((p, i) => {
    const mat = new T.MeshBasicMaterial({ color: cols[i], transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending });
    const m = new T.Mesh(new T.CylinderGeometry(0.03, 0.075, 9, 6, 1, true), mat); m.geometry.translate(0, 4.5, 0); m.position.set(p[0], p[1], p[2]); g.add(m);
    const eb = new Builder(); eb.box(0.16, 0.12, 0.16, 0x2b2b33, p[0], p[1] - 0.06, p[2]); eb.sph(0.04, cols[i], p[0], p[1], p[2] + 0.06, { glow: true }); g.add(eb.mesh(false));
    return { m, mat, i };
  });
  const haze = new T.Mesh(new T.PlaneGeometry(4.6, 3), new T.MeshBasicMaterial({ color: 0xbfd7ff, transparent: true, opacity: 0, depthWrite: false })); haze.position.set(0, 1.4, -0.4); haze.rotation.x = -0.2; g.add(haze);
  return { group: g, seats, update(dt, r) {
    const k = r.state === 'run' ? r.spin : 0, t = r.animT, vis = k * (0.4 + 0.6 * night);
    for (const q of beams) {
      q.mat.opacity = vis * (0.75 + 0.25 * Math.sin(t * 6 + q.i));
      q.m.rotation.set(-1.1 + 0.5 * Math.sin(t * (0.7 + q.i * 0.13) + q.i), 0, Math.sin(t * (0.9 + q.i * 0.11) + q.i * 2) * 0.9);
      q.mat.color.setHSL(((t * 0.08 + q.i / 6) % 1), 1, 0.55);
    }
    haze.material.opacity = 0.12 * k;
  } };
}
