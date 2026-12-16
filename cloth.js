// ================= wrapped clothing, lit cloth, hair/hats, gripping hands =================
// Concatenated into toon.js BEFORE roman.js (uses Pen, mul, mix, INK, curve, rotAbout from toon.ts and SCENE from roman.js at draw time).
//
// Idea: the silhouette stays flat and faces the camera, but everything painted on it lives on an invisible round body underneath,
// addressed by (th, y): th = angle around the body (0 = centre front, +PI/2 = the character's side on screen right when facing us,
// PI = centre back), y = design-canvas height. Body yaw is simply added to th, so details slide sideways, squash near the edge and
// disappear round the back. Nothing is mirrored and nothing pops.

const CL_HP = Math.PI / 2;
const clWrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const clBounds = (pts) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } return { x0, y0, x1, y1 }; };
const clNorm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };

/** round surface under a silhouette polygon. yaw in degrees (any value). */
const clSurface = (pts, yaw) => {
  const B = clBounds(pts), psi = rad(yaw), H = B.y1 - B.y0, sag = 0.045 * H;
  const span = (y) => {
    const yy = Math.max(B.y0 + 0.03 * H, Math.min(B.y1 - 0.03 * H, y)); let l = 1e9, r = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length];
      if ((ay <= yy && by > yy) || (by <= yy && ay > yy)) { const x = ax + (bx - ax) * (yy - ay) / (by - ay); l = Math.min(l, x); r = Math.max(r, x); }
    }
    return l > r ? [B.x0, B.x1] : [l, r];
  };
  // phi = angle as seen by the camera (already includes yaw). Horizontal things droop toward the viewer, which reads as round.
  const proj = (phi, y) => { const [l, r] = span(y); return [(l + r) / 2 + (r - l) / 2 * Math.sin(phi), y + sag * (Math.cos(phi) - 0.5)]; };
  return { B, psi, proj, at: (th, y) => proj(clWrap(th + psi), y) };
};

const clDense = (pts, close, n = 10) => {
  const out = [], m = close ? pts.length : pts.length - 1;
  for (let i = 0; i < m; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; for (let j = 0; j < n; j++) out.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]); }
  if (!close) out.push(pts[pts.length - 1]);
  return out;
};
/** filled cloth piece (pocket, tie, apron, collar) given as [[th, y], ...]; narrower than PI. Squashes against the edge, hides behind the back. */
const clPatch = (p, S, pts, fill, ol = 0) => {
  const tc = pts.reduce((s, q) => s + q[0], 0) / pts.length, pc = clWrap(tc + S.psi);
  const d = clDense(pts, true).map(([t, y]) => [pc + (t - tc), y]);
  if (d.every(([f]) => f >= CL_HP) || d.every(([f]) => f <= -CL_HP)) return;
  const out = d.map(([f, y]) => S.proj(Math.max(-CL_HP, Math.min(CL_HP, f)), y));
  p.poly(out, fill, ol); return out;
};
/** seam / stripe / belt edge: only the part on the near side is drawn */
const clLine = (p, S, pts, w, col = INK) => {
  let run = [];
  const flush = () => { if (run.length > 1) p.stroke(run, w, col); run = []; };
  for (const [t, y] of clDense(pts, false, 24)) { const f = clWrap(t + S.psi); if (Math.abs(f) <= CL_HP) run.push(S.proj(f, y)); else flush(); }
  flush();
};
/** button / badge: an ellipse that narrows as it nears the edge */
const clButton = (p, S, th, y, r, fill, u) => {
  const f = clWrap(th + S.psi), k = Math.cos(f); if (k < 0.08) return;
  const [x, yy] = S.proj(f, y);
  p.poly(ellPts(x, yy, r * k, r, 0, 360, 0, 14), fill, 1.3 * u);
  p.dot(x - 0.3 * r * k, yy - 0.3 * r, 0.25 * r, "#ffffffaa");
};
/** a fold: a soft dark crease with a thin light lip just beside it */
const clFold = (p, S, a, b, u, k = 1) => {
  const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 5 * u];
  const g = p.g; g.save(); g.globalAlpha = 0.34 * k; clLine(p, S, [a, mid, b], 2.2 * u, "#2a1430");
  g.globalAlpha = 0.4 * k; clLine(p, S, [[a[0], a[1] - 2.6 * u], [mid[0], mid[1] - 2.6 * u], [b[0], b[1] - 2.6 * u]], 1.2 * u, "#fffaf0"); g.restore();
};

