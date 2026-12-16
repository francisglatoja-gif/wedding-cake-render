// ================= Procedural, Textured, Part-by-Part Articulated 3D World Kit =================
// 100% built from scratch in code (zero downloaded models or pasted assets).
// Every object is constructed part by part with painted Canvas2D textures from paint.js,
// every part has its own pivot so it can move independently, the landscape stretches 360°
// all the way to the horizon, and every element reacts smoothly to worldAt(f) story state!

import * as THREE from './lib/three.module.js';
import * as P from './paint.js';

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

/** Create a shared material/geometry factory bound to a scene + toon gradient. Zero untextured flat materials! */
export function makeWorldKit(scene, toon) {
  const texM = (canvas, rx = 1, ry = 1, extra = {}) => toon({ map: P.tex(canvas, rx, ry), ...extra });
  const cache = {};
  const once = (k, fn) => cache[k] || (cache[k] = fn());

  const mat = {
    grass:     () => once('grass',     () => texM(P.grass(6), 36, 36)),
    rice:      () => once('rice',      () => texM(P.riceField(33), 24, 24)),
    dirt:      () => once('dirt',      () => texM(P.dirt(7), 6, 60)),
    asphalt:   () => once('asphalt',   () => texM(P.asphalt(26, true), 1, 80)),
    stone:     () => once('stone',     () => texM(P.stone(4), 1, 1)),
    planks:    () => once('planks',    () => texM(P.planks(1), 1, 1)),
    beam:      () => once('beam',      () => texM(P.beam(2, [28, 42, 38]), 1, 1)),
    beamDark:  () => once('beamDark',  () => texM(P.beam(3, [26, 38, 26]), 1, 1)),
    bark:      () => once('bark',      () => texM(P.bark(22, 27, 32), 1, 2)),
    barkPalm:  () => once('barkPalm',  () => texM(P.bark(29, 32, 38), 1, 3)),
    foliage:   (seed = 23, hue = 104, lig = 38) => once(`fol_${seed}_${hue}_${lig}`, () => texM(P.foliage(seed, hue, lig), 2, 2)),
    frond:     (seed = 24) => once(`frond_${seed}`, () => texM(P.palmFrond(seed, 102), 1, 1, { side: THREE.DoubleSide })),
    nipa:      () => once('nipa',      () => texM(P.nipa(25, false), 2, 2, { side: THREE.DoubleSide })),
    sawali:    () => once('sawali',    () => texM(P.nipa(25, true), 2, 2)),
    yero:      (seed = 21, rust = 0.55, hue = 208) => once(`yero_${seed}_${rust}_${hue}`, () => texM(P.yero(seed, rust, hue), 2, 1, { side: THREE.DoubleSide, shiny: 0.58, shininess: 46 })),
    concrete:  (seed = 27, hue = 42, sat = 28, lig = 82) => once(`conc_${seed}_${hue}_${sat}_${lig}`, () => texM(P.concrete(seed, hue, sat, lig), 1, 1)),
    door:      (seed = 28, hue = 25, lig = 36) => once(`door_${seed}_${hue}_${lig}`, () => texM(P.woodDoor(seed, hue, lig), 1, 1)),
    capizOff:  () => once('capizOff',  () => texM(P.capizWindow(29, 0), 1, 1, { shiny: 0.85, shininess: 90 })),
    capizOn:   () => once('capizOn',   () => new THREE.MeshBasicMaterial({ map: P.tex(P.capizWindow(29, 1), 1, 1), fog: true })),
    metal:     (seed = 30, col = '#5a6270', rust = 0.2, shiny = 0.78, shininess = 68) => once(`met_${seed}_${col}_${rust}_${shiny}`, () => texM(P.metal(seed, col, rust), 1, 1, { shiny, shininess })),
    fabric:    (seed = 31, col = '#d9577a', stripe = null) => once(`fab_${seed}_${col}_${stripe || ''}`, () => texM(P.fabric(seed, col, stripe), 1, 1, { side: THREE.DoubleSide })),
    hillNear:  () => once('hillNear',  () => texM(P.terrainHill(32, 102, 40, 42), 8, 2)),
    hillMid:   () => once('hillMid',   () => texM(P.terrainHill(34, 128, 26, 46), 10, 2)),
    hillFar:   () => once('hillFar',   () => texM(P.terrainHill(35, 198, 22, 54), 12, 2)),
    cloud:     () => once('cloud',     () => texM(P.plaster(91, 210), 1, 1, { color: '#ffffff' })),
    tire:      () => once('tire',      () => texM(P.asphalt(71, false), 2, 1, { color: '#46444a' })),
    sign:      (text, bg, fg, border) => once(`sign_${text}_${bg}`, () => texM(P.signboard(text, bg, fg, border), 1, 1, { shiny: 0.35, shininess: 42 })),
    glow:      (col = '#ffe6a0') => new THREE.MeshBasicMaterial({ color: col, fog: true }),
  };

  /** Box with consistent world-scaled UVs (1 tile per `t` metres) so textures never stretch. */
  const tbox = (w, h, d, t = 2) => {
    const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv;
    const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) {
      const i = f * 4 + k;
      uv.setXY(i, uv.getX(i) * dims[f][0] / t, uv.getY(i) * dims[f][1] / t);
    }
    return g;
  };

  /** Add a textured mesh to `parent` with shadows enabled by default. */
  const add = (geo, material, x = 0, y = 0, z = 0, parent = scene, opts = {}) => {
    const m = new THREE.Mesh(geo, material);
    m.position.set(x, y, z);
    if (opts.rx) m.rotation.x = opts.rx;
    if (opts.ry) m.rotation.y = opts.ry;
    if (opts.rz) m.rotation.z = opts.rz;
    if (opts.s) m.scale.set(opts.s[0], opts.s[1], opts.s[2]);
    m.castShadow = opts.cast ?? true;
    m.receiveShadow = opts.recv ?? true;
    if (opts.ndSkip) m.userData.ndSkip = true;
    parent.add(m);
    return m;
  };

  return { THREE, P, scene, toon, texM, mat, tbox, add };
}

// =========================================================================
// 1. HORIZON-SPANNING 360° TEXTURED 3D TERRAIN, ROAD, MOUNTAINS, CLOUDS, WEATHER
// =========================================================================

/** Sculpted 360° mountain/hill ridge ring built from displaced procedural geometry (zero cones/spheres!). */
function makeRidgeRing(kit, { rMin, rMax, height, segs = 96, seed = 1, mat, yBase = -3 }) {
  const { THREE } = kit;
  const r = P.rng(seed);
  // Multi-octave harmonic ridge profile around 360°
  const amps = Array.from({ length: 7 }, (_, k) => ({ f: k * 2 + 3, a: (0.45 / (k + 1)), ph: r() * 6.28 }));
  const profile = (ang) => {
    let h = 0.42;
    for (const o of amps) h += o.a * Math.sin(ang * o.f + o.ph);
    return Math.max(0.08, h);
  };
  const geo = new THREE.PlaneGeometry(1, 1, segs, 6);
  const pos = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) + 0.5; // 0..1 around 360°
    const v = pos.getY(i) + 0.5; // 0 = inner base, 0.55 = ridge crest, 1 = outer base
    const ang = u * Math.PI * 2;
    const rad = rMin + (rMax - rMin) * v;
    const ridgeShape = Math.sin(v * Math.PI); // rises smoothly from base -> crest -> back slope
    const jitter = 0.85 + 0.3 * Math.sin(ang * 19 + v * 7 + seed);
    const y = yBase + height * profile(ang) * Math.pow(ridgeShape, 0.8) * jitter;
    pos.setXYZ(i, Math.cos(ang) * rad, y, Math.sin(ang) * rad);
    uv.setXY(i, u * 10, v);
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = false; m.receiveShadow = true;
  return m;
}

/** Builds a complete 360° horizon-spanning 3D landscape (undulating textured terrain, road to the horizon,
 *  rice paddies, 3 concentric sculpted mountain rings, drifting 3D cloud clusters, and reactive rain/leaves). */
