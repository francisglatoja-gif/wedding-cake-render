// ================= 3D articulated skeleton + 2-bone IK + planted-foot locomotion =================
// Concatenated into toon.js AFTER cloth.js and BEFORE roman.js.
// Every character moves through 3D space (metres, +x right, +y up, +z toward camera) with real hips, waist, chest,
// neck, head, shoulders, elbows, hands, knees, ankles, and feet. On every frame the solved 3D skeleton is projected
// into the character's 2D drawing plane and redrawn fresh as clean 2D cartoon art (no character sheets, no sliding feet).

// ---- 3D vector helpers (sk-prefixed to avoid collisions in concatenated toon.js) ----
const skV = (x = 0, y = 0, z = 0) => [x, y, z];
const skAdd = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const skSub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const skSc = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const skDot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const skCross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const skLen = (a) => Math.hypot(a[0], a[1], a[2]);
const skNorm = (a, fb = [0, 1, 0]) => { const l = skLen(a); return l > 1e-6 ? [a[0] / l, a[1] / l, a[2] / l] : fb; };
const skLerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const skClamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const skSmooth = (t) => { t = skClamp(t, 0, 1); return t * t * t * (t * (t * 6 - 15) + 10); };
const skWrapDeg = (d) => ((d + 180) % 360 + 360) % 360 - 180;
const skLerpDeg = (a, b, t) => a + skWrapDeg(b - a) * t;

/** Orthonormal character frame from Euler angles (degrees):
 *  yaw: 0 = facing +z (toward camera), +90 = facing +x (screen right), -90 = -x, 180 = away (-z).
 *  pitch: + = lean forward toward fwd, - = lean backward.
 *  roll: + = tilt toward +side (clockwise on screen when facing camera). */
const skBasis = (yawDeg = 0, pitchDeg = 0, rollDeg = 0) => {
  const y = rad(yawDeg), p = rad(pitchDeg), r = rad(rollDeg);
  const cy = Math.cos(y), sy = Math.sin(y), cp = Math.cos(p), sp = Math.sin(p), cr = Math.cos(r), sr = Math.sin(r);
  // Start with yaw around world Y: side = [cy, 0, -sy], up = [0, 1, 0], fwd = [sy, 0, cy]
  const s0 = [cy, 0, -sy], u0 = [0, 1, 0], f0 = [sy, 0, cy];
  // Pitch forward around side axis: up leans toward fwd, fwd dips down
  const u1 = skAdd(skSc(u0, cp), skSc(f0, sp));
  const f1 = skSub(skSc(f0, cp), skSc(u0, sp));
  // Roll around fwd axis: up tilts toward side, side dips down
  const up = skAdd(skSc(u1, cr), skSc(s0, sr));
  const side = skSub(skSc(s0, cr), skSc(u1, sr));
  return { side: skNorm(side), up: skNorm(up), fwd: skNorm(f1) };
};

/** Default character anatomical proportions in metres (at s = 1, matching 2.25 m card with 600x1000 design units). */
export const SKEL_DIM = {
  scaleM: 2.25 / 1000, // 1 design unit in metres
  thigh: 0.39,         // hip -> knee
  shin: 0.39,          // knee -> ankle
  ankleH: 0.03,        // sole -> ankle
  footFwd: 0.085,      // ankle -> toe tip
  footBack: 0.032,     // ankle -> heel back
  hipHalfW: 0.088,     // pelvis center -> hip socket
  spine: 0.45,         // pelvis center -> chest center
  neck: 0.075,         // chest -> chin pivot
  headR: 0.27,         // chin pivot -> head center
  shHalfW: 0.175,      // chest center -> shoulder socket
  upperArm: 0.255,     // shoulder -> elbow
  forearm: 0.255,      // elbow -> wrist/hand
};

/** Compute proportions scaled by character scale `s` and stoutness. */
const skDim = (s = 1, stout = false) => {
  const k = s || 1, w = stout ? 1.12 : 1;
  return {
    thigh: SKEL_DIM.thigh * k,
    shin: SKEL_DIM.shin * k,
    ankleH: SKEL_DIM.ankleH * k,
    footFwd: SKEL_DIM.footFwd * k,
    footBack: SKEL_DIM.footBack * k,
    hipHalfW: SKEL_DIM.hipHalfW * k * w,
    spine: SKEL_DIM.spine * k * (stout ? 1.03 : 1),
    neck: SKEL_DIM.neck * k,
    headR: SKEL_DIM.headR * k,
    shHalfW: SKEL_DIM.shHalfW * k * w,
    upperArm: SKEL_DIM.upperArm * k,
    forearm: SKEL_DIM.forearm * k,
    standHipY: (SKEL_DIM.thigh + SKEL_DIM.shin) * 0.968 * k + SKEL_DIM.ankleH * k,
  };
};

/** Analytical 3D 2-bone IK solver.
 *  Solves root -> mid -> end so `mid` bends cleanly toward `poleDir` with zero flipping.
 *  Returns { mid, end, miss, stretched }. */
export const solveIK3D = (root, target, L1, L2, poleDir, maxStretch = 1.0) => {
  const v = skSub(target, root);
  let d = skLen(v);
  let l1 = L1, l2 = L2;
  const maxReach = (L1 + L2) * 0.996;
  let miss = 0;
  if (d > maxReach) {
    const stretchMax = maxReach * Math.max(1, maxStretch);
    if (d <= stretchMax && maxStretch > 1) {
      const k = d / maxReach;
      l1 *= k; l2 *= k;
    } else {
      miss = d - stretchMax;
      const k = stretchMax / maxReach;
      l1 *= k; l2 *= k;
      d = stretchMax;
    }
  }
  const minD = Math.max(0.015, Math.abs(l1 - l2) + 0.008);
  const dir = skNorm(v, [0, -1, 0]);
  const dc = Math.max(minD, d);
  const cosA = skClamp((l1 * l1 + dc * dc - l2 * l2) / (2 * l1 * dc), -1, 1);
  const along = l1 * cosA;
  const perp = l1 * Math.sqrt(Math.max(0, 1 - cosA * cosA));
  // Orthogonalize pole vector against root->target axis
  let p = skSub(poleDir, skSc(dir, skDot(poleDir, dir)));
  if (skLen(p) < 1e-4) {
    // Stable fallback perpendicular to dir
    const alt = Math.abs(dir[1]) < 0.9 ? [0, 1, 0] : [0, 0, 1];
    p = skCross(dir, alt);
  }
  const bend = skNorm(p);
  const mid = skAdd(skAdd(root, skSc(dir, along)), skSc(bend, perp));
  const end = skAdd(root, skSc(dir, d));
  return { mid, end, miss };
};

/** Named arm gestures expressed in chest-local 3D space (normalized to arm reach L = upperArm + forearm).
 *  Returns { rel: [sideMul, upMul, fwdMul], elbowOut, elbowBack, finger, thumb, swirl } */