const clHexRgb = (hex) => {
  const h = (hex || '#fff7e6').replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
/** shade a whole garment as a round form with the SCENE sun light: lit side tinted by SCENE.sunCol, rich shadow side, soft sheen, thin edge highlight. */
const clLightCloth = (p, pts, u, o = {}) => {
  const g = p.g, B = clBounds(pts), k = o.k ?? 1, night = SCENE.night || 0;
  const [sr, sg, sb] = clHexRgb(SCENE.sunCol);
  let [Lx, Ly, Lz] = SCENE.dir;
  if (o.ang) { const a = rad(o.ang), ca = Math.cos(a), sa = Math.sin(a); [Lx, Ly] = [Lx * ca - Ly * sa, Lx * sa + Ly * ca]; }
  const cx = (B.x0 + B.x1) / 2, cy = (B.y0 + B.y1) / 2, hw = (B.x1 - B.x0) / 2;
  p.clip(pts, () => {
    const [ax, ay] = p.P(B.x0, cy), [bx, by] = p.P(B.x1, cy), gr = g.createLinearGradient(ax, ay, bx, by);
    for (let i = 0; i <= 12; i++) {
      const s = -1 + i / 6, c = Math.sqrt(Math.max(0, 1 - s * s)), lit = s * Lx + c * Lz * 0.75;
      const a = lit > 0.36 ? Math.min(0.26, (lit - 0.36) * 0.48) : Math.min(0.56, (0.36 - lit) * 0.56);
      gr.addColorStop(i / 12, lit > 0.36 ? `rgba(${sr},${sg},${sb},${a * k * (1 - night * 0.35)})` : `rgba(26,14,50,${a * k})`);
    }
    p.path(pts, true); g.fillStyle = gr; g.fill();
    // hem side falls slightly into shade
    const [tx, ty] = p.P(cx, B.y0), [ux, uy] = p.P(cx, B.y1), v = g.createLinearGradient(tx, ty, ux, uy);
    v.addColorStop(0, `rgba(${sr},${sg},${sb},${0.09 * Math.max(0, Ly) * k})`); v.addColorStop(0.55, "rgba(0,0,0,0)"); v.addColorStop(1, `rgba(26,14,50,${0.20 * k})`);
    p.path(pts, true); g.fillStyle = v; g.fill();
    // soft sheen where the half vector meets the round body
    const h = clNorm([Lx, Ly, Lz + 1]);
    if (h[2] > 0.05) {
      const [sx, sy] = p.P(cx + h[0] * hw * 0.9, cy - (B.y1 - B.y0) * 0.16), r = hw * 0.62, sh = g.createRadialGradient(sx, sy, 0, sx, sy, r);
      sh.addColorStop(0, `rgba(${sr},${sg},${sb},${0.24 * k * SCENE.amt * (1 - night * 0.45)})`); sh.addColorStop(1, `rgba(${sr},${sg},${sb},0)`); g.fillStyle = sh; g.fillRect(sx - r, sy - r, 2 * r, 2 * r);
    }
  });
};
/** thin highlight just inside the edge that faces the light. Draw after the ink ring. */
const clEdge = (p, pts, u, inset = 4.2, col = null) => {
  const [sr, sg, sb] = clHexRgb(SCENE.sunCol);
  const edgeCol = col || `rgba(${sr},${sg},${sb},${0.88 - (SCENE.night || 0) * 0.35})`;
  const [Lx, Ly] = SCENE.dir, l = Math.hypot(Lx, Ly); if (l < 0.05) return;
  const dx = Lx / l, dy = -Ly / l, n = pts.length;
  for (let i = 0; i < n; i++) {
    const a = pts[(i + n - 1) % n], q = pts[i], b = pts[(i + 1) % n];
    let nx = b[1] - a[1], ny = a[0] - b[0]; const m = Math.hypot(nx, ny) || 1; nx /= m; ny /= m;
    const w = (nx * dx + ny * dy - 0.52) / 0.48; if (w <= 0) continue;
    const q2 = pts[(i + 1) % n];
    p.stroke([[q[0] - nx * inset * u, q[1] - ny * inset * u], [q2[0] - nx * inset * u, q2[1] - ny * inset * u]], 2.1 * u * w, edgeCol);
  }
};
/** a sleeve / leg: tube lit on the side that faces the light (optional plum ink rim for crisp 2D cartoon separation) */
const clTube = (p, path, w, col, u, ink = false) => {
  if (ink) p.stroke(path, w + 2.8 * u, INK);
  p.stroke(path, w, col);
  const [Lx, Ly] = SCENE.dir, l = Math.hypot(Lx, Ly) || 1, ox = (Lx / l) * w * 0.26, oy = (-Ly / l) * w * 0.26;
  const g = p.g; g.save(); g.globalAlpha = 0.62;
  p.stroke(path.map(([x, y]) => [x - ox, y - oy]), w * 0.44, mul(col, [0.58, 0.56, 0.70]));
  g.globalAlpha = 0.72 * (1 - (SCENE.night || 0) * 0.35); p.stroke(path.map(([x, y]) => [x + ox, y + oy]), w * 0.22, mix(col, SCENE.sunCol || "#fff6e6", 0.58)); g.restore();
};

// ---------------- head-mounted things: redrawn from the head's own tilt (ang) and turn (yaw) on every draw ----------------
/** scene light expressed in the tilted head's local canvas coords (x right, y DOWN), so highlights stay where the light is while hats lean */
const clHeadLight = (ang) => { const L = SCENE.dir, A = -rad(ang), c = Math.cos(A), s = Math.sin(A); return [L[0] * c + L[1] * s, L[0] * s - L[1] * c, L[2]]; };
const clShadeHead = (p, shape, cx, cy, R, ang, u, gloss) => {
  const [lx, ly] = clHeadLight(ang), l = Math.hypot(lx, ly) || 1, dx = lx / l, dy = ly / l, g = p.g;
  const [sr, sg, sb] = clHexRgb(SCENE.sunCol);
  const night = SCENE.night || 0;
  p.clip(shape, () => {
    const [ax, ay] = p.P(cx + dx * R, cy + dy * R), [bx, by] = p.P(cx - dx * R, cy - dy * R), gr = g.createLinearGradient(ax, ay, bx, by);
    gr.addColorStop(0, `rgba(${sr},${sg},${sb},${0.24 * (1 - night * 0.35)})`); gr.addColorStop(0.42, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(24,14,48,0.52)");
    p.path(shape, true); g.fillStyle = gr; g.fill();
    const a = Math.atan2(dy, dx), arc = [];
    for (let i = -9; i <= 9; i++) { const t = a + i * 0.07; arc.push([cx + Math.cos(t) * R * gloss, cy + Math.sin(t) * R * gloss]); }
    g.save(); g.globalAlpha = 0.48 * (1 - night * 0.25); p.stroke(arc.slice(2, 17), 6 * u, SCENE.sunCol || "#fffaf0"); g.globalAlpha = 0.85 * (1 - night * 0.2); p.stroke(arc.slice(5, 14), 2.5 * u, "#ffffff"); g.restore();
  });
};
/** meridian over the crown at angle th from the face: used for cap seams and the hair parting */
const clMeridian = (p, H, cx, hc, th, psi, y0, y1, w, col) => {
  const f = clWrap(th + psi); if (Math.abs(f) > CL_HP) return;
  const top = hc - H.b * 1.05, pts = [];
  for (let i = 0; i <= 12; i++) { const y = y0 + (y1 - y0) * i / 12, t = Math.max(0, Math.min(1, (hc - y) / (hc - top))); pts.push([cx + H.a * 1.04 * Math.sin(f) * Math.sqrt(1 - t * t), y]); }
  p.stroke(pts, w, col);
};
/** contiguous run of head-outline points above a (possibly uneven) hairline, pushed slightly outward */
const clCrown = (hp, cx, hc, keep, k) => {
  const n = hp.length, ok = hp.map(([x, y]) => keep(x, y));
  const s = Math.max(0, ok.findIndex((v, i) => v && !ok[(i + n - 1) % n])), out = [];
  const add = ([x, y]) => out.push([cx + (x - cx) * k, hc + (y - hc) * k]);
  // exact point where the hairline crosses the outline, so the ends glide instead of snapping from vertex to vertex
  const cross = (a, b) => { let lo = 0, hi = 1; const at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], inA = keep(a[0], a[1]); for (let i = 0; i < 16; i++) { const m = (lo + hi) / 2, q = at(m); if (keep(q[0], q[1]) === inA) lo = m; else hi = m; } return at((lo + hi) / 2); };
  for (let i = 0; i < n; i++) {
    const j = (s + i) % n, prev = (j + n - 1) % n, next = (j + 1) % n;
    if (!ok[j]) continue;
    if (!ok[prev]) add(cross(hp[prev], hp[j]));
    add(hp[j]);
    if (!ok[next]) add(cross(hp[j], hp[next]));
  }
  return out;
};
const clHair = (p, col, H, hp, cx, hc, ang, yaw, ow, thick) => {
  const psi = rad(yaw), u = H.a / 50, cut = hc - H.b + 0.3 * 2 * H.b;
  if (Math.abs(clWrap(psi)) > rad(100)) { // seen from behind: hair covers the head
    const back = hp.map(([x, y]) => [cx + (x - cx) * 1.04, hc + (y - hc) * (y > hc ? 0.82 : 1.05)]);
    p.poly(back, col, 0); clShadeHead(p, back, cx, hc, H.a * 1.05, ang, u, 0.68); p.inkRing(back, ow, thick);
    clMeridian(p, H, cx, hc, Math.PI, psi, hc - H.b, hc, 1.4 * u, mul(col, [0.68, 0.66, 0.72])); return;
  }
  // the side turned away from the face shows more hair: the hairline drops there, continuously with yaw
  const arc = clCrown(hp, cx, hc, (x, y) => y < cut + Math.max(0, -((x - cx) / H.a) * Math.sin(psi)) * 0.75 * H.b, 1.045);
  if (arc.length < 3) return;
  const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0];
  for (let i = 1; i < 8; i++) { const t = i / 8; arc.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + 4.5 * u * Math.sin(t * 7 * Math.PI + psi * 4) - 5 * u * Math.sin(t * Math.PI)]); }
  p.poly(arc, col, 0);
  clShadeHead(p, arc, cx, hc, H.a * 1.05, ang, u, 0.8);
  p.inkRing(arc, ow, thick);
  const dk = mul(col, [0.68, 0.66, 0.72]);
  clMeridian(p, H, cx, hc, 0.38, psi, hc - H.b * 0.98, cut - 3 * u, 1.6 * u, dk);          // parting
  for (const th of [-1.2, -0.45, 1.0, 1.9, -2.2]) clMeridian(p, H, cx, hc, th, psi, hc - H.b * 0.9, cut - 8 * u, 1.1 * u, dk);
};
const clCap = (p, col, H, hp, cx, hc, ang, yaw, ow, thick) => {
  const psi = rad(yaw), u = H.a / 50, cut = hc - H.b + 0.21 * 2 * H.b, s = Math.sin(psi), c = Math.cos(psi);
  const dome = clCrown(hp, cx, hc, (x, y) => y < cut, 1.07);
  if (dome.length < 3) return;
  const [x0, y0] = dome[dome.length - 1], [x1, y1] = dome[0];
  for (let i = 1; i < 10; i++) { const t = i / 10; dome.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + 5 * u * Math.sin(t * Math.PI)]); }
  const dk = mul(col, [0.72, 0.68, 0.78]);
  const brim = () => { // swings round the head with the turn; foreshortens side-on, hidden behind the head from the back
    const bx = cx + s * H.a * 0.78, w = H.a * (0.5 + 0.34 * Math.abs(c)) * (c < 0 ? Math.max(0, 1 + c * 1.4) : 1);
    if (w < 2) return;
    const top = [], bot = [], by = cut + 2.5 * u;
    for (let i = 0; i <= 16; i++) { const t = i / 16 * 2 - 1, x = bx + t * w; top.push([x, by + 3 * u * (1 - t * t)]); bot.push([x, by + 3 * u * (1 - t * t) + (2 + 3.5 * Math.max(0, c)) * u * Math.sqrt(1 - t * t)]); }
    const shape = [...top, ...bot.reverse()];
    p.poly(shape, mul(col, [0.82, 0.8, 0.86]), 0); clShadeHead(p, shape, bx, by, w, ang, u, 0.7); p.inkRing(shape, ow * 0.85, thick);
  };
  p.poly(dome, col, 0);
  clShadeHead(p, dome, cx, hc - H.b * 0.45, H.a * 1.05, ang, u, 0.72);
  for (const th of [-0.75, 0, 0.75, -2.3, 2.3]) clMeridian(p, H, cx, hc, th, psi, hc - H.b * 1.02, cut + 2 * u, 1.4 * u, dk);
  p.inkRing(dome, ow, thick);
  p.poly(ellPts(cx + s * H.a * 0.1, hc - H.b * 1.075, 5 * u, 3.5 * u, 0, 360, 0, 14), dk, 1.6 * u);
  brim();
};