export function makeHorizonWorld(kit, opts = {}) {
  const { THREE, mat, add, tbox } = kit;
  const g = new THREE.Group();
  const roadZ = opts.roadZ ?? 0, roadW = opts.roadW ?? 4.8;

  // Undulating 520m x 520m textured terrain (flat along the barrio road corridor, rolling gently outward to the foothills!)
  const tGeo = new THREE.PlaneGeometry(520, 520, 72, 72);
  tGeo.rotateX(-Math.PI / 2);
  const tp = tGeo.attributes.position;
  for (let i = 0; i < tp.count; i++) {
    const x = tp.getX(i), z = tp.getZ(i);
    const distFromRoad = Math.max(0, Math.abs(z - roadZ) - 12);
    const blend = clamp(distFromRoad / 28, 0, 1);
    const h = blend * blend * (
      2.6 * Math.sin(x * 0.025 + 0.5) * Math.cos(z * 0.028) +
      1.8 * Math.sin(x * 0.06 - z * 0.045) +
      0.045 * distFromRoad
    );
    tp.setY(i, h - 0.03);
  }
  tGeo.computeVertexNormals();
  add(tGeo, mat.grass(), 0, 0, 0, g, { cast: false });

  // Textured rice paddies flanking the outer barrio fields (stretching out toward the hills)
  const fieldL = add(new THREE.PlaneGeometry(240, 68), mat.rice(), 0, 0.04, -52, g, { cast: false, rx: -Math.PI / 2 });
  fieldL.receiveShadow = true;

  // Textured barrio road stretching 480 m straight into the horizon haze + gravel shoulders + concrete curbs
  add(new THREE.PlaneGeometry(roadW, 480, 12, 120), mat.asphalt(), 0, 0.025, roadZ, g, { cast: false, rx: -Math.PI / 2, rz: Math.PI / 2 });
  for (const sd of [-1, 1]) {
    add(new THREE.PlaneGeometry(2.6, 480, 4, 80), mat.dirt(), 0, 0.015, roadZ + sd * (roadW * 0.5 + 1.3), g, { cast: false, rx: -Math.PI / 2, rz: Math.PI / 2 });
    // Segmented weathered concrete curb stones along the central 60 m
    add(tbox(64, 0.12, 0.18, 2), mat.stone(), 0, 0.06, roadZ + sd * (roadW * 0.5 + 0.08), g, { cast: false });
  }

  // 3 concentric 360° sculpted mountain & hill ranges all the way to the horizon!
  const nearHills = makeRidgeRing(kit, { rMin: 72, rMax: 165, height: 22, segs: 88, seed: 11, mat: mat.hillNear(), yBase: -2 });
  const midRange  = makeRidgeRing(kit, { rMin: 185, rMax: 350, height: 64, segs: 96, seed: 23, mat: mat.hillMid(), yBase: -4 });
  const farPeaks  = makeRidgeRing(kit, { rMin: 390, rMax: 720, height: 155, segs: 110, seed: 47, mat: mat.hillFar(), yBase: -10 });
  g.add(nearHills, midRange, farPeaks);

  // Sculpted 3D multi-puff drifting clouds across the sky (textured, tints smoothly from bright day -> gold sunset -> dark night!)
  const clouds = [];
  const rc = P.rng(88);
  for (let i = 0; i < 16; i++) {
    const cg = new THREE.Group();
    const puffs = 3 + (i % 3);
    for (let k = 0; k < puffs; k++) {
      const r_ = 9 + rc() * 11;
      const pm = add(new THREE.IcosahedronGeometry(r_, 2), mat.cloud(), (k - puffs * 0.5) * 11, (rc() - 0.3) * 4, (rc() - 0.5) * 8, cg, { cast: false, recv: false, ndSkip: true });
      pm.scale.set(1.35, 0.65, 1.0);
    }
    const ang = (i / 16) * Math.PI * 2 + rc() * 0.3, dist = 160 + rc() * 260;
    cg.position.set(Math.cos(ang) * dist, 52 + rc() * 55, Math.sin(ang) * dist);
    cg.userData = { baseX: cg.position.x, speed: 0.08 + rc() * 0.07 };
    g.add(cg); clouds.push(cg);
  }

  // Reactive 3D rain streaks (visible when state.rain > 0.02)
  const rainGroup = new THREE.Group(); g.add(rainGroup);
  const rainDrops = [];
  const rainMat = new THREE.MeshBasicMaterial({ color: '#d8eeff', transparent: true, opacity: 0.55 });
  const rainGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.72, 4);
  const rr = P.rng(55);
  for (let i = 0; i < 110; i++) {
    const d = new THREE.Mesh(rainGeo, rainMat);
    d.userData = { x: (rr() - 0.5) * 16, y0: rr() * 9, z: (rr() - 0.5) * 14, sp: 0.42 + rr() * 0.25 };
    d.userData.ndSkip = true; d.castShadow = false;
    rainGroup.add(d); rainDrops.push(d);
  }
  rainGroup.visible = false;

  // Reactive floating sunlit leaves / petals (driven by wind & gust!)
  const leafGroup = new THREE.Group(); g.add(leafGroup);
  const leaves = [];
  const leafGeo = new THREE.CircleGeometry(0.048, 5);
  leafGeo.scale(1.45, 0.62, 1);
  const leafMat = kit.texM(P.foliage(77, 94, 48), 1, 1, { side: THREE.DoubleSide });
  const rl = P.rng(99);
  for (let i = 0; i < 24; i++) {
    const lf = new THREE.Mesh(leafGeo, leafMat);
    lf.userData = { x0: (rl() - 0.5) * 14, y0: 0.6 + rl() * 4.5, z0: (rl() - 0.5) * 10, ph: rl() * 6.28, sp: 0.5 + rl() * 0.6, ndSkip: true };
    lf.castShadow = false;
    leafGroup.add(lf); leaves.push(lf);
  }

  const update = (f, st = {}, L = {}) => {
    const wind = st.wind ?? 0.35, rain = st.rain ?? 0;
    mat.cloud().color.set(L?.cloudCol || '#ffffff');
    for (const c of clouds) c.position.x = c.userData.baseX + ((f * c.userData.speed * (0.4 + wind) + 280) % 560) - 280;
    rainGroup.visible = rain > 0.02;
    if (rainGroup.visible) {
      rainMat.opacity = 0.2 + 0.5 * clamp(rain);
      const tilt = -0.14 * wind;
      for (const d of rainDrops) {
        const u = (d.userData.y0 - f * d.userData.sp) % 9;
        const y = u < 0 ? u + 9 : u;
        d.position.set(d.userData.x + y * Math.sin(tilt), y, d.userData.z);
        d.rotation.z = tilt;
      }
    }
    leafGroup.visible = wind > 0.15;
    if (leafGroup.visible) {
      for (const lf of leaves) {
        const t = f * 0.04 * lf.userData.sp * (0.6 + wind) + lf.userData.ph;
        const x = ((lf.userData.x0 + t * 2.2 + 9) % 18) - 9;
        const y = ((lf.userData.y0 - t * 0.55 + 5) % 5) + 0.15;
        lf.position.set(x, y, lf.userData.z0 + Math.sin(t * 1.4) * 0.5);
        lf.rotation.set(t * 2.1, t * 1.7, Math.sin(t * 3) * 0.8);
      }
    }
  };

  return { group: g, parts: { nearHills, midRange, farPeaks, clouds, rainGroup, leafGroup }, update };
}

// =========================================================================
// 2. PART-BY-PART ARTICULATED PINOY BUILDINGS & STRUCTURES
// =========================================================================

/** Articulated Pinoy House (Bahay na may Yero): foundation, concrete walls, exposed wood trim & rafters,
 *  sloped corrugated yero roof with ridge cap & rain gutter, wooden steps, porch posts & handrail,
 *  HINGED paneled front door, TWO articulated capiz windows with glowing panes + SWAYING curtains, and SWINGING porch bulb! */