const skArmGesture = (name, side, opts = {}) => {
  const wv = opts.wv || 0;
  switch (name) {
    case "point":  return { rel: [0.58 * side, 0.05, 0.72], elbowBack: 0.4, elbowOut: 0.5, finger: true };
    case "up":     return { rel: [0.35 * side, 0.92, 0.14], elbowBack: 0.25, elbowOut: 0.65 };
    case "wave":   return { rel: [(0.56 + 0.16 * Math.sin(wv)) * side, 0.76, 0.28], elbowBack: 0.3, elbowOut: 0.85 };
    case "hip":    return { rel: [0.32 * side, -0.52, 0.08], elbowBack: 0.15, elbowOut: 1.0 };
    case "belly":  return { rel: [0.06 * side, -0.58, 0.34], elbowBack: 0.55, elbowOut: 0.55 };
    case "temple": return { rel: [0.22 * side, 0.48, 0.2], elbowBack: 0.2, elbowOut: 0.95, swirl: true };
    case "lift":   return { rel: [0.24 * side, 0.88, 0.25], elbowBack: 0.35, elbowOut: 0.6 };
    case "shield": return { rel: [0.16 * side, -0.32, 0.44], elbowBack: 0.65, elbowOut: 0.45 };
    case "cross":  return { rel: [-0.26 * side, -0.34, 0.36], elbowBack: 0.6, elbowOut: 0.5 };
    case "reach":  {
      const lf = opts.lift || 0;
      return { rel: [0.22 * side, 0.05 + 0.52 * lf, 0.88 - 0.18 * lf], elbowBack: 0.45, elbowOut: 0.4 };
    }
    case "cheek":  return { rel: [0.22 * side, 0.28, 0.24], elbowBack: 0.3, elbowOut: 0.85 };
    case "thumb":  return { rel: [0.46 * side, 0.08, 0.52], elbowBack: 0.45, elbowOut: 0.55, thumb: true };
    case "spear":  return { rel: [0.34 * side, -0.18, 0.32], elbowBack: 0.6, elbowOut: 0.45 };
    case "lap":    return { rel: [0.14 * side, -0.52, 0.46], elbowBack: 0.65, elbowOut: 0.35 };
    case "carry":  return { rel: [0.22 * side, -0.26, 0.56], elbowBack: 0.7, elbowOut: 0.4 };
    case "prop":   return { rel: [0.42 * side, -0.22, 0.22], elbowBack: 0.3, elbowOut: 0.9 };
    case "pillow": return { rel: [0.28 * side, 0.42, 0.18], elbowBack: 0.3, elbowOut: 0.85 };
    case "hang":
    default:       return { rel: [0.16 * side, -0.88, 0.08], elbowBack: 0.75, elbowOut: 0.35 };
  }
};

/** Built-in full-body action templates in character-local 3D space (metres at s=1).
 *  Every template returns hip offset/rotations, chest lean/twist, head angles, and L/R foot + arm targets.
 *  All values scale automatically with character scale `s`. */
