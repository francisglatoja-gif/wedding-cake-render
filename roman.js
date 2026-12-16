// (expressions live in face.js: blendable reference faces + animated tracks. Old names such as stern / shock / snore still work.)

// ---------------- Roman-era cast (our own designs), built on the Pen / blob / face helpers above ----------------
const STEEL = "#aeb6bf", BRASS = "#d9a845", LEATHER = "#7a4a2a";
export const OUTFITS = {
  legion: { tunic: "#b8322f", cape: "#8f2228", skin: SKIN, helmet: true, armor: true, spear: true, shield: true },
  old: { tunic: "#9c4a3c", cape: "#6e3330", skin: "#f3d6bb", helmet: "old", armor: true, spear: true, shield: false, beard: "#f4f1ea", brows: "#f4f1ea" },
  toga: { tunic: "#f1ead8", skin: "#f5c9a0", toga: "#6b3c8f", hair: "#3b2a20", stout: true },
  civA: { tunic: "#4f7fb8", skin: "#f5c9a0", hair: "#5a3b2a" },
  civB: { tunic: "#d9a441", skin: SKIN, hair: "#2b211c", dress: "#c25a7a" },
  civC: { tunic: "#5d8a3a", skin: "#c99067", hair: "#1e1714", stout: true },
  workA: { tunic: "#8a5d3b", skin: "#f5c9a0", cap: "#c2733a", apron: "#d8c9a6" },
  workB: { tunic: "#3f6a6f", skin: "#ecd0b6", cap: "#5b4a8a", moustache: "#4a3020" },
};

// ---------------- Pinoy everyday cast. Options: tunic, dress, apron, cap, hair, beard, moustache, brows, stout, toga band + long, lashes, blush, earring, clip, glasses, wrinkles, mole ----------------
// Skin tones run warm morena -> deep kayumanggi. Pick one per character and keep it fixed across shots.
const MORENA = "#d9a77c", KAYUMANGGI = "#c68b5e", MAITIM = "#a8693f", MAPUTLA = "#e6bf99", WHITE_HAIR = "#f1efe9";
Object.assign(OUTFITS, {
  // long: true = long hair (back layer + front locks) with lashes and blush. All women and girls use it.
  lola:      { tunic: "#e8d9b8", dress: "#7a9e6a", skin: MORENA, hair: WHITE_HAIR, brows: WHITE_HAIR, long: true, wrinkles: true, glasses: "#5a4a3a", earring: "#e6c068", clip: "#c9a227" },
  lolo:      { buttons: "#8a6a4a", pocket: true, tunic: "#efe8d6", skin: KAYUMANGGI, hair: WHITE_HAIR, brows: WHITE_HAIR, moustache: "#d9d6cf", wrinkles: true, glasses: "#4a3a2a" },
  nanay:     { tunic: "#e9c46a", dress: "#4f9a8a", skin: MORENA, hair: "#2a1d18", long: true, earring: "#f2d27a", wrinkles: false, mole: 1 },
  tatayDrayber: { stripes: { color: "#e8eef4", n: 14 }, buttons: "#e8eef4", pocket: true, tunic: "#3f6a8a", cap: "#2f3b4a", skin: MAITIM, moustache: "#2a1d18", wrinkles: true },
  tatayKarpintero: { tunic: "#8a6a3b", cap: "#e0b23a", apron: "#b9a57a", skin: KAYUMANGGI, wrinkles: true, mole: -1 },
  bata:      { tunic: "#f4f1ea", skin: MORENA, hair: "#1e1714", toga: "#2b3a67" },
  batang_babae: { tunic: "#f4f1ea", dress: "#2b3a67", skin: MAPUTLA, hair: "#1e1714", long: true, clip: "#d9577a" },
  graduate:  { tunic: "#1f1f2a", cap: "#1f1f2a", toga: "#c9a227", skin: MORENA, long: true, hair: "#2a1d18", earring: "#f2d27a" },
  binata:    { tunic: "#4a6fa5", skin: KAYUMANGGI, hair: "#1e1714" },
  dalaga:    { tunic: "#f4e1d2", dress: "#d9577a", skin: MAPUTLA, hair: "#2a1d18", long: true, clip: "#f2c14e", earring: "#ffffff" },
  marites:   { tunic: "#f2c14e", dress: "#e0568a", skin: KAYUMANGGI, hair: "#3b2a20", stout: true, long: true, earring: "#e0568a", glasses: "#e0568a", mole: 1 },
  tatayOpisina: { tunic: "#eef2f7", tie: "#b03a48", buttons: "#9aa6b8", pocket: true, hair: "#1e1714", skin: KAYUMANGGI },
  tindera:   { tunic: "#6d9a5a", apron: "#e8d9b8", skin: MORENA, hair: "#2a1d18", long: true, earring: "#d9a845" },
  kuya:      { tunic: "#d1453b", cap: "#222831", skin: MAITIM },
  tanod:     { buttons: "#e6c068", pocket: true, tunic: "#2f5a8a", cap: "#2f5a8a", skin: KAYUMANGGI, moustache: "#2a1d18", stout: true, wrinkles: true },
  nars:      { buttons: "#6fb7c9", pocket: true, tunic: "#e8f3f2", cap: "#e8f3f2", skin: MORENA, hair: "#2a1d18", long: true, earring: "#9fd4ff" },
});
if (typeof CC_PINOY_CAST !== "undefined") Object.assign(OUTFITS, CC_PINOY_CAST);

/** galea: iron bowl, brass brow band, cheek guards, transverse red crest */
const galea = (p, H, cx, hc, light, thick, ow, old, u) => {
  const crest = old ? "#8d4b3f" : "#d2372f", bowl = old ? "#8f8a7e" : STEEL;
  // crest (behind the bowl top)
  const cy0 = hc - H.b * 0.98;
  const cr = ellPts(cx, cy0, 0.66 * 2 * H.a, 0.42 * 2 * H.b, 180, 360, 0, 40);
  cr.push([cx + 0.66 * 2 * H.a * 0.98, cy0 + 4 * u], [cx - 0.66 * 2 * H.a * 0.98, cy0 + 4 * u]);
  const crP = [...ellPts(cx, cy0 + 2 * u, 0.62 * 2 * H.a, 0.36 * 2 * H.b, 180, 360, 0, 40)];
  p.shadedFill(crP, crest, mul(crest, [0.7, 0.62, 0.7]), light, 0.62 * 2 * H.a, 0.3);
  p.clip(crP, () => { for (let i = -9; i <= 9; i++) p.stroke([[cx + i * 7.4 * u, cy0], [cx + i * 9.4 * u, cy0 - 0.62 * H.b * Math.cos(i / 11)]], 1.4 * u, mul(crest, [0.62, 0.55, 0.62])); });
  if (old) p.clip(crP, () => { for (let i = 0; i < 6; i++) p.ell(cx + (i - 3) * 22 * u, cy0 - 18 * u - (i % 2) * 10 * u, 9 * u, 5 * u, "#6f6a5e", 0); });
  p.inkRing(crP, ow * 0.85, thick);
  p.poly(rrect(cx - 10 * u, cy0 - 6 * u, cx + 10 * u, cy0 + 6 * u, 3 * u), BRASS, 2 * u);
  // bowl: upper head cap
  const bandY = hc - H.b * 0.42;
  const bp = ellPts(cx, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
  p.shadedFill(bp, bowl, mul(bowl, [0.62, 0.64, 0.72]), light, H.a, 0.4);
  p.clip(bp, () => {
    p.stroke(ellPts(cx - 20 * u, bandY - 0.3 * H.b, 0.25 * H.a, 0.18 * H.b, 200, 300, 0, 16), 4 * u, "#ffffff55");
    if (old) for (let i = 0; i < 9; i++) p.ell(cx + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (3 + (i % 3) * 2) * u, (2 + (i % 2)) * u, "#8a4b22", 0);
  });
  p.inkRing(bp, ow * 0.9, thick);
  p.band([[cx - H.a * 1.04, bandY], [cx + H.a * 1.04, bandY]], old ? "#a88a4a" : BRASS, 7 * u, 1.8 * u, "round");
  for (const s of [-1, 1]) p.dot(cx + s * 0.55 * H.a, bandY, 2.2 * u, "#fff3c4");
};
const cheeks = (p, H, cx, hc, light, ow, old, u) => {
  const bowl = old ? "#8f8a7e" : STEEL;
  for (const s of [-1, 1]) {
    const x0 = cx + s * 0.78 * H.a, x1 = cx + s * 1.07 * H.a, y0 = hc - H.b * 0.42, y1 = hc + H.b * 0.48;
    const pts = [[x0, y0], [x1, y0], [x1 - s * 0.04 * H.a, y1 - 0.1 * H.b], [x0 + s * 0.06 * H.a, y1], [x0 - s * 0.05 * H.a, (y0 + y1) / 2]];
    p.shadedFill(pts, bowl, mul(bowl, [0.62, 0.64, 0.72]), light, 0.2 * H.a, 0.3);
    p.poly(pts, null, ow * 0.8);
    p.dot((x0 + x1) / 2, (y0 + y1) / 2 - 0.05 * H.b, 2.2 * u, BRASS);
  }
};
const cobweb = (p, cx, cy, r, u) => {
  const g = p.g; g.save(); g.globalAlpha = 0.8;
  for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.05 + 0.9 * i / 6); p.stroke([[cx, cy], [cx + Math.cos(a) * r, cy + Math.sin(a) * r]], 1.1 * u, "#f2f2f2"); }
  for (let k = 1; k <= 4; k++) { const rr = r * k / 4.3, pts = []; for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.05 + 0.9 * i / 6); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } p.stroke(pts, 1 * u, "#f2f2f2"); }
  g.restore();
};


// ================= scene-lit white heads (no pre-drawn faces: the shading is solved every time the card is drawn) =================
// The head is a pure-white ellipsoid. A single hard cel shadow is cut where (surface normal . light) crosses a threshold, plus one small
// rim highlight along the edge. The light is a vector in the card's own space (x right, y up, z toward the viewer), set by the engine
// from the scene before every card is drawn (setSceneLight). Turning the head (yaw / facing) rotates the face normal, so the terminator moves.
export const SCENE = { dir: [-0.5, 0.62, 0.6], shadow: "#c2cae8", amt: 1, night: 0, sunCol: "#fff7e6" };
const nrm3 = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
/** direction TO the light as seen from the camera: az 0 = behind the camera (front light), +90 = from the right of the screen, -90 = from the left, 180 = behind the subject (backlight); el = degrees above the horizon */
export const sunView = (az, el) => { const A = rad(az), E = rad(el); return nrm3([Math.cos(E) * Math.sin(A), Math.sin(E), Math.cos(E) * Math.cos(A)]); };
/** called by the engine before each card: dir = light in card space; opts: flip, roll (deg), shadow (cel shadow colour), amt (0..1), night (0..1), sunCol (lit highlight tint) */
export const setSceneLight = (dir, o = {}) => {
  let [x, y, z] = nrm3(dir);
  if (o.roll) { const r = -rad(o.roll), c = Math.cos(r), sn = Math.sin(r); [x, y] = [x * c - y * sn, x * sn + y * c]; }
  if (o.flip) x = -x;
  SCENE.dir = [x, y, z];
  SCENE.night = o.night ?? 0;
  SCENE.shadow = o.shadow || (SCENE.night > 0.5 ? "#9fb0dc" : "#c2cae8");
  SCENE.amt = o.amt ?? 1;
  SCENE.sunCol = o.sunCol || "#fff7e6";
};
/** short string of the light state: the engine appends it to a card's cache key so the card redraws when the light (or the card's mirroring) changes */
export const lightSig = () => SCENE.dir.map((v) => Math.round(v * 40)).join(",") + SCENE.shadow + Math.round(SCENE.amt * 20) + "n" + Math.round(SCENE.night * 20) + SCENE.sunCol;