export function makeBahay(kit, opts = {}) {
  const { THREE, mat, add, tbox } = kit;
  const w = opts.w ?? 5.6, h = opts.h ?? 3.3, d = opts.d ?? 4.6, seed = opts.seed ?? 27;
  const wallMat = mat.concrete(seed, opts.wallHue ?? 42, opts.wallSat ?? 32, opts.wallLig ?? 82);
  const trimMat = mat.beam(), darkWood = mat.beamDark(), roofMat = mat.yero(seed + 1, opts.rust ?? 0.55, opts.roofHue ?? 206);
  const g = new THREE.Group();

  // 1. Stone/concrete foundation plinth + front concrete porch + 2 wooden steps
  add(tbox(w + 0.3, 0.36, d + 0.3, 2), mat.stone(), 0, 0.18, 0, g);
  add(tbox(w + 0.1, 0.32, 1.35, 2), mat.stone(), 0, 0.16, d / 2 + 0.65, g);
  add(tbox(1.5, 0.15, 0.42, 1.5), mat.planks(), 0, 0.08, d / 2 + 1.48, g);
  add(tbox(1.5, 0.15, 0.36, 1.5), mat.planks(), 0, 0.22, d / 2 + 1.18, g);

  // 2. Main house body + corner wood pilasters + horizontal sill molding
  add(tbox(w, h, d, 2.2), wallMat, 0, 0.36 + h / 2, 0, g);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    add(tbox(0.18, h + 0.06, 0.18, 1.5), trimMat, sx * (w / 2 + 0.01), 0.36 + h / 2, sz * (d / 2 + 0.01), g);
  }
  add(tbox(w + 0.24, 0.14, d + 0.24, 2), trimMat, 0, 0.36 + h, 0, g);

  // 3. Porch posts, handrail, and porch overhang rafters
  const porchZ = d / 2 + 1.2;
  for (const sx of [-1, 1]) {
    add(tbox(0.14, h - 0.1, 0.14, 1.5), trimMat, sx * (w / 2 - 0.18), 0.32 + (h - 0.1) / 2, porchZ, g);
    // Side porch balustrades
    add(tbox(0.08, 0.09, 1.2, 1.2), trimMat, sx * (w / 2 - 0.18), 1.12, d / 2 + 0.6, g);
    for (let k = 0; k < 4; k++) add(tbox(0.05, 0.78, 0.05, 1), darkWood, sx * (w / 2 - 0.18), 0.72, d / 2 + 0.2 + k * 0.28, g);
  }
  // Front railing leaving center entrance open
  for (const sx of [-1, 1]) {
    const rw = (w / 2 - 0.95);
    add(tbox(rw, 0.09, 0.08, 1.2), trimMat, sx * (0.85 + rw / 2), 1.12, porchZ, g);
    for (let k = 0; k < 4; k++) add(tbox(0.05, 0.78, 0.05, 1), darkWood, sx * (0.95 + k * (rw / 3.6)), 0.72, porchZ, g);
  }

  // 4. Articulated Gable Yero Roof: exposed wooden gable trusses, rafters, two corrugated roof planes, ridge cap, rain gutter
  const roofY = 0.36 + h, pitch = 0.36, spanX = w / 2 + 0.65, slopeLen = spanX / Math.cos(pitch), roofD = d + 2.3;
  // Front/back gable end triangles (textured concrete)
  const gShape = new THREE.Shape(); gShape.moveTo(-w / 2, 0); gShape.lineTo(w / 2, 0); gShape.lineTo(0, (w / 2) * Math.tan(pitch)); gShape.closePath();
  const gGeo = new THREE.ExtrudeGeometry(gShape, { depth: d, bevelEnabled: false }); gGeo.translate(0, 0, -d / 2);
  add(gGeo, wallMat, 0, roofY, 0, g);
  // Roof sheets (left & right slopes) + underside rafters
  for (const sd of [-1, 1]) {
    const sheet = add(tbox(slopeLen, 0.09, roofD, 2.2), roofMat, sd * (spanX * 0.5), roofY + (spanX * 0.5) * Math.tan(pitch) + 0.08, 0.45, g, { rz: -sd * pitch });
    sheet.castShadow = true;
    // Rain gutter along eave
    add(tbox(0.12, 0.1, roofD + 0.06, 1.5), mat.metal(seed + 4, '#5a6068', 0.4), sd * (spanX + 0.02), roofY - 0.02, 0.45, g);
  }
  // Ridge cap
  add(tbox(0.28, 0.14, roofD + 0.08, 1.5), mat.metal(seed + 5, '#686e76', 0.45), 0, roofY + spanX * Math.tan(pitch) + 0.13, 0.45, g);
  // Exposed eave beam over porch
  add(tbox(w + 0.4, 0.14, 0.16, 2), trimMat, 0, roofY - 0.05, porchZ, g);

  // 5. HINGED Front Door (swings open smoothly on parts.doorPivot!)
  const doorW = 1.08, doorH = 2.15, doorZ = d / 2 + 0.04;
  // Dark interior recess behind door so opening it reveals real depth!
  add(tbox(doorW - 0.04, doorH - 0.04, 0.16, 1), mat.beamDark(), 0, 0.36 + doorH / 2, d / 2 - 0.06, g, { cast: false });
  // Door jamb frame
  add(tbox(doorW + 0.2, 0.12, 0.18, 1), darkWood, 0, 0.36 + doorH + 0.05, doorZ, g);
  for (const sx of [-1, 1]) add(tbox(0.11, doorH, 0.18, 1), darkWood, sx * (doorW / 2 + 0.05), 0.36 + doorH / 2, doorZ, g);
  // Hinged door leaf pivoted at left jamb (-doorW/2)
  const doorPivot = new THREE.Group(); doorPivot.position.set(-doorW / 2, 0.36, doorZ + 0.02); g.add(doorPivot);
  add(tbox(doorW, doorH, 0.08, 1.2), mat.door(seed + 2), doorW / 2, doorH / 2, 0, doorPivot);
  // Brass doorknob (both sides) + grip metadata!
  const knob = add(new THREE.SphereGeometry(0.055, 10, 8), mat.metal(seed + 9, '#d9a845', 0), doorW - 0.14, 0.98, 0.07, doorPivot);
  doorPivot.userData.grips = { KNOB: { p: [doorW - 0.14, 0.98, 0.07], axis: [0, 0, 1], r: 0.055 } };

  // 6. TWO Articulated Capiz Windows (with sliding/hinged shutters, glowing interior glass, and SWAYING curtains!)
  const winGlowMeshes = [], shutters = [], curtains = [];
  const winY = 0.36 + 1.55, winW = 1.18, winH = 1.05;
  for (const sx of [-1, 1]) {
    const wx = sx * (w * 0.30);
    // Window box frame & sill
    add(tbox(winW + 0.22, 0.10, 0.26, 1), darkWood, wx, winY - winH / 2 - 0.05, d / 2 + 0.08, g);
    add(tbox(winW + 0.22, 0.10, 0.22, 1), darkWood, wx, winY + winH / 2 + 0.05, d / 2 + 0.06, g);
    for (const side of [-1, 1]) add(tbox(0.09, winH, 0.20, 1), darkWood, wx + side * (winW / 2 + 0.045), winY, d / 2 + 0.05, g);
    // Window pane (switches between daytime pearlescent capiz & warm glowing indoor light!)
    const pane = add(new THREE.PlaneGeometry(winW, winH), mat.capizOff(), wx, winY, d / 2 + 0.03, g, { cast: false });
    winGlowMeshes.push(pane);
    // Hinged outer capiz shutter panels (left & right leaves that swing open!)
    for (const side of [-1, 1]) {
      const sp = new THREE.Group();
      sp.position.set(wx + side * (winW / 2), winY, d / 2 + 0.08);
      g.add(sp);
      add(tbox(winW * 0.48, winH - 0.04, 0.05, 0.8), mat.capizOff(), -side * (winW * 0.24), 0, 0, sp);
      sp.userData.side = side;
      shutters.push(sp);
    }
    // Swaying fabric curtain inside the top of the window
    const curPivot = new THREE.Group(); curPivot.position.set(wx, winY + winH / 2 - 0.04, d / 2 + 0.11); g.add(curPivot);
    const curMat = mat.fabric(seed + (sx > 0 ? 12 : 13), opts.curtainCol ?? '#f2e8d2', '#e4d4b6');
    for (const side of [-1, 1]) {
      add(new THREE.BoxGeometry(winW * 0.28, winH * 0.85, 0.03), curMat, side * (winW * 0.34), -winH * 0.42, 0, curPivot, { cast: false });
    }
    curtains.push(curPivot);
  }

  // 7. Hanging Porch Bulb (swings freely on a cord in the wind + casts real warm PointLight at sunset & night!)
  const bulbPivot = new THREE.Group(); bulbPivot.position.set(0, roofY - 0.08, porchZ - 0.35); g.add(bulbPivot);
  add(new THREE.CylinderGeometry(0.012, 0.012, 0.55, 6), mat.metal(40, '#2c2830', 0), 0, -0.275, 0, bulbPivot, { cast: false });
  add(new THREE.ConeGeometry(0.18, 0.11, 12), mat.metal(41, '#3b5a4e', 0.2), 0, -0.56, 0, bulbPivot);
  const bulbMatOff = mat.concrete(42, 48, 12, 88), bulbMatOn = mat.glow('#ffe89a');
  const bulbMesh = add(new THREE.SphereGeometry(0.075, 10, 8), bulbMatOff, 0, -0.64, 0, bulbPivot, { cast: false });
  const bulbLight = new THREE.PointLight('#ffcc7a', 0, 9.5, 1.55);
  bulbLight.position.set(0, -0.78, 0.15);
  bulbPivot.add(bulbLight);

  const update = (f, st = {}, L = {}) => {
    const wind = st.wind ?? 0.35, gust = st.gust ?? 0;
    const doorOpen = clamp(st.doorOpen ?? 0, 0, 1);
    const winOpen = clamp(st.winOpen ?? 0.75, 0, 1);
    const lightsOn = (st.lightsOn ?? L?.lightsOn ?? 0) > 0.35;
    const night = L?.night ?? 0;
    // Swing hinged door open smoothly
    doorPivot.rotation.y = -doorOpen * 1.45;
    // Swing window shutters open + tiny wind rattle
    for (const sp of shutters) sp.rotation.y = sp.userData.side * (winOpen * 1.75 + Math.sin(f * 0.14 + sp.userData.side) * 0.03 * (wind + gust));
    // Sway curtains & porch bulb with wind
    curtains.forEach((c, i) => { c.rotation.x = 0.08 + (0.22 * wind + 0.35 * gust) * (0.5 + 0.5 * Math.sin(f * 0.16 + i * 1.7)); });
    bulbPivot.rotation.z = Math.sin(f * 0.11 + seed) * (0.06 + 0.16 * (wind + gust));
    bulbPivot.rotation.x = Math.cos(f * 0.09 + seed) * (0.04 + 0.10 * wind);
    // Toggle warm interior capiz window glow & real porch PointLight
    for (const pn of winGlowMeshes) pn.material = lightsOn ? mat.capizOn() : mat.capizOff();
    bulbMesh.material = lightsOn ? bulbMatOn : bulbMatOff;
    bulbLight.intensity = lightsOn ? (1.4 + 4.8 * night) : 0;
  };

  return { group: g, parts: { doorPivot, shutters, curtains, bulbPivot, bulbMesh, bulbLight, knob }, update };
}

