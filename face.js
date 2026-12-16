// face.js : live faces. No fixed set of expressions: a face is a tree of continuous numbers (brows, eyes, mouth, fx)
// that is BLENDED from reference faces, then optionally nudged by hand, and ANIMATED by a track that moves the brows first,
// then the eyes, then the mouth. Build order: cat toonbase.js face.js cloth.js roman.js > toon.js  (shares Pen, INK, WHITE, MOUTH, TONGUE,
// clamp, curve, taper with them). Units: u = head width / 100, y points DOWN, L / R = screen-left / screen-right.
//
//   brow  { i inner y, o outer y, m arch (neg = up), x inner pull toward centre, t thickness }       (y: + = down)
//   eye   { rx, ry radii, cv upper-lid cover 0..1, sl lid slant deg (+ = inner end lower = angry, - = sad/worried),
//           lw lower-lid push 0..1 (cheek), sc sclera 0..1 (white eye), pu pupil scale, gy gaze down, gi gaze inward,
//           ah arc height (happy ^ eyes), sq squeeze size, st style 'round'|'arc'|'squeeze'|'spiral' }
//   mouth { w half width, cl / cr corner y, up / lo upper / lower lip y at the centre, rd roundness 0..1, bx boxiness 0..1,
//           th teeth 0..1, tg tongue 0..1, gr teeth grid 0..1, sk x skew, wb wobble, to tongue out 0..1, t line thickness }
//   fx    { bl blush, sw sweat drop, tr welling tear, tn running tear }