/** white head: pure-white base (stays crisp clean white even at dark night!) + one real-sun cel shadow + one crisp rim highlight. */
const litHead = (p, hp, H, cx, hc, ang, o = {}) => {
  const g = p.g, u = (2 * H.a) / 100;
  // Clean pure white even at dark night (never muddy gray!)
  const base = o.base || (SCENE.night > 0.5 ? "#f9fbff" : "#ffffff");
  const shadowCol = o.shadow || SCENE.shadow, amt = o.amt ?? SCENE.amt;
  // light in head-local canvas coordinates (y down), undoing the head's own rotation
  const Ls = o.dir || SCENE.dir, A = -rad(ang), ca = Math.cos(A), sa = Math.sin(A);
  const Lx = Ls[0] * ca - -Ls[1] * sa, Ly = Ls[0] * sa + -Ls[1] * ca, Lz = Ls[2];
  const psi = rad(o.yaw || 0), m = o.turn ?? 0.55, F = [Math.sin(psi), 0, Math.cos(psi)];
  const a = H.a, b = H.b, c = 0.5 * (a + b) * 0.95, thr = o.thr ?? 0.12;
  const f = (x, y) => { // lit amount at a head-local offset (x, y from the head centre)
    const U = x / a, V = y / b, w = Math.sqrt(Math.max(0, 1 - U * U - V * V));
    let n = [U / a, V / b, w / c]; n = nrm3(n); n = nrm3([n[0] + m * F[0], n[1] + m * F[1], n[2] + m * F[2]]);
    return n[0] * Lx + n[1] * Ly + n[2] * Lz - thr;
  };
  // screen-plane direction toward the light (d) and its perpendicular (e)
  let dl = Math.hypot(Lx, Ly); let dx = Lx / (dl || 1), dy = Ly / (dl || 1); if (dl < 0.06) { dx = -0.7071; dy = -0.7071; }
  const ex = -dy, ey = dx, S = 1.25 * Math.max(a, b), T = 1.2 * Math.max(a, b);
  // shadow boundary: for each line across the head, walk away from the light until the surface turns dark
  const edge = [], N = 44, K = 30;
  for (let i = 0; i <= N; i++) {
    const t = -T + (2 * T * i) / N;
    const at = (s) => f(s * dx + t * ex, s * dy + t * ey);
    let sb;
    if (at(S) < 0) sb = S; // whole line in shadow
    else if (at(-S) >= 0) sb = -S; // whole line lit
    else { let hi = S, lo = -S; for (let k = 0; k < K; k++) { const mid = 0.5 * (hi + lo); if (at(mid) >= 0) hi = mid; else lo = mid; } sb = 0.5 * (hi + lo); }
    edge.push([Math.min(sb, (o.maxShade ?? 0.34) * Math.max(a, b)), t]); // cap: keeps a clean crisp lit crescent even when backlit
  }
  const toP = (s, t) => [cx + s * dx + t * ex, hc + s * dy + t * ey];
  const sh = edge.map(([s, t]) => toP(s, t)); sh.push(toP(-3 * S, T), toP(-3 * S, -T));
  // base clean white
  p.path(hp, true); g.fillStyle = base; g.fill();
  if (amt > 0.001) {
    p.clip(hp, () => { g.save(); g.globalAlpha = Math.min(1, amt); p.path(sh, true); g.fillStyle = shadowCol; g.fill(); g.restore(); });
  }
  // rim highlight: a crisp tapered sliver just inside the ink along the edge following the real light vector
  const side = (o.rim ?? "shadow"); if (side === "none") return;
  const n = hp.length; let mx = 0, my = 0; for (const [x, y] of hp) { mx += x / n; my += y / n; }
  const sgn = side === "lit" ? 1 : -1, phi0 = Math.atan2(sgn * dy, sgn * dx), span = rad(side === "lit" ? 34 : 46);
  const outer = [], inner = [], gap = [];
  const inset = (q, k) => { const vx = mx - q[0], vy = my - q[1], l = Math.hypot(vx, vy) || 1; return [q[0] + (vx / l) * k, q[1] + (vy / l) * k]; };
  for (let i = 0; i < n; i++) {
    const q = hp[i]; let dl2 = Math.atan2(q[1] - my, q[0] - mx) - phi0; dl2 = Math.atan2(Math.sin(dl2), Math.cos(dl2));
    const k = 1 - Math.abs(dl2) / span; if (k <= 0) continue;
    const th = (side === "lit" ? 3.8 : 4.6) * u * Math.pow(Math.sin(k * Math.PI / 2), 0.8), o0 = 3.2 * u;
    outer.push(inset(q, o0)); inner.push(inset(q, o0 + th)); if (side === "lit") gap.push(inset(q, o0 + th + 0.9 * u * Math.sqrt(k)));
  }
  if (outer.length > 3) {
    if (side === "lit") { p.stroke(gap, 1.3 * u, shadowCol); }
    const band = [...outer, ...inner.reverse()];
    p.path(band, true); g.fillStyle = "#ffffff"; g.fill();
  }
};

// ================= 3D-skeleton -> fresh per-frame 2D cartoon redraw =================
const skLimbPath = (a, b, c) => {
  const d1 = Math.hypot(b[0] - a[0], b[1] - a[1]), d2 = Math.hypot(c[0] - b[0], c[1] - b[1]);
  if (d1 < 2 || d2 < 2) return [a, b, c];
  const f = Math.min(0.24, 16 / Math.max(d1, d2, 1));
  return [a, ...curve(lerp2(b, a, f), b, lerp2(b, c, f), 6), c];
};
const skCrease = (p, a, b, c, u) => {
  const v1x = a[0] - b[0], v1y = a[1] - b[1], l1 = Math.hypot(v1x, v1y) || 1;
  const v2x = c[0] - b[0], v2y = c[1] - b[1], l2 = Math.hypot(v2x, v2y) || 1;
  const dot = (v1x * v2x + v1y * v2y) / (l1 * l2);
  if (dot < -0.78) return; // nearly straight: no crease
  const bx = v1x / l1 + v2x / l2, by = v1y / l1 + v2y / l2, bl = Math.hypot(bx, by);
  if (bl < 0.05) return;
  const ux = bx / bl, uy = by / bl, px = -uy, py = ux;
  for (const k of [-1, 1]) {
    p.stroke([[b[0] + ux * 1.4 * u + px * k * 2.2 * u, b[1] + uy * 1.4 * u + py * k * 2.2 * u],
              [b[0] + ux * 5.2 * u + px * k * 3.6 * u, b[1] + uy * 5.2 * u + py * k * 3.6 * u]], 1.15 * u, "#2a143099");
  }
};
const skDrawFoot = (p, ankle, sole, heel, toe, side, u, col, helmet, isFar) => {
  const fill = isFar ? mul(col, [0.85, 0.84, 0.90]) : col;
  let dx = toe[0] - heel[0], dy = toe[1] - heel[1], len = Math.hypot(dx, dy);
  let p0, p1;
  if (len < 13 * u) {
    // Front/back foreshortened foot: draw clean rounded cartoon shoe centered on sole
    const hw = 7.5 * u, hh = 4.6 * u, cx = sole[0] + side * 2.5 * u, cy = sole[1] - hh * 0.55;
    p.ell(cx, cy, hw, hh, fill, 2.2 * u);
    p.ell(cx - side * 1.2 * u, cy - 1.5 * u, hw * 0.42, hh * 0.28, "#ffffff44", 0);
    return;
  }
  const ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
  // Keep normal pointing UP on screen (negative Y)
  const upSgn = ny < 0 ? 1 : -1, upx = nx * upSgn, upy = ny * upSgn;
  const th = 7.4 * u;
  p0 = [heel[0] - ux * 2 * u, heel[1] - uy * 2 * u];
  p1 = [toe[0] + ux * 3.5 * u, toe[1] + uy * 3.5 * u];
  // Rounded cartoon shoe/sandal polygon with flat grounded sole along heel->toe
  const pts = [
    [p0[0], p0[1]],
    [p1[0] - ux * 3 * u, p1[1] - uy * 3 * u],
    [p1[0] + upx * th * 0.35, p1[1] + upy * th * 0.35],
    [p1[0] - ux * 3.5 * u + upx * th * 0.88, p1[1] - uy * 3.5 * u + upy * th * 0.88],
    [ankle[0] + ux * 3 * u + upx * th * 0.95, ankle[1] + uy * 3 * u + upy * th * 0.95],
    [p0[0] + upx * th * 0.85, p0[1] + upy * th * 0.85],
  ];
  p.poly(pts, fill, 2.2 * u);
  p.stroke([[p0[0] + ux * 4 * u + upx * th * 0.55, p0[1] + uy * 4 * u + upy * th * 0.55],
            [p1[0] - ux * 5 * u + upx * th * 0.5, p1[1] - uy * 5 * u + upy * th * 0.5]], 1.4 * u, "#ffffff44");
  if (helmet) {
    for (let k = 1; k <= 3; k++) {
      const t = k * 0.16;
      const sx = ankle[0] + upx * k * 8 * u, sy = ankle[1] + upy * k * 8 * u;
      p.stroke([[sx - 4 * u, sy], [sx + 4 * u, sy - 1.5 * u]], 2 * u, LEATHER);
    }
  }
};
const skDebugOverlay = (p, J, sk, u) => {
  const g = p.g; g.save();
  const bone = (a, b, col) => p.stroke([a, b], 2.2 * u, col);
  bone(J.hips, J.waist, "#00e5ff"); bone(J.waist, J.chest, "#00e5ff"); bone(J.chest, J.neck, "#00e5ff"); bone(J.neck, J.head, "#00e5ff");
  bone(J.hips, J.hipL, "#ffab40"); bone(J.hipL, J.kneeL, "#ffab40"); bone(J.kneeL, J.ankleL, "#ffab40"); bone(J.heelL, J.toeL, "#ffab40");
  bone(J.hips, J.hipR, "#69f0ae"); bone(J.hipR, J.kneeR, "#69f0ae"); bone(J.kneeR, J.ankleR, "#69f0ae"); bone(J.heelR, J.toeR, "#69f0ae");
  bone(J.chest, J.shL, "#ff80ab"); bone(J.shL, J.elbowL, "#ff80ab"); bone(J.elbowL, J.handL, "#ff80ab");
  bone(J.chest, J.shR, "#b388ff"); bone(J.shR, J.elbowR, "#b388ff"); bone(J.elbowR, J.handR, "#b388ff");
  for (const k of ["hips", "chest", "head", "kneeL", "kneeR", "elbowL", "elbowR", "handL", "handR"]) {
    p.dot(J[k][0], J[k][1], 3.4 * u, "#ffffff"); p.dot(J[k][0], J[k][1], 2.1 * u, "#111111");
  }
  // Planted foot rings: bright green when locked to ground, amber when airborne/swinging
  for (const [k, pl] of [["soleL", sk.footContact.L], ["soleR", sk.footContact.R]]) {
    p.ell(J[k][0], J[k][1], 6 * u, 3.2 * u, pl ? "#00e676cc" : "#ffca28aa", 1.5 * u);
  }
  g.restore();
};

/** Full 3D-skeleton-driven 2D cartoon renderer: projects every 3D joint to 2D and redraws body, bent knees/elbows,
 *  grounded feet, wrapped clothing, dress, face, hair, and hat fresh on every single frame. */