/** Articulated Sari-Sari Store: concrete counter, painted wood body, hinged corrugated awning shutter,
 *  iron window grille, stocked shelves, hand-painted signboard, and INDIVIDUALLY swaying sachet strips! */
export function makeSariSari(kit, opts = {}) {
  const { THREE, mat, add, tbox } = kit;
  const w = opts.w ?? 3.6, h = opts.h ?? 2.85, d = opts.d ?? 3.0, seed = opts.seed ?? 45;
  const g = new THREE.Group();

  // Base counter + wood upper enclosure + dark recessed interior
  add(tbox(w, 1.05, d, 2), mat.concrete(seed, opts.hue ?? 168, 30, 74), 0, 0.525, 0, g);
  add(tbox(w + 0.16, 0.12, 0.52, 1.5), mat.planks(), 0, 1.08, d / 2 + 0.16, g); // serving counter ledge
  // Side and back walls above counter
  add(tbox(w, h - 1.05, 0.24, 2), mat.concrete(seed + 1, opts.hue ?? 168, 28, 78), 0, 1.05 + (h - 1.05) / 2, -d / 2 + 0.12, g);
  for (const sx of [-1, 1]) add(tbox(0.24, h - 1.05, d, 2), mat.concrete(seed + 1, opts.hue ?? 168, 28, 78), sx * (w / 2 - 0.12), 1.05 + (h - 1.05) / 2, 0, g);
  add(tbox(w - 0.4, h - 1.2, 0.1, 1.5), mat.beamDark(), 0, 1.05 + (h - 1.2) / 2, 0.1, g, { cast: false }); // shaded interior backdrop

  // Interior shelves stocked with colorful textured jars & snack boxes!
  const itemCols = ['#e65445', '#f2c14e', '#4d88c4', '#69a85a', '#d96b9a', '#f08a2c'];
  for (let row = 0; row < 2; row++) {
    const sy = 1.42 + row * 0.52;
    add(tbox(w - 0.55, 0.06, 0.34, 1.2), mat.planks(), 0, sy, 0.35, g);
    for (let k = 0; k < 6; k++) {
      const ix = -w * 0.34 + k * (w * 0.68 / 5);
      const im = mat.fabric(seed + row * 10 + k, itemCols[(row * 3 + k) % itemCols.length]);
      if ((row + k) % 2 === 0) add(new THREE.CylinderGeometry(0.08, 0.08, 0.22, 10), im, ix, sy + 0.14, 0.38, g);
      else add(tbox(0.18, 0.24, 0.14, 0.5), im, ix, sy + 0.15, 0.38, g);
    }
  }

  // Iron window grille bars across the front opening
  const grilleMat = mat.metal(seed + 3, '#383c46', 0.35);
  for (let x = -w / 2 + 0.35; x <= w / 2 - 0.35; x += 0.36) {
    if (Math.abs(x) < 0.25) continue; // center pass-through gap for handing coins & goods!
    add(new THREE.CylinderGeometry(0.018, 0.018, h - 1.2, 6), grilleMat, x, 1.12 + (h - 1.2) / 2, d / 2 - 0.04, g);
  }
  add(tbox(w - 0.4, 0.04, 0.04, 1), grilleMat, 0, 1.75, d / 2 - 0.04, g);

  // Sloped corrugated yero roof
  add(tbox(w + 0.7, 0.09, d + 0.9, 2), mat.yero(seed + 7, 0.65, 200), 0, h + 0.18, 0.15, g, { rx: 0.14 });

  // Hand-painted diegetic signboard ("SARI-SARI" or custom)
  const signMesh = add(tbox(2.3, 0.62, 0.08, 2.3), mat.sign(opts.signText ?? 'SARI-SARI', '#f2c14e', '#2a1820', '#b8322f'), 0, h + 0.48, d / 2 + 0.16, g);
  // Ensure front face UV maps 0..1 cleanly without tiling
  const suv = signMesh.geometry.attributes.uv;
  for (let i = 16; i < 20; i++) suv.setXY(i, (i - 16) % 2, i < 18 ? 1 : 0);
  suv.needsUpdate = true;

  // ARTICULATED Folding Security Shutter / Awning (pivoted at top front edge: swings up to open!)
  const shutterPivot = new THREE.Group(); shutterPivot.position.set(0, h - 0.06, d / 2 + 0.05); g.add(shutterPivot);
  add(tbox(w - 0.3, 1.42, 0.06, 1.6), mat.yero(seed + 11, 0.4, 185), 0, -0.71, 0, shutterPivot);
  add(tbox(w - 0.24, 0.08, 0.09, 1.2), mat.beam(), 0, -1.42, 0, shutterPivot);

  // INDIVIDUALLY SWAYING Hanging Sachet Strips (shampoo/coffee packets hanging along the awning!)
  const sachets = [];
  for (let i = 0; i < 7; i++) {
    const sp = new THREE.Group();
    sp.position.set(-w * 0.38 + i * (w * 0.76 / 6), h - 0.12, d / 2 + 0.22);
    g.add(sp);
    const col = itemCols[i % itemCols.length];
    const sm = mat.fabric(seed + 50 + i, col, '#ffffff88');
    for (let k = 0; k < 4; k++) {
      add(new THREE.BoxGeometry(0.11, 0.14, 0.02), sm, 0, -0.10 - k * 0.155, 0, sp);
    }
    sp.userData.ph = i * 0.85;
    sachets.push(sp);
  }

  // Hanging store bulb + warm night PointLight
  const bulbPivot = new THREE.Group(); bulbPivot.position.set(0, h - 0.12, d / 2 - 0.25); g.add(bulbPivot);
  add(new THREE.CylinderGeometry(0.01, 0.01, 0.38, 6), grilleMat, 0, -0.19, 0, bulbPivot, { cast: false });
  const bulbOff = mat.concrete(48, 48, 12, 88), bulbOn = mat.glow('#ffea9e');
  const bulbMesh = add(new THREE.SphereGeometry(0.065, 10, 8), bulbOff, 0, -0.42, 0, bulbPivot, { cast: false });
  const bulbLight = new THREE.PointLight('#ffd082', 0, 8.5, 1.55);
  bulbLight.position.set(0, -0.52, 0.35);
  bulbPivot.add(bulbLight);

  const update = (f, st = {}, L = {}) => {
    const wind = st.wind ?? 0.35, gust = st.gust ?? 0;
    const open = clamp(st.shutterOpen ?? 0.85, 0, 1);
    const lightsOn = (st.lightsOn ?? L?.lightsOn ?? 0) > 0.35;
    shutterPivot.rotation.x = -open * 1.48; // lifts outward as an awning when open!
    for (const sp of sachets) {
      sp.rotation.z = Math.sin(f * 0.15 + sp.userData.ph) * (0.08 + 0.28 * (wind + gust));
      sp.rotation.x = Math.cos(f * 0.12 + sp.userData.ph) * (0.05 + 0.18 * wind);
    }
    bulbPivot.rotation.z = Math.sin(f * 0.12 + 1) * (0.05 + 0.14 * wind);
    bulbMesh.material = lightsOn ? bulbOn : bulbOff;
    bulbLight.intensity = lightsOn ? (1.2 + 4.4 * (L?.night ?? 0)) : 0;
  };

  return { group: g, parts: { shutterPivot, sachets, bulbPivot, bulbMesh, bulbLight }, update };
}