export const ACTIONS = {
  /** Natural relaxed standing with subtle organic life (never a stiff statue). */
  stand(p = {}) {
    const f = p.f ?? 0, seed = p.seed ?? 1, sway = Math.sin((f + seed * 11) * 0.055);
    const breath = Math.sin((f + seed * 7) * 0.11);
    const weight = p.weight ?? 0.15 * sway; // subtle hip weight shift
    return {
      action: "stand",
      hipPos: [weight * 0.03, -0.008 + 0.006 * breath, 0],
      pelvisPitch: p.pelvisPitch ?? 0,
      pelvisRoll: (p.pelvisRoll ?? 0) + weight * 2.5,
      chestPitch: (p.lean ?? 0) + 1.5 * breath,
      chestRoll: (p.tilt ?? 0) - weight * 2.0,
      chestYaw: p.chestYaw ?? 0,
      headPitch: (p.headPitch ?? 0) - 1.0 * breath,
      headTilt: (p.headTilt ?? 0) + 1.4 * Math.sin((f + seed * 5) * 0.04 + 1),
      footL: { pos: [-0.095, 0, 0.01], pitch: 0, planted: true },
      footR: { pos: [0.095, 0, -0.01], pitch: 0, planted: true },
      armL: p.L ?? "hang",
      armR: p.R ?? "hang",
    };
  },

  /** Sitting naturally on a chair, stool, bench, or jeepney seat.
   *  seatY: height of seat surface in metres (default 0.44). slouch: forward/back lean (deg). */
  sit(p = {}) {
    const f = p.f ?? 0, seed = p.seed ?? 1, seatY = p.seatY ?? 0.44;
    const breath = Math.sin((f + seed * 9) * 0.09);
    const cross = p.cross ?? 0; // optional crossed ankle
    return {
      action: "sit",
      hipYAbs: seatY + 0.04,
      hipPos: [0, 0, -0.05],
      pelvisPitch: p.pelvisPitch ?? -6,
      pelvisRoll: p.pelvisRoll ?? 0,
      chestPitch: (p.lean ?? 4) + 1.5 * breath,
      chestRoll: p.tilt ?? 0,
      chestYaw: p.chestYaw ?? 0,
      headPitch: (p.headPitch ?? -2) - 1.2 * breath,
      headTilt: (p.headTilt ?? 0) + 1.2 * Math.sin((f + seed * 3) * 0.045),
      footL: { pos: [-0.11 + cross * 0.06, 0, 0.34], pitch: 0, planted: true },
      footR: { pos: [0.11 - cross * 0.04, cross ? 0.04 : 0, 0.34 + cross * 0.05], pitch: cross ? -12 : 0, planted: !cross },
      armL: p.L ?? "lap",
      armR: p.R ?? "lap",
    };
  },

  /** Animated sit-down (u: 0 = standing -> 1 = seated) or stand-up (pass u = 1 - t). */
  sitDown(p = {}) {
    const u = skClamp(p.u ?? p.t ?? 0, 0, 1), seatY = p.seatY ?? 0.44;
    const e = skSmooth(u);
    const leanPeak = Math.sin(u * Math.PI); // lean forward during weight transfer!
    const standHipY = SKEL_DIM.thigh * 0.968 + SKEL_DIM.shin * 0.968 + SKEL_DIM.ankleH;
    const targetHipY = seatY + 0.04;
    return {
      action: "sitDown",
      hipYAbs: standHipY + (targetHipY - standHipY) * e,
      hipPos: [0, 0, -0.05 * e - 0.04 * leanPeak],
      pelvisPitch: 12 * leanPeak - 6 * e,
      pelvisRoll: 0,
      chestPitch: (p.lean ?? 0) + 22 * leanPeak + 4 * e,
      chestRoll: p.tilt ?? 0,
      chestYaw: p.chestYaw ?? 0,
      headPitch: (p.headPitch ?? 0) - 12 * leanPeak,
      headTilt: p.headTilt ?? 0,
      // Feet stay 100% planted at z = 0.34 in front of the stool while hips move back onto the seat (z = -0.05)!
      hipPos: [0, 0, 0.30 * (1 - e) - 0.05 * e + 0.04 * leanPeak],
      footL: { pos: [-0.11, 0, 0.34], pitch: 0, planted: true },
      footR: { pos: [0.11, 0, 0.34], pitch: 0, planted: true },
      armL: p.L ?? (leanPeak > 0.3 ? { sh: 26 * leanPeak, el: 35, fwd: 0.45 * leanPeak } : (e > 0.5 ? "lap" : "hang")),
      armR: p.R ?? (leanPeak > 0.3 ? { sh: 26 * leanPeak, el: 35, fwd: 0.45 * leanPeak } : (e > 0.5 ? "lap" : "hang")),
    };
  },

  /** Deep crouch / squat (inspecting the floor, hiding, getting ready to lift). */
  crouch(p = {}) {
    const depth = skClamp(p.depth ?? 1, 0, 1), f = p.f ?? 0, breath = Math.sin(f * 0.12);
    const standHipY = SKEL_DIM.thigh * 0.968 + SKEL_DIM.shin * 0.968 + SKEL_DIM.ankleH;
    const lowHipY = 0.30;
    return {
      action: "crouch",
      hipYAbs: standHipY + (lowHipY - standHipY) * depth + 0.008 * breath,
      hipPos: [0, 0, -0.09 * depth],
      pelvisPitch: 22 * depth,
      pelvisRoll: p.pelvisRoll ?? 0,
      chestPitch: (p.lean ?? 26 * depth) + 2 * breath,
      chestRoll: p.tilt ?? 0,
      chestYaw: p.chestYaw ?? 0,
      headPitch: (p.headPitch ?? -18 * depth),
      headTilt: p.headTilt ?? 0,
      footL: { pos: [-0.13, 0, 0.04], pitch: 8 * depth, planted: true },
      footR: { pos: [0.13, 0, -0.03], pitch: 8 * depth, planted: true },
      armL: p.L ?? { rel: [-0.24, -0.45, 0.52], elbowBack: 0.45, elbowOut: 0.65 },
      armR: p.R ?? { rel: [0.24, -0.45, 0.52], elbowBack: 0.45, elbowOut: 0.65 },
    };
  },

  /** Kneeling on one knee (side: 'L' or 'R' back knee on ground) or both knees (both: true). */
  kneel(p = {}) {
    const both = !!p.both, f = p.f ?? 0, breath = Math.sin(f * 0.09);
    if (both) {
      return {
        action: "kneel",
        hipYAbs: 0.43 + 0.006 * breath,
        hipPos: [0, 0, 0],
        pelvisPitch: 6,
        pelvisRoll: 0,
        chestPitch: (p.lean ?? 8) + 1.5 * breath,
        chestRoll: p.tilt ?? 0,
        chestYaw: p.chestYaw ?? 0,
        headPitch: p.headPitch ?? -4,
        headTilt: p.headTilt ?? 0,
        footL: { pos: [-0.11, 0.04, -0.35], pitch: 65, planted: true },
        footR: { pos: [0.11, 0.04, -0.35], pitch: 65, planted: true },
        armL: p.L ?? "belly",
        armR: p.R ?? "belly",
      };
    }
    return {
      action: "kneel",
      hipYAbs: 0.43 + 0.006 * breath,
      hipPos: [0, 0, 0],
      pelvisPitch: 8,
      pelvisRoll: -3,
      chestPitch: (p.lean ?? 10) + 1.5 * breath,
      chestRoll: p.tilt ?? 0,
      chestYaw: p.chestYaw ?? 0,
      headPitch: p.headPitch ?? -8,
      headTilt: p.headTilt ?? 0,
      // Front foot (R) planted ahead with 90° knee; back foot (L) tucked behind so back knee touches ground
      footL: { pos: [-0.10, 0.04, -0.36], pitch: 62, planted: true },
      footR: { pos: [0.11, 0, 0.32], pitch: 0, planted: true },
      armL: p.L ?? "hang",
      armR: p.R ?? { rel: [0.18, -0.52, 0.48], elbowBack: 0.5, elbowOut: 0.4 },
    };
  },

  /** Bending over to pick up an object from the floor or low surface. u: 0 (stand) -> 0.5 (touch object) -> 1 (stand up holding). */
  pickup(p = {}) {
    const u = skClamp(p.u ?? p.t ?? 0.5, 0, 1);
    const down = Math.sin(u * Math.PI); // 0 -> 1 at u=0.5 -> 0
    const d = skSmooth(down);
    const standHipY = SKEL_DIM.thigh * 0.968 + SKEL_DIM.shin * 0.968 + SKEL_DIM.ankleH;
    const bendHipY = 0.45;
    const handSide = p.hand === "L" ? -1 : 1;
    return {
      action: "pickup",
      hipYAbs: standHipY + (bendHipY - standHipY) * d,
      hipPos: [0, 0, -0.14 * d],
      pelvisPitch: 42 * d,
      pelvisRoll: 0,
      chestPitch: (p.lean ?? 0) + 54 * d,
      chestRoll: (p.tilt ?? 0) + handSide * 4 * d,
      chestYaw: (p.chestYaw ?? 0) - handSide * 14 * d,
      headPitch: (p.headPitch ?? 0) - 24 * d,
      headTilt: p.headTilt ?? 0,
      footL: { pos: [-0.12, 0, -0.04], pitch: 0, planted: true },
      footR: { pos: [0.12, 0, 0.08], pitch: 0, planted: true },
      armL: p.L ?? (handSide < 0 ? { rel: [-0.1, -0.92, 0.35], elbowBack: 0.6, elbowOut: 0.3 } : { rel: [-0.28, -0.68, -0.18], elbowBack: 0.8, elbowOut: 0.4 }),
      armR: p.R ?? (handSide > 0 ? { rel: [0.1, -0.92, 0.35], elbowBack: 0.6, elbowOut: 0.3 } : { rel: [0.28, -0.68, -0.18], elbowBack: 0.8, elbowOut: 0.4 }),
    };
  },

  /** Bending forward at the waist (e.g., bowing, looking closely at a table, coughing, laughing hard). */
  bend(p = {}) {
    const amt = skClamp(p.amount ?? p.amt ?? 0.8, 0, 1);
    const standHipY = SKEL_DIM.thigh * 0.968 + SKEL_DIM.shin * 0.968 + SKEL_DIM.ankleH;
    return {
      action: "bend",
      hipYAbs: standHipY - 0.14 * amt,
      hipPos: [0, 0, -0.10 * amt],
      pelvisPitch: 24 * amt,
      pelvisRoll: 0,
      chestPitch: (p.lean ?? 42 * amt),
      chestRoll: p.tilt ?? 0,
      chestYaw: p.chestYaw ?? 0,
      headPitch: p.headPitch ?? (-18 * amt),
      headTilt: p.headTilt ?? 0,
      footL: { pos: [-0.11, 0, 0], pitch: 0, planted: true },
      footR: { pos: [0.11, 0, 0.02], pitch: 0, planted: true },
      armL: p.L ?? { rel: [-0.18, -0.82, 0.25], elbowBack: 0.65, elbowOut: 0.35 },
      armR: p.R ?? { rel: [0.18, -0.82, 0.25], elbowBack: 0.65, elbowOut: 0.35 },
    };
  },

  /** Full cartoon jump with planted anticipation squash -> airborne knee tuck -> landing cushion -> recover!
   *  u: 0..1 over the whole jump cycle. height: peak jump height in metres (default 0.45). */
  jump(p = {}) {
    const u = skClamp(p.u ?? p.t ?? 0.5, 0, 1), H = p.height ?? 0.45;
    const standHipY = SKEL_DIM.thigh * 0.968 + SKEL_DIM.shin * 0.968 + SKEL_DIM.ankleH;
    let hipY = standHipY, pitch = 0, footY = 0, footZ = 0, footPitch = 0, planted = true;
    let armUp = 0, tuck = 0;
    if (u < 0.22) { // Anticipation crouch (feet stay 100% planted!)
      const k = Math.sin((u / 0.22) * Math.PI * 0.5);
      hipY = standHipY - 0.28 * k;
      pitch = 24 * k;
      armUp = -0.35 * k;
    } else if (u < 0.78) { // Airborne arc
      const a = (u - 0.22) / 0.56; // 0..1
      const arc = 4 * a * (1 - a); // 0 -> 1 -> 0
      planted = false;
      tuck = Math.pow(arc, 0.75);
      hipY = standHipY + H * arc - 0.04 * (1 - arc);
      footY = H * arc + 0.16 * tuck; // knees tuck up at apex!
      footZ = -0.10 * tuck;
      footPitch = 28 * tuck;
      pitch = -8 * Math.sin(a * Math.PI) + 12 * (a - 0.5);
      armUp = 0.95 * tuck;
    } else { // Landing squash & recovery (feet planted!)
      const l = (u - 0.78) / 0.22;
      const squash = Math.sin(l * Math.PI);
      hipY = standHipY - 0.24 * squash;
      pitch = 18 * squash;
      armUp = -0.2 * squash;
    }
    return {
      action: "jump",
      hipYAbs: hipY,
      hipPos: [0, 0, 0],
      pelvisPitch: pitch * 0.5,
      pelvisRoll: 0,
      chestPitch: pitch,
      chestRoll: p.tilt ?? 0,
      chestYaw: p.chestYaw ?? 0,
      headPitch: -pitch * 0.4,
      headTilt: p.headTilt ?? 0,
      footL: { pos: [-0.11, footY, footZ - 0.04 * tuck], pitch: footPitch, planted },
      footR: { pos: [0.11, footY + 0.04 * tuck, footZ + 0.06 * tuck], pitch: footPitch * 0.8, planted },
      armL: p.L ?? { rel: [(-0.28 - 0.14 * Math.max(0, armUp)), -0.65 + 1.55 * Math.max(0, armUp) + 0.2 * Math.min(0, armUp), 0.22 + 0.4 * Math.min(0, armUp)], elbowBack: 0.45, elbowOut: 0.65 },
      armR: p.R ?? { rel: [(0.28 + 0.14 * Math.max(0, armUp)), -0.65 + 1.55 * Math.max(0, armUp) + 0.2 * Math.min(0, armUp), 0.22 + 0.4 * Math.min(0, armUp)], elbowBack: 0.45, elbowOut: 0.65 },
    };
  },

  /** Dynamic kick on planted support leg (foot = 'R' or 'L'). u: 0 (stand) -> 0.3 (chamber) -> 0.55 (snap) -> 1 (land). */
  kick(p = {}) {
    const u = skClamp(p.u ?? p.t ?? 0.55, 0, 1), kickR = (p.foot ?? "R") === "R";
    const sgn = kickR ? 1 : -1;
    const standHipY = SKEL_DIM.thigh * 0.968 + SKEL_DIM.shin * 0.968 + SKEL_DIM.ankleH;
    let ky = 0, kz = 0, kpitch = 0, leanBack = 0, plantedK = true;
    if (u < 0.3) {
      const k = skSmooth(u / 0.3);
      ky = 0.24 * k; kz = -0.18 * k; kpitch = 35 * k; leanBack = 6 * k; plantedK = u < 0.05;
    } else if (u < 0.6) {
      const k = skSmooth((u - 0.3) / 0.3);
      ky = 0.24 + 0.38 * k; kz = -0.18 + 0.78 * k; kpitch = 35 - 55 * k; leanBack = 6 - 24 * k; plantedK = false;
    } else {
      const k = skSmooth((u - 0.6) / 0.4);
      ky = 0.62 * (1 - k); kz = 0.60 * (1 - k); kpitch = -20 * (1 - k); leanBack = -18 * (1 - k); plantedK = u > 0.95;
    }
    const fSupport = { pos: [-sgn * 0.10, 0, 0], pitch: 0, planted: true };
    const fKick = { pos: [sgn * 0.10, ky, kz], pitch: kpitch, planted: plantedK };
    return {
      action: "kick",
      hipYAbs: standHipY - 0.03 * (1 - (plantedK ? 1 : 0)),
      hipPos: [-sgn * 0.04 * (plantedK ? 0 : 1), 0, -0.05 * (plantedK ? 0 : 1)],
      pelvisPitch: leanBack * 0.6,
      pelvisRoll: -sgn * 8 * (plantedK ? 0 : 1),
      chestPitch: leanBack,
      chestRoll: -sgn * 6 * (plantedK ? 0 : 1),
      chestYaw: -sgn * 18 * (plantedK ? 0 : 1),
      headPitch: -leanBack * 0.4,
      headTilt: p.headTilt ?? 0,
      footL: kickR ? fSupport : fKick,
      footR: kickR ? fKick : fSupport,
      armL: p.L ?? { rel: [-0.42, -0.25 + (kickR ? 0.35 : -0.1) * (plantedK ? 0 : 1), kickR ? 0.35 : -0.2], elbowBack: 0.55, elbowOut: 0.65 },
      armR: p.R ?? { rel: [0.42, -0.25 + (kickR ? -0.1 : 0.35) * (plantedK ? 0 : 1), kickR ? -0.2 : 0.35], elbowBack: 0.55, elbowOut: 0.65 },
    };
  },

  /** Leaning casually against a wall, counter, or railing (dir: -1 left, +1 right). */
  lean(p = {}) {
    const dir = p.dir ?? 1, f = p.f ?? 0, breath = Math.sin(f * 0.08);
    const standHipY = SKEL_DIM.thigh * 0.968 + SKEL_DIM.shin * 0.968 + SKEL_DIM.ankleH;
    return {
      action: "lean",
      hipYAbs: standHipY - 0.03,
      hipPos: [dir * 0.09, 0, -0.04],
      pelvisPitch: -5,
      pelvisRoll: -dir * 7,
      chestPitch: -8 + 1.2 * breath,
      chestRoll: dir * 13,
      chestYaw: -dir * 10,
      headPitch: 4,
      headTilt: -dir * 8,
      // Weight on inside leg, outside foot crossed or propped loosely
      footL: { pos: [-0.10 - (dir > 0 ? 0.04 : 0), 0, dir > 0 ? 0.14 : -0.02], pitch: dir > 0 ? -8 : 0, planted: true },
      footR: { pos: [0.10 + (dir < 0 ? 0.04 : 0), 0, dir < 0 ? 0.14 : -0.02], pitch: dir < 0 ? -8 : 0, planted: true },
      armL: p.L ?? (dir < 0 ? "prop" : "hip"),
      armR: p.R ?? (dir > 0 ? "prop" : "hip"),
    };
  },

  /** Reaching strongly toward a high/far target with full-body lean and counterbalance. */
  reach(p = {}) {
    const side = p.hand === "L" ? -1 : 1, high = p.high ?? 0.5;
    const standHipY = SKEL_DIM.thigh * 0.968 + SKEL_DIM.shin * 0.968 + SKEL_DIM.ankleH;
    return {
      action: "reach",
      hipYAbs: standHipY - 0.04 * (1 - high) + 0.02 * high,
      hipPos: [side * 0.05, 0, 0.08],
      pelvisPitch: 10 - 6 * high,
      pelvisRoll: side * 5,
      chestPitch: 16 - 12 * high,
      chestRoll: side * 8,
      chestYaw: -side * 16,
      headPitch: -18 * high,
      headTilt: p.headTilt ?? 0,
      footL: { pos: [-0.11, 0, side < 0 ? 0.14 : -0.10], pitch: side > 0 ? 12 * high : 0, planted: true },
      footR: { pos: [0.11, 0, side > 0 ? 0.14 : -0.10], pitch: side < 0 ? 12 * high : 0, planted: true },
      armL: p.L ?? (side < 0 ? { rel: [-0.2, 0.2 + 0.65 * high, 0.85 - 0.2 * high], elbowBack: 0.4, elbowOut: 0.35 } : "hang"),
      armR: p.R ?? (side > 0 ? { rel: [0.2, 0.2 + 0.65 * high, 0.85 - 0.2 * high], elbowBack: 0.4, elbowOut: 0.35 } : "hang"),
    };
  },

  /** Carrying a heavy box/bucket/bag in front with slight backward lean and bent knees. */
  carry(p = {}) {
    const f = p.f ?? 0, bob = Math.sin(f * 0.12);
    const standHipY = SKEL_DIM.thigh * 0.968 + SKEL_DIM.shin * 0.968 + SKEL_DIM.ankleH;
    return {
      action: "carry",
      hipYAbs: standHipY - 0.05 + 0.008 * bob,
      hipPos: [0, 0, 0.04],
      pelvisPitch: -6,
      pelvisRoll: 0,
      chestPitch: -10 + 1.5 * bob,
      chestRoll: p.tilt ?? 0,
      chestYaw: p.chestYaw ?? 0,
      headPitch: 8,
      headTilt: p.headTilt ?? 0,
      footL: { pos: [-0.13, 0, 0.02], pitch: 0, planted: true },
      footR: { pos: [0.13, 0, -0.02], pitch: 0, planted: true },
      armL: p.L ?? "carry",
      armR: p.R ?? "carry",
    };
  },

  /** Lying down on a banig, bed, or floor (sleep, resting, or fallen).
   *  surfaceY: mat/bed top height (default 0.06). dir: +1 head to screen-right, -1 head to screen-left. */
  lie(p = {}) {
    const surfaceY = p.surfaceY ?? 0.08, dir = p.dir ?? 1, f = p.f ?? 0;
    const breath = Math.sin(f * 0.08);
    // Horizontal skeleton in character space: roll = dir * 86° lays the body cleanly sideways!
    return {
      action: "lie",
      hipYAbs: surfaceY + 0.08,
      hipPos: [0, 0, 0],
      pelvisPitch: -8,
      pelvisRoll: dir * 86,
      chestPitch: -4 + 2 * breath,
      chestRoll: dir * 82,
      chestYaw: p.chestYaw ?? 0,
      headPitch: 6,
      headTilt: -dir * 10,
      // Feet extend along -dir (opposite the head!), one knee casually bent, heels resting on the mat!
      footL: { pos: [-dir * 0.72, surfaceY - 0.03, 0.08], pitch: 12, planted: true },
      footR: { pos: [-dir * 0.54, surfaceY - 0.03, -0.04], pitch: 8, planted: true },
      // Override knee pole upward (+Y) when lying so bent knee points cleanly up toward the ceiling!
      kneePoleUp: 1.0,
      armL: p.L ?? (dir > 0 ? { rel: [-0.24, -0.45, 0.36], elbowBack: 0.4, elbowOut: 0.7 } : { rel: [0.18, 0.38, 0.25], elbowBack: 0.3, elbowOut: -0.7 }),
      armR: p.R ?? (dir > 0 ? { rel: [-0.18, 0.38, 0.25], elbowBack: 0.3, elbowOut: -0.7 } : { rel: [0.24, -0.45, 0.36], elbowBack: 0.4, elbowOut: 0.7 }),
    };
  },

  /** Climbing up/down a step or platform (u: 0..1 step cycle, stepH: step rise in metres). */
  climb(p = {}) {
    const u = skClamp(p.u ?? p.t ?? 0.5, 0, 1), stepH = p.stepH ?? 0.28;
    const standHipY = SKEL_DIM.thigh * 0.968 + SKEL_DIM.shin * 0.968 + SKEL_DIM.ankleH;
    const e = skSmooth(u);
    const liftL = u < 0.45 ? skSmooth(u / 0.45) : 1;
    const liftR = u > 0.5 ? skSmooth((u - 0.5) / 0.5) : 0;
    const arcL = u < 0.45 ? Math.sin((u / 0.45) * Math.PI) * 0.14 : 0;
    const arcR = u > 0.5 ? Math.sin(((u - 0.5) / 0.5) * Math.PI) * 0.14 : 0;
    return {
      action: "climb",
      hipYAbs: standHipY + stepH * e - 0.07 * Math.sin(u * Math.PI),
      hipPos: [0, 0, 0.14 * e],
      pelvisPitch: 12 * Math.sin(u * Math.PI),
      pelvisRoll: -4 * Math.sin(u * Math.PI * 2),
      chestPitch: 16 * Math.sin(u * Math.PI),
      chestRoll: p.tilt ?? 0,
      chestYaw: 0,
      headPitch: -8 * Math.sin(u * Math.PI),
      headTilt: p.headTilt ?? 0,
      footL: { pos: [-0.11, stepH * liftL + arcL, -0.06 + 0.26 * liftL], pitch: -14 * (arcL > 0.01 ? 1 : 0), planted: u >= 0.45 },
      footR: { pos: [0.11, stepH * liftR + arcR, -0.06 + 0.26 * liftR], pitch: -14 * (arcR > 0.01 ? 1 : 0), planted: u <= 0.5 || u >= 0.98 },
      armL: p.L ?? { rel: [-0.22, -0.65 + 0.35 * liftR, 0.25 * liftR], elbowBack: 0.65, elbowOut: 0.4 },
      armR: p.R ?? { rel: [0.22, -0.65 + 0.35 * liftL, 0.25 * liftL], elbowBack: 0.65, elbowOut: 0.4 },
    };
  },
};

