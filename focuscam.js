// Camera na sumusunod sa kuwento: bawat banggit ng bagay o kilos = isang cue, at dahan-dahang lumalapit ang camera rito.
// Smooth by construction: smootherstep na galaw, may limit ang bilis, tuloy-tuloy ang hold, at ang paglipat ng lugar
// ay mabagal na dip sa itim (walang hard cut, shake o flash). Gumagana sa 3D at 2D.
//
// cue = { f, at, size, az?, el?, scene?, say? }
//   f     frame kung kailan DAPAT NAKARATING ang camera (simula ng salita sa work/words.json)
//   at    target: [x,y,z] (3D) o [x,y] (2D), o function (frame) => target para sundan ang gumagalaw
//   size  taas (metro) ng nakikita sa frame: 1.3 mukha/bagay, 2.0 kalahating katawan, 3.0 buong tao, 6+ wide
//   scene bagong pangalan = bagong lugar/oras; ang unang cue ng scene ay ang panimulang framing (f = simula ng scene)
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ss = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t;
export const LIMITS = { zoom: 0.035, pan: 0.02, angle: 0.8 };   // pinakamalaking pagbabago bawat frame
const MIN_MOVE = 36, MIN_HOLD = 9, FADE = 12;

export const focusCam = (cues, { total, fov = 35, minSize = 1.2 } = {}) => {
  const at = (c, f) => (typeof c.at === 'function' ? c.at(f) : c.at);
  const C = cues.map((c) => ({ az: 0, el: 4, ...c, size: Math.max(minSize, c.size) })).sort((a, b) => a.f - b.f);
  let sc = C[0].scene ?? 'main';
  C.forEach((c) => { sc = c.scene ?? sc; c.scene = sc; });
  const scenes = [];
  for (const c of C) {
    if (!scenes.length || scenes[scenes.length - 1].id !== c.scene) scenes.push({ id: c.scene, a: scenes.length ? c.f : 0, cues: [] });
    scenes[scenes.length - 1].cues.push(c);
  }
  scenes.forEach((s, i) => { s.b = i + 1 < scenes.length ? scenes[i + 1].a - 1 : total - 1; });

  const warnings = [];
  const driftOf = (hold) => Math.min(0.05, Math.max(0, hold) / 30 * 0.015);   // banayad na push-in habang hawak
  const state = (m, f) => {                                                  // framing habang gumagalaw
    const e = ss((f - m.start) / (m.end - m.start)), size = Math.exp(lerp(Math.log(m.s0), Math.log(m.to.size), e));
    const u = Math.abs(m.to.size - m.s0) > 0.05 * m.s0 ? (size - m.s0) / (m.to.size - m.s0) : e;
    const A = at(m.from, f), B = at(m.to, f), dAz = ((m.to.az - m.from.az + 540) % 360) - 180;
    return { look: A.map((v, i) => lerp(v, B[i], u)), size, az: m.from.az + dAz * e, el: lerp(m.from.el, m.to.el, e) };
  };
  const tooFast = (m) => {
    let p = state(m, m.start);
    for (let f = m.start + 1; f <= m.end; f++) {
      const n = state(m, f);
      if (Math.abs(Math.log(n.size / p.size)) > LIMITS.zoom) return true;
      if (Math.hypot(...n.look.map((v, i) => v - p.look[i])) / n.size > LIMITS.pan) return true;
      if (Math.abs(n.az - p.az) > LIMITS.angle || Math.abs(n.el - p.el) > LIMITS.angle) return true;
      p = n;
    }
    return false;
  };
  for (const s of scenes) {
    s.moves = [];
    let prev = s.cues[0], arrived = s.a;
    for (const to of s.cues.slice(1)) {
      const free = s.moves.length ? arrived + MIN_HOLD : arrived;
      const make = (start, dur) => ({ from: prev, to, start, end: start + dur, s0: prev.size * (1 - driftOf(start - arrived)) });
      let dur = MIN_MOVE, m;
      for (;; dur += 3) { m = make(Math.max(free, to.f - dur), dur); if (!tooFast(m) || dur > 600) break; }
      if (m.end > to.f + 3) warnings.push(`cue f${to.f}${to.say ? ` "${to.say}"` : ''}: darating sa f${m.end} (huli ng ${m.end - to.f} frame). Pagsamahin sa katabing cue, bawasan ang layo ng zoom, o alisin.`);
      s.moves.push(m); prev = to; arrived = m.end;
    }
  }

  const frame = (f) => {
    const i = scenes.findIndex((s) => f <= s.b), k = i < 0 ? scenes.length - 1 : i, s = scenes[k];
    let cur = s.cues[0], since = s.a, move = null, next = null;
    for (const m of s.moves) {
      if (f >= m.end) { cur = m.to; since = m.end; continue; }
      if (f > m.start) move = m; else next = m;
      break;
    }
    let v;
    if (move) v = state(move, f);
    else {
      const until = next ? next.start : s.b, hold = until - since;
      v = { look: at(cur, f), size: cur.size * (1 - driftOf(hold) * ss((f - since) / Math.max(1, hold))), az: cur.az, el: cur.el };
    }
    let fade = 0;
    if (k > 0) fade = Math.max(fade, 1 - ss((f - s.a) / FADE));
    if (k < scenes.length - 1) fade = Math.max(fade, 1 - ss((s.b - f) / FADE));
    return { ...v, fade, scene: s.id };
  };

  const rad = Math.PI / 180;
  const cam3d = (f) => {
    const v = frame(f), d = v.size / (2 * Math.tan(fov * rad / 2)), a = v.az * rad, e = v.el * rad;
    return { pos: [v.look[0] + d * Math.sin(a) * Math.cos(e), v.look[1] + d * Math.sin(e), v.look[2] + d * Math.cos(a) * Math.cos(e)],
      look: v.look, fov, roll: 0, fade: v.fade, size: v.size };
  };
  const dof = (f) => {
    const v = frame(f);
    return { focus: v.size / (2 * Math.tan(fov * rad / 2)), cinf: 11 * (1 - ss((v.size - 1.5) / 3.5)) };
  };
  const cam2d = (f) => { const v = frame(f); return { x: v.look[0], y: v.look[1], zoom: 6.4 / v.size, fade: v.fade }; };
  return { frame, cam3d, dof, cam2d, warnings, cues: C, scenes };
};