/** Articulated Bahay Kubo: bamboo stilts + cross-braces, elevated slatted floor, woven sawali walls,
 *  steeply pitched nipa thatch roof, bamboo ladder, and top-hinged tukod window that opens/closes! */
export function makeKubo(kit, opts = {}) {
  const { THREE, mat, add, tbox } = kit;
  const w = opts.w ?? 3.6, d = opts.d ?? 3.2, stiltH = 1.05, wallH = 1.95;
  const g = new THREE.Group();
  const bam = mat.beam(), sawali = mat.sawali(), nipa = mat.nipa();

  // Bamboo stilts + diagonal X-braces
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    add(new THREE.CylinderGeometry(0.08, 0.095, stiltH + 0.1, 8), bam, sx * (w / 2 - 0.15), stiltH / 2, sz * (d / 2 - 0.15), g);
  }
  add(new THREE.CylinderGeometry(0.045, 0.045, w, 6), bam, 0, 0.45, d / 2 - 0.15, g, { rz: Math.PI / 2 });
  // Elevated floor deck + woven sawali walls
  add(tbox(w + 0.25, 0.14, d + 0.25, 1.5), mat.planks(), 0, stiltH + 0.07, 0, g);
  add(tbox(w, wallH, d, 2), sawali, 0, stiltH + 0.14 + wallH / 2, 0, g);
  // Bamboo ladder leaning at front
  const ladder = new THREE.Group(); ladder.position.set(-0.95, 0, d / 2 + 0.52); ladder.rotation.x = -0.34; g.add(ladder);
  for (const sx of [-0.26, 0.26]) add(new THREE.CylinderGeometry(0.038, 0.038, 1.32, 6), bam, sx, 0.66, 0, ladder);
  for (let k = 0; k < 4; k++) add(new THREE.CylinderGeometry(0.028, 0.028, 0.56, 6), bam, 0, 0.24 + k * 0.28, 0, ladder, { rz: Math.PI / 2 });

  // Steep pitched Nipa thatch roof (4 sloped panels + bamboo ridge pole)
  const rY = stiltH + 0.14 + wallH;
  const cone = new THREE.ConeGeometry(Math.hypot(w, d) * 0.62, 2.1, 4);
  cone.rotateY(Math.PI / 4);
  const roof = add(cone, nipa, 0, rY + 0.95, 0, g);
  roof.scale.set(1.05, 1, d / w * 1.05);
  add(new THREE.CylinderGeometry(0.06, 0.06, 1.6, 8), bam, 0, rY + 2.02, 0, g, { rz: Math.PI / 2 });

  // Top-hinged Tukod Window (opens upward with a prop stick!)
  const winY = stiltH + 1.15;
  add(tbox(1.0, 0.85, 0.1, 1), mat.beamDark(), 0.55, winY, d / 2 - 0.02, g, { cast: false });
  const tukodWin = new THREE.Group(); tukodWin.position.set(0.55, winY + 0.42, d / 2 + 0.05); g.add(tukodWin);
  add(tbox(1.06, 0.88, 0.06, 1), sawali, 0, -0.44, 0, tukodWin);
  add(new THREE.CylinderGeometry(0.025, 0.025, 0.82, 6), bam, 0, -0.82, -0.25, tukodWin, { rx: 0.45 });

  const update = (f, st = {}) => {
    const open = clamp(st.winOpen ?? 0.72, 0, 1);
    tukodWin.rotation.x = -open * 1.05 + Math.sin(f * 0.13) * 0.02 * (st.wind ?? 0.3);
  };
  return { group: g, parts: { tukodWin, ladder }, update };
}

// =========================================================================
// 3. PART-BY-PART ARTICULATED PINOY JEEPNEY (Spinning Wheels, Suspension, Wipers, Headlights!)
// =========================================================================

export function makeJeepney(kit, opts = {}) {
  const { THREE, mat, add, tbox } = kit;
  const g = new THREE.Group();
  const bodyCol = opts.color ?? '#c83a36', stripeCol = opts.stripe ?? '#f2c14e';
  const bodyMat = mat.metal(61, bodyCol, 0.06, 0.72, 48);
  const chromeMat = mat.metal(62, '#e2e8f0', 0.01, 1.0, 96);
  const stripeMat = mat.fabric(63, stripeCol, '#2b4c8c');
  const darkMat = mat.metal(64, '#2c2c34', 0.12, 0.52, 48);

  // Soft linear-fade beam texture for translucent volumetric headlight cones cutting through dark night air
  const beamCanvas = (() => {
    const c = document.createElement('canvas'); c.width = 64; c.height = 128;
    const x = c.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, 128);
    gr.addColorStop(0.0, 'rgba(255,244,196,0.58)');
    gr.addColorStop(0.35, 'rgba(255,236,174,0.24)');
    gr.addColorStop(1.0, 'rgba(255,224,150,0.0)');
    x.fillStyle = gr; x.fillRect(0, 0, 64, 128);
    return c;
  })();
  const beamMat = new THREE.MeshBasicMaterial({
    map: P.tex(beamCanvas, 1, 1), transparent: true, opacity: 0,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: true,
  });

  // Suspension body group (bounces & rumbles independently above the axles!)
  const body = new THREE.Group(); g.add(body);
  // Main passenger cab (facing +X!)
  add(tbox(3.3, 0.92, 1.72, 1.5), bodyMat, -0.55, 0.92, 0, body);
  // Decorative Pinoy painted side bands
  for (const sz of [-1, 1]) add(tbox(3.34, 0.24, 0.04, 1.2), stripeMat, -0.55, 0.96, sz * 0.86, body);
  // Engine hood (front +X) + chrome grille + bumper + hood horse ornament
  add(tbox(1.38, 0.78, 1.50, 1.4), bodyMat, 1.76, 0.88, 0, body);
  add(tbox(0.08, 0.58, 1.18, 1), chromeMat, 2.46, 0.86, 0, body);
  for (let i = -3; i <= 3; i++) add(tbox(0.11, 0.48, 0.05, 0.5), darkMat, 2.48, 0.86, i * 0.15, body);
  add(tbox(0.18, 0.18, 1.78, 1), chromeMat, 2.54, 0.44, 0, body); // front chrome bumper
  add(tbox(0.18, 0.12, 0.08, 0.5), chromeMat, 2.34, 1.34, 0, body, { rz: -0.25 }); // iconic hood horse silhouette!
  // Glowing headlights + REAL SpotLights that light up the dark night road + volumetric beam cones!
  const hlOff = mat.concrete(65, 50, 18, 90), hlOn = mat.glow('#fff6c8');
  const headlights = [], spotLights = [], beamCones = [];
  const beamGeo = new THREE.ConeGeometry(1.75, 9.2, 16, 1, true);
  beamGeo.translate(0, -4.6, 0); // apex at origin, flares along -Y
  beamGeo.rotateZ(Math.PI / 2 - 0.12); // aim forward (+X) tilted slightly downward onto the asphalt road!
  for (const sz of [-0.56, 0.56]) {
    add(new THREE.CylinderGeometry(0.12, 0.13, 0.10, 12), chromeMat, 2.46, 0.92, sz, body, { rz: Math.PI / 2 });
    const hl = add(new THREE.CylinderGeometry(0.095, 0.095, 0.04, 12), hlOff, 2.51, 0.92, sz, body, { rz: Math.PI / 2, cast: false });
    headlights.push(hl);
    // Real Three.js SpotLight casting bright, detailed illumination pool onto the asphalt road, curbs, and characters ahead!
    const sp = new THREE.SpotLight('#ffebb4', 0, 28, 0.44, 0.64, 1.48);
    sp.position.set(2.55, 0.94, sz);
    const tgt = new THREE.Object3D();
    tgt.position.set(11.8, -0.58, sz * 1.2);
    body.add(tgt);
    sp.target = tgt;
    body.add(sp);
    spotLights.push(sp);
    // Soft translucent volumetric light beam cone slicing through the dark night air
    const cone = add(beamGeo, beamMat, 2.54, 0.92, sz, body, { cast: false, recv: false, ndSkip: true });
    cone.visible = false;
    beamCones.push(cone);
  }
  // Cab pillars + roof + chrome roof rack + side window openings
  for (const x of [-2.12, -1.0, 0.15, 1.05]) for (const sz of [-0.80, 0.80]) {
    add(tbox(0.10, 0.96, 0.10, 1), chromeMat, x, 1.84, sz, body);
  }
  add(tbox(3.65, 0.14, 1.82, 2), bodyMat, -0.45, 2.34, 0, body);
  add(tbox(2.8, 0.16, 1.56, 1.5), chromeMat, -0.65, 2.48, 0, body); // roof rack
  // Windshield + route board + 2 ARTICULATED WINDSHIELD WIPERS!
  add(tbox(0.06, 0.84, 1.52, 1.2), mat.capizOff(), 1.08, 1.82, 0, body, { rz: 0.14 });
  const wipers = [];
  for (const sz of [-0.36, 0.36]) {
    const wp = new THREE.Group(); wp.position.set(1.16, 1.44, sz); body.add(wp);
    add(tbox(0.03, 0.52, 0.03, 0.5), darkMat, 0, 0.26, 0, wp);
    wipers.push(wp);
  }
  // Rear passenger benches & grab handle
  for (const sz of [-0.62, 0.62]) add(tbox(2.7, 0.12, 0.38, 1.2), mat.planks(), -0.75, 0.78, sz, body);

  // 4 INDEPENDENTLY SPINNING WHEELS (tire + shiny chrome hubcap + spokes so rotation is clearly visible!)
  const wheels = [], wheelR = 0.40;
  const wheelCoords = [[1.62, -0.84], [1.62, 0.84], [-1.32, -0.84], [-1.32, 0.84]];
  for (const [wx, wz] of wheelCoords) {
    const wg = new THREE.Group(); wg.position.set(wx, wheelR, wz); g.add(wg);
    add(new THREE.CylinderGeometry(wheelR, wheelR, 0.26, 18), mat.tire(), 0, 0, 0, wg, { rx: Math.PI / 2 });
    add(new THREE.CylinderGeometry(wheelR * 0.52, wheelR * 0.52, 0.28, 12), chromeMat, 0, 0, 0, wg, { rx: Math.PI / 2 });
    // Cross-spokes so wheel rotation reads unmistakably on screen!
    add(tbox(wheelR * 0.9, 0.06, 0.30, 0.5), darkMat, 0, 0, 0, wg);
    add(tbox(0.06, wheelR * 0.9, 0.30, 0.5), darkMat, 0, 0, 0, wg);
    wheels.push(wg);
  }

  const update = (f, st = {}, L = {}) => {
    const j = st.jeep || {};
    if (j.x !== undefined) g.position.x = j.x;
    if (j.z !== undefined) g.position.z = j.z;
    if (j.ry !== undefined) g.rotation.y = j.ry;
    // Exact no-slip wheel rotation from traveled distance!
    const dist = j.dist ?? (j.x ?? 0);
    for (const wg of wheels) wg.rotation.z = -dist / wheelR;
    // Engine idle rumble + driving suspension bounce
    const eng = j.engine ?? 1;
    body.position.y = Math.sin(f * 0.95) * 0.012 * eng + Math.abs(Math.sin(dist * 1.4)) * 0.025;
    body.rotation.z = Math.sin(f * 0.45) * 0.008 * eng;
    // Windshield wipers sweep in rain!
    const wip = (j.wipers ?? (st.rain > 0.05 ? 1 : 0)) > 0;
    const wAng = wip ? -0.55 + 1.1 * (0.5 + 0.5 * Math.sin(f * 0.32)) : -0.45;
    for (const wp of wipers) wp.rotation.x = wAng;
    // Headlights + real road-illuminating SpotLights + volumetric beams!
    const on = (j.lights ?? st.lightsOn ?? L?.lightsOn ?? 0) > 0.35;
    const night = L?.night ?? 0;
    for (const hl of headlights) hl.material = on ? hlOn : hlOff;
    const spInt = on ? (5 + 18 * night) : 0;
    for (const sp of spotLights) sp.intensity = spInt;
    beamMat.opacity = on ? clamp(0.05 + 0.28 * night, 0, 0.36) : 0;
    for (const cn of beamCones) cn.visible = on && night > 0.18;
  };

  return { group: g, parts: { body, wheels, wipers, headlights, spotLights, beamCones }, update };
}