/** Helper to construct a pose from an action name + optional overrides. */
export const pose = (action = "stand", params = {}) => {
  const fn = ACTIONS[action] || ACTIONS.stand;
  return { ...fn(params), ...params, action };
};

/** Planted-foot 3D locomotion generator (walk OR run) with ZERO foot sliding!
 *  Every stance foot is mathematically locked to a fixed world footprint for the entire stance phase.
 *
 *  Usage:
 *    T.walkPath(f, { f0: 0, f1: 90, from: [-1.5, 0, 0], to: [1.5, 0, 0], run: false, s: 1 })
 *  Or continuous along heading:
 *    T.walkPath(f, { f0: 0, from: [-1.5, 0, 0], heading: 90, speed: 1.15, run: false, s: 1 })
 *
 *  Returns { x, y, z, yaw, pose } where `x, y, z` is the character anchor (hips XZ on ground) and `pose`
 *  contains exact world-space foot targets (`footLWorld`, `footRWorld`) plus pelvis/chest/arm motion. */
export const walkPath = (f, cfg = {}) => {
  const fps = cfg.fps ?? 30, run = !!cfg.run, s = cfg.s ?? 1;
  const from = cfg.from ?? [0, 0, 0];
  const f0 = cfg.f0 ?? 0;
  let heading = cfg.heading ?? 90; // default walking +X (screen right)
  let totalDist = cfg.distance ?? Infinity;
  let dir = [Math.sin(rad(heading)), 0, Math.cos(rad(heading))];
  if (cfg.to) {
    const dx = cfg.to[0] - from[0], dz = cfg.to[2] - from[2];
    totalDist = Math.hypot(dx, dz);
    if (totalDist > 1e-4) { dir = [dx / totalDist, 0, dz / totalDist]; heading = Math.atan2(dx, dz) * 180 / Math.PI; }
  }
  const side = [dir[2], 0, -dir[0]]; // wait: verify right-hand side! charSide(yaw) = [cos(yaw), 0, -sin(yaw)] = [dir[2], 0, -dir[0]]!
  const groundAt = cfg.groundY || ((dist) => {
    if (!cfg.to || totalDist < 1e-4) return from[1];
    return from[1] + (cfg.to[1] - from[1]) * skClamp(dist / totalDist, 0, 1);
  });
  const strideBase = (cfg.stride ?? (run ? 0.64 : 0.42)) * s;
  const halfW = (cfg.stanceW ?? 0.095) * s;
  const footPt = (distAlong, sd) => {
    const d = Number.isFinite(totalDist) ? skClamp(distAlong, 0, totalDist) : Math.max(0, distAlong);
    return [from[0] + dir[0] * d + side[0] * sd * halfW, groundAt(d), from[2] + dir[2] * d + side[2] * sd * halfW];
  };

  // Determine step count N and continuous step clock u (0 = standing at start, N+1 = stopped at end)
  let N, stepLen, u;
  if (Number.isFinite(totalDist) && totalDist > 1e-4) {
    N = Math.max(1, Math.round(totalDist / strideBase));
    stepLen = totalDist / N;
    const f1 = cfg.f1 ?? (f0 + Math.round((totalDist / (cfg.speed ?? (run ? 2.4 : 1.15))) * fps));
    const frac = skClamp((f - f0) / Math.max(1, f1 - f0), 0, 1);
    u = frac * (N + 1);
  } else {
    stepLen = strideBase;
    const speed = cfg.speed ?? (run ? 2.4 : 1.15);
    const t = Math.max(0, f - f0) / fps;
    u = (t * speed) / stepLen;
    N = 1e9;
  }

  // Exact planted/swing position for each foot (side: -1 = L takes even steps 2,4,6...; +1 = R takes odd steps 1,3,5...)
  // For k = 1..N, step k moves foot (k%2 ? +1 : -1) from (k-2)*stepLen to k*stepLen.
  // Final closing step k = N+1 brings the trailing foot from (N-1)*stepLen to N*stepLen.
  const liftH = (cfg.lift ?? (run ? 0.21 : 0.115)) * s;
  const swingA0 = run ? -0.10 : 0.08, swingA1 = run ? 1.02 : 0.92;
  const solveFoot = (sd) => {
    // Build the step slots this foot owns around current u
    const isThisFoot = (k) => (k === N + 1 ? ((N + 1) % 2 === (sd > 0 ? 1 : 0)) : (k % 2 === (sd > 0 ? 1 : 0)));
    const distAtStep = (k) => {
      if (k <= 0) return 0;
      if (k >= N) return N * stepLen;
      return k * stepLen;
    };
    // Find current active or latest completed step for this foot
    const kMin = Math.max(1, Math.floor(u) - 1), kMax = Math.min(N + 1, Math.ceil(u) + 2);
    let lastDone = 0;
    for (let k = Math.max(1, Math.floor(u) - 2); k <= kMax; k++) {
      if (!isThisFoot(k)) continue;
      const t0 = k === 1 ? Math.max(0.02, (k - 1) + swingA0) : (k - 1) + swingA0, t1 = (k - 1) + swingA1;
      const dPrev = distAtStep(k - 2), dNext = distAtStep(k);
      if (u >= t0 && u <= t1 && dNext > dPrev + 1e-5) {
        const tau = skClamp((u - t0) / (t1 - t0), 0, 1);
        const horiz = skSmooth(tau);
        const p0 = footPt(dPrev, sd), p1 = footPt(dNext, sd);
        const lift = liftH * Math.pow(Math.sin(Math.PI * tau), 0.85);
        // Natural ankle pitch: push-off toe-down at start (+22°), heel-strike toe-up at land (-16°)
        const pitch = tau < 0.35 ? 24 * Math.sin((tau / 0.35) * Math.PI) : -16 * Math.sin(((tau - 0.35) / 0.65) * Math.PI);
        return { world: [p0[0] + (p1[0] - p0[0]) * horiz, p0[1] + (p1[1] - p0[1]) * horiz + lift, p0[2] + (p1[2] - p0[2]) * horiz], pitch, planted: false, swing: tau };
      }
      if (u > t1) lastDone = Math.max(lastDone, k);
    }
    // Check earlier steps if floor(u) jumped past
    if (lastDone === 0 && u > 1) {
      let k = Math.min(N + 1, Math.floor(u));
      while (k > 0 && !isThisFoot(k)) k--;
      if (k > 0 && u > (k - 1) + swingA1) lastDone = k;
    }
    const dLocked = distAtStep(lastDone);
    return { world: footPt(dLocked, sd), pitch: 0, planted: true, swing: 0 };
  };

  const fL = solveFoot(-1), fR = solveFoot(1);

  // Pelvis travel along path: always centered between the two feet, smoothly easing in at start and out at end
  let hipDist;
  if (u <= 0) hipDist = 0;
  else if (Number.isFinite(totalDist) && u >= N + 1) hipDist = totalDist;
  else if (u < 1) hipDist = 0.5 * stepLen * skSmooth(u);
  else if (Number.isFinite(totalDist) && u > N) hipDist = (N - 0.5 + 0.5 * skSmooth(u - N)) * stepLen;
  else hipDist = (u - 0.5) * stepLen;

  const anchor = [from[0] + dir[0] * hipDist, groundAt(hipDist), from[2] + dir[2] * hipDist];
  // Active motion envelope (0 when standing still before start or after stop, 1 while moving)
  const active = u <= 0 ? 0 : (Number.isFinite(totalDist) && u >= N + 1 ? 0 : Math.min(1, u / 0.4, Number.isFinite(totalDist) ? (N + 1 - u) / 0.4 : 1));
  const phase = u * Math.PI; // advances by PI per step (2*PI per full L+R stride)
  const standHipY = (SKEL_DIM.thigh + SKEL_DIM.shin) * 0.968 * s + SKEL_DIM.ankleH * s;
  // Walk: highest at passing (sin^2 = 1 at u = 0.5, 1.5, 2.5), lowest at double-support contact (u = 1, 2, 3)
  // Run: flight bounce peaks in mid-air, compresses on landing!
  const bob = run
    ? (-0.055 + 0.11 * Math.abs(Math.sin(phase))) * s * active
    : (-0.042 + 0.048 * Math.abs(Math.sin(phase))) * s * active;
  // Weight shift laterally toward whichever foot is currently planted
  const sway = (run ? 0.022 : 0.032) * s * Math.sin(phase) * active;
  const twist = (run ? 16 : 9) * Math.sin(phase) * active;
  const lean = (run ? 18 : 6) * active + (cfg.lean ?? 0);

  // Opposite arm swing (when R foot is forward at u=1, L arm swings forward!)
  const swingAng = Math.sin(phase) * active;
  const armPose = (sd) => {
    const sw = -sd * swingAng; // opposite to same-side leg
    if (run) {
      return { rel: [sd * 0.24, -0.32 + 0.24 * sw, 0.36 + 0.48 * sw], elbowBack: 0.85, elbowOut: 0.35 };
    }
    return { rel: [sd * 0.18, -0.78 + 0.14 * Math.abs(sw), 0.10 + 0.36 * sw], elbowBack: 0.8, elbowOut: 0.3 };
  };

  return {
    x: anchor[0], y: anchor[1], z: anchor[2],
    yaw: heading,
    pose: {
      action: run ? "run" : "walk",
      yaw: heading,
      hipYAbs: (standHipY + bob) / s,
      hipPos: [sway / s, 0, 0],
      pelvisPitch: lean * 0.45,
      pelvisRoll: -sway * 70,
      pelvisYaw: -twist * 0.6,
      chestPitch: lean,
      chestRoll: sway * 45,
      chestYaw: twist,
      headPitch: -lean * 0.5,
      headTilt: (cfg.headTilt ?? 0) + 1.5 * Math.sin(phase) * active,
      footLWorld: fL.world,
      footRWorld: fR.world,
      footLPitch: fL.pitch,
      footRPitch: fR.pitch,
      footLPlanted: fL.planted,
      footRPlanted: fR.planted,
      armL: cfg.L ?? armPose(-1),
      armR: cfg.R ?? armPose(1),
      ...(cfg.handLWorld ? { handLWorld: cfg.handLWorld } : {}),
      ...(cfg.handRWorld ? { handRWorld: cfg.handRWorld } : {}),
    },
  };
};