const _cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const _lerp = (a, b, t) => a + (b - a) * t;
const _sm = (t) => { t = _cl(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const _clone = (o) => { if (!o || typeof o !== "object") return o; const r = {}; for (const k of Object.keys(o)) r[k] = _clone(o[k]); return r; };

const EYE0 = { rx: 7, ry: 6, cv: 0.5, sl: 0, lw: 0, sc: 0, pu: 1, gy: 0, gi: 0, ah: 4, sq: 1, st: "round" };
const BROW0 = { i: 0, o: -1, m: 0, x: 0, t: 1 };
const MOUTH0 = { w: 5.5, cl: 0, cr: -0.8, up: 0, lo: 0, rd: 0, bx: 0, th: 0, tg: 0, gr: 0, sk: 0, wb: 0, to: 0, t: 1 };
const FX0 = { bl: 0, sw: 0, tr: 0, tn: 0 };
const FACE0 = { brow: { L: BROW0, R: BROW0 }, eye: { L: EYE0, R: EYE0 }, mouth: MOUTH0, fx: FX0 };

const _put = (d, o) => { if (o) for (const k in o) d[k] = o[k]; };
/** build a full face from a partial spec. brow/eye apply to both sides; browL/browR/eyeL/eyeR override one side */
const mkFace = (s = {}) => {
  const r = _clone(FACE0);
  _put(r.brow.L, s.brow); _put(r.brow.R, s.brow); _put(r.brow.L, s.browL); _put(r.brow.R, s.browR);
  _put(r.eye.L, s.eye); _put(r.eye.R, s.eye); _put(r.eye.L, s.eyeL); _put(r.eye.R, s.eyeR);
  _put(r.mouth, s.mouth); _put(r.fx, s.fx);
  return r;
};

// ---------------------------------------------------------------- reference faces (starting points, never a limit)
export const REFS = {
  neutral: mkFace(),
  joy: mkFace({ brow: { i: -3, o: -3, m: -1 }, eye: { st: "arc", ah: 4.5, lw: 0.4, cv: 0.3, rx: 5, ry: 5 }, mouth: { w: 12, cl: -3, cr: -3, up: -1, lo: 8, rd: 0.4, th: 0.5 }, fx: { bl: 0.25 } }),
  laugh: mkFace({ brow: { i: -4, o: -4, m: -1 }, eye: { st: "squeeze", lw: 0.5 }, mouth: { w: 16, cl: -3, cr: -3, up: -1, lo: 10, rd: 0.5, th: 0.45, tg: 0.8 }, fx: { bl: 0.3 } }),
  smile: mkFace({ brow: { i: 0, o: -1.5 }, eye: { rx: 4.4, ry: 5.2, cv: 0.12, lw: 0.1 }, mouth: { w: 7.5, cl: -2.5, cr: -3.5, up: 1.2, lo: 1.2 } }),
  tender: mkFace({ brow: { i: -1.5, o: 1, m: -0.5 }, eye: { st: "arc", ah: 3, lw: 0.2, cv: 0.4 }, mouth: { w: 8, cl: -3, cr: -3, up: 1, lo: 1 }, fx: { bl: 0.2 } }),
  relief: mkFace({ brow: { i: -2, o: 1, m: -0.5 }, eye: { st: "arc", ah: 3.5, lw: 0.3 }, mouth: { w: 11, cl: -4, cr: -4, up: 1.5, lo: 1.5 } }),
  sadness: mkFace({ brow: { i: -5, o: 3, m: -1.5, x: 1 }, eye: { rx: 5, ry: 6.5, cv: 0.35, sl: -14, gy: 0.7, pu: 1 }, mouth: { w: 6, cl: 3.5, cr: 3.5, up: 0, lo: 1, rd: 0.3 }, fx: { tr: 0.5 } }),
  longing: mkFace({ brow: { i: -3.5, o: 1.5, m: -1 }, eye: { rx: 5, ry: 6.5, cv: 0.3, sl: -8, gy: -0.5, sc: 0.2, pu: 1 }, mouth: { w: 6, cl: 1, cr: -0.5, up: 0.5, lo: 0.5 }, fx: { tr: 0.4 } }),
  anger: mkFace({ brow: { i: 4, o: -3, m: 0.5, x: 2.5, t: 1.3 }, eye: { rx: 6.5, ry: 5, cv: 0.45, sl: 18, lw: 0.1 }, mouth: { w: 7.5, cl: 2.5, cr: 2.5, up: 0, lo: 0 } }),
  rage: mkFace({ brow: { i: 6, o: -4, m: 1, x: 3.5, t: 1.4 }, eye: { rx: 6.5, ry: 5, cv: 0.5, sl: 22, lw: 0.15 }, mouth: { w: 11, cl: 2, cr: 2, up: -2, lo: 5, bx: 0.8, th: 1, gr: 1 } }),
  determined: mkFace({ brow: { i: 3, o: 0, m: 1, x: 1.5, t: 1.2 }, eye: { rx: 6, ry: 5.5, cv: 0.4, sl: 8 }, mouth: { w: 6.5, cl: 0, cr: -1, up: 0.6, lo: 0.6 } }),
  surprise: mkFace({ brow: { i: -7, o: -6, m: -2.5 }, eye: { rx: 3, ry: 3, cv: 0, sc: 1, pu: 1, gy: 0.6 }, mouth: { w: 4.5, cl: 0, cr: 0, up: -4, lo: 6, rd: 1 } }),
  fear: mkFace({ brow: { i: -7, o: -1, m: -2, x: 1.5 }, eye: { rx: 3.2, ry: 3.6, cv: 0, sc: 0.95, pu: 0.8, gi: 1.5 }, mouth: { w: 9, cl: 1.5, cr: 1.5, up: -1, lo: 5, bx: 0.5, th: 0.4, wb: 0.4 }, fx: { sw: 0.7 } }),
  worry: mkFace({ brow: { i: -4, o: 2, m: -1, x: 0.5 }, eye: { rx: 5, ry: 6, cv: 0.3, sl: -10, sc: 0.35, pu: 0.85, gy: 0.3 }, mouth: { w: 6.5, cl: 1.5, cr: 1.5, up: 0, lo: 0.5, wb: 0.9 }, fx: { sw: 0.4 } }),
  disgust: mkFace({ brow: { i: 3, o: -1, m: 0, x: 2 }, eye: { rx: 6, ry: 5, cv: 0.6, sl: 8, lw: 0.2 }, mouth: { w: 7, cl: 3, cr: 1, up: -1, lo: 1.5, th: 0.3 } }),
  shy: mkFace({ brow: { i: -2, o: 1 }, eye: { rx: 4.5, ry: 5.5, cv: 0.2, gy: 0.9, gi: -1 }, mouth: { w: 4.5, cl: -1.5, cr: -2, up: 0.8, lo: 0.8, sk: 1.5 }, fx: { bl: 1, sw: 0.2 } }),
  kilig: mkFace({ brow: { i: -4, o: -3, m: -1 }, eye: { st: "arc", ah: 5.5, lw: 0.3 }, mouth: { w: 9, cl: -3.5, cr: -3.5, up: 0, lo: 3, rd: 0.4, th: 0.3 }, fx: { bl: 1 } }),
  tired: mkFace({ brow: { i: -1, o: 2, m: 0.5 }, eye: { rx: 6.5, ry: 5.5, cv: 0.75, sl: -4 }, mouth: { w: 5, cl: 0.5, cr: 0, up: 0, lo: 1.5 } }),
  skeptic: mkFace({ browL: { i: 3, o: 1 }, browR: { i: -6, o: -6, m: -2 }, eye: { cv: 0.55, sl: 3 }, mouth: { w: 5.5, cl: 1, cr: -1.5, sk: 1 } }),
  smug: mkFace({ browL: { i: 1, o: -2 }, browR: { i: -3, o: -4, m: -1 }, eye: { rx: 5.5, ry: 5, cv: 0.5, sl: 4 }, mouth: { w: 7, cl: -0.5, cr: -4, up: 1, lo: 1, sk: 1.5 } }),
  pain: mkFace({ brow: { i: -4, o: 2, m: -1, x: 1 }, eye: { st: "squeeze", lw: 0.5 }, mouth: { w: 12, cl: 1, cr: 1, up: -3, lo: 4, bx: 0.8, th: 1, gr: 1 } }),
  dazed: mkFace({ brow: { i: -3, o: 2 }, eye: { st: "spiral" }, mouth: { w: 9, cl: 0, cr: 0, wb: 1 } }),
  // legacy helpers (the old fixed names keep working)
  whistle: mkFace({ brow: { i: -2, o: -4 }, eye: { cv: 1 }, mouth: { w: 3.5, cl: 0, cr: 0, up: -4, lo: 4, rd: 1, sk: 4 } }),
  snore: mkFace({ brow: { i: 0, o: -1 }, eye: { cv: 1 }, mouth: { w: 3.5, cl: 0, cr: 0, up: -3, lo: 4, rd: 1 } }),
  lick: mkFace({ brow: { i: 0, o: -1 }, eye: { rx: 3.8, ry: 5.5, cv: 0 }, mouth: { w: 8, cl: -1.5, cr: -1.5, up: 1.5, lo: 1.5, to: 1 } }),
  squint: mkFace({ brow: { i: 3, o: -2 }, eye: { rx: 7, ry: 2.6, cv: 0.5 }, mouth: { w: 5.5, cl: 0, cr: -0.8 } }),
};
/** old fixed names -> blends of the references above */
export const ALIAS = {
  stern: { anger: 0.5, determined: 0.5 }, stubborn: { anger: 0.35, determined: 0.65 }, grin: { joy: 1 }, shock: { surprise: 1 },
  nervous: { worry: 1 }, relief_open: { relief: 0.6, joy: 0.4 }, pained: { pain: 1 }, smile_closed: { tender: 1 },
};
export const EMOTIONS = Object.keys(REFS);

const _leaves = (o, pre = "", out = {}) => { for (const k in o) { const v = o[k], p = pre + k; if (typeof v === "number") out[p] = v; else if (v && typeof v === "object") _leaves(v, p + ".", out); } return out; };
const _setPath = (o, path, v) => { const ks = path.split("."); let c = o; for (let i = 0; i < ks.length - 1; i++) c = c[ks[i]]; c[ks[ks.length - 1]] = v; };
const _CLAMP = { cv: [0, 1], lw: [0, 1], sc: [0, 1.15], th: [0, 1], tg: [0, 1], gr: [0, 1], bl: [0, 1], sw: [0, 1], tr: [0, 1], tn: [0, 1], rd: [0, 1], bx: [0, 1], to: [0, 1], pu: [0.3, 1.4], rx: [1.5, 11], ry: [0.8, 11], w: [2, 18], t: [0.4, 2] };
const _merge = (dst, src) => { for (const k in src) { if (src[k] && typeof src[k] === "object") { dst[k] = dst[k] && typeof dst[k] === "object" ? dst[k] : {}; _merge(dst[k], src[k]); } else dst[k] = src[k]; } return dst; };

const _named = (n) => {
  if (ALIAS[n]) return faceMix(ALIAS[n]);
  if (!REFS[n]) throw new Error(`unknown emotion "${n}". References: ${EMOTIONS.join(", ")}; aliases: ${Object.keys(ALIAS).join(", ")}`);
  return _clone(REFS[n]);
};

/** blend reference faces. Weights are intensities: { worry: 0.3, surprise: 0.4 } = a bit worried AND a bit surprised; whatever is left
 *  up to 1 is neutral. Over 1 total is normalised. Style (round / arc / ...) follows the heaviest reference. */
export const faceMix = (w) => {
  const items = []; let sum = 0;
  for (const k in w) { if (!(w[k] > 0)) continue; items.push([_named(k), w[k]]); sum += w[k]; }
  const neu = Math.max(0, 1 - sum), norm = Math.max(1, sum);
  items.push([_clone(REFS.neutral), neu]);
  const out = _clone(REFS.neutral), acc = {};
  const sty = { L: {}, R: {} };
  for (const [f, wt] of items) {
    const lv = _leaves(f);
    for (const k in lv) acc[k] = (acc[k] || 0) + lv[k] * wt / norm;
    for (const s of ["L", "R"]) { const st = f.eye[s].st; sty[s][st] = (sty[s][st] || 0) + wt; }
  }
  for (const k in acc) _setPath(out, k, acc[k]);
  for (const s of ["L", "R"]) { let best = "round", bw = (sty[s].round || 0) - 1e-6; for (const k in sty[s]) if (sty[s][k] > bw) { best = k; bw = sty[s][k]; } out.eye[s].st = best; }
  return out;
};

/** anything -> a full face tree. Accepts a name, a mix object { worry: .3, joy: .2 }, or a spec { mix | expr | face, set }.
 *  `set` is a partial tree applied last: { mouth: { sk: 2 }, brow: { R: { o: -6 } } } (use it to leave the references). */
export const resolveFace = (s) => {
  if (s == null) return _clone(REFS.neutral);
  if (typeof s === "string") return _named(s);
  if (s.brow && s.eye && s.mouth) return s;
  let f;
  if (s.mix || s.expr || s.face || s.set) { f = s.face ? _clone(s.face) : s.mix ? faceMix(s.mix) : _named(s.expr || "neutral"); if (s.set) _merge(f, s.set); }
  else f = faceMix(s);
  return f;
};

// ---------------------------------------------------------------- drawing
const _EYE_CLOSED_HALF = 8.6, _LW = 3.8;
/** one eye. returns [outerX, outerY] (the outer end of the upper lid, where lashes grow) */
const _eye = (p, E, x, ey, u, s, look, lookY, closure, lashes) => {
  const c = _cl(closure), st = E.st, lw = _LW * u;
  if (c >= 0.9) { p.stroke([[x - _EYE_CLOSED_HALF * u, ey], [x + _EYE_CLOSED_HALF * u, ey]], lw); return [x + s * _EYE_CLOSED_HALF * u, ey]; }
  let outer = [x + s * 8.6 * u, ey];
  if (st === "arc") {
    const half = _lerp(7.5, _EYE_CLOSED_HALF, c) * u, h = E.ah * (1 - c) * u, base = ey + (1 - c) * u, pts = [];
    for (let i = 0; i <= 16; i++) { const t = -1 + i / 8; pts.push([x + t * half, base - h * (1 - t * t)]); }
    p.stroke(pts, lw); outer = [x + s * half, base];
  } else if (st === "squeeze") {
    const k = E.sq * (1 - c), hw = _lerp(6 * E.sq, _EYE_CLOSED_HALF, c) * u;
    p.stroke([[x + s * hw, ey - 5 * k * u], [x - s * hw, ey], [x + s * hw, ey + 5 * k * u]], lw); outer = [x + s * hw, ey - 5 * k * u];
  } else if (st === "spiral") {
    const pts = []; for (let t = 1; t < 15; t++) pts.push([x + Math.cos(t * 0.9) * t * 0.55 * u, ey + Math.sin(t * 0.9) * t * 0.55 * u * (1 - c)]);
    p.stroke(pts, 2.4 * u);
  } else {
    // round: a (possibly white) eyeball cut by a tilted upper lid and a pushed-up lower lid
    const ryE = Math.max(0.2 * u, E.ry * u * (1 - c)), rx = E.rx * u, cv = _cl(E.cv), tn = Math.tan(E.sl * Math.PI / 180);
    const lidHalf = _lerp(Math.max(rx * 1.25, 5.5 * u), _EYE_CLOSED_HALF * u, c);
    const yl = ey - ryE + 2 * ryE * cv, yLid = (xx) => yl + tn * (-s) * (xx - x);
    const gx = x + look * (3 + 3 * E.sc) * u - s * E.gi * u, gyy = ey + (E.gy * (2.5 + 2 * E.sc) + lookY * 3) * u * (1 - c);
    const R = 30 * u, lidPoly = [[x - R, yLid(x - R)], [x + R, yLid(x + R)], [x + R, ey + R], [x - R, ey + R]];
    const lowY = ey + ryE - 2 * ryE * _cl(E.lw) * 0.9, lowPoly = [[x - R, lowY], [x + R, lowY], [x + R, ey - R], [x - R, ey - R]];
    const body = () => {
      if (E.sc > 0.02) {
        const sx = _lerp(rx, 11 * u, E.sc), sy = _lerp(E.ry * u, 11 * u, E.sc) * (1 - c);
        p.ell(x, ey, sx, Math.max(0.2 * u, sy), WHITE, E.sc * 2.6 * u);
      }
      p.ell(gx, gyy, rx * E.pu, ryE * E.pu, INK, 0);
    };
    p.clip(lidPoly, () => (E.lw > 0.02 ? p.clip(lowPoly, body) : body()));
    const la = Math.max(_sm(cv / 0.18), c);
    if (la > 0.02) p.stroke([[x - lidHalf, yLid(x - lidHalf)], [x + lidHalf, yLid(x + lidHalf)]], lw * la);
    outer = [x + s * lidHalf, yLid(x + s * lidHalf)];
  }
  if (lashes) {
    p.stroke([[outer[0] - s * 4 * u, outer[1] - 2 * u], [outer[0] + s * 1 * u, outer[1] - 6 * u]], 1.8 * u);
    p.stroke([[outer[0] - s * 3 * u, outer[1] + 1 * u], [outer[0] + s * 2.5 * u, outer[1] - 0.5 * u]], 1.6 * u);
  }
  return outer;
};

const _taperLine = (p, pts, w0, w1, col) => {
  for (let i = 0; i < pts.length - 1; i++) { const a = i / (pts.length - 1), b = (i + 1) / (pts.length - 1); taper(p, pts[i], pts[i + 1], _lerp(w0, w1, a), _lerp(w0, w1, b), col); }
};
const _brow = (p, B, x, by, u, s, col) => {
  const a = [x - s * 8.5 * u - s * B.x * u, by + B.i * u], b = [x + s * 8.5 * u, by + B.o * u];
  const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + B.m * u], pts = curve(a, mid, b, 10), w0 = 5 * u * B.t, w1 = 2.5 * u * B.t;
  if (col && col !== INK) { _taperLine(p, pts, w0 + 3.2 * u, w1 + 3.2 * u, INK); _taperLine(p, pts, w0 + 0.6 * u, w1 + 0.6 * u, col); }
  else _taperLine(p, pts, w0, w1, INK);
};

const _mouth = (p, M, mx, my, u, k = 1, ph = 0) => {
  const w = M.w * u * k, n = 18, pw = _lerp(2, 6, M.bx), ex = _lerp(1, 0.5, M.rd);
  const prof = (t) => Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), pw)), ex);
  const cy = (t) => (M.cl * (1 - t) + M.cr * (1 + t)) * u / 2;
  const wob = (t) => (M.wb ? M.wb * 1.5 * u * Math.sin(t * 7.8 + ph) : 0);
  const up = [], lo = [];
  for (let i = 0; i <= n; i++) {
    const t = -1 + (2 * i) / n, pr = prof(t), x = mx + M.sk * u + t * w, c = cy(t) + wob(t);
    up.push([x, my + c * (1 - pr) + M.up * u * pr]); lo.push([x, my + c * (1 - pr) + M.lo * u * pr]);
  }
  const open = (M.lo - M.up) * u, poly = [...up, ...lo.slice().reverse()], lwid = _lerp(4, 3, _sm(open / (4 * u))) * u * M.t;
  if (open > 0.8 * u) {
    p.poly(poly, MOUTH, 0);
    p.clip(poly, () => {
      if (M.th > 0.02) {
        const hh = Math.min(open, M.th * 6 * u), band = [...up, ...up.slice().reverse().map(([x, y]) => [x, y + hh])];
        p.poly(band, WHITE, 0);
        if (M.gr > 0.02) for (const j of [-1, 0, 1]) { const xx = mx + M.sk * u + j * 6 * u * (M.w / 12) * k; p.stroke([[xx, my + M.up * u - 2 * u], [xx, my + M.up * u + hh]], 1.5 * u * M.gr); }
      }
      if (M.tg > 0.02) p.ell(mx + M.sk * u + 2 * u, my + _lerp(M.up, M.lo, 0.78) * u, 0.4 * w * M.tg ** 0.5, Math.max(0.5 * u, 0.3 * open * M.tg), TONGUE, 0);
    });
  }
  p.stroke(up, lwid); if (open > 0.8 * u) { p.stroke(lo, lwid); p.stroke([up[0], lo[0]], lwid); p.stroke([up[n], lo[n]], lwid); }
  if (M.to > 0.02) p.ell(mx + M.sk * u + 6 * u * k, my + (M.lo + 2.5) * u, 3.6 * u * M.to, 4.6 * u * M.to, TONGUE, 2.4 * u);
};