// =========================================================================
// 4. ARTICULATED TEXTURED TREES (Mango/Acacia + Coconut Palm — ZERO flat balls/cones!)
// =========================================================================

/** Articulated Mango / Acacia Tree: flared roots, curved textured bark trunk, 4 individually pivoted main limbs,
 *  layered overlapping painted foliage clusters, and hanging ripe mangoes that sway and can drop on cue! */
export function makeMangoTree(kit, opts = {}) {
  const { THREE, mat, add } = kit;
  const h = opts.h ?? 5.8, seed = opts.seed ?? 14;
  const r = P.rng(seed);
  const g = new THREE.Group();
  const barkMat = mat.bark(), leafA = mat.foliage(seed + 1, 102, 37), leafB = mat.foliage(seed + 2, 110, 44);
  const fruitMat = mat.fabric(seed + 9, '#f2b830');

  // Flared root buttresses
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    add(new THREE.CylinderGeometry(0.11, 0.24, 1.0, 7), barkMat, Math.cos(a) * 0.28, 0.42, Math.sin(a) * 0.28, g, { rz: -Math.cos(a) * 0.35, rx: Math.sin(a) * 0.35 });
  }
  // Curved 2-segment tapered trunk
  add(new THREE.CylinderGeometry(0.28, 0.38, h * 0.38, 10), barkMat, 0, h * 0.19, 0, g, { rz: 0.04 });
  add(new THREE.CylinderGeometry(0.22, 0.29, h * 0.30, 10), barkMat, -0.08, h * 0.48, 0.04, g, { rz: -0.05 });

  // Articulated branches + layered painted foliage crowns
  const branches = [], fruits = [];
  const limbSpecs = [
    { ang: 0.2,  tilt: 0.55, len: 2.1, r: 1.55, y: h * 0.56 },
    { ang: 1.75, tilt: 0.50, len: 1.9, r: 1.45, y: h * 0.58 },
    { ang: 3.35, tilt: 0.58, len: 2.2, r: 1.60, y: h * 0.54 },
    { ang: 4.85, tilt: 0.45, len: 1.8, r: 1.38, y: h * 0.60 },
  ];
  limbSpecs.forEach((ls, idx) => {
    const bp = new THREE.Group(); bp.position.set(-0.08, ls.y, 0.04); bp.rotation.y = ls.ang; g.add(bp);
    // Textured limb bone
    add(new THREE.CylinderGeometry(0.09, 0.16, ls.len, 8), barkMat, Math.sin(ls.tilt) * ls.len * 0.5, Math.cos(ls.tilt) * ls.len * 0.5, 0, bp, { rz: -ls.tilt });
    // Sculpted layered leaf clusters (3 organic displaced icosahedrons with painted leaf texture!)
    const tipX = Math.sin(ls.tilt) * ls.len, tipY = Math.cos(ls.tilt) * ls.len;
    for (let c = 0; c < 3; c++) {
      const geo = new THREE.IcosahedronGeometry(ls.r * (0.72 + c * 0.12), 2);
      const vp = geo.attributes.position;
      for (let i = 0; i < vp.count; i++) {
        const k = 0.91 + 0.13 * Math.sin(vp.getX(i) * 2.4 + vp.getY(i) * 2.1 + c + seed);
        vp.setXYZ(i, vp.getX(i) * k * 1.15, vp.getY(i) * k * 0.72, vp.getZ(i) * k * 1.1);
      }
      geo.computeVertexNormals();
      add(geo, c % 2 ? leafB : leafA, tipX + (c - 1) * 0.75, tipY + (c === 1 ? 0.48 : 0.1), (c - 1) * 0.42, bp);
    }
    // Hanging ripe mango fruit under the branch
    const fp = new THREE.Group(); fp.position.set(tipX * 0.88, tipY - 0.55, 0.25); bp.add(fp);
    add(new THREE.CylinderGeometry(0.012, 0.012, 0.28, 4), barkMat, 0, -0.14, 0, fp, { cast: false });
    const fm = add(new THREE.SphereGeometry(0.11, 10, 8), fruitMat, 0, -0.32, 0, fp); fm.scale.set(0.85, 1.25, 0.85);
    fp.userData = { baseY: fp.position.y, idx };
    fruits.push(fp);
    bp.userData = { ph: idx * 1.6 + r() * 2 };
    branches.push(bp);
  });

  // Top center crown cluster
  const topCrown = new THREE.Group(); topCrown.position.set(-0.08, h * 0.78, 0.04); g.add(topCrown);
  const tGeo = new THREE.IcosahedronGeometry(1.75, 2);
  const tvp = tGeo.attributes.position;
  for (let i = 0; i < tvp.count; i++) {
    const k = 0.92 + 0.12 * Math.sin(tvp.getX(i) * 2.2 + tvp.getZ(i) * 2.0 + seed);
    tvp.setXYZ(i, tvp.getX(i) * k * 1.2, tvp.getY(i) * k * 0.76, tvp.getZ(i) * k * 1.15);
  }
  tGeo.computeVertexNormals();
  add(tGeo, leafB, 0, 0.35, 0, topCrown);

  const update = (f, st = {}) => {
    const wind = st.wind ?? 0.35, gust = st.gust ?? 0;
    branches.forEach((bp) => {
      bp.rotation.z = Math.sin(f * 0.09 + bp.userData.ph) * (0.025 + 0.075 * (wind + gust)) - 0.05 * gust;
      bp.rotation.x = Math.cos(f * 0.07 + bp.userData.ph) * (0.02 + 0.05 * wind);
    });
    topCrown.rotation.z = Math.sin(f * 0.08 + seed) * (0.02 + 0.06 * (wind + gust));
    // Story reaction: drop a ripe mango when st.fruitDrop > 0!
    const dropT = st.fruitDrop ?? 0;
    fruits.forEach((fp, i) => {
      if (i === 0 && dropT > 0) {
        fp.position.y = Math.max(-h * 0.52, fp.userData.baseY - 4.9 * dropT * dropT);
      } else {
        fp.position.y = fp.userData.baseY;
        fp.rotation.z = Math.sin(f * 0.14 + i) * (0.06 + 0.18 * wind);
      }
    });
  };
  return { group: g, parts: { branches, topCrown, fruits }, update };
}