const drawSkeletonPose = (p, O, opts) => {
  const { expr = "neutral", blink = 0, look = 0, facing = 0, seed = 3, nohelmet = false, web = false,
    grip = null, layer = null, headDy = 0, lookY = 0, blinkL = 0, blinkR = 0, s = 1 } = opts;
  const anchor = opts.anchor || [0, 0, 0];
  const sk = opts.skeleton || solveSkeleton(opts.pose || opts.action, anchor, {
    s, stout: !!O.stout, yaw: opts.yaw, bodyYaw: opts.bodyYaw, headYaw: opts.headYaw,
    gripsWorld: opts.gripsWorld, L: opts.L, R: opts.R, wv: opts.wv, lift: opts.lift, f: opts.f, seed,
  });
  const duPerM = 1000 / (2.25 * (s || 1));
  const proj = opts.proj || ((w) => [300 + (w[0] - anchor[0]) * duPerM, 975 - (w[1] - anchor[1]) * duPerM, w[2] - anchor[2]]);
  const J = {};
  for (const [k, w] of Object.entries(sk.world)) J[k] = proj(w);

  const FACEV = resolveFace(opts.face ?? expr);
  const white = opts.white ?? true, lid = lidOf(blink), skin = white ? "#ffffff" : (O.skin ?? SKIN);
  const camYaw = opts.camYaw ?? 0;
  const relBodyYaw = skWrapDeg(sk.chestYaw - camYaw) + 22 * facing;
  const relHeadTurn = skWrapDeg(sk.headYaw - camYaw);
  const back = Math.abs(clWrap(rad(relHeadTurn))) > rad(100);
  const headYaw = back ? relHeadTurn : Math.max(-70, Math.min(70, relHeadTurn));
  const facingE = facing + 3.2 * Math.sin(rad(headYaw)), squeeze = Math.max(0.55, Math.cos(rad(headYaw)));
  const light = Math.hypot(SCENE.dir[0], SCENE.dir[1]) > 0.05 ? Math.atan2(-SCENE.dir[1], SCENE.dir[0]) : rad(-120);
  const H = headBlob(seed, 118, 0), fc = Math.max(-1, Math.min(1, facingE));
  H.asym = H.asym * (1 - Math.abs(fc)) + Math.abs(H.asym) * fc;
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const thick = thickAngle(light), ow = 5 * u;
  const legCol = mix(O.tunic, INK, 0.62), armCol = mix(O.tunic, INK, 0.5);
  const sandalCol = O.helmet ? LEATHER : "#5a3b2a";
  const helmet = !!O.helmet && !nohelmet, old = O.helmet === "old";

  // Report grip reach miss in design pixels (matching engine warning check)
  const report = {
    miss: { L: (sk.armMeta.L.miss || 0) * duPerM, R: (sk.armMeta.R.miss || 0) * duPerM },
    skeleton: sk,
  };

  // Front hand layer for gripping real objects (drawn over the prop)
  if (layer) {
    const sideKey = layer === "hand-L" ? "L" : "R";
    const hd = sideKey === "L" ? J.handL : J.handR;
    const G = grip && grip[sideKey];
    if (G || sk.armMeta[sideKey].isGrip) clGrip(p, hd[0], hd[1], G ? (G.a ?? 0) : 0, u, "fingers");
    p.rot = null;
    return report;
  }

  p.rot = null;
  const torsoZ = (J.hips[2] + J.chest[2]) * 0.5;
  // Spine geometry in 2D design space
  const svx = J.chest[0] - J.hips[0], svy = J.chest[1] - J.hips[1];
  const sLen2D = Math.hypot(svx, svy) || 1;
  const torsoAng = Math.atan2(svx, -svy); // radians, 0 = upright
  const torsoDeg = torsoAng * 180 / Math.PI;
  const restSpine = sk.dim.spine * duPerM;
  const spineScale = Math.max(0.58, Math.min(1.16, sLen2D / Math.max(1, restSpine)));

  // Head geometry in 2D design space
  const hvx = J.head[0] - J.neck[0], hvy = J.head[1] - J.neck[1];
  const headAngDeg = Math.atan2(hvx, -hvy) * 180 / Math.PI;
  const cx = 300, chinRef = 385, hcRef = chinRef - H.b;

  // Limb draw helpers (depth-shaded when behind torso)
  const drawLeg = (sideKey, isFar) => {
    const sd = sideKey === "L" ? -1 : 1;
    const hip = sideKey === "L" ? J.hipL : J.hipR;
    const knee = sideKey === "L" ? J.kneeL : J.kneeR;
    const ankle = sideKey === "L" ? J.ankleL : J.ankleR;
    const sole = sideKey === "L" ? J.soleL : J.soleR;
    const heel = sideKey === "L" ? J.heelL : J.heelR;
    const toe = sideKey === "L" ? J.toeL : J.toeR;
    const col = isFar ? mul(legCol, [0.85, 0.84, 0.90]) : legCol;
    p.rot = null;
    clTube(p, skLimbPath(hip, knee, ankle), 6.0 * u, col, u, true);
    skCrease(p, hip, knee, ankle, u);
    skDrawFoot(p, ankle, sole, heel, toe, sd, u, sandalCol, !!O.helmet, isFar);
  };

  const drawArm = (sideKey, isFar) => {
    const sh = sideKey === "L" ? J.shL : J.shR;
    const el = sideKey === "L" ? J.elbowL : J.elbowR;
    const hd = sideKey === "L" ? J.handL : J.handR;
    const meta = sk.armMeta[sideKey];
    const G = grip && grip[sideKey];
    const col = isFar ? mul(armCol, [0.85, 0.84, 0.90]) : armCol;
    p.rot = null;
    clTube(p, skLimbPath(sh, el, hd), 5.3 * u, col, u, true);
    skCrease(p, sh, el, hd, u);
    if (G || meta.isGrip) { clGrip(p, hd[0], hd[1], G ? (G.a ?? 0) : 0, u, "palm"); return; }
    p.dot(hd[0], hd[1], 5.6 * u);
    p.dot(hd[0] + Math.sign(SCENE.dir[0] || -1) * 1.8 * u, hd[1] - Math.sign(SCENE.dir[1] || 1) * 1.8 * u, 1.3 * u, "#ffffff55");
    if (meta.finger) {
      const dx = hd[0] - el[0], dy = hd[1] - el[1], l = Math.hypot(dx, dy) || 1;
      p.stroke([[hd[0], hd[1]], [hd[0] + dx / l * 14 * u, hd[1] + dy / l * 14 * u]], 2.6 * u);
    }
    if (meta.thumb) p.stroke([[hd[0], hd[1]], [hd[0] + Math.sign(hd[0] - J.chest[0] || 1) * 6 * u, hd[1] - 12 * u]], 2.6 * u);
  };

  // Depth sort legs & arms against torsoZ every frame!
  const legs = [
    { key: "L", z: (J.hipL[2] + J.kneeL[2] + J.ankleL[2]) / 3 },
    { key: "R", z: (J.hipR[2] + J.kneeR[2] + J.ankleR[2]) / 3 },
  ].sort((a, b) => a.z - b.z);
  const arms = [
    { key: "L", z: (J.shL[2] + J.elbowL[2] + J.handL[2]) / 3 },
    { key: "R", z: (J.shR[2] + J.elbowR[2] + J.handR[2]) / 3 },
  ].sort((a, b) => a.z - b.z);

  // ---- 1. Cape behind everything ----
  if (O.cape) {
    const cTopY = J.chest[1], cBotY = J.hips[1] + 0.55 * HH;
    const cp = [[J.chest[0] - 0.48 * W, cTopY], [J.chest[0] + 0.48 * W, cTopY], [J.hips[0] + 0.60 * W, cBotY], [J.hips[0], cBotY + 0.06 * HH], [J.hips[0] - 0.60 * W, cBotY]];
    p.gradFill(cp, O.cape, mul(O.cape, [0.6, 0.6, 0.7]), light); p.inkRing(cp, ow * 0.8, thick);
  }

  // ---- Long hair helper (anchored to live neck/head, hangs naturally!) ----
  const hangSk = (pts) => pts.map(([x, y]) => {
    const w = y <= chinRef ? 1 : Math.max(0.28, 1 - (y - chinRef) / (0.85 * HH));
    const sx = x - Math.sin(rad(headYaw)) * 0.2 * H.a;
    const [rx_, ry_] = rotAbout([sx, y], rad(headAngDeg * w), [cx, chinRef]);
    return [rx_ + (J.neck[0] - cx), ry_ + (J.neck[1] - chinRef) + headDy * w];
  });
  const hairBackSk = () => {
    const hcol = O.hair, yc = chinRef + 0.5 * HH, rx = 1.2 * H.a, ry = 0.36 * HH;
    const bh = hangSk([[cx + 1.04 * H.a, hcRef - 0.1 * H.b], [cx + rx, chinRef], ...ellPts(cx, yc, rx, ry, 0, 180, 0, 28), [cx - rx, chinRef], [cx - 1.04 * H.a, hcRef - 0.1 * H.b]]);
    p.poly(bh, hcol, 0); clShadeHead(p, bh, J.neck[0], J.neck[1], rx * 1.1, headAngDeg, u, 0.75); p.inkRing(bh, ow * 0.9, thick);
    p.clip(bh, () => { for (let i = -4; i <= 4; i++) p.stroke(hangSk([[cx + i * 0.2 * H.a, chinRef + 0.05 * HH], [cx + i * 0.23 * H.a, chinRef + 0.45 * HH], [cx + i * 0.25 * H.a, yc + ry * 0.8]]), 1.3 * u, mul(hcol, [0.7, 0.68, 0.74])); });
  };
  if (O.long && O.hair && !back) hairBackSk();
  if (!back && typeof ccHairBack === "function") ccHairBack(p, O, H, cx, hcRef, chinRef, HH, u, ow, thick, headAngDeg, headYaw + 22 * facing, hangSk);

  // ---- 2. Back legs & back arms (for dresses, draw both legs behind the skirt so the dress drapes naturally over thighs!) ----
  for (const lg of legs) if (O.dress || lg.z < torsoZ - 0.015) drawLeg(lg.key, lg.z < torsoZ - 0.015);
  for (const ar of arms) if (ar.z < torsoZ - 0.015) drawArm(ar.key, true);

  // ---- 3. Dynamic Torso + Dress/Skirt + Wrapped Clothing (aligned to live hips -> chest!) ----
  const dress = !!O.dress;
  // Local torso coordinate system centered horizontally at tcx = J.hips[0], vertically from hipBot up to chestTop, rotated by torsoAng around J.hips!
  const torsoBaseH = (O.stout ? 1.12 : 1.08) * HH * spineScale;
  const localHipY = J.hips[1], localBot = localHipY + 0.14 * HH, localTop = localHipY - torsoBaseH;
  const tcx = J.hips[0];
  const T = { a: (0.4 * W) / 1.06 * (O.stout ? 1.12 : 1), b: 0.5 * (localBot - (localTop - 0.12 * HH)), nTop: 2.2, nBot: 2.6, egg: O.stout ? 0.17 : 0.12, asym: 0.04 * Math.sin(rad(relBodyYaw)), rot: 0, noise: 0.006, seed: seed + 7 };
  const tcy = localBot - T.b;
  const tp = blobPts(tcx, tcy, T);

  // Draw flexible skirt/dress that drapes naturally over the live hips and knees!
  if (dress) {
    p.rot = null;
    const midK = [(J.kneeL[0] + J.kneeR[0]) / 2, (J.kneeL[1] + J.kneeR[1]) / 2];
    const hemL = lerp2(J.kneeL, J.ankleL, 0.35), hemR = lerp2(J.kneeR, J.ankleR, 0.35);
    const hipRight = [Math.cos(torsoAng), Math.sin(torsoAng)];
    const wHip = T.a * 0.96, wTop = T.a * 0.85;
    const hL = [J.hips[0] - hipRight[0] * wHip, J.hips[1] - hipRight[1] * wHip];
    const hR = [J.hips[0] + hipRight[0] * wHip, J.hips[1] + hipRight[1] * wHip];
    const cL = [J.chest[0] - hipRight[0] * wTop, J.chest[1] - hipRight[1] * wTop];
    const cR = [J.chest[0] + hipRight[0] * wTop, J.chest[1] + hipRight[1] * wTop];
    // Order left/right hem corners cleanly so polygon never self-intersects when turning/sitting
    const pA = hemL[0] <= hemR[0] ? hemL : hemR;
    const pB = hemL[0] <= hemR[0] ? hemR : hemL;
    const flare = 0.24 * W;
    const botL = [pA[0] - flare * 0.55, Math.max(pA[1], J.hips[1] + 0.12 * HH)];
    const botR = [pB[0] + flare * 0.55, Math.max(pB[1], J.hips[1] + 0.12 * HH)];
    const botMid = [(botL[0] + botR[0]) / 2, Math.max(botL[1], botR[1]) + 0.05 * HH];
    const dp = [cL, cR, hR, ...curve(hR, [(hR[0] + botR[0]) / 2 + 12 * u, (hR[1] + botR[1]) / 2], botR, 5), botMid, ...curve(botL, [(hL[0] + botL[0]) / 2 - 12 * u, (hL[1] + botL[1]) / 2], hL, 5)];
    const SD = clSurface(dp, relBodyYaw);
    p.poly(dp, O.dress, 0);
    p.clip(dp, () => {
      const topY = Math.min(J.hips[1], midK[1]), botY = Math.max(botL[1], botR[1]);
      for (let k = 0; k < 8; k++) { const th = k * Math.PI / 4 + 0.3; clFold(p, SD, [th, topY], [th * 1.02, botY - 4 * u], u, 0.85); }
      if (O.stripes) for (let k = 0; k < (O.stripes.n ?? 14); k++) { const th = k * 2 * Math.PI / (O.stripes.n ?? 14); clLine(p, SD, [[th, J.chest[1]], [th, botY]], 2.6 * u, O.stripes.color); }
      if (typeof ccDressDetails === "function") ccDressDetails(p, O, SD, topY, botY, u);
    });
    clLightCloth(p, dp, u); p.inkRing(dp, ow, thick); clEdge(p, dp, u);
  }

  // Rotated torso frame following hips -> chest!
  p.rot = torsoAng ? [torsoAng, J.hips[0], J.hips[1]] : null;
  if (!dress) {
    const skPoly = [[tcx - 0.92 * T.a, localBot - 0.2 * HH], [tcx + 0.92 * T.a, localBot - 0.2 * HH], [tcx + 1.0 * T.a, localBot + 0.24 * HH], [tcx - 1.0 * T.a, localBot + 0.24 * HH]];
    const SK = clSurface(skPoly, relBodyYaw);
    p.poly(skPoly, O.tunic, 0);
    p.clip(skPoly, () => {
      if (O.stripes) for (let k = 0; k < (O.stripes.n ?? 14); k++) { const th = k * 2 * Math.PI / (O.stripes.n ?? 14); clLine(p, SK, [[th, localBot - 0.2 * HH], [th, localBot + 0.24 * HH]], 2.6 * u, O.stripes.color); }
      for (const th of [-1.5, -0.55, 0.55, 1.5, 2.6, -2.6]) clFold(p, SK, [th, localBot - 0.02 * HH], [th * 1.05, localBot + 0.21 * HH], u, 0.7);
      if (O.armor) for (let i = 0; i < 12; i++) { const t = i * Math.PI / 6; clPatch(p, SK, [[t - 0.2, localBot - 0.05 * HH], [t + 0.2, localBot - 0.05 * HH], [t + 0.2, localBot + 0.18 * HH], [t - 0.2, localBot + 0.18 * HH]], old ? "#5e4632" : LEATHER, 1.6 * u); }
    });
    clLightCloth(p, skPoly, u, { ang: torsoDeg }); p.poly(skPoly, null, ow * 0.8); clEdge(p, skPoly, u, 3);
  }

  const TS = clSurface(tp, relBodyYaw), beltY = localBot - 0.24 * HH, neckY = localTop + 0.04 * HH;
  const ringY = (y) => { const r = []; for (let i = 0; i <= 8; i++) r.push([-Math.PI + i * Math.PI / 4, y]); return r; };
  p.poly(tp, O.tunic, 0);
  p.clip(tp, () => {
    if (O.armor) {
      const top = localTop - 0.06 * HH, bot = localBot - 0.25 * HH, n = 5;
      for (let i = 0; i < n; i++) {
        const y0 = top + (bot - top) * i / n, y1 = top + (bot - top) * (i + 1) / n;
        const c = old ? (i % 2 ? "#8d8679" : "#9a9384") : (i % 2 ? "#a7b0ba" : "#bcc4cc");
        p.poly([[tcx - 1.5 * T.a, y0], [tcx + 1.5 * T.a, y0], [tcx + 1.5 * T.a, y1], [tcx - 1.5 * T.a, y1]], c, 0);
        clLine(p, TS, ringY(y1), 1.8 * u);
        for (const t of [-2.1, -0.7, 0.7, 2.1]) clButton(p, TS, t, (y0 + y1) / 2, 2.2 * u, BRASS, u);
      }
      p.band([[tcx - 1.4 * T.a, localBot - 0.2 * HH], [tcx + 1.4 * T.a, localBot - 0.2 * HH]], LEATHER, 0.08 * HH, 1.5 * u);
      for (let i = -3; i <= 4; i++) clButton(p, TS, i * 0.75, localBot - 0.2 * HH, 2.6 * u, BRASS, u);
    } else {
      if (O.stripes) {
        const n = O.stripes.n ?? 14;
        if (O.stripes.dir === "h") for (let i = 1; i < 8; i++) clLine(p, TS, ringY(localTop + i * (localBot - localTop) / 8), 3 * u, O.stripes.color);
        else for (let k = 0; k < n; k++) { const th = k * 2 * Math.PI / n + 0.22; clLine(p, TS, [[th, localTop - 0.16 * HH], [th, localBot]], 2.6 * u, O.stripes.color); }
      }
      for (const th of [-CL_HP, CL_HP, Math.PI]) clLine(p, TS, [[th, localTop + 0.08 * HH], [th, localBot]], 1.1 * u, "#2a143077");
      if (!O.noBelt) {
        const belt = O.apron ? "#5a3b2a" : "#e2c27a";
        for (const [w, col] of [[0.052 * HH + 2.4 * u, INK], [0.052 * HH, belt]]) clLine(p, TS, ringY(beltY), w, col);
        clPatch(p, TS, [[-0.13, beltY - 0.04 * HH], [0.13, beltY - 0.04 * HH], [0.13, beltY + 0.04 * HH], [-0.13, beltY + 0.04 * HH]], BRASS, 1.4 * u);
      }
      if (O.buttons || O.tie) clLine(p, TS, [[0.02, neckY + 0.08 * HH], [0.02, beltY - 0.04 * HH]], 1.3 * u);
      if (O.buttons && !O.tie) for (let i = 0; i < 4; i++) clButton(p, TS, 0.14, neckY + 0.18 * HH + i * (beltY - neckY - 0.26 * HH) / 3, 3 * u, O.buttons, u);
      if (O.pocket) {
        const y = neckY + 0.26 * HH, c = typeof O.pocket === "string" ? O.pocket : O.tunic;
        clPatch(p, TS, [[-0.95, y], [-0.38, y], [-0.38, y + 0.17 * HH], [-0.66, y + 0.21 * HH], [-0.95, y + 0.17 * HH]], c, 1.6 * u);
        clLine(p, TS, [[-0.95, y + 0.045 * HH], [-0.38, y + 0.045 * HH]], 1.2 * u);
      }
      if (O.tie) {
        const k = neckY + 0.08 * HH;
        clPatch(p, TS, [[-0.1, k + 0.07 * HH], [0.1, k + 0.07 * HH], [0.2, beltY - 0.08 * HH], [0, beltY - 0.01 * HH], [-0.2, beltY - 0.08 * HH]], O.tie, 1.8 * u);
        for (let i = 1; i < 4; i++) { const y = k + 0.07 * HH + i * 0.10 * HH; clLine(p, TS, [[-0.13, y + 0.035 * HH], [0.13, y - 0.015 * HH]], 2 * u, mix(O.tie, "#ffffff", 0.45)); }
        clPatch(p, TS, [[-0.16, k], [0.16, k], [0.09, k + 0.075 * HH], [-0.09, k + 0.075 * HH]], O.tie, 1.8 * u);
      }
      if (O.buttons || O.tie) for (const sd of [-1, 1]) clPatch(p, TS, [[0, neckY + 0.08 * HH], [sd * 0.5, neckY - 0.03 * HH], [sd * 0.58, neckY + 0.13 * HH]], mix(O.tunic, "#ffffff", 0.3), 1.7 * u);
      else if (!O.jacket && !O.hoodie && !O.schoolCollar && !O.jersey && !O.vneck && !O.shawl) clLine(p, TS, [[-0.34, neckY], [0, neckY + 0.13 * HH], [0.34, neckY]], 2 * u);
      if (O.toga) clPatch(p, TS, [[-1.45, localTop - 0.04 * HH], [1.45, localBot - 0.20 * HH], [1.45, localBot - 0.04 * HH], [-1.45, localTop + 0.14 * HH]], O.toga, 1.8 * u);
      if (typeof ccTorsoDetails === "function") ccTorsoDetails(p, O, TS, localTop, localBot, beltY, neckY, HH, u);
      for (const th of [-0.55, 0.62, -2.4, 2.4]) clFold(p, TS, [th - 0.32, beltY - 0.12 * HH], [th + 0.24, beltY - 0.04 * HH], u);
    }
  });
  clLightCloth(p, tp, u, { ang: torsoDeg });
  p.inkRing(tp, ow, thick); clEdge(p, tp, u);

  if (O.apron && !O.armor) {
    const a = [[tcx - 1.02 * T.a, localBot - 0.45 * HH], [tcx + 1.02 * T.a, localBot - 0.45 * HH], [tcx + 1.08 * T.a, localBot + 0.24 * HH], [tcx - 1.08 * T.a, localBot + 0.24 * HH]], AS = clSurface(a, relBodyYaw);
    const bib = clPatch(p, AS, [[-0.78, beltY], [0.78, beltY], [0.9, localBot + 0.2 * HH], [-0.9, localBot + 0.2 * HH]], O.apron, 1.8 * u);
    if (typeof ccApronDetails === "function") ccApronDetails(p, O, AS, beltY, localBot + 0.2 * HH, u);
    clPatch(p, AS, [[-0.3, beltY + 0.1 * HH], [0.3, beltY + 0.1 * HH], [0.28, beltY + 0.24 * HH], [-0.28, beltY + 0.24 * HH]], mul(O.apron, [0.93, 0.92, 0.9]), 1.4 * u);
    for (const th of [-0.55, 0.55]) clFold(p, AS, [th, beltY + 0.04 * HH], [th * 1.25, localBot + 0.17 * HH], u, 0.8);
    if (bib) { clLightCloth(p, bib, u, { k: 0.8, ang: torsoDeg }); clEdge(p, bib, u, 2.5); }
  }
  if (O.armor) for (const sd of [-1, 1]) {
    const sp = ellPts(tcx + sd * 0.72 * T.a, localTop + 0.1 * HH, 0.42 * T.a, 0.13 * HH, 180, 360, sd * 8, 20);
    p.poly(sp, old ? "#9a9384" : "#c5ccd3", 1.8 * u);
  }
  p.rot = null;

  // ---- 4. Front legs (when not wearing a dress) & front arms (in front of torso!) ----
  if (!O.dress) for (const lg of legs) if (lg.z >= torsoZ - 0.015) drawLeg(lg.key, false);
  for (const ar of arms) if (ar.z >= torsoZ - 0.015) drawArm(ar.key, false);

  // ---- 5. Long hair front locks (over shoulders) ----
  if (O.long && O.hair && !back) {
    const hcol = O.hair;
    for (const sd of [-1, 1]) {
      const away = Math.max(0, sd * Math.sin(rad(headYaw))), tuck = (x) => cx + (x - cx) * (1 - 0.3 * away);
      const lk = hangSk([[0.92, -0.3], [1.2, 0.04], [1.15, 0.6], [0.95, 0.72], [0.78, 0.3]].map(([kx, ky]) => [tuck(cx + sd * kx * H.a), chinRef + ky * HH]));
      p.poly(lk, hcol, 0); clShadeHead(p, lk, J.neck[0] + sd * H.a, J.neck[1] + 0.2 * HH, 0.6 * HH, headAngDeg, u, 0.5); p.inkRing(lk, ow * 0.8, thick);
      p.stroke(hangSk([[tuck(cx + sd * 1.0 * H.a), chinRef + 0.05 * HH], [tuck(cx + sd * 1.02 * H.a), chinRef + 0.55 * HH]]), 1.3 * u, mul(hcol, [0.7, 0.68, 0.74]));
    }
  }
  if (O.long && O.hair && back) hairBackSk();
  if (!back && typeof ccHairFront === "function") ccHairFront(p, O, H, cx, hcRef, chinRef, HH, u, ow, thick, headAngDeg, headYaw + 22 * facing, hangSk);
  if (back && typeof ccHairBack === "function") ccHairBack(p, O, H, cx, hcRef, chinRef, HH, u, ow, thick, headAngDeg, headYaw + 22 * facing, hangSk);

  // ---- 6. Head, Face, Hair, Hat/Cap/Helmet (freshly positioned & rotated to match live neck -> head!) ----
  p.rot = [rad(headAngDeg), cx, chinRef, J.neck[0] - cx, J.neck[1] - chinRef + headDy];
  if (helmet) galea(p, H, cx, hcRef, light, thick, ow, old, u);
  const hp = blobPts(cx, hcRef, H);
  if (O.hair && !helmet && !O.riderHelmet) { const hb = blobPts(cx, hcRef - 0.03 * HH, { ...H, a: H.a * 1.04, b: H.b * 1.05 }); p.poly(hb, O.hair, 0); }
  if (white) litHead(p, hp, H, cx, hcRef, headAngDeg, { yaw: Math.max(-70, Math.min(70, headYaw + 22 * facing)), dir: opts.lightDir, rim: opts.rim, thr: opts.thr, shadow: opts.shadowCol, amt: opts.shadowAmt });
  else p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  if (helmet) {
    const bandY = hcRef - H.b * 0.42, bp = ellPts(cx, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
    p.shadedFill(bp, old ? "#8f8a7e" : STEEL, mul(old ? "#8f8a7e" : STEEL, [0.62, 0.64, 0.72]), light, H.a, 0.4);
    p.poly(bp, null, ow * 0.9);
    p.band([[cx - H.a * 1.05, bandY], [cx + H.a * 1.05, bandY]], old ? "#a88a4a" : BRASS, 7 * u, 1.8 * u, "round");
    p.poly(rrect(cx - 4 * u, bandY - 0.55 * H.b, cx + 4 * u, bandY - 3 * u, 2 * u), old ? "#a88a4a" : BRASS, 1.5 * u);
    cheeks(p, H, cx, hcRef, light, ow, old, u);
  } else if (typeof ccHeadTop === "function" && ccHeadTop(p, O, H, hp, cx, hcRef, headAngDeg, headYaw + 22 * facing, ow * 0.85, thick, u)) {
    // handled by custom cast headwear/hair
  } else if (O.cap) clCap(p, O.cap, H, hp, cx, hcRef, headAngDeg, headYaw + 22 * facing, ow * 0.85, thick);
  else if (O.hair) clHair(p, O.hair, H, hp, cx, hcRef, headAngDeg, headYaw + 22 * facing, ow * 0.85, thick);
  else if (O.helmet && nohelmet) {
    for (const sd of [-1, 1]) p.ell(cx + sd * 0.9 * H.a, hcRef - 0.1 * H.b, 0.22 * H.a, 0.3 * H.b, "#f4f1ea", 3 * u);
  }
  if (O.beard) {
    const bd = blobPts(cx + 6 * u * facing, hcRef + 0.85 * H.b, { a: 0.62 * H.a, b: 0.75 * H.b, nTop: 2.4, nBot: 1.6, egg: -0.35, asym: 0, rot: 0, noise: 0.02, seed: seed + 4 });
    p.shadedFill(bd, O.beard, mul(O.beard, [0.86, 0.86, 0.92]), light, 0.6 * H.a, 0.3);
    p.inkRing(bd, ow * 0.8, thick);
  }
  if (!back) {
    faceLive(p, cx, hcRef, W, FACEV, { facing: facingE, look, lookY, blink: lid, blinkL, blinkR, brim: helmet, moustache: O.beard ? O.beard : O.moustache, stout: !!O.stout, squeeze, browCol: O.brows, lashes: !!(O.lashes ?? O.long) });
    const fxx = cx + 7 * u * facingE, eyeY = hcRef;
    if (O.blush ?? O.long) for (const sd of [-1, 1]) p.ell(fxx + sd * 29 * u, hcRef + 11 * u, 7 * u, 4.2 * u, "#ff7a7a55", 0);
    if (O.earring && O.earringStyle !== "hoop") for (const sd of [-1, 1]) p.dot(cx + sd * (H.a * 0.98), hcRef + 0.28 * H.b, 2.8 * u, O.earring);
    if (O.clip) { const bx = cx + 0.66 * H.a, by = hcRef - 0.6 * H.b; p.ell(bx - 5 * u, by, 6 * u, 4 * u, O.clip, 1.5 * u); p.ell(bx + 5 * u, by, 6 * u, 4 * u, O.clip, 1.5 * u); p.dot(bx, by, 2.6 * u, O.clip); }
    if (O.wrinkles) {
      for (let k = 0; k < 2; k++) p.stroke([[fxx - 15 * u, hcRef - 33 * u + k * 5 * u], [fxx, hcRef - 35 * u + k * 5 * u], [fxx + 15 * u, hcRef - 33 * u + k * 5 * u]], 1.1 * u, mul(skin, [0.62, 0.52, 0.5]));
      for (const sd of [-1, 1]) { p.stroke([[fxx + sd * 29 * u, hcRef - 2 * u], [fxx + sd * 34 * u, hcRef - 5 * u]], 1.1 * u, mul(skin, [0.62, 0.52, 0.5])); p.stroke([[fxx + sd * 29 * u, hcRef + 2 * u], [fxx + sd * 34 * u, hcRef + 3 * u]], 1.1 * u, mul(skin, [0.62, 0.52, 0.5])); }
    }
    if (O.glasses && O.glassesStyle !== "cat") {
      for (const sd of [-1, 1]) { const x = fxx + sd * 13 * u * squeeze; p.stroke(ellPts(x, eyeY, 10.5 * u * squeeze, 9 * u, 0, 360, 0, 28), 1.8 * u, O.glasses); }
      p.stroke([[fxx - 2.5 * u * squeeze, eyeY - 1 * u], [fxx + 2.5 * u * squeeze, eyeY - 1 * u]], 1.6 * u, O.glasses);
    }
    if (O.mole) p.dot(fxx + O.mole * 20 * u, hcRef + 8 * u, 1.7 * u, "#3a2418");
    if (typeof ccFaceExtras === "function") ccFaceExtras(p, O, H, cx, hcRef, fxx, eyeY, squeeze, u);
  }
  p.rot = null;

  // Cuckoo swirl next to temple if active
  for (const sideKey of ["L", "R"]) {
    if (!sk.armMeta[sideKey].swirl) continue;
    const [hx, hy] = sideKey === "L" ? J.handL : J.handR, ph = opts.swirl || 0, pts = [];
    for (let i = 0; i < 40; i++) { const t = i / 40 * Math.PI * 4 + ph, r = (4 + i * 0.7) * u; pts.push([hx + Math.cos(t) * r, hy - 40 * u + Math.sin(t) * r]); }
    p.stroke(pts, 3 * u, "#ffffff"); p.stroke(pts, 1.4 * u, INK);
  }
  if (opts.debugSkeleton || (typeof window !== "undefined" && window.DEBUG_SKEL)) skDebugOverlay(p, J, sk, u);
  return report;
};

/** front-facing / full-body character renderer. Pass `pose`, `action`, or `skeleton` for full 3D-space articulated movement. */
export const romanFront = (p, key, opts = {}) => {
  const O = typeof key === "string" ? OUTFITS[key] : key;
  if (opts.pose || opts.skeleton || opts.action) return drawSkeletonPose(p, O, opts);
  const { expr = "neutral", blink = 0, look = 0, facing = 0, seed = 3, L = "hang", R = O.spear ? "spear" : "hang", tilt = 0, headTilt = 0,
    bob = 0, nohelmet = false, web = false, step = 0, yaw = 0, grip = null, layer = null, headDy = 0, lookY = 0, blinkL = 0, blinkR = 0 } = opts;
  // face: a full face tree, a name, or a mix { worry: .3, surprise: .3 } (see face.js). expr is the same thing under the old name.
  const FACEV = resolveFace(opts.face ?? expr);
  // white = pure-white lit heads (default). white:false falls back to the old skin-colour fill.
  const white = opts.white ?? true;
  const lid = lidOf(blink), skin = white ? "#ffffff" : (O.skin ?? SKIN);
  // yaw (degrees, any value -75..75) turns the face continuously; it widens the old facing offset and narrows the eye spacing
  // yaw turns the whole character: face, hair/hat and clothes. bodyYaw / headYaw override one part. Clothes take any angle; the face hides past 100 deg (seen from behind).
  const bodyYaw = opts.bodyYaw ?? yaw + 22 * facing, headTurn = opts.headYaw ?? yaw, back = Math.abs(clWrap(rad(headTurn))) > rad(100);
  const headYaw = back ? headTurn : Math.max(-70, Math.min(70, headTurn));
  const facingE = facing + 3.2 * Math.sin(rad(headYaw)), squeeze = Math.max(0.55, Math.cos(rad(headYaw)));
  // one light for everything on the card: the scene light set by the engine (canvas angle it comes from)
  const light = Math.hypot(SCENE.dir[0], SCENE.dir[1]) > 0.05 ? Math.atan2(-SCENE.dir[1], SCENE.dir[0]) : rad(-120);
  // head bulge blends from its resting side to the facing side (headBlob alone would jump as soon as facing leaves exactly 0)
  const H = headBlob(seed, 118, 0), fc = Math.max(-1, Math.min(1, facingE));
  H.asym = H.asym * (1 - Math.abs(fc)) + Math.abs(H.asym) * fc;
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const torsoL = O.stout ? 1.12 : 1.08, legsL = 1.38, sole = 975;
  const torsoBot = sole - legsL * HH - bob * HH, chin = torsoBot - torsoL * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u, cx = 300;
  const legCol = mix(O.tunic, INK, 0.62), armCol = mix(O.tunic, INK, 0.5);
  const helmet = !!O.helmet && !nohelmet, old = O.helmet === "old";
  p.rot = null;
  // ---- cape behind everything ----
  if (O.cape) {
    const cp = [[cx - 0.48 * W, chin + 0.08 * HH], [cx + 0.48 * W, chin + 0.08 * HH], [cx + 0.62 * W, sole - 0.55 * HH], [cx + 0.2 * W, sole - 0.45 * HH], [cx - 0.2 * W, sole - 0.5 * HH], [cx - 0.62 * W, sole - 0.55 * HH]];
    p.gradFill(cp, O.cape, mul(O.cape, [0.6, 0.6, 0.7]), light); p.inkRing(cp, ow * 0.8, thick);
  }
  // hanging hair follows the head: full tilt at the crown, fading toward the tips, and it swings opposite to the turn
  const hang = (pts) => pts.map(([x, y]) => {
    const w = y <= chin ? 1 : Math.max(0.25, 1 - (y - chin) / (0.8 * HH)), sx = x - Math.sin(rad(headYaw)) * 0.2 * H.a;
    const [rx_, ry_] = rotAbout([sx, y], rad(headTilt * w), [cx, chin]); return [rx_, ry_ + headDy * w];
  });
  // ---- long hair, back layer (O.long: women and girls) ----
  const hairBack = () => {
    const hcol = O.hair, yc = chin + 0.5 * HH, rx = 1.2 * H.a, ry = 0.36 * HH;
    const bh = hang([[cx + 1.04 * H.a, hc - 0.1 * H.b], [cx + rx, chin], ...ellPts(cx, yc, rx, ry, 0, 180, 0, 28), [cx - rx, chin], [cx - 1.04 * H.a, hc - 0.1 * H.b]]);
    p.poly(bh, hcol, 0); clShadeHead(p, bh, cx, chin, rx * 1.1, tilt + headTilt, u, 0.75); p.inkRing(bh, ow * 0.9, thick);
    p.clip(bh, () => { for (let i = -4; i <= 4; i++) p.stroke(hang([[cx + i * 0.2 * H.a, chin + 0.05 * HH], [cx + i * 0.23 * H.a, chin + 0.45 * HH], [cx + i * 0.25 * H.a, yc + ry * 0.8]]), 1.3 * u, mul(hcol, [0.7, 0.68, 0.74])); });
  };
  if (O.long && O.hair && !layer && !back) hairBack();
  if (!layer && !back && typeof ccHairBack === "function") ccHairBack(p, O, H, cx, hc, chin, HH, u, ow, thick, tilt + headTilt, headYaw + 22 * facing, hang);
  // ---- legs ----
  const dress = !!O.dress;
  for (const side of layer ? [] : [-1, 1]) {
    const up = Math.max(0, Math.sin(Math.PI * 2 * (step + (side > 0 ? 0.5 : 0)))) * 30 * (step ? 1 : 0);
    const hx = cx + side * 16 * u, fx = cx + side * 22 * u, fy = sole - 4 * u - up;
    clTube(p, curve([hx, hipY], [(hx + fx) / 2 + side * 2 * u, (hipY + fy) / 2], [fx, fy]), 5.8 * u, legCol, u);
    const sandal = O.helmet ? LEATHER : "#5a3b2a";
    p.stroke([[fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u]], 7.5 * u + 3, INK);
    p.stroke([[fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u]], 7.5 * u, sandal);
    if (O.helmet) for (let k = 1; k <= 3; k++) p.stroke([[fx - 4 * u, fy - k * 0.07 * HH], [fx + 4 * u, fy - k * 0.07 * HH - 2 * u]], 2 * u, LEATHER);
  }
  // ---- upper body ----
  p.rot = tilt ? [rad(tilt), cx, hipY] : null;
  const T = { a: (0.4 * W) / 1.06 * (O.stout ? 1.12 : 1), b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: O.stout ? 0.17 : 0.12, asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = cx + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const S = (side) => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const arm = (side, pose) => {
    const s = S(side), X = (k) => tcx + side * (T.a * 1.1 + k * u), G = grip && grip[side < 0 ? "L" : "R"];
    if (G) { // the hand lands on a point of a real object (design coords from the engine), undoing the body tilt
      const [sh, el, hd, miss] = clReach(s, rotAbout([G.x, G.y], -rad(tilt), [cx, hipY]), 0.46 * HH, side);
      return { pts: [sh, el, hd], front: true, grip: { axis: (G.a ?? 0) - tilt }, miss };
    }
    if (pose && typeof pose === "object") { // FREE ARM: any angles. sh = upper arm from straight down (deg, + = away from the body), el = elbow bend (deg, + = hand swings up), reach 0.6..1.3 = arm length
      const Lh = 0.46 * HH * (pose.reach ?? 1), a1 = rad(pose.sh ?? 8), a2 = a1 + rad(pose.el ?? 0);
      const el = [s[0] + side * Math.sin(a1) * Lh + side * 4 * u, s[1] + Math.cos(a1) * Lh], hd = [el[0] + side * Math.sin(a2) * Lh, el[1] + Math.cos(a2) * Lh];
      return { pts: [s, el, hd], front: !!pose.front, finger: !!pose.finger, thumb: !!pose.thumb };
    }
    switch (pose) {
      case "spear": return { pts: [s, [X(6), s[1] + 0.42 * HH], [X(10), s[1] + 0.2 * HH]], front: false };
      case "point": return { pts: [s, [X(28), s[1] - 0.02 * HH], [X(62), s[1] - 0.1 * HH]], front: false, finger: true };
      case "up": return { pts: [s, [X(14), s[1] - 0.3 * HH], [X(22), s[1] - 0.75 * HH]], front: false };
      case "wave": return { pts: [s, [X(16), s[1] - 0.2 * HH], [X(30 + 10 * Math.sin(opts.wv || 0)), s[1] - 0.62 * HH]], front: false };
      case "hip": return { pts: [s, [X(22), s[1] + 0.3 * HH], [tcx + side * T.a * 0.95, torsoBot - 0.3 * HH]], front: false };
      case "belly": return { pts: [s, [X(8), s[1] + 0.45 * HH], [tcx + side * 0.25 * T.a, torsoBot - 0.35 * HH]], front: true };
      case "temple": return { pts: [s, [X(26), s[1] + 0.05 * HH], [cx + side * (H.a + 16 * u), hc - 0.1 * HH]], front: false, swirl: true };
      case "lift": return { pts: [s, [X(20), s[1] - 0.25 * HH], [X(4), s[1] - 0.82 * HH]], front: false };
      case "shield": return { pts: [s, [X(4), s[1] + 0.4 * HH], [tcx + side * 0.6 * T.a, torsoBot - 0.1 * HH]], front: true };
      case "cross": return { pts: [s, [X(2), s[1] + 0.38 * HH], [tcx - side * 0.45 * T.a, s[1] + 0.32 * HH]], front: true };
      case "reach": { const lf = (opts.lift || 0) * 0.62 * HH; return { pts: [s, [X(42), s[1] - 0.12 * HH - lf * 0.6], [X(82), s[1] - 0.5 * HH - lf]], front: false }; }
      case "cheek": return { pts: [s, [X(16), s[1] + 0.05 * HH], [cx + side * (H.a + 2 * u), hc + 0.25 * H.b]], front: false };
      case "thumb": return { pts: [s, [X(20), s[1] + 0.12 * HH], [X(44), s[1] - 0.12 * HH]], front: false, thumb: true };
      default: return { pts: [s, [X(4), s[1] + 0.48 * HH], [X(3), chin + 1.04 * HH]], front: false };
    }
  };
  const arms = [arm(-1, L), arm(1, R)];
  const report = { miss: { L: arms[0].miss || 0, R: arms[1].miss || 0 } };
  if (layer) { // front card: only the fingers of one gripping hand, drawn over the prop
    const a = arms[layer === "hand-L" ? 0 : 1];
    if (a.grip) clGrip(p, a.pts[2][0], a.pts[2][1], a.grip.axis, u, "fingers");
    p.rot = null; return report;
  }
  const drawArm = (a) => {
    // IK elbows are real joints; named poses keep their smooth curve
    const path = a.grip ? [a.pts[0], a.pts[1], a.pts[2]] : curve(a.pts[0], a.pts[1], a.pts[2]);
    clTube(p, path, 5.2 * u, armCol, u);
    const [hx, hy] = a.pts[2], [ex, ey] = a.pts[1];
    // sleeve bunches inside the bent elbow
    const bx = (a.pts[0][0] + hx) / 2 - ex, by = (a.pts[0][1] + hy) / 2 - ey, bl = Math.hypot(bx, by);
    if (bl > 8 * u) for (const k of [-1, 1]) p.stroke([[ex + bx / bl * 1.5 * u - by / bl * k * 2 * u, ey + by / bl * 1.5 * u + bx / bl * k * 2 * u], [ex + bx / bl * 5 * u - by / bl * k * 3.5 * u, ey + by / bl * 5 * u + bx / bl * k * 3.5 * u]], 1.1 * u, "#2a143099");
    if (a.grip) { clGrip(p, hx, hy, a.grip.axis, u, "palm"); return; }
    p.dot(hx, hy, 5.5 * u);
    p.dot(hx + Math.sign(SCENE.dir[0] || -1) * 1.8 * u, hy - Math.sign(SCENE.dir[1] || 1) * 1.8 * u, 1.3 * u, "#ffffff55");
    if (a.finger) { const dx = a.pts[2][0] - a.pts[1][0], dy = a.pts[2][1] - a.pts[1][1], l = Math.hypot(dx, dy); p.stroke([[hx, hy], [hx + dx / l * 14 * u, hy + dy / l * 14 * u]], 2.6 * u); }
    if (a.thumb) p.stroke([[hx, hy], [hx + Math.sign(hx - cx) * 6 * u, hy - 12 * u]], 2.6 * u);
  };
  // spear behind
  if (O.spear && R === "spear") {
    const [hx, hy] = arms[1].pts[2], s0 = [hx + 2 * u, sole - 2 * u], s1 = [hx - 3 * u, 70];
    p.band([s0, s1], old ? "#6d5236" : "#8a5a34", 4.2 * u, 1.4 * u, "round");
    const tip = [[s1[0] - 7 * u, s1[1] + 6 * u], [s1[0], s1[1] - 34 * u], [s1[0] + 7 * u, s1[1] + 6 * u], [s1[0], s1[1] + 14 * u]];
    p.poly(tip, old ? "#8b7c6a" : "#c9cfd6", 2 * u);
    if (web) cobweb(p, s1[0] - 2 * u, s1[1] + 60 * u, 70 * u, u);
  }
  for (const a of arms) if (!a.front) drawArm(a);
  // torso: silhouette faces the camera; everything on it is addressed round the body and turns with bodyYaw
  if (dress) {
    const D = { a: 0.5 * W * 0.98, b: 0.5 * ((sole - 0.35 * HH) - (chin - 0.2 * HH)), nTop: 2.0, nBot: 3.0, egg: 0.35, asym: 0, rot: 0, noise: 0.006, seed: seed + 9 };
    const dp = blobPts(cx, sole - 0.35 * HH - D.b, D), SD = clSurface(dp, bodyYaw), hem = sole - 0.35 * HH;
    p.poly(dp, O.dress, 0);
    p.clip(dp, () => { // pleats hang round the skirt, so they travel with the turn
      for (let k = 0; k < 10; k++) { const th = k * Math.PI / 5 + 0.3; clFold(p, SD, [th, torsoBot - 0.05 * HH], [th * 1.02, hem - 4 * u], u, 0.9); }
      if (O.stripes) for (let k = 0; k < (O.stripes.n ?? 14); k++) { const th = k * 2 * Math.PI / (O.stripes.n ?? 14); clLine(p, SD, [[th, chin], [th, hem]], 2.6 * u, O.stripes.color); }
      if (typeof ccDressDetails === "function") ccDressDetails(p, O, SD, torsoBot - 0.05 * HH, hem, u);
    });
    clLightCloth(p, dp, u); p.inkRing(dp, ow, thick); clEdge(p, dp, u);
  }
  // skirt / pteruges below the torso
  if (!dress) {
    const sk = [[tcx - 0.92 * T.a, torsoBot - 0.2 * HH], [tcx + 0.92 * T.a, torsoBot - 0.2 * HH], [tcx + 1.0 * T.a, torsoBot + 0.3 * HH], [tcx - 1.0 * T.a, torsoBot + 0.3 * HH]], SK = clSurface(sk, bodyYaw);
    p.poly(sk, O.tunic, 0);
    p.clip(sk, () => {
      if (O.stripes) for (let k = 0; k < (O.stripes.n ?? 14); k++) { const th = k * 2 * Math.PI / (O.stripes.n ?? 14); clLine(p, SK, [[th, torsoBot - 0.2 * HH], [th, torsoBot + 0.3 * HH]], 2.6 * u, O.stripes.color); }
      for (const th of [-1.5, -0.55, 0.55, 1.5, 2.6, -2.6]) clFold(p, SK, [th, torsoBot - 0.02 * HH], [th * 1.05, torsoBot + 0.27 * HH], u, 0.7);
      if (O.armor) for (let i = 0; i < 12; i++) { const t = i * Math.PI / 6; clPatch(p, SK, [[t - 0.2, torsoBot - 0.05 * HH], [t + 0.2, torsoBot - 0.05 * HH], [t + 0.2, torsoBot + 0.22 * HH], [t - 0.2, torsoBot + 0.22 * HH]], old ? "#5e4632" : LEATHER, 1.6 * u); }
    });
    clLightCloth(p, sk, u); p.poly(sk, null, ow * 0.8); clEdge(p, sk, u, 3);
  }
  const TS = clSurface(tp, bodyYaw), beltY = torsoBot - 0.24 * HH, neckY = chin + 0.02 * HH;
  const ringY = (y) => { const r = []; for (let i = 0; i <= 8; i++) r.push([-Math.PI + i * Math.PI / 4, y]); return r; };
  p.poly(tp, O.tunic, 0);
  p.clip(tp, () => {
    if (O.armor) {
      const top = chin - 0.1 * HH, bot = torsoBot - 0.25 * HH, n = 5;
      for (let i = 0; i < n; i++) {
        const y0 = top + (bot - top) * i / n, y1 = top + (bot - top) * (i + 1) / n;
        const c = old ? (i % 2 ? "#8d8679" : "#9a9384") : (i % 2 ? "#a7b0ba" : "#bcc4cc");
        p.poly([[tcx - 1.5 * T.a, y0], [tcx + 1.5 * T.a, y0], [tcx + 1.5 * T.a, y1], [tcx - 1.5 * T.a, y1]], c, 0);
        clLine(p, TS, ringY(y1), 1.8 * u);
        for (const t of [-2.1, -0.7, 0.7, 2.1]) clButton(p, TS, t, (y0 + y1) / 2, 2.2 * u, BRASS, u);
      }
      p.band([[tcx - 1.4 * T.a, torsoBot - 0.2 * HH], [tcx + 1.4 * T.a, torsoBot - 0.2 * HH]], LEATHER, 0.08 * HH, 1.5 * u);
      for (let i = -3; i <= 4; i++) clButton(p, TS, i * 0.75, torsoBot - 0.2 * HH, 2.6 * u, BRASS, u);
      if (old) for (let i = 0; i < 6; i++) clPatch(p, TS, ellPts(i * 1.9 - 3, top + (bot - top) * ((i * 0.31) % 1), 0.16, 3 * u, 0, 360, 0, 10), "#8a4b22");
    } else {
      if (O.stripes) {
        const n = O.stripes.n ?? 14;
        if (O.stripes.dir === "h") for (let i = 1; i < 8; i++) clLine(p, TS, ringY(chin + i * (torsoBot - chin) / 8), 3 * u, O.stripes.color);
        else for (let k = 0; k < n; k++) { const th = k * 2 * Math.PI / n + 0.22; clLine(p, TS, [[th, chin - 0.2 * HH], [th, torsoBot]], 2.6 * u, O.stripes.color); }
      }
      // side and back seams: they come into view as the body turns
      for (const th of [-CL_HP, CL_HP, Math.PI]) clLine(p, TS, [[th, chin + 0.1 * HH], [th, torsoBot]], 1.1 * u, "#2a143077");
      if (!O.noBelt) {
        const belt = O.apron ? "#5a3b2a" : "#e2c27a";
        for (const [w, col] of [[0.052 * HH + 2.4 * u, INK], [0.052 * HH, belt]]) clLine(p, TS, ringY(beltY), w, col);
        clPatch(p, TS, [[-0.13, beltY - 0.04 * HH], [0.13, beltY - 0.04 * HH], [0.13, beltY + 0.04 * HH], [-0.13, beltY + 0.04 * HH]], BRASS, 1.4 * u);
      }
      if (O.buttons || O.tie) clLine(p, TS, [[0.02, neckY + 0.1 * HH], [0.02, beltY - 0.04 * HH]], 1.3 * u);   // placket
      if (O.buttons && !O.tie) for (let i = 0; i < 4; i++) clButton(p, TS, 0.14, neckY + 0.2 * HH + i * (beltY - neckY - 0.3 * HH) / 3, 3 * u, O.buttons, u);
      if (O.pocket) {
        const y = neckY + 0.3 * HH, c = typeof O.pocket === "string" ? O.pocket : O.tunic;
        clPatch(p, TS, [[-0.95, y], [-0.38, y], [-0.38, y + 0.17 * HH], [-0.66, y + 0.21 * HH], [-0.95, y + 0.17 * HH]], c, 1.6 * u);
        clLine(p, TS, [[-0.95, y + 0.045 * HH], [-0.38, y + 0.045 * HH]], 1.2 * u);
      }
      if (O.tie) {
        const k = neckY + 0.1 * HH;
        clPatch(p, TS, [[-0.1, k + 0.07 * HH], [0.1, k + 0.07 * HH], [0.2, beltY - 0.09 * HH], [0, beltY - 0.01 * HH], [-0.2, beltY - 0.09 * HH]], O.tie, 1.8 * u);
        for (let i = 1; i < 4; i++) { const y = k + 0.07 * HH + i * 0.11 * HH; clLine(p, TS, [[-0.13, y + 0.035 * HH], [0.13, y - 0.015 * HH]], 2 * u, mix(O.tie, "#ffffff", 0.45)); }
        clPatch(p, TS, [[-0.16, k], [0.16, k], [0.09, k + 0.075 * HH], [-0.09, k + 0.075 * HH]], O.tie, 1.8 * u);
      }
      if (O.buttons || O.tie) for (const sd of [-1, 1]) clPatch(p, TS, [[0, neckY + 0.085 * HH], [sd * 0.5, neckY - 0.03 * HH], [sd * 0.58, neckY + 0.14 * HH]], mix(O.tunic, "#ffffff", 0.3), 1.7 * u);
      else if (!O.jacket && !O.hoodie && !O.schoolCollar && !O.jersey && !O.vneck && !O.shawl) clLine(p, TS, [[-0.34, neckY], [0, neckY + 0.14 * HH], [0.34, neckY]], 2 * u);
      if (O.toga) clPatch(p, TS, [[-1.45, chin - 0.06 * HH], [1.45, torsoBot - 0.22 * HH], [1.45, torsoBot - 0.04 * HH], [-1.45, chin + 0.14 * HH]], O.toga, 1.8 * u);
      if (typeof ccTorsoDetails === "function") ccTorsoDetails(p, O, TS, chin, torsoBot, beltY, neckY, HH, u);
      // fabric bunches above the belt and under the arms; more on the side the body leans into
      for (const th of [-0.55, 0.62, -2.4, 2.4]) clFold(p, TS, [th - 0.32, beltY - 0.13 * HH], [th + 0.24, beltY - 0.045 * HH], u);
      for (const sd of [-1, 1]) {
        const raised = arms[sd < 0 ? 0 : 1].pts[2][1] < chin + 0.5 * HH ? 1.3 : 0.75, y = chin + 0.3 * HH;
        clFold(p, TS, [sd * 1.4, y], [sd * 0.7, y + 0.14 * HH], u, raised);
        if (sd * tilt > 4) clFold(p, TS, [sd * 1.5, y + 0.3 * HH], [sd * 0.35, y + 0.36 * HH], u, 1.2);
      }
    }
  });
  clLightCloth(p, tp, u);
  p.inkRing(tp, ow, thick); clEdge(p, tp, u);
  if (O.apron && !O.armor) { // tied over the shirt, still wrapped round the body
    const a = [[tcx - 1.02 * T.a, torsoBot - 0.45 * HH], [tcx + 1.02 * T.a, torsoBot - 0.45 * HH], [tcx + 1.08 * T.a, torsoBot + 0.24 * HH], [tcx - 1.08 * T.a, torsoBot + 0.24 * HH]], AS = clSurface(a, bodyYaw);
    const bib = clPatch(p, AS, [[-0.78, beltY], [0.78, beltY], [0.9, torsoBot + 0.2 * HH], [-0.9, torsoBot + 0.2 * HH]], O.apron, 1.8 * u);
    if (typeof ccApronDetails === "function") ccApronDetails(p, O, AS, beltY, torsoBot + 0.2 * HH, u);
    clPatch(p, AS, [[-0.3, beltY + 0.1 * HH], [0.3, beltY + 0.1 * HH], [0.28, beltY + 0.24 * HH], [-0.28, beltY + 0.24 * HH]], mul(O.apron, [0.93, 0.92, 0.9]), 1.4 * u);
    for (const th of [-0.55, 0.55]) clFold(p, AS, [th, beltY + 0.04 * HH], [th * 1.25, torsoBot + 0.17 * HH], u, 0.8);
    if (bib) { clLightCloth(p, bib, u, { k: 0.8 }); clEdge(p, bib, u, 2.5); }
  }
  if (O.armor) for (const s of [-1, 1]) { // shoulder plates
    const sp = ellPts(tcx + s * 0.72 * T.a, chin + 0.1 * HH, 0.42 * T.a, 0.13 * HH, 180, 360, s * 8, 20);
    p.poly(sp, old ? "#9a9384" : "#c5ccd3", 1.8 * u);
  }
  if (O.moss) {/* reserved */}
  for (const a of arms) if (a.front) drawArm(a);
  // shield in front, held by the left hand
  if (O.shield && L === "shield") {
    const sx = tcx - 0.55 * T.a, sy = torsoBot + 0.05 * HH, sw = 0.36 * W, sh = 0.78 * HH;
    const sp = rrect(sx - sw, sy - sh, sx + sw, sy + sh, 8 * u);
    p.gradFill(sp, "#c0302c", "#7d1d22", light);
    p.clip(sp, () => {
      p.band([[sx - sw, sy], [sx + sw, sy]], BRASS, 6 * u, 1.2 * u);
      p.band([[sx, sy - sh], [sx, sy + sh]], BRASS, 6 * u, 1.2 * u);
      for (const s of [-1, 1]) { p.stroke([[sx + s * 12 * u, sy - 14 * u], [sx + s * 34 * u, sy - 46 * u], [sx + s * 22 * u, sy - 44 * u], [sx + s * 46 * u, sy - 74 * u]], 3.5 * u, BRASS); p.stroke([[sx + s * 12 * u, sy + 14 * u], [sx + s * 34 * u, sy + 46 * u], [sx + s * 22 * u, sy + 44 * u], [sx + s * 46 * u, sy + 74 * u]], 3.5 * u, BRASS); }
      p.stroke(ellPts(sx - sw * 0.5, sy - sh * 0.7, sw * 0.3, sh * 0.1, 200, 320, 0, 10), 3 * u, "#ffffff44");
    });
    p.ell(sx, sy, 13 * u, 13 * u, "#e6c068", 2.2 * u);
    p.inkRing(sp, ow, thick);
  }
  // ---- long hair, front locks over the shoulders ----
  if (O.long && O.hair && !back) {
    const hcol = O.hair;
    for (const sd of [-1, 1]) {
      const away = Math.max(0, sd * Math.sin(rad(headYaw))), tuck = (x) => cx + (x - cx) * (1 - 0.3 * away); // the far lock slides in behind the head, never pops
      const lk = hang([[0.92, -0.3], [1.2, 0.04], [1.15, 0.6], [0.95, 0.72], [0.78, 0.3]].map(([kx, ky]) => [tuck(cx + sd * kx * H.a), chin + ky * HH]));
      p.poly(lk, hcol, 0); clShadeHead(p, lk, cx + sd * H.a, chin + 0.2 * HH, 0.6 * HH, tilt + headTilt, u, 0.5); p.inkRing(lk, ow * 0.8, thick);
      p.stroke(hang([[tuck(cx + sd * 1.0 * H.a), chin + 0.05 * HH], [tuck(cx + sd * 1.02 * H.a), chin + 0.55 * HH]]), 1.3 * u, mul(hcol, [0.7, 0.68, 0.74]));
    }
  }
  if (O.long && O.hair && back) hairBack();
  if (!back && typeof ccHairFront === "function") ccHairFront(p, O, H, cx, hc, chin, HH, u, ow, thick, tilt + headTilt, headYaw + 22 * facing, hang);
  if (back && typeof ccHairBack === "function") ccHairBack(p, O, H, cx, hc, chin, HH, u, ow, thick, tilt + headTilt, headYaw + 22 * facing, hang);
  // ---- head ----
  const [cpx, cpy] = rotAbout([cx, chin], rad(tilt), [cx, hipY]);
  const Ah = tilt + headTilt;
  p.rot = (Ah || headDy) ? [rad(Ah), cx, chin, cpx - cx, cpy - chin + headDy] : null;
  if (helmet) galea(p, H, cx, hc, light, thick, ow, old, u);
  const hp = blobPts(cx, hc, H);
  if (O.hair && !helmet && !O.riderHelmet) { const hb = blobPts(cx, hc - 0.03 * HH, { ...H, a: H.a * 1.04, b: H.b * 1.05 }); p.poly(hb, O.hair, 0); }
  if (white) litHead(p, hp, H, cx, hc, Ah, { yaw: Math.max(-70, Math.min(70, headYaw + 22 * facing)), dir: opts.lightDir, rim: opts.rim, thr: opts.thr, shadow: opts.shadowCol, amt: opts.shadowAmt });
  else p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  if (helmet) {
    const bandY = hc - H.b * 0.42, bp = ellPts(cx, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
    p.shadedFill(bp, old ? "#8f8a7e" : STEEL, mul(old ? "#8f8a7e" : STEEL, [0.62, 0.64, 0.72]), light, H.a, 0.4);
    p.clip(bp, () => { p.stroke(ellPts(cx - 20 * u, bandY - 0.3 * H.b, 0.25 * H.a, 0.18 * H.b, 200, 300, 0, 16), 5 * u, "#ffffff66");
      if (old) for (let i = 0; i < 9; i++) p.ell(cx + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (4 + (i % 3) * 2) * u, (2.5 + (i % 2)) * u, "#8a4b22", 0); });
    p.poly(bp, null, ow * 0.9);
    p.band([[cx - H.a * 1.05, bandY], [cx + H.a * 1.05, bandY]], old ? "#a88a4a" : BRASS, 7 * u, 1.8 * u, "round");
    p.poly(rrect(cx - 4 * u, bandY - 0.55 * H.b, cx + 4 * u, bandY - 3 * u, 2 * u), old ? "#a88a4a" : BRASS, 1.5 * u);
    cheeks(p, H, cx, hc, light, ow, old, u);
  } else if (typeof ccHeadTop === "function" && ccHeadTop(p, O, H, hp, cx, hc, Ah, headYaw + 22 * facing, ow * 0.85, thick, u)) {
    // handled by custom cast headwear/hair
  } else if (O.cap) clCap(p, O.cap, H, hp, cx, hc, Ah, headYaw + 22 * facing, ow * 0.85, thick);
  else if (O.hair) clHair(p, O.hair, H, hp, cx, hc, Ah, headYaw + 22 * facing, ow * 0.85, thick);
  else if (O.helmet && nohelmet) { // bald old head with white side tufts
    for (const s of [-1, 1]) p.ell(cx + s * 0.9 * H.a, hc - 0.1 * H.b, 0.22 * H.a, 0.3 * H.b, "#f4f1ea", 3 * u);
  }
  if (O.beard) {
    const bd = blobPts(cx + 6 * u * facing, hc + 0.85 * H.b, { a: 0.62 * H.a, b: 0.75 * H.b, nTop: 2.4, nBot: 1.6, egg: -0.35, asym: 0, rot: 0, noise: 0.02, seed: seed + 4 });
    p.shadedFill(bd, O.beard, mul(O.beard, [0.86, 0.86, 0.92]), light, 0.6 * H.a, 0.3);
    p.clip(bd, () => { for (let i = -3; i <= 3; i++) p.stroke([[cx + i * 9 * u, hc + 0.45 * H.b], [cx + i * 7 * u, hc + 1.35 * H.b]], 1.2 * u, "#c9c4bb"); });
    p.inkRing(bd, ow * 0.8, thick);
  }
  if (!back) faceLive(p, cx, hc, W, FACEV, { facing: facingE, look, lookY, blink: lid, blinkL, blinkR, brim: helmet, moustache: O.beard ? O.beard : O.moustache, stout: !!O.stout, squeeze,
    browCol: O.brows, lashes: !!(O.lashes ?? O.long) });
  // ---- extra details: lashes, blush, earrings, hair clip, glasses, wrinkles, mole ----
  if (!back) {
    const fxx = cx + 7 * u * facingE, eyeY = hc;
    if (O.blush ?? O.long) for (const sd of [-1, 1]) p.ell(fxx + sd * 29 * u, hc + 11 * u, 7 * u, 4.2 * u, "#ff7a7a55", 0);
    if (O.earring && O.earringStyle !== "hoop") for (const sd of [-1, 1]) p.dot(cx + sd * (H.a * 0.98), hc + 0.28 * H.b, 2.8 * u, O.earring);
    if (O.clip) { const bx = cx + 0.66 * H.a, by = hc - 0.6 * H.b; p.ell(bx - 5 * u, by, 6 * u, 4 * u, O.clip, 1.5 * u); p.ell(bx + 5 * u, by, 6 * u, 4 * u, O.clip, 1.5 * u); p.dot(bx, by, 2.6 * u, O.clip); }
    if (O.wrinkles) {
      for (let k = 0; k < 2; k++) p.stroke([[fxx - 15 * u, hc - 33 * u + k * 5 * u], [fxx, hc - 35 * u + k * 5 * u], [fxx + 15 * u, hc - 33 * u + k * 5 * u]], 1.1 * u, mul(skin, [0.62, 0.52, 0.5]));
      for (const sd of [-1, 1]) { p.stroke([[fxx + sd * 29 * u, hc - 2 * u], [fxx + sd * 34 * u, hc - 5 * u]], 1.1 * u, mul(skin, [0.62, 0.52, 0.5])); p.stroke([[fxx + sd * 29 * u, hc + 2 * u], [fxx + sd * 34 * u, hc + 3 * u]], 1.1 * u, mul(skin, [0.62, 0.52, 0.5])); }
    }
    if (O.glasses && O.glassesStyle !== "cat") {
      for (const sd of [-1, 1]) { const x = fxx + sd * 13 * u * squeeze; p.stroke(ellPts(x, eyeY, 10.5 * u * squeeze, 9 * u, 0, 360, 0, 28), 1.8 * u, O.glasses); }
      p.stroke([[fxx - 2.5 * u * squeeze, eyeY - 1 * u], [fxx + 2.5 * u * squeeze, eyeY - 1 * u]], 1.6 * u, O.glasses);
    }
    if (O.mole) p.dot(fxx + O.mole * 20 * u, hc + 8 * u, 1.7 * u, "#3a2418");
    if (typeof ccFaceExtras === "function") ccFaceExtras(p, O, H, cx, hc, fxx, eyeY, squeeze, u);
  }
  p.rot = null;
  if (arms.some((a) => a.swirl)) { // cuckoo swirl next to the temple
    const a = arms.find((x) => x.swirl), [hx, hy] = a.pts[2], ph = opts.swirl || 0, pts = [];
    for (let i = 0; i < 40; i++) { const t = i / 40 * Math.PI * 4 + ph, r = (4 + i * 0.7) * u; pts.push([hx + Math.cos(t) * r, hy - 40 * u + Math.sin(t) * r]); }
    p.stroke(pts, 3 * u, "#ffffff"); p.stroke(pts, 1.4 * u, INK);
  }
  return report;
};

/** loose helmet prop card (lifted off the old soldier) */
export const helmetCard = (p) => {
  const H = headBlob(3, 118, 0), u = 2 * H.a / 100, hc = 560, light = rad(-120), thick = thickAngle(light), ow = 5 * u;
  galea(p, H, 300, hc, light, thick, ow, true, u);
  const bandY = hc - H.b * 0.42, bp = ellPts(300, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
  // dark inside visible from below
  p.ell(300, bandY, H.a * 1.05, 0.12 * H.b, "#2a221e", 0);
  p.shadedFill(bp, "#8f8a7e", mul("#8f8a7e", [0.62, 0.64, 0.72]), light, H.a, 0.4);
  p.clip(bp, () => { for (let i = 0; i < 9; i++) p.ell(300 + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (4 + (i % 3) * 2) * u, (2.5 + (i % 2)) * u, "#8a4b22", 0); });
  p.poly(bp, null, ow * 0.9);
  p.band([[300 - H.a * 1.05, bandY], [300 + H.a * 1.05, bandY]], "#a88a4a", 7 * u, 1.8 * u, "round");
  cheeks(p, H, 300, hc, light, ow, true, u);
};

/** ZZZ for the sleeping guard */
export const fxZ = (p, t) => {
  const g = p.g; g.save(); g.font = "900 120px Arial Black, Arial"; g.lineJoin = "round";
  for (let i = 0; i < 3; i++) {
    const k = (t + i / 3) % 1, x = 220 + i * 70 + Math.sin(k * 6) * 20, y = 700 - k * 500, s = 0.5 + k * 0.7;
    g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = Math.min(1, (1 - k) * 2.5);
    g.lineWidth = 16; g.strokeStyle = INK; g.strokeText("Z", 0, 0); g.fillStyle = "#ffffff"; g.fillText("Z", 0, 0); g.restore();
  }
  g.restore();
};
/** falling leaf */
export const fxLeaf = (p, col) => { p.poly([[300, 380], [420, 470], [300, 620], [180, 470]], col, 14); p.stroke([[300, 400], [300, 600]], 8); };
/** dust cloud puff (k 0..1 growth) */
export const fxDust = (p, k, col = "#e8dcc4") => {
  const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - k * k);
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, r = 90 + 150 * k; p.ell(300 + Math.cos(a) * r, 520 + Math.sin(a) * r * 0.6, 120 + 60 * k, 100 + 50 * k, col, 12); }
  p.ell(300, 520, 170 + 110 * k, 140 + 80 * k, col, 0);
  g.restore();
};
export const fxDrip = (p) => p.ell(300, 500, 40, 64, "#9fd4ff", 10);
export const fxWood = (p, seed) => { p.poly([[200, 420], [400, 400], [420, 560], [230, 600]], "#5b3d22", 14); p.stroke([[240, 450], [380, 440]], 6, "#3a2614"); p.ell(330, 520, 26, 18, "#4d7a32", 0); };

export const headCenter = (seed = 3) => { const H = headBlob(seed, 118, 0), HH = 2 * H.b; return 975 - 1.38 * HH - 1.08 * HH - H.b; };