/** the whole front face. ctx: { facing, look, lookY, blink, blinkL, blinkR, brim, moustache, stout, squeeze, browCol, lashes, ph } */
export const faceLive = (p, cx, cy, W, F, ctx = {}) => {
  const u = W / 100, facing = ctx.facing || 0, fx = cx + 7 * u * facing, eyeY = cy;
  const sc = Math.max(F.eye.L.sc, F.eye.R.sc), ex = _lerp(13, 12, _cl(sc)) * u * (ctx.squeeze ?? 1), by = eyeY - (ctx.brim ? 17 : 20) * u;
  const bl = ctx.blink || 0;
  for (const [s, side] of [[-1, "L"], [1, "R"]]) {
    const x = fx + s * ex, cl = Math.max(bl, side === "L" ? ctx.blinkL || 0 : ctx.blinkR || 0);
    _eye(p, F.eye[side], x, eyeY, u, s, ctx.look || 0, ctx.lookY || 0, cl, ctx.lashes);
    _brow(p, F.brow[side], x, by, u, s, ctx.browCol);
    const X = F.fx;
    if (X.tr > 0.03) p.ell(x, eyeY + 6.5 * u, 8 * u * X.tr, 2.4 * u * X.tr, "#c9ebff", 1 * u);
    if (X.tn > 0.02) { const ty = eyeY + (8 + 24 * X.tn) * u; p.stroke([[x + s * 4 * u, eyeY + 7 * u], [x + s * 4.5 * u, ty - 3 * u]], 1.4 * u, "#9fd4ff"); p.ell(x + s * 4.5 * u, ty, 2.6 * u, 3.8 * u, "#9fd4ff", 1.6 * u); }
    if (X.bl > 0.02) p.ell(fx + s * 29 * u, cy + 11 * u, (6 + 2 * X.bl) * u, (3.6 + 1.4 * X.bl) * u, `rgba(255,96,110,${(0.12 + 0.4 * X.bl).toFixed(2)})`, 0);
  }
  const mx = cx + 8 * u * facing, my = cy + 20 * u, M = F.mouth;
  if (ctx.moustache) for (const s of [-1, 1])
    taper(p, [mx + s * 1.5 * u, cy + 12.5 * u], [mx + s * (ctx.stout ? 19 : 15) * u, cy + (ctx.stout ? 10.5 : 15) * u], ctx.stout ? 5.5 * u : 4.5 * u, 1.6 * u, ctx.moustache);
  _mouth(p, M, mx, my, u, 1, ctx.ph || 0);
  if (F.fx.sw > 0.04) { const k = _sm(F.fx.sw / 0.4); p.ell(cx + 40 * u * (facing || 1), cy - 26 * u + 5 * u * F.fx.sw, 3 * u * k, 5 * u * k, "#9fd4ff", 2 * u * k); }
};

