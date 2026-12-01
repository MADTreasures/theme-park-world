/* ----- new booths and stores, beach furniture, and the lighthouse with its slide ----- */
// shooting gallery: rifles on the counter, rows of tin figures that pass by, prizes hanging under the roof
function mShoot() {
  const g = new T.Group(), b = new Builder(), Z = -0.12, R = 0x2f6f4f;
  plate(b, 2, 1, K.stoneD);
  b.box(1.7, 0.4, 0.42, R, 0, 0.25, 0.08); b.box(1.76, 0.05, 0.5, K.paper, 0, 0.47, 0.1);
  b.box(1.7, 1.0, 0.06, 0x2a2350, 0, 0.55, -0.36); b.box(1.7, 0.12, 0.5, R, 0, 1.1, -0.12);
  for (const x of [-0.82, 0.82]) b.box(0.06, 1.1, 0.5, R, x, 0.55, -0.12);
  for (let i = 0; i < 8; i++) b.box(0.225, 0.04, 0.4, i % 2 ? K.yel : K.red, -0.79 + i * 0.225, 1.2, 0.1, { rx: 0.32 });
  for (let i = 0; i < 12; i++) b.sph(0.03, K.bulb, -0.78 + i * 0.142, 1.15, 0.29, { glow: true, seg: 5, seg2: 4 });
  for (const x of [-0.45, 0, 0.45]) { b.box(0.05, 0.035, 0.34, 0x5a3a22, x, 0.5, 0.16); b.cyl(0.008, 0.008, 0.22, 0x2b2b33, x, 0.52, 0.03, { rx: Math.PI / 2, seg: 5 }); }
  for (const y of [0.62, 0.86]) b.box(1.5, 0.025, 0.03, 0xb9bdd0, 0, y, -0.3);
  for (let i = 0; i < 6; i++) b.sph(0.05, i % 2 ? K.pink : 0xb5651d, -0.6 + i * 0.24, 0.98, -0.2, { seg: 7, seg2: 5 });
  b.box(0.8, 0.16, 0.03, K.yel, 0, 1.36, -0.28); b.box(0.66, 0.08, 0.035, 0x2a2350, 0, 1.36, -0.27);
  g.add(b.mesh());
  // the tin figures run along their rails; a hit one tips over
  const figs = []; for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const t = new Builder(); t.box(0.06, 0.1, 0.012, r ? K.ora : K.mint, 0, 0.05, 0); t.sph(0.03, r ? K.ora : K.mint, 0, 0.12, 0, { seg: 6, seg2: 4 }); const m = t.mesh(false); g.add(m); figs.push({ m, r, i, tip: 0 }); }
  let t = 0;
  return { group: g, seats: [], play() { const f = pick(figs); f.tip = 1; }, update(dt) {
    t += dt;
    for (const f of figs) { const u = ((t * (f.r ? -0.25 : 0.32) + f.i / 6) % 1 + 1) % 1; f.m.position.set(-0.72 + u * 1.44, f.r ? 0.86 : 0.62, -0.28); f.tip = Math.max(0, f.tip - dt * 0.8); f.m.rotation.x = -Math.min(1, f.tip * 3) * 1.4; }
  } };
}
// stores of two fields: a souvenir shop, a surf shop and a swimwear shop, each with its own sign and wares
function mStore2(kind) {
  const g = new T.Group(), b = new Builder(), Z = -0.12, c1 = kind === 'surf' ? 0x14957a : kind === 'swim' ? 0x3d8bfd : 0xb9243a;
  b.box(1.84, 0.05, 0.84, K.stoneD, 0, 0.025, 0);
  b.box(1.7, 0.95, 0.5, kind === 'souvenir' ? 0xfff1d6 : 0xf2fbff, 0, 0.525, Z); b.box(1.8, 0.1, 0.6, c1, 0, 1.05, Z); b.box(1.6, 0.05, 0.44, K.paper, 0, 1.12, Z);
  b.box(1.06, 0.52, 0.03, 0xcfeaff, -0.22, 0.6, Z + 0.255); b.box(1.12, 0.05, 0.05, c1, -0.22, 0.87, Z + 0.26); b.box(1.12, 0.05, 0.05, c1, -0.22, 0.33, Z + 0.26);
  b.box(0.32, 0.68, 0.03, K.woodD, 0.6, 0.39, Z + 0.255); b.sph(0.02, K.yel, 0.5, 0.4, Z + 0.28, { seg: 5, seg2: 4 });
  for (let i = 0; i < 8; i++) b.box(0.225, 0.04, 0.36, i % 2 ? c1 : K.paper, -0.79 + i * 0.225, 0.98, Z + 0.4, { rx: 0.4 });
  if (kind === 'souvenir') {
    // a snow globe with the island in it, postcards and small flags
    b.cyl(0.14, 0.17, 0.08, 0x8a5a2b, 0, 1.2, Z, { seg: 12 }); b.sph(0.2, 0xdff4ff, 0, 1.42, Z, { seg: 14, seg2: 10 }); b.cyl(0.1, 0.12, 0.05, 0x4caf50, 0, 1.3, Z, { seg: 10 }); b.cone(0.05, 0.12, K.red, 0.03, 1.39, Z, { seg: 6 });
    for (let i = 0; i < 4; i++) b.box(0.12, 0.16, 0.012, [K.yel, K.mint, K.pink, K.blue][i], -0.64 + i * 0.14, 0.6, Z + 0.32, { rz: (i - 1.5) * 0.12 });
    for (const x of [-0.85, 0.85]) { b.cyl(0.008, 0.008, 0.5, K.inkD, x, 1.35, Z + 0.2, { seg: 4 }); b.box(0.16, 0.1, 0.008, x < 0 ? K.red : K.yel, x + 0.08, 1.54, Z + 0.2); }
  } else if (kind === 'surf') {
    // surfboards standing on the roof and against the wall, a wave on the sign
    for (const [x, c, r] of [[-0.3, K.ora, -0.12], [0, K.mint, 0], [0.3, K.pink, 0.12]]) { b.sph(1, c, x, 1.48, Z, { sx: 0.11, sy: 0.38, sz: 0.035, rz: r, seg: 10, seg2: 8 }); b.box(0.014, 0.5, 0.04, 0xffffff, x, 1.48, Z + 0.02, { rz: r }); }
    for (const [x, c] of [[-0.75, K.yel], [-0.6, K.blue]]) b.sph(1, c, x, 0.5, Z + 0.32, { sx: 0.07, sy: 0.3, sz: 0.025, rx: -0.15, seg: 8, seg2: 6 });
    b.add(new T.TorusGeometry(0.16, 0.035, 5, 14, Math.PI * 1.2), 0x3d8bfd, 0.55, 1.28, Z + 0.25, { rz: 0.4 });
  } else {
    // a swim ring, a towel on a line, a bathing suit on a hanger, flippers
    b.tor(0.18, 0.07, 0xff4f64, 0, 1.38, Z, { rs: 8, seg: 18 }); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.4; b.box(0.08, 0.02, 0.15, 0xffffff, Math.cos(a) * 0.18, 1.38 + Math.sin(a) * 0.18, Z, { rz: a, ry: Math.PI / 2 }); }
    b.cyl(0.006, 0.006, 1.3, K.inkD, 0, 1.12, Z + 0.34, { rz: Math.PI / 2, seg: 4 });
    for (const [x, c] of [[-0.45, K.yel], [-0.2, K.mint], [0.3, K.pink]]) b.box(0.18, 0.26, 0.01, c, x, 0.98, Z + 0.34);
    for (const x of [0.7, 0.8]) b.box(0.07, 0.02, 0.16, K.blue, x, 0.08, Z + 0.4, { ry: 0.3 });
  }
  g.add(b.mesh()); return { group: g, seats: [] };
}
// beach bar of two by two fields: a straw roof on bamboo posts, a counter with stools, a palm and torches
function mBeachBar() {
  const g = new T.Group(), b = new Builder(), BAM = 0xd8b26a, STRAW = 0xe3c47a;
  b.box(1.84, 0.05, 1.84, SANDY, 0, 0.025, 0);
  b.box(1.2, 0.42, 0.34, BAM, 0, 0.26, 0.15); b.box(1.28, 0.05, 0.42, 0x8a5a2b, 0, 0.49, 0.15);
  for (let i = 0; i < 9; i++) b.cyl(0.03, 0.03, 0.42, i % 2 ? BAM : 0xc9a058, -0.56 + i * 0.14, 0.26, 0.33, { seg: 5 });
  for (const [x, z] of [[-0.62, -0.5], [0.62, -0.5], [-0.62, 0.38], [0.62, 0.38]]) b.cyl(0.035, 0.04, 1.2, BAM, x, 0.6, z, { seg: 6 });
  b.cone(1.05, 0.5, STRAW, 0, 1.45, -0.06, { seg: 8 }); b.cone(1.12, 0.12, 0xd2b066, 0, 1.2, -0.06, { seg: 8 });
  b.box(1.1, 0.5, 0.06, 0x8a5a2b, 0, 0.75, -0.55); for (let i = 0; i < 6; i++) b.cyl(0.05, 0.05, 0.16, [K.ora, K.mint, K.pink, K.yel, 0xffffff, K.blue][i], -0.4 + i * 0.16, 0.85, -0.5, { seg: 8 });
  for (let i = 0; i < 4; i++) { const x = -0.45 + i * 0.3; b.cyl(0.07, 0.07, 0.04, K.red, x, 0.36, 0.62, { seg: 10 }); b.cyl(0.015, 0.015, 0.34, K.inkD, x, 0.17, 0.62, { seg: 5 }); }
  b.cyl(0.04, 0.05, 0.18, K.ora, -0.2, 0.6, 0.18, { seg: 8 }); b.cyl(0.004, 0.004, 0.14, 0xffffff, -0.18, 0.72, 0.18, { rz: 0.3, seg: 3 }); b.sph(0.03, K.yel, -0.16, 0.69, 0.18, { seg: 5, seg2: 4 });
  addPalm(b, 0.78, -0.72, 0.8);
  for (const x of [-0.85, 0.85]) { b.cyl(0.02, 0.02, 0.8, 0x6b4a2a, x, 0.4, 0.82, { seg: 5 }); b.cone(0.05, 0.12, 0xffb347, x, 0.86, 0.82, { seg: 6, glow: true }); }
  b.box(0.7, 0.18, 0.03, K.teal, 0, 1.0, 0.42); b.box(0.6, 0.1, 0.035, 0xfff6dc, 0, 1.0, 0.43);
  g.add(b.mesh()); return { group: g, seats: [] };
}
/* --- beach furniture: placed on the sand in front of the park's land, not on the fields of the island --- */
// a lounger, its back raised; the seat is where a sunbather lies
function mLounger() {
  const g = new T.Group(), b = new Builder(), c = pick([K.blue, K.red, K.teal, K.yel, K.pink]), W = 0xf4f1ea;
  for (const x of [-0.17, 0.17]) { b.box(0.03, 0.16, 0.03, W, x, 0.08, -0.32); b.box(0.03, 0.16, 0.03, W, x, 0.08, 0.3); }
  b.box(0.4, 0.04, 0.68, W, 0, 0.17, 0.04); b.box(0.36, 0.03, 0.6, c, 0, 0.2, 0.06);
  b.box(0.4, 0.04, 0.34, W, 0, 0.32, -0.38, { rx: -0.85 }); b.box(0.36, 0.03, 0.3, c, 0, 0.33, -0.36, { rx: -0.85 });
  for (let i = 0; i < 3; i++) b.box(0.36, 0.031, 0.04, 0xffffff, 0, 0.215, -0.15 + i * 0.2);
  g.add(b.mesh());
  const s = new T.Object3D(); s.position.set(0, 0.25, 0.33); s.rotation.x = -1.38; s.userData.pose = 'stand'; g.add(s);   // lying on the back, feet at the end
  return { group: g, seats: [s], bather: true };
}
// a big beach umbrella, its pole in the sand
function mBeachUmb() {
  const g = new T.Group(), b = new Builder(), c = pick([K.red, K.blue, K.yel, K.mint, K.ora]);
  b.cyl(0.018, 0.022, 1.35, 0xf4f1ea, 0, 0.66, 0, { seg: 6, rz: 0.1 });
  b.scone(0.62, 0.26, [c, 0xffffff], 10, 0.07, 1.36, 0, { rz: 0.1 }); b.sph(0.04, c, 0.08, 1.5, 0, { seg: 6, seg2: 4 });
  for (let i = 0; i < 10; i++) { const a = (i + 0.5) / 10 * TAU; b.sph(0.02, i % 2 ? c : 0xffffff, 0.07 + Math.cos(a) * 0.6, 1.21, Math.sin(a) * 0.6, { seg: 5, seg2: 3 }); }
  b.box(0.5, 0.012, 0.9, pick([K.pink, K.yel, K.mint]), 0.25, 0.01, 0.1, { ry: 0.3 });
  g.add(b.mesh()); return { group: g, seats: [] };
}
// a wicker beach chair with a striped hood, facing the sea
function mBeachChair() {
  const g = new T.Group(), b = new Builder(), WK = 0xd9b77a, c = pick([K.blue, K.red, K.teal]);
  b.box(0.62, 0.2, 0.5, WK, 0, 0.1, 0); b.box(0.6, 0.06, 0.46, c, 0, 0.23, 0.02);
  b.box(0.62, 0.66, 0.08, WK, 0, 0.55, -0.22); for (const x of [-0.29, 0.29]) b.box(0.06, 0.42, 0.44, WK, x, 0.41, 0.0);
  b.add(new T.CylinderGeometry(0.33, 0.33, 0.62, 10, 1, true, -Math.PI / 2, Math.PI), WK, 0, 0.88, -0.05, { rz: Math.PI / 2, sz: 0.9 });
  for (let i = 0; i < 5; i++) b.box(0.6, 0.06, 0.03, i % 2 ? 0xffffff : c, 0, 0.62 + i * 0.1, -0.17);
  g.add(b.mesh());
  const s = new T.Object3D(); s.position.set(0, 0.33, -0.02); g.add(s);
  return { group: g, seats: [s], bather: true };
}
/* --- the lighthouse: up the stairs to the gallery, a look over the island, and down the spiral slide --- */
function mLighthouse() {
  const g = new T.Group(), b = new Builder(), H = 4.2, R0 = 0.62, R1 = 0.42, RED = 0xd9343f;
  plate(b, 3, 3, SANDY);
  for (let i = 0; i < 7; i++) { const y0 = i * H / 7, y1 = (i + 1) * H / 7, r0 = lerp(R0, R1, i / 7), r1 = lerp(R0, R1, (i + 1) / 7); b.cyl(r1, r0, y1 - y0, i % 2 ? 0xffffff : RED, 0, (y0 + y1) / 2, 0, { seg: 16 }); }
  b.cyl(0.66, 0.7, 0.1, 0x8a8fa8, 0, 0.05, 0, { seg: 16 });
  b.cyl(0.72, 0.72, 0.08, 0x2b2b33, 0, H + 0.04, 0, { seg: 18 });
  for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; b.cyl(0.012, 0.012, 0.28, 0x2b2b33, Math.cos(a) * 0.68, H + 0.22, Math.sin(a) * 0.68, { seg: 4 }); }
  b.tor(0.68, 0.015, 0x2b2b33, 0, H + 0.36, 0, { rx: Math.PI / 2, seg: 24, rs: 4 });
  b.cyl(0.3, 0.3, 0.5, 0xcfeaff, 0, H + 0.33, 0, { seg: 12 }); b.cone(0.38, 0.32, RED, 0, H + 0.74, 0, { seg: 12 }); b.sph(0.05, 0x2b2b33, 0, H + 0.93, 0, { seg: 6, seg2: 4 });
  b.box(0.3, 0.5, 0.04, 0x6b4a2a, 0, 0.27, R0 - 0.01); b.box(0.36, 0.05, 0.12, 0x6b4a2a, 0, 0.53, R0 + 0.03);
  for (const y of [1.3, 2.5, 3.5]) b.box(0.16, 0.22, 0.03, 0x2a2350, 0, y, lerp(R0, R1, y / H) + 0.005);
  // the spiral slide: from the gallery twice round the tower down to the ground
  const turns = 2, path = [], N = 90;
  for (let i = 0; i <= N; i++) { const u = i / N, a = u * turns * TAU + Math.PI * 0.5, r = 0.95 + 0.1 * u, y = lerp(H - 0.05, 0.25, u); path.push(new T.Vector3(Math.cos(a) * r, y, Math.sin(a) * r)); }
  const curve = new T.CatmullRomCurve3(path);
  b.add(new T.TubeGeometry(curve, 160, 0.17, 8, false), K.yel, 0, 0, 0, { sy: 0.6 });
  for (let i = 4; i < N; i += 9) { const p = path[i]; b.cyl(0.02, 0.02, p.y, 0x8a8fa8, p.x, p.y / 2, p.z, { seg: 4 }); }
  b.box(0.5, 0.06, 0.3, K.blue, Math.cos(Math.PI * 0.5 + turns * TAU) * 1.05, 0.15, Math.sin(Math.PI * 0.5 + turns * TAU) * 1.05 + 0.25);
  g.add(b.mesh());
  // the light: a lamp that turns, and at night a beam
  const lamp = new T.Group(); lamp.position.y = H + 0.33; g.add(lamp);
  const lb = new Builder(); lb.sph(0.12, 0xfff2a8, 0, 0, 0, { glow: true }); lb.box(0.05, 0.2, 0.3, 0x2b2b33, 0, 0, -0.16); lamp.add(lb.mesh(false));
  const beamM = new T.MeshBasicMaterial({ color: 0xfff2a8, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide });
  const beam = new T.Mesh(new T.ConeGeometry(0.9, 9, 16, 1, true), beamM); beam.rotation.z = Math.PI / 2; beam.position.x = 4.6; lamp.add(beam);
  // riders: first up on the gallery, looking round; then one after another down the slide
  const seats = [], gal = [];
  for (let i = 0; i < 8; i++) { const s = new T.Object3D(); g.add(s); seats.push(s); gal.push(i / 8 * TAU); }
  const place = (t) => {
    const n = seats.length;
    for (let i = 0; i < n; i++) {
      const s = seats[i], t0 = 7 + i * 1.4, u = clamp((t - t0) / 2.4, 0, 1);
      if (t < t0) { const a = gal[i] + t * 0.08; s.position.set(Math.cos(a) * 0.52, H + 0.08, Math.sin(a) * 0.52); s.rotation.set(0, Math.PI / 2 - a, 0); s.userData.pose = 'stand'; }   // looking out over the island
      else if (u < 1) { curve.getPointAt(u, _tp); curve.getTangentAt(u, _tt); s.position.set(_tp.x, _tp.y + 0.12, _tp.z); s.rotation.set(0, Math.atan2(_tt.x, _tt.z), 0); s.userData.pose = ''; }
      else { const e = curve.getPointAt(1); s.position.set(e.x + 0.3, 0, e.z + 0.35 + (i % 3) * 0.2); s.rotation.set(0, 0.4, 0); s.userData.pose = 'stand'; }
    }
  };
  place(0);
  return { group: g, seats, update(dt, r) {
    lamp.rotation.y += dt * 0.9; beamM.opacity = night * 0.16;
    place(r.state === 'run' ? r.runT : 0);
  } };
}