/** Smoothly blend two pose objects (t in 0..1) so characters can transition between ANY actions seamlessly! */
export const blendPose = (A, B, t) => {
  const e = skSmooth(t);
  const ln = (a, b, fb = 0) => (a ?? fb) + ((b ?? fb) - (a ?? fb)) * e;
  const lv3 = (a, b) => (a && b) ? skLerp(a, b, e) : (e < 0.5 ? a : b);
  const blendFoot = (fa, fb) => {
    if (!fa && !fb) return undefined;
    const a = fa || { pos: [0, 0, 0], pitch: 0, planted: true };
    const b = fb || { pos: [0, 0, 0], pitch: 0, planted: true };
    return { pos: skLerp(a.pos, b.pos, e), pitch: ln(a.pitch, b.pitch), planted: e < 0.5 ? a.planted : b.planted };
  };
  const standHipY = SKEL_DIM.thigh * 0.968 + SKEL_DIM.shin * 0.968 + SKEL_DIM.ankleH;
  const hA = A.hipYAbs ?? (standHipY + (A.hipPos?.[1] ?? 0));
  const hB = B.hipYAbs ?? (standHipY + (B.hipPos?.[1] ?? 0));
  return {
    action: e < 0.5 ? A.action : B.action,
    yaw: (A.yaw !== undefined && B.yaw !== undefined) ? skLerpDeg(A.yaw, B.yaw, e) : (B.yaw ?? A.yaw),
    hipYAbs: hA + (hB - hA) * e,
    hipPos: skLerp(A.hipPos || [0, 0, 0], B.hipPos || [0, 0, 0], e),
    pelvisPitch: ln(A.pelvisPitch, B.pelvisPitch),
    pelvisRoll: ln(A.pelvisRoll, B.pelvisRoll),
    pelvisYaw: ln(A.pelvisYaw, B.pelvisYaw),
    chestPitch: ln(A.chestPitch, B.chestPitch),
    chestRoll: ln(A.chestRoll, B.chestRoll),
    chestYaw: ln(A.chestYaw, B.chestYaw),
    headPitch: ln(A.headPitch, B.headPitch),
    headTilt: ln(A.headTilt, B.headTilt),
    kneePoleUp: ln(A.kneePoleUp, B.kneePoleUp),
    footL: blendFoot(A.footL, B.footL),
    footR: blendFoot(A.footR, B.footR),
    footLWorld: lv3(A.footLWorld, B.footLWorld),
    footRWorld: lv3(A.footRWorld, B.footRWorld),
    footLPitch: ln(A.footLPitch, B.footLPitch),
    footRPitch: ln(A.footRPitch, B.footRPitch),
    footLPlanted: e < 0.5 ? A.footLPlanted : B.footLPlanted,
    footRPlanted: e < 0.5 ? A.footRPlanted : B.footRPlanted,
    armL: e < 0.5 ? A.armL : B.armL,
    armR: e < 0.5 ? A.armR : B.armR,
    handLWorld: lv3(A.handLWorld, B.handLWorld),
    handRWorld: lv3(A.handRWorld, B.handRWorld),
  };
};