// ---------------------------------------------------------------- animation: brows first, then eyes, then mouth
const _q = (v) => Math.round(v * 20) / 20;
/** quantised copy + a short cache key (JSON.stringify(face) gives the key, so card keys stay small and the card only redraws when the face visibly changes) */
const _finish = (f) => {
  const lv = _leaves(f), parts = [];
  for (const k in lv) { const nm = k.split(".").pop(); let v = lv[k]; const c = _CLAMP[nm]; if (c) v = _cl(v, c[0], c[1]); v = _q(v); _setPath(f, k, v); parts.push(v); }
  for (const s of ["L", "R"]) parts.push(f.eye[s].st[0]);
  const key = parts.join(","); Object.defineProperty(f, "toJSON", { value: () => key, enumerable: false }); return f;
};
const _easeBack = (t, s = 1.3) => { t = _cl(t) - 1; return t * t * ((s + 1) * t + s) + 1; };
const _CH = { brow: { s: 0, d: 0.7, e: (t) => _easeBack(t, 1.2) }, eye: { s: 1, d: 0.75, e: _sm }, mouth: { s: 2, d: 1, e: _sm }, fx: { s: 2, d: 1.8, e: _sm } };
const _dist = (a, b) => {
  const la = _leaves(a), lb = _leaves(b), sc = { i: 6, o: 6, m: 6, x: 6, cv: 1, sc: 1, lw: 1, rx: 4, ry: 4, sl: 15, up: 6, lo: 6, cl: 6, cr: 6, w: 6, th: 1, bl: 1, sw: 1, tr: 1 };
  let s = 0, n = 0; for (const k in la) { const nm = k.split(".").pop(); if (sc[nm]) { s += Math.abs(la[k] - lb[k]) / sc[nm]; n++; } } return s / Math.max(1, n) * 6;
};
const _blinkNat = (f, seed) => { const per = 38 + (seed * 17) % 31, ph = (f + seed * 13) % per; return ph < 2 ? 0.5 : ph < 4 ? 1 : 0; };