/** Articulated Coconut Palm Tree: 6-segment curved ringed bark trunk that bends in storm wind + coconuts +
 *  9 individually pivoted arched feathered palm fronds that flutter independently! */
export function makePalmTree(kit, opts = {}) {
  const { THREE, mat, add } = kit;
  const h = opts.h ?? 6.8, seed = opts.seed ?? 31;
  const g = new THREE.Group();
  const barkM = mat.barkPalm(), frondM = mat.frond(seed), nutM = mat.fabric(seed + 4, '#5a3e22');

  // Hierarchical 6-segment bending trunk!
  const segs = [], nSeg = 6, segL = h / nSeg;
  let parent = g;
  for (let i = 0; i < nSeg; i++) {
    const sg = new THREE.Group();
    sg.position.set(0, i === 0 ? 0 : segL, 0);
    sg.userData.baseZ = (opts.curve ?? 0.065) * (1 - i * 0.08);
    parent.add(sg);
    const r0 = 0.24 - i * 0.022, r1 = 0.24 - (i + 1) * 0.022;
    add(new THREE.CylinderGeometry(r1, r0, segL + 0.06, 9), barkM, 0, segL * 0.5, 0, sg);
    segs.push(sg);
    parent = sg;
  }
  const crown = new THREE.Group(); crown.position.set(0, segL, 0); parent.add(crown);
  // Coconuts clustered beneath the fronds
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    add(new THREE.SphereGeometry(0.14, 8, 6), nutM, Math.cos(a) * 0.22, -0.14, Math.sin(a) * 0.22, crown);
  }
  // 9 individually pivoted arched palm fronds (multi-segment curved blade with painted palmFrond texture!)
  const fronds = [];
  const makeFrondGeo = (len, w) => {
    const fg = new THREE.PlaneGeometry(len, w, 8, 2);
    fg.translate(len / 2, 0, 0);
    const p = fg.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const t = p.getX(i) / len, y = p.getY(i);
      const droop = -len * 0.44 * t * t + len * 0.16 * t;
      const taper = Math.sin(Math.pow(t, 0.7) * Math.PI) * (1 - 0.18 * t);
      const vFold = -Math.abs(y) * 0.35;
      p.setXYZ(i, p.getX(i), droop + vFold, y * taper);
    }
    fg.computeVertexNormals();
    return fg;
  };
  const fGeo = makeFrondGeo(2.6, 0.92);
  for (let i = 0; i < 9; i++) {
    const fp = new THREE.Group();
    const ang = (i / 9) * Math.PI * 2 + (seed % 5) * 0.2;
    fp.rotation.y = ang;
    fp.rotation.z = (i % 2 ? 0.22 : -0.05);
    fp.userData = { baseZ: fp.rotation.z, ph: i * 0.9 + seed };
    crown.add(fp);
    add(fGeo, frondM, 0, 0, 0, fp);
    fronds.push(fp);
  }

  const update = (f, st = {}) => {
    const wind = st.wind ?? 0.35, gust = st.gust ?? 0;
    const sway = Math.sin(f * 0.08 + seed) * (0.015 + 0.045 * wind) + 0.06 * gust;
    segs.forEach((sg, i) => { sg.rotation.z = sg.userData.baseZ - sway * (0.4 + i * 0.22); });
    fronds.forEach((fp) => {
      fp.rotation.z = fp.userData.baseZ + Math.sin(f * 0.14 + fp.userData.ph) * (0.05 + 0.18 * (wind + gust)) - 0.12 * gust;
    });
  };
  return { group: g, parts: { segs, crown, fronds }, update };
}

// =========================================================================
// 5. ARTICULATED SAMPAYAN (CLOTHESLINE), UTILITY POSTS + WIRES, FURNITURE
// =========================================================================

/** Articulated Sampayan (Clothesline) with 5 individually flapping textured garments! */
export function makeSampayan(kit, opts = {}) {
  const { THREE, mat, add } = kit;
  const len = opts.len ?? 3.8, h = opts.h ?? 2.05, seed = opts.seed ?? 60;
  const g = new THREE.Group();
  const poleM = mat.beam();
  for (const sx of [-1, 1]) add(new THREE.CylinderGeometry(0.055, 0.07, h, 8), poleM, sx * (len / 2), h / 2, 0, g);
  // Rope catenary
  const rPts = [];
  for (let i = 0; i <= 16; i++) { const t = i / 16; rPts.push(new THREE.Vector3(-len / 2 + len * t, h - 0.06 - 0.16 * Math.sin(t * Math.PI), 0)); }
  add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rPts), 16, 0.012, 5, false), mat.metal(61, '#c8bfa8', 0), 0, 0, 0, g, { cast: false });

  const cols = [['#e0568a', null], ['#f2c14e', '#ffffff55'], ['#4f8ec4', null], ['#eef2f7', '#b8322f55'], ['#6ca664', null]];
  const clothes = [];
  cols.forEach(([col, str], i) => {
    const t = 0.14 + i * 0.18;
    const x = -len / 2 + len * t, y = h - 0.07 - 0.16 * Math.sin(t * Math.PI);
    const cp = new THREE.Group(); cp.position.set(x, y, 0); g.add(cp);
    const w_ = 0.42 + (i % 2) * 0.1, h_ = 0.56 + (i % 3) * 0.08;
    add(new THREE.BoxGeometry(w_, h_, 0.025), mat.fabric(seed + i, col, str), 0, -h_ / 2, 0, cp);
    // Clothespins at top corners
    for (const px of [-w_ * 0.36, w_ * 0.36]) add(new THREE.BoxGeometry(0.03, 0.09, 0.04), poleM, px, 0.01, 0, cp, { cast: false });
    cp.userData.ph = i * 1.15;
    clothes.push(cp);
  });

  const update = (f, st = {}) => {
    const wind = st.wind ?? 0.35, gust = st.gust ?? 0;
    for (const cp of clothes) {
      cp.rotation.x = 0.08 + (0.28 * wind + 0.55 * gust) * (0.55 + 0.45 * Math.sin(f * 0.18 + cp.userData.ph));
      cp.rotation.z = Math.sin(f * 0.13 + cp.userData.ph) * 0.12 * (wind + gust);
    }
  };
  return { group: g, parts: { clothes }, update };
}

/** Articulated Electric Utility Post with crossarm, ceramic insulators, streetlamp arm, and glowing bulb. */
export function makeElectricPost(kit, opts = {}) {
  const { THREE, mat, add, tbox } = kit;
  const h = opts.h ?? 6.2;
  const g = new THREE.Group();
  const poleM = mat.concrete(70, 35, 10, 62), woodM = mat.beamDark(), metalM = mat.metal(71, '#585e68', 0.3);
  add(new THREE.CylinderGeometry(0.11, 0.17, h, 10), poleM, 0, h / 2, 0, g);
  // Crossarm + ceramic insulators
  add(tbox(1.55, 0.12, 0.12, 1.5), woodM, 0, h - 0.55, 0, g);
  for (const ix of [-0.62, -0.22, 0.22, 0.62]) add(new THREE.CylinderGeometry(0.05, 0.06, 0.12, 8), mat.concrete(72, 200, 15, 86), ix, h - 0.43, 0, g);
  // Curved streetlamp arm facing road (+Z)
  const arm = new THREE.Group(); arm.position.set(0, h - 1.1, 0); g.add(arm);
  add(new THREE.CylinderGeometry(0.032, 0.032, 1.25, 6), metalM, 0, 0.18, 0.55, arm, { rx: 1.25 });
  add(new THREE.ConeGeometry(0.24, 0.14, 12), metalM, 0, 0.36, 1.12, arm);
  const bOff = mat.concrete(73, 48, 12, 88), bOn = mat.glow('#ffe699');
  const lampBulb = add(new THREE.SphereGeometry(0.09, 10, 8), bOff, 0, 0.28, 1.12, arm, { cast: false });
  const lampLight = new THREE.PointLight('#ffd284', 0, 10.5, 1.6);
  lampLight.position.set(0, 0.12, 1.12);
  arm.add(lampLight);

  const update = (f, st = {}, L = {}) => {
    const on = (st.streetLamps ?? st.lightsOn ?? L?.lightsOn ?? 0) > 0.35;
    lampBulb.material = on ? bOn : bOff;
    lampLight.intensity = on ? (1.2 + 3.4 * (L?.night ?? 0)) : 0;
  };
  return { group: g, parts: { lampBulb, lampLight, wireAnchor: [0, h - 0.42, 0] }, update };
}