// ---------------- hands that grip a real object ----------------
/** two-bone IK: shoulder s -> target t with upper/lower length L each. Returns [s, elbow, hand, missPx]. */
const clReach = (s, t, L, side) => {
  let dx = t[0] - s[0], dy = t[1] - s[1], d = Math.hypot(dx, dy) || 1, l = L;
  if (d > 2 * l) l = Math.min(L * 1.3, d / 2);
  const miss = Math.max(0, d - 2 * l);
  if (miss > 0) { t = [s[0] + dx / d * 2 * l, s[1] + dy / d * 2 * l]; dx = t[0] - s[0]; dy = t[1] - s[1]; d = 2 * l; }
  const h = Math.sqrt(Math.max(0, l * l - (d / 2) ** 2)), mx = s[0] + dx / 2, my = s[1] + dy / 2, nx = -dy / d, ny = dx / d;
  const a = [mx + nx * h, my + ny * h], b = [mx - nx * h, my - ny * h], score = (e) => side * (e[0] - mx) + 0.6 * (e[1] - my); // elbow out and down
  return [s, score(a) > score(b) ? a : b, t, miss];
};
/** fingers wrapped round a bar at (x, y); axis = screen angle of the bar in degrees. part 'palm' goes on the body card (behind the prop), 'fingers' on the front card. */
const clGrip = (p, x, y, axis, u, part) => {
  const A = rad(axis), ax = Math.cos(A), ay = Math.sin(A), nx = -ay, ny = ax, [Lx, Ly] = SCENE.dir;
  if (part === "palm") { p.dot(x, y, 6.2 * u); return; }
  for (let i = -1.5; i <= 1.5; i++) {
    const cx = x + ax * i * 3.3 * u, cy = y + ay * i * 3.3 * u, f = [[cx - nx * 4.6 * u, cy - ny * 4.6 * u], [cx + nx * 4.6 * u, cy + ny * 4.6 * u]];
    p.stroke(f, 4.4 * u, "#e8e4f0"); p.stroke(f, 3 * u, INK);
    p.dot(cx + Math.sign(Lx || 1) * u, cy - Math.sign(Ly || 1) * u, 0.55 * u, "#ffffffcc");
  }
};
