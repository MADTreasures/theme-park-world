/* ----- larger staff buildings, and the photo booth that rides can be fitted with ----- */
// A staff house with ten flats: two storeys, balconies and a garden. Wohnraum für zehn.
function mHouse2() {
  const g = new T.Group(), b = new Builder(), WALL = 0xf3dcb4, ROOF = 0x2f7f6a;
  plate(b, 3, 2, 0x7fb45f);
  b.box(2.5, 1.5, 1.05, WALL, 0, 0.78, -0.3); b.box(2.6, 0.08, 1.15, K.paper, 0, 0.78, -0.3);
  b.box(2.72, 0.07, 0.72, ROOF, 0, 1.72, -0.58, { rx: -0.55 }); b.box(2.72, 0.07, 0.72, ROOF, 0, 1.72, -0.02, { rx: 0.55 });
  for (const x of [-0.8, 0.8]) { b.box(0.22, 0.42, 0.22, 0x9a5a4a, x, 1.92, -0.5); b.box(0.26, 0.05, 0.26, K.inkD, x, 2.15, -0.5); }
  for (let i = 0; i < 5; i++) for (const y of [0.42, 1.12]) {
    const x = -1.0 + i * 0.5; if (y < 1 && i === 2) continue;
    b.box(0.26, 0.28, 0.03, 0xffe9a8, x, y, 0.235, { glow: true }); b.box(0.3, 0.03, 0.04, K.paper, x, y, 0.24); b.box(0.03, 0.32, 0.04, K.paper, x, y, 0.24);
    b.box(0.32, 0.05, 0.07, i % 2 ? K.red : K.teal, x, y + 0.18, 0.26);
  }
  b.box(0.32, 0.6, 0.04, K.teal, 0, 0.32, 0.24); b.sph(0.02, K.yel, 0.1, 0.32, 0.27, { seg: 5, seg2: 4 }); b.box(0.5, 0.06, 0.28, K.stone, 0, 0.06, 0.36);
  for (const x of [-0.75, 0.75]) { b.box(0.7, 0.04, 0.26, K.paper, x, 0.84, 0.36); for (let k = 0; k < 6; k++) b.box(0.025, 0.2, 0.025, K.paper, x - 0.32 + k * 0.128, 0.95, 0.48); b.box(0.7, 0.025, 0.025, K.paper, x, 1.05, 0.48); }
  for (let i = 0; i < 8; i++) { const x = -1.3 + rnd(2.6), z = 0.62 + rnd(0.25); b.ico(0.06, pick(GREENS), x, 0.09, z); b.sph(0.04, pick([K.red, K.yel, K.pink, 0xffffff]), x, 0.16, z, { seg: 5, seg2: 4 }); }
  addTree(b, -1.25, 0.6, 0.55); addTree(b, 1.25, 0.6, 0.5);
  g.add(b.mesh()); return { group: g, seats: [] };
}
// A break room for ten: a pavilion with tables, a coffee bar and a sunny terrace.
function mBreak2() {
  const g = new T.Group(), b = new Builder(), WALL = 0xf3ead2;
  plate(b, 3, 2, K.stoneD);
  b.box(1.6, 0.8, 1.0, WALL, -0.55, 0.45, -0.32); b.box(1.72, 0.07, 1.12, K.teal, -0.55, 0.88, -0.32);
  b.box(0.9, 0.42, 0.03, 0x9fd8ff, -0.75, 0.52, 0.185); b.box(0.96, 0.03, 0.04, K.teal, -0.75, 0.74, 0.19); b.box(0.96, 0.03, 0.04, K.teal, -0.75, 0.3, 0.19);
  b.box(0.32, 0.6, 0.03, K.teal, 0.05, 0.35, 0.185); b.sph(0.02, K.yel, 0.14, 0.35, 0.2, { seg: 5, seg2: 4 });
  b.cyl(0.13, 0.1, 0.22, K.paper, -0.55, 1.04, -0.32, { seg: 10 }); b.cyl(0.135, 0.135, 0.02, 0x6b3a2a, -0.55, 1.15, -0.32, { seg: 10 }); b.tor(0.065, 0.017, K.paper, -0.39, 1.04, -0.32, { seg: 8 });
  for (const [x, z] of [[0.75, -0.35], [0.75, 0.42], [-0.35, 0.55]]) {
    b.cyl(0.02, 0.02, 0.95, K.inkD, x, 0.47, z, { seg: 5 }); b.scone(0.38, 0.18, [K.yel, K.paper], 8, x, 0.97, z);
    b.cyl(0.18, 0.18, 0.03, K.wood, x, 0.36, z, { seg: 10 });
    for (const [dx, dz] of [[0.26, 0], [-0.26, 0]]) { b.box(0.13, 0.03, 0.13, K.wood, x + dx, 0.22, z + dz); b.box(0.03, 0.2, 0.03, K.inkD, x + dx, 0.11, z + dz); }
  }
  b.box(0.24, 0.52, 0.2, K.blue, -1.25, 0.3, 0.42); b.box(0.17, 0.2, 0.01, 0xcfefff, -1.25, 0.4, 0.525, { glow: true });
  addBush(b, 1.3, 0.75, 0.5);
  g.add(b.mesh()); return { group: g, seats: [] };
}
// The photo booth: a box with a lens and a flash on a post at a corner of the ride. During a ride it flashes now and
// then; riders can buy their photo when they get off.
const PHOTO = { cost: 600, upkeep: 12 };
const photoOk = (d) => d.cat === 'ride' && !d.calm && d.grp !== 'show' && d.exc >= 40;
const photoPrice = (b) => Math.max(3, Math.round(2 + excOf(b) / 30));
function photoFx(b) {
  const g = new T.Group(), m = new Builder();
  m.cyl(0.025, 0.03, 1.0, K.inkD, 0, 0.5, 0, { seg: 6 }); m.box(0.24, 0.16, 0.16, K.inkD, 0, 1.08, 0); m.box(0.24, 0.04, 0.17, K.red, 0, 1.17, 0);
  m.cyl(0.05, 0.05, 0.06, 0x2b2b33, 0, 1.08, 0.1, { rx: Math.PI / 2, seg: 10 }); m.cyl(0.035, 0.035, 0.02, 0x9fd8ff, 0, 1.08, 0.135, { rx: Math.PI / 2, seg: 10 });
  m.box(0.08, 0.05, 0.03, 0xffffff, 0.07, 1.14, 0.085, { glow: true });
  g.add(m.mesh());
  const fl = new T.Mesh(new T.SphereGeometry(0.16, 10, 8), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, depthWrite: false }));
  fl.position.set(0.07, 1.14, 0.12); fl.visible = false; g.add(fl);
  const [w, h] = [b.w, b.h], rot = b.def.k === 'custom' ? 0 : b.rot;
  // the post stands at the front corner, inside the footprint, looking at the ride
  const lx = (rot % 2 ? h : w) / 2 - 0.22, lz = (rot % 2 ? w : h) / 2 - 0.22;
  g.position.set(lx, 0, lz); g.rotation.y = Math.PI + Math.atan2(lx, lz);
  b.group.add(g); b.photoFx = { g, fl, t: rnd(1, 3), on: 0 };
}
function photoInstall(b, quiet) {
  b.photo = b.photo || { n: 0, inc: 0 }; if (!b.photoFx) photoFx(b);
  if (!quiet) { sfx('build'); toast(b.def.name + ': Die Fotoanlage ist eingebaut. Wer will, kauft nach der Fahrt sein Foto für ' + eur(photoPrice(b)) + '.', 'good', b); }
}
// while the ride runs: a flash every few seconds
function photoTick(b, dt) {
  const fx = b.photoFx; if (!fx) return;
  if (fx.on > 0) { fx.on -= dt; fx.fl.visible = fx.on > 0; fx.fl.scale.setScalar(0.6 + fx.on * 6); return; }
  if (b.state !== 'run') return;
  fx.t -= dt; if (fx.t <= 0) { fx.t = rnd(2.5, 5); fx.on = 0.12; fx.fl.visible = true; }
}
// after the ride: those who enjoyed it and have the money buy their photo
function photoSell(b, g, gain) {
  const p = photoPrice(b); if (g.cash < p) return;
  if (Math.random() > clamp(0.04 + gain * 0.006 + (g.happy - 50) * 0.0015, 0.02, 0.25)) return;   // about one rider in seven
  g.cash -= p; earn(p, 'photo'); b.photo.n++; b.photo.inc += p; g.happy = Math.min(100, g.happy + 2);
  if (Math.random() < 0.35) think(g, 'cam');
}