/** Articulated Swaying Power Wire between two 3D world points. */
export function makeWire(kit, a, b, sag = 0.65) {
  const { THREE } = kit;
  const pts = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    pts.push(new THREE.Vector3(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * Math.sin(t * Math.PI), a[2] + (b[2] - a[2]) * t));
  }
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 14, 0.018, 5, false), kit.mat.metal(79, '#232028', 0));
  mesh.castShadow = false;
  const g = new THREE.Group(); g.add(mesh);
  const update = (f, st = {}) => { mesh.rotation.x = Math.sin(f * 0.09) * 0.025 * (st.wind ?? 0.35); };
  return { group: g, parts: { mesh }, update };
}

/** Articulated Textured Wooden Bench (separate legs, stretchers, slatted seat, slatted backrest — never a single box!). */
export function makeBench(kit, opts = {}) {
  const { THREE, mat, add, tbox } = kit;
  const w = opts.w ?? 1.45, seatH = opts.seatH ?? 0.44, d = 0.48;
  const g = new THREE.Group(), wood = mat.planks(), dark = mat.beamDark();
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(tbox(0.08, seatH, 0.08, 0.8), dark, sx * (w / 2 - 0.12), seatH / 2, sz * (d / 2 - 0.08), g);
  add(tbox(w - 0.24, 0.06, 0.06, 1), dark, 0, 0.18, 0, g); // center stretcher
  for (let i = 0; i < 3; i++) add(tbox(w, 0.055, 0.13, 1.2), wood, 0, seatH + 0.025, -0.15 + i * 0.15, g);
  // Backrest posts + 2 slatted back rails
  for (const sx of [-1, 1]) add(tbox(0.07, 0.56, 0.07, 0.8), dark, sx * (w / 2 - 0.12), seatH + 0.28, -d / 2 + 0.06, g, { rx: -0.12 });
  for (const ry of [0.24, 0.44]) add(tbox(w, 0.12, 0.045, 1.2), wood, 0, seatH + ry, -d / 2 + 0.02 - ry * 0.12, g, { rx: -0.12 });
  return { group: g, parts: {}, update: () => {} };
}

/** Articulated Textured Wooden Fence Section (posts with beveled tops + rails + pickets). */
export function makeFence(kit, x0, x1, z, h = 0.95) {
  const { THREE, mat, add, tbox } = kit;
  const g = new THREE.Group(), len = Math.abs(x1 - x0), cx = (x0 + x1) / 2;
  const wood = mat.planks(), dark = mat.beamDark();
  add(tbox(len, 0.07, 0.05, 1.5), dark, cx, h * 0.72, z, g);
  add(tbox(len, 0.07, 0.05, 1.5), dark, cx, h * 0.28, z, g);
  const n = Math.max(3, Math.round(len / 0.28));
  for (let i = 0; i <= n; i++) {
    const x = x0 + (x1 - x0) * (i / n);
    const post = i === 0 || i === n || i % 5 === 0;
    add(tbox(post ? 0.11 : 0.08, post ? h + 0.08 : h, post ? 0.11 : 0.04, 1), post ? dark : wood, x, (post ? h + 0.08 : h) / 2, z + (post ? 0 : 0.03), g);
  }
  return { group: g, parts: {}, update: () => {} };
}

// =========================================================================
// 6. DEFAULT RICH PINOY BARRIO 3D WORLD (Used when story.js doesn't override buildWorld)
// =========================================================================

/** Builds a rich, fully textured, articulated, horizon-spanning Pinoy Barrio 3D world at y = 0.
 *  Reacts live to worldAt(f): wind, gust, rain, doorOpen, winOpen, shutterOpen, lightsOn, jeep, fruitDrop! */
export function buildDefaultBarrio(kit) {
  const root = new THREE.Group();
  kit.scene.add(root);
  const anims = [];
  const place = (obj, x = 0, y = 0, z = 0, ry = 0) => {
    obj.group.position.set(x, y, z); obj.group.rotation.y = ry;
    root.add(obj.group); anims.push(obj); return obj;
  };

  // 1. 360° Horizon landscape, rolling hills, mountain ridges, rice paddies, textured asphalt road, drifting clouds, rain & leaves
  const horizon = place(makeHorizonWorld(kit, { roadZ: 0, roadW: 4.8 }), 0, 0, 0);

  // 2. Hero Pinoy Bahay na may Yero (left-center behind road: door opens, capiz windows glow, curtains & bulb sway!)
  const bahay = place(makeBahay(kit, { w: 5.8, h: 3.3, d: 4.6, wallHue: 40, wallSat: 34, wallLig: 84, seed: 27 }), -3.4, 0, -6.4, 0.10);

  // 3. Articulated Sari-Sari Store (right-center behind road: awning shutter lifts, sachets sway, painted sign!)
  const tindahan = place(makeSariSari(kit, { signText: 'SARI-SARI', hue: 165, seed: 45 }), 4.1, 0, -5.8, -0.14);

  // 4. Articulated Bahay Kubo (further back left on the green lot!)
  const kubo = place(makeKubo(kit, { w: 3.6, d: 3.2 }), -11.5, 0, -10.2, 0.28);

  // 5. Second neighborhood house down the road for deep street perspective
  const bahayFar = place(makeBahay(kit, { w: 5.0, h: 3.0, d: 4.2, wallHue: 18, wallSat: 38, wallLig: 78, roofHue: 14, rust: 0.65, seed: 52 }), 12.2, 0, -8.5, -0.22);

  // 6. Articulated Wooden Bench in front of Bahay + Wooden Fence + Swaying Sampayan Clothesline!
  const bench = place(makeBench(kit, { w: 1.5, seatH: 0.44 }), -1.2, 0, -3.2, 0.08);
  place(makeFence(kit, -9.2, -6.6, -3.6, 0.95));
  const sampayan = place(makeSampayan(kit, { len: 3.8, h: 2.05, seed: 60 }), -8.2, 0, -5.8, 0.15);

  // 7. Articulated Mango & Coconut Palm Trees (branches, crowns, fronds & hanging fruits all sway independently!)
  const mango = place(makeMangoTree(kit, { h: 5.8, seed: 14 }), 0.6, 0, -8.4, 0.3);
  const palmL = place(makePalmTree(kit, { h: 7.2, seed: 31, curve: 0.07 }), -6.8, 0, -9.5, 0.4);
  const palmR = place(makePalmTree(kit, { h: 6.6, seed: 39, curve: -0.06 }), 8.2, 0, -7.8, 1.1);
  // Distant palms along the rice fields toward the horizon
  for (let i = 0; i < 6; i++) {
    place(makePalmTree(kit, { h: 6.4 + (i % 3) * 0.9, seed: 100 + i * 7, curve: (i % 2 ? 0.06 : -0.05) }), -22 + i * 9.5, 0, -24 - (i % 3) * 5, i * 0.8);
  }

  // 8. Articulated Electric Posts + Glowing Streetlamps + Swaying Overhead Power Wires!
  const postL = place(makeElectricPost(kit, { h: 6.2 }), -6.4, 0, -3.2, 0);
  const postR = place(makeElectricPost(kit, { h: 6.2 }), 7.4, 0, -3.2, 0);
  place(makeWire(kit, [-6.4, 5.78, -3.2], [7.4, 5.78, -3.2], 0.55));
  place(makeWire(kit, [-6.4, 5.58, -3.2], [7.4, 5.58, -3.2], 0.72));

  // 9. Articulated Pinoy Jeepney (parked or driving along the barrio road!)
  const jeep = place(makeJeepney(kit, { color: '#c83a36', stripe: '#f2c14e' }), -10, 0, 0.55, 0);

  const update = (f, st = {}, L = {}) => {
    for (const a of anims) a.update(f, st, L);
  };

  return { group: root, parts: { horizon, bahay, tindahan, kubo, bahayFar, bench, sampayan, mango, palmL, palmR, postL, postR, jeep }, update };
}