/** Animated face for one character.
 *    const lola = T.faceTrack([
 *      { f: 0,   mix: { neutral: 1 } },
 *      { f: 120, mix: { surprise: 0.3, worry: 0.3 } },                       // a bit surprised AND a bit worried
 *      { f: 150, mix: { tender: 0.6, sadness: 0.25 }, set: { mouth: { sk: 1 } } },
 *    ], { seed: 3 });
 *    const fl = lola(f);   // per frame -> { face, blink, blinkL, blinkR, headTilt, headDy }   (use T.withFace(base, fl))
 *  A key moves the face starting AT its frame f: brows first, eyes 1-2 frames later, mouth 2-4 frames later, fx last.
 *  If an eye changes style (round <-> arc <-> squeeze <-> spiral) the swap happens at the middle of a forced blink, and the head hops a little.
 *  Key options: dur (frames, default 10), snap: true (startle: 4 frames, 1-frame stagger, overshoot), lag (frames between stages).
 *  Track options: seed, dur, lag, life (idle drift of brows/mouth, default 0.35 u), natural: false (no random blinks). */
export const faceTrack = (keys, opt = {}) => {
  const seed = opt.seed ?? 3, life = opt.life ?? 0.35;
  const K = keys.slice().sort((a, b) => a.f - b.f).map((k) => {
    const snap = !!k.snap, D = k.dur ?? (snap ? 4 : opt.dur ?? 10), lag = k.lag ?? (snap ? 1 : opt.lag ?? 2);
    const face = resolveFace(k.face ? { face: k.face, set: k.set } : k.mix ? { mix: k.mix, set: k.set } : { expr: k.expr || "neutral", set: k.set });
    return { f: k.f, D, lag, snap, face, lv: _leaves(face) };
  });
  const names = Object.keys(K[0].lv), chOf = (nm) => (nm.startsWith("brow") ? "brow" : nm.startsWith("eye") ? "eye" : nm.startsWith("mouth") ? "mouth" : "fx");
  // eye-style swap frames + head hops
  const swaps = [];
  for (let j = 1; j < K.length; j++) {
    const a = K[j - 1].face, b = K[j].face, ch = _CH.eye, k = K[j];
    const swF = Math.round(k.f + ch.s * k.lag + 0.4 * ch.d * k.D);
    const sideChange = { L: a.eye.L.st !== b.eye.L.st, R: a.eye.R.st !== b.eye.R.st };
    const amp = _cl(_dist(a, b) * 1.1 + (sideChange.L || sideChange.R ? 0.45 : 0), 0, 1.2);
    swaps.push({ j, swF, sideChange, amp: amp < 0.18 ? 0 : amp, sg: (j + seed) % 2 ? 1 : -1 });
  }
  return (f) => {
    const out = _clone(K[0].face);
    for (const nm of names) {
      const ch = _CH[chOf(nm)]; let v = K[0].lv[nm];
      for (let j = 1; j < K.length; j++) {
        const k = K[j], s = k.f + ch.s * k.lag, d = Math.max(1, ch.d * k.D);
        const t = (f - s) / d; if (t <= 0) break;
        const e = k.snap && chOf(nm) !== "brow" && chOf(nm) !== "fx" ? _easeBack(t, 1.8) : ch.e(t);
        v = _lerp(v, k.lv[nm], t >= 1 ? (k.snap ? e : 1) : e);
      }
      _setPath(out, nm, v);
    }
    // eye style: switch at the swap frame; forced blink per side centred on it
    let blinkL = 0, blinkR = 0, stL = K[0].face.eye.L.st, stR = K[0].face.eye.R.st, dy = 0, tilt = 0;
    for (const sw of swaps) {
      if (f >= sw.swF) { stL = K[sw.j].face.eye.L.st; stR = K[sw.j].face.eye.R.st; }
      const c = _cl(1 - Math.abs(f - sw.swF) / 2.5);
      if (sw.sideChange.L) blinkL = Math.max(blinkL, c); if (sw.sideChange.R) blinkR = Math.max(blinkR, c);
      const tau = f - sw.swF;
      if (sw.amp && tau >= 0 && tau < 20) { dy += -sw.amp * 20 * Math.sin(0.8 * tau) * Math.exp(-0.3 * tau); tilt += sw.sg * sw.amp * 2.2 * Math.sin(0.55 * tau) * Math.exp(-0.25 * tau); }
    }
    out.eye.L.st = stL; out.eye.R.st = stR;
    if (life) { const a = f * 0.043 + seed * 1.7, b = f * 0.031 + seed * 0.9; for (const s of ["L", "R"]) { out.brow[s].i += life * Math.sin(a + (s === "L" ? 0 : 0.8)); out.brow[s].o += life * 0.7 * Math.sin(b + (s === "L" ? 0.4 : 1.2)); } out.mouth.cl += life * 0.6 * Math.sin(b); out.mouth.cr += life * 0.6 * Math.sin(b + 1); }
    const nat = opt.natural === false ? 0 : _blinkNat(f, seed);
    return { face: _finish(out), blink: Math.round(nat * 4) / 4, blinkL: Math.round(blinkL * 4) / 4, blinkR: Math.round(blinkR * 4) / 4, headTilt: _q(tilt), headDy: Math.round(dy) };
  };
};

/** merge a faceTrack frame into romanFront opts:  T.romanFront(p, 'lola', T.withFace({ seed: 3, L: 'hang', ...idle(f, 3) }, fl)) */
export const withFace = (base, fl) => ({
  ...base, face: fl.face, blink: Math.max(base.blink || 0, fl.blink), blinkL: fl.blinkL, blinkR: fl.blinkR,
  headTilt: (base.headTilt || 0) + fl.headTilt, headDy: (base.headDy || 0) + fl.headDy,
});