/** Keyframed pose track: [{ f, pose: T.pose(...) or fn(f) }, ...], smoothly blended over `blend` frames (default 10). */
export const poseTrack = (keys, { blend = 10 } = {}) => (f) => {
  const evalK = (k) => (typeof k.pose === "function" ? k.pose(f) : k.pose);
  if (!keys.length) return ACTIONS.stand({ f });
  if (f <= keys[0].f) return evalK(keys[0]);
  let i = 0;
  for (let j = 0; j < keys.length; j++) if (f >= keys[j].f) i = j;
  const cur = evalK(keys[i]);
  if (i === 0) return cur;
  const dt = f - keys[i].f, b = keys[i].blend ?? blend;
  if (b > 0 && dt < b) return blendPose(evalK(keys[i - 1]), cur, dt / b);
  return cur;
};

/** Solve the complete 3D skeleton in world metres!
 *  pose: object from T.pose / T.walkPath / T.poseTrack (or raw parameters).
 *  anchor: [x, y, z] character ground origin in world metres.
 *  opts: { s = 1, stout = false, yaw = 0, headYaw, bodyYaw, gripsWorld: { L, R } }
 *  Returns full 3D joints in world space, ready to project onto the 2D card frame on every frame. */
export const solveSkeleton = (poseIn = {}, anchor = [0, 0, 0], opts = {}) => {
  const s = opts.s ?? 1, D = skDim(s, !!opts.stout);
  const P = typeof poseIn === "string" ? ACTIONS[poseIn]?.(opts) || ACTIONS.stand(opts) : (poseIn || ACTIONS.stand(opts));
  const baseYaw = opts.yaw ?? P.yaw ?? 0;
  const bodyYaw = (opts.bodyYaw ?? baseYaw) + (P.pelvisYaw ?? 0);
  const chestYaw = (opts.bodyYaw ?? baseYaw) + (P.chestYaw ?? 0);
  const headYaw = opts.headYaw ?? baseYaw;

  // Base horizontal orientation at anchor
  const rootB = skBasis(baseYaw, 0, 0);
  const localToWorld = (v) => skAdd(anchor, skAdd(skAdd(skSc(rootB.side, v[0] * s), skSc(rootB.up, v[1] * s)), skSc(rootB.fwd, v[2] * s)));

  // Foot targets in world metres (sole contact point + ankle above sole)
  const makeFoot = (side, fLocal, fWorld, fPitch, fPlanted) => {
    const sole = fWorld ? fWorld.slice() : localToWorld(fLocal ? fLocal.pos : [side * 0.095, 0, 0]);
    const pitch = fWorld ? (fPitch ?? 0) : (fLocal?.pitch ?? fPitch ?? 0);
    const planted = fWorld ? (fPlanted ?? true) : (fLocal?.planted ?? true);
    const fB = skBasis(bodyYaw, pitch, 0);
    const ankle = skAdd(sole, [0, D.ankleH, 0]);
    const heel = skSub(sole, skSc(fB.fwd, D.footBack));
    const toe = skAdd(sole, skSc(fB.fwd, D.footFwd));
    return { sole, ankle, heel, toe, pitch, planted, fwd: fB.fwd };
  };
  const ftL = makeFoot(-1, P.footL, P.footLWorld, P.footLPitch, P.footLPlanted);
  const ftR = makeFoot(1, P.footR, P.footRWorld, P.footRPitch, P.footRPlanted);

  // Pelvis position in world metres
  const rawHipY = P.hipYAbs !== undefined ? P.hipYAbs * s : (D.standHipY + (P.hipPos?.[1] ?? 0) * s);
  let hips = skAdd(
    anchor,
    skAdd(
      skSc(rootB.side, (P.hipPos?.[0] ?? 0) * s),
      skAdd([0, rawHipY, 0], skSc(rootB.fwd, (P.hipPos?.[2] ?? 0) * s))
    )
  );

  // Pelvis frame & hip sockets
  const pelB = skBasis(bodyYaw, P.pelvisPitch ?? 0, P.pelvisRoll ?? 0);
  const maxLeg = (D.thigh + D.shin) * 0.988;

  // Automatic anti-detach clamp: if feet are planted and hips are slightly too high to reach them, settle hips gently down so feet NEVER lift off the ground!
  if (P.action !== "lie") {
    for (let iter = 0; iter < 2; iter++) {
      let drop = 0;
      for (const [sd, ft] of [[-1, ftL], [1, ftR]]) {
        if (!ft.planted) continue;
        const hSock = skAdd(hips, skSc(pelB.side, sd * D.hipHalfW));
        const d = skLen(skSub(ft.ankle, hSock));
        if (d > maxLeg) {
          const dxz = Math.hypot(ft.ankle[0] - hSock[0], ft.ankle[2] - hSock[2]);
          const maxDy = Math.sqrt(Math.max(0.01, maxLeg * maxLeg - dxz * dxz));
          const neededDrop = (hSock[1] - ft.ankle[1]) - maxDy;
          if (neededDrop > drop) drop = neededDrop;
        }
      }
      if (drop > 0.001) hips = [hips[0], hips[1] - drop, hips[2]];
    }
  }

  const hipL = skAdd(hips, skSc(pelB.side, -D.hipHalfW));
  const hipR = skAdd(hips, skSc(pelB.side, D.hipHalfW));

  // Solve 3D 2-bone IK for both legs with anatomically forward knee pole vectors!
  const kneeUp = P.kneePoleUp ?? 0;
  const poleL = skNorm(skAdd(skAdd(skSc(pelB.fwd, 1.0 - 0.5 * kneeUp), skSc(pelB.side, -0.22)), [0, 0.14 + 0.95 * kneeUp, 0]));
  const poleR = skNorm(skAdd(skAdd(skSc(pelB.fwd, 1.0 - 0.5 * kneeUp), skSc(pelB.side, 0.22)), [0, 0.14 + 0.95 * kneeUp, 0]));
  const ikLegL = solveIK3D(hipL, ftL.ankle, D.thigh, D.shin, poleL, 1.0);
  const ikLegR = solveIK3D(hipR, ftR.ankle, D.thigh, D.shin, poleR, 1.0);

  // Spine: hips -> waist -> chest -> neck -> head
  const chestB = skBasis(chestYaw, P.chestPitch ?? 0, P.chestRoll ?? 0);
  const midB = skBasis(skLerpDeg(bodyYaw, chestYaw, 0.5), ((P.pelvisPitch ?? 0) + (P.chestPitch ?? 0)) * 0.5, ((P.pelvisRoll ?? 0) + (P.chestRoll ?? 0)) * 0.5);
  const waist = skAdd(hips, skSc(midB.up, D.spine * 0.48));
  const chest = skAdd(waist, skSc(chestB.up, D.spine * 0.52));
  const neck = skAdd(chest, skSc(chestB.up, D.neck));

  const headB = skBasis(headYaw, (P.chestPitch ?? 0) * 0.35 + (P.headPitch ?? 0), (P.chestRoll ?? 0) * 0.45 + (P.headTilt ?? 0));
  const head = skAdd(neck, skSc(headB.up, D.headR));

  // Shoulders on the chest
  const shL = skAdd(chest, skSc(chestB.side, -D.shHalfW));
  const shR = skAdd(chest, skSc(chestB.side, D.shHalfW));

  // Solve 3D 2-bone IK for both arms (world grip/target overrides gesture!)
  const reachL = D.upperArm + D.forearm;
  const solveArm = (sd, shPos, armSpec, worldTarget) => {
    let target, pole, finger = false, thumb = false, swirl = false, isGrip = false;
    if (worldTarget) {
      target = worldTarget;
      isGrip = true;
      pole = skNorm(skAdd(skAdd(skSc(chestB.fwd, -0.65), skSc(chestB.up, -0.55)), skSc(chestB.side, sd * 0.55)));
    } else if (armSpec && typeof armSpec === "object" && armSpec.rel) {
      const [rx_, ry_, rz_] = armSpec.rel;
      target = skAdd(shPos, skAdd(skAdd(skSc(chestB.side, rx_ * reachL), skSc(chestB.up, ry_ * reachL)), skSc(chestB.fwd, rz_ * reachL)));
      pole = skNorm(skAdd(skAdd(skSc(chestB.fwd, -(armSpec.elbowBack ?? 0.65)), skSc(chestB.up, -0.45)), skSc(chestB.side, sd * (armSpec.elbowOut ?? 0.45))));
      finger = !!armSpec.finger; thumb = !!armSpec.thumb; swirl = !!armSpec.swirl;
    } else if (armSpec && typeof armSpec === "object" && (armSpec.sh !== undefined || armSpec.el !== undefined)) {
      // Free arm angles compatible with legacy { sh, el, reach, fwd }
      const Lh = D.upperArm * (armSpec.reach ?? 1), a1 = rad(armSpec.sh ?? 8), a2 = a1 + rad(armSpec.el ?? 0);
      const fwdK = armSpec.fwd ?? 0.15;
      const eRel = skAdd(skAdd(skSc(chestB.side, sd * Math.sin(a1) * Lh), skSc(chestB.up, -Math.cos(a1) * Lh)), skSc(chestB.fwd, fwdK * Lh));
      const hRel = skAdd(eRel, skAdd(skAdd(skSc(chestB.side, sd * Math.sin(a2) * Lh), skSc(chestB.up, -Math.cos(a2) * Lh)), skSc(chestB.fwd, fwdK * Lh)));
      target = skAdd(shPos, hRel);
      pole = skNorm(skAdd(skAdd(skSc(chestB.fwd, -0.5), skSc(chestB.up, -0.5)), skSc(chestB.side, sd * 0.6)));
      finger = !!armSpec.finger; thumb = !!armSpec.thumb;
    } else {
      const g = skArmGesture(typeof armSpec === "string" ? armSpec : "hang", sd, opts);
      const [rx_, ry_, rz_] = g.rel;
      target = skAdd(shPos, skAdd(skAdd(skSc(chestB.side, rx_ * reachL), skSc(chestB.up, ry_ * reachL)), skSc(chestB.fwd, rz_ * reachL)));
      pole = skNorm(skAdd(skAdd(skSc(chestB.fwd, -(g.elbowBack ?? 0.65)), skSc(chestB.up, -0.45)), skSc(chestB.side, sd * (g.elbowOut ?? 0.45))));
      finger = !!g.finger; thumb = !!g.thumb; swirl = !!g.swirl;
    }
    const ik = solveIK3D(shPos, target, D.upperArm, D.forearm, pole, isGrip ? 1.18 : 1.04);
    return { elbow: ik.mid, hand: ik.end, miss: ik.miss, finger, thumb, swirl, isGrip };
  };

  const wL = opts.gripsWorld?.L || P.handLWorld || null;
  const wR = opts.gripsWorld?.R || P.handRWorld || null;
  const aL = solveArm(-1, shL, P.armL ?? opts.L, wL);
  const aR = solveArm(1, shR, P.armR ?? opts.R, wR);

  return {
    action: P.action || "custom",
    dim: D,
    anchor,
    yaw: baseYaw,
    bodyYaw,
    chestYaw,
    headYaw,
    pelvisPitch: P.pelvisPitch ?? 0,
    chestPitch: P.chestPitch ?? 0,
    chestRoll: P.chestRoll ?? 0,
    headPitch: P.headPitch ?? 0,
    headTilt: P.headTilt ?? 0,
    world: {
      hips, waist, chest, neck, head,
      hipL, hipR,
      kneeL: ikLegL.mid, kneeR: ikLegR.mid,
      ankleL: ikLegL.end, ankleR: ikLegR.end,
      soleL: ftL.sole, soleR: ftR.sole,
      heelL: ftL.heel, heelR: ftR.heel,
      toeL: ftL.toe, toeR: ftR.toe,
      shL, shR,
      elbowL: aL.elbow, elbowR: aR.elbow,
      handL: aL.hand, handR: aR.hand,
    },
    footContact: { L: ftL.planted, R: ftR.planted },
    armMeta: {
      L: { finger: aL.finger, thumb: aL.thumb, swirl: aL.swirl, isGrip: aL.isGrip, miss: aL.miss },
      R: { finger: aR.finger, thumb: aR.thumb, swirl: aR.swirl, isGrip: aR.isGrip, miss: aR.miss },
    },
    basis: { pelvis: pelB, chest: chestB, head: headB },
  };
};

/** Compact deterministic signature of a solved 3D skeleton so card redraws happen fresh whenever ANY joint moves. */
export const skelSig = (sk) => {
  if (!sk || !sk.world) return "";
  const w = sk.world, q3 = (v) => `${Math.round(v[0] * 200)},${Math.round(v[1] * 200)},${Math.round(v[2] * 200)}`;
  return [sk.action, Math.round(sk.chestYaw), Math.round(sk.headYaw), q3(w.hips), q3(w.chest), q3(w.head), q3(w.kneeL), q3(w.ankleL), q3(w.kneeR), q3(w.ankleR), q3(w.elbowL), q3(w.handL), q3(w.elbowR), q3(w.handR)].join(";");
};
