/* ================= the beach: loungers, umbrellas and beach chairs on the sand ================= */
// The sand lies outside the fields of the island, so beach furniture does not use the grid: it stands anywhere on the
// strip of sand in front of land that the park owns (not on the pier). It makes the paths along that shore nicer and,
// on sunny days, sunbathers lie on the loungers and sit in the beach chairs. The sunbathers are no guests; they only
// make the beach lively.
let beachObjs = [], beachGhostOk = false, beachSpot = null;
const BEACH_IN = HALF + 0.55, BEACH_OUT = HALF + 2.85;
// the edge tile of the island nearest to a point on the sand
const beachTile = (x, z) => [clamp(Math.floor(x + HALF), 0, N - 1), clamp(Math.floor(z + HALF), 0, N - 1)];
function beachFree(x, z, k, skip) {
  const m = Math.max(Math.abs(x), Math.abs(z)); if (m < BEACH_IN || m > BEACH_OUT) return 'Hier ist kein Strand.';
  if (z > HALF && Math.abs(x - wX(HALF)) < 1.6) return 'Hier liegt der Steg.';
  const [tx, ty] = beachTile(x, z); if (!ownedAt(tx, ty)) return 'Dieser Strand liegt vor fremdem Land. Kaufe zuerst das Land dahinter.';
  for (const o of beachObjs) if (o !== skip && Math.hypot(o.bx - x, o.bz - z) < (o.k === 'bumb' || k === 'bumb' ? 0.55 : 0.75)) return 'Hier steht schon etwas.';
  return '';
}
// which way the furniture faces: towards the sea, unless the player turns it
const beachFace = (x, z) => (Math.abs(x) > Math.abs(z) ? (x > 0 ? 1 : 3) : (z > 0 ? 0 : 2));
function beachPoint(cx, cy) { const p = groundPt(cx, cy); return p ? [Math.round(p[0] * 4) / 4, Math.round(p[1] * 4) / 4] : null; }
function beachHover(cx, cy) {
  const d = DEFS[tool.k], p = beachPoint(cx, cy); if (!ghost) return;
  if (!p) { ghost.visible = false; hl.visible = false; return; }
  if (!tool.userRot) tool.rot = beachFace(p[0], p[1]);
  const err = beachFree(p[0], p[1], d.k); beachGhostOk = !err && S.money >= d.cost; beachSpot = p;
  ghost.visible = true; ghost.position.set(p[0], 0.02, p[1]); ghost.rotation.y = -tool.rot * Math.PI / 2;
  hl.visible = true; hl.position.set(p[0], 0.05, p[1]); hl.scale.set(0.9, 1, 0.9); hl.material.color.setHex(beachGhostOk ? 0x3ddbb4 : 0xff4f64);
  MAT_GHOST.color.setHex(beachGhostOk ? 0xffffff : 0xff5a6c);
}
function beachClick(cx, cy) {
  const d = DEFS[tool.k], p = beachPoint(cx, cy); if (!p) return;
  beachHover(cx, cy);
  const err = beachFree(p[0], p[1], d.k);
  if (err) { sfx('error'); toast(err, 'bad'); return; }
  if (S.money < d.cost) { sfx('error'); toast('Dafür reicht das Geld nicht.', 'bad'); return; }
  spend(d.cost, 'build'); placeBeach(d.k, p[0], p[1], tool.rot); sfx('build'); uiDirty = true;
}
function placeBeach(k, x, z, rot) {
  const d = DEFS[k], m = d.model(), [tx, ty] = beachTile(x, z);
  // x, y: the edge tile for the beauty it gives to the paths along the shore; bx, bz: where it really stands
  const ob = { id: uid++, k, def: d, beach: true, bx: x, bz: z, x: tx, y: ty, w: 1, h: 1, rot, model: m, group: m.group, removed: false, seat: m.seats && m.seats[0], bather: null, on: false, t: rnd(2, 20) };
  m.group.position.set(x, 0, z); m.group.rotation.y = -rot * Math.PI / 2; m.group.userData.obj = ob; scene.add(m.group);
  applyBeauty(ob, 1); beachObjs.push(ob);
  if (m.bather) { const f = { id: uid++, x, z, rot: 0, rr: 0, sp: 1, ph: rnd(TAU), state: 'beach', think: 0, tk: '', chatT: 0, happy: 90, nausea: 0, brave: 0.5, balloon: 0 }; dress(f, Math.random() < 0.2); f.top = pick([0, 1, 1]); f.bottom = 1; f.pack = 0; f.shades = Math.random() < 0.5 ? 1 : 0; f.legs = f.skin; if (f.kid) f.sc = 0.75; ob.bather = f; }
  return ob;
}
function removeBeach(ob) {
  ob.removed = true; scene.remove(ob.group); ob.group.traverse((o) => { if (o.geometry && !o.userData.shared) o.geometry.dispose(); });
  applyBeauty(ob, -1); beachObjs = beachObjs.filter((o) => o !== ob); colorsDirty = true;
}
function clearBeach() { for (const o of beachObjs.slice()) removeBeach(o); }
// on sunny days the sunbathers come and go
function beachTick(dt) {
  const fine = WX.sunny && WX.wet < 0.1 && night < 0.3;
  for (const o of beachObjs) {
    if (!o.bather) continue;
    o.t -= dt; if (o.t > 0) continue; o.t = rnd(25, 90);
    const was = o.on; o.on = fine && Math.random() < 0.7; if (was !== o.on) colorsDirty = true;
  }
}
const beachSave = () => beachObjs.map((o) => [o.k, Math.round(o.bx * 100) / 100, Math.round(o.bz * 100) / 100, o.rot]);
function beachLoad(list) { clearBeach(); if (Array.isArray(list)) for (const e of list) if (DEFS[e[0]] && DEFS[e[0]].beach) placeBeach(e[0], +e[1], +e[2], +e[3] || 0); }
