// Real 3D interactive objects that characters hold, sit on, carry, or operate — built part by part from code
// with painted procedural textures from paint.js (zero flat untextured shapes!).
// Each factory takes kit = { THREE, toon, P } (or { THREE, toon }) and returns a Group with userData.grips:
// { name: { p: [x,y,z], axis: [x,y,z], r } } in object-local metres.
import * as P from './paint.js';

const texMat = ({ toon }, canvas, rx = 1, ry = 1, extra = {}) => toon({ map: P.tex(canvas, rx, ry), ...extra });
const mesh = ({ THREE }, geo, mat, parent, x = 0, y = 0, z = 0, rot = null) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
  if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
  m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
};

/** Articulated steering wheel facing +z (toward camera); turn with rotation.z. Grips: L and R (10 and 2 o'clock). */
export const steeringWheel = (kit, { R = 0.24, color = '#3a3440' } = {}) => {
  const { THREE } = kit, g = new THREE.Group(), tube = 0.026;
  const gripM = texMat(kit, P.metal(81, color, 0.05), 1, 1, { shiny: 0.55, shininess: 48 });
  const spokeM = texMat(kit, P.metal(82, '#9ca2ae', 0.08), 1, 1, { shiny: 0.9, shininess: 84 });
  const brassM = texMat(kit, P.metal(83, '#c89e46', 0.05), 1, 1, { shiny: 1.0, shininess: 96 });
  mesh(kit, new THREE.TorusGeometry(R, tube, 12, 48), gripM, g);
  for (const a of [Math.PI * 1.5, 0, Math.PI]) {
    mesh(kit, new THREE.BoxGeometry(R, 0.032, 0.022), spokeM, g, Math.cos(a) * R / 2, Math.sin(a) * R / 2, 0, [0, 0, a]);
  }
  mesh(kit, new THREE.CylinderGeometry(0.058, 0.058, 0.052, 20), brassM, g, 0, 0, 0, [Math.PI / 2, 0, 0]);
  const at = (deg) => { const a = deg * Math.PI / 180; return { p: [Math.cos(a) * R, Math.sin(a) * R, 0], axis: [-Math.sin(a), Math.cos(a), 0], r: tube }; };
  g.userData.grips = { L: at(155), R: at(25) };
  return g;
};

/** Textured multi-part handsaw: steel toothed blade + contoured wooden grip + brass rivets. Grip: H. */
export const saw = (kit, { len = 0.62 } = {}) => {
  const { THREE } = kit, g = new THREE.Group();
  const steelM = texMat(kit, P.metal(84, '#cdd4de', 0.12), 1, 1, { shiny: 0.95, shininess: 92 });
  const woodM = texMat(kit, P.beam(85, [28, 46, 38]));
  const brassM = texMat(kit, P.metal(86, '#d9a845', 0), 1, 1, { shiny: 1.0, shininess: 96 });
  const s = new THREE.Shape(); s.moveTo(0.05, 0.06); s.lineTo(len, 0.025); s.lineTo(len, -0.045);
  const n = 22; for (let i = n - 1; i >= 0; i--) { const x = 0.05 + (len - 0.05) * i / n; s.lineTo(x + (len - 0.05) / n * 0.5, -0.095 + 0.04 * i / n); s.lineTo(x, -0.07 + 0.04 * i / n); }
  const blade = new THREE.ExtrudeGeometry(s, { depth: 0.008, bevelEnabled: false }); blade.translate(0, 0, -0.004);
  mesh(kit, blade, steelM, g);
  const h = new THREE.Shape(); h.absellipse(0, 0, 0.085, 0.11, 0, Math.PI * 2);
  const hole = new THREE.Path(); hole.absellipse(-0.015, 0, 0.032, 0.062, 0, Math.PI * 2); h.holes.push(hole);
  const hg = new THREE.ExtrudeGeometry(h, { depth: 0.04, bevelEnabled: false }); hg.translate(0, 0, -0.02);
  mesh(kit, hg, woodM, g);
  for (const ry of [-0.04, 0.04]) mesh(kit, new THREE.CylinderGeometry(0.009, 0.009, 0.046, 8), brassM, g, 0.055, ry, 0, [Math.PI / 2, 0, 0]);
  g.userData.grips = { H: { p: [-0.064, 0, 0], axis: [0, 1, 0], r: 0.022 } };
  return g;
};

/** Textured wooden plank / beam with painted wood grain. Grips: L and R along the top. */
export const plank = (kit, { w = 1.1, h = 0.09, d = 0.24 } = {}) => {
  const g = new kit.THREE.Group();
  mesh(kit, new kit.THREE.BoxGeometry(w, h, d), texMat(kit, P.planks(87), 2, 1), g);
  g.userData.grips = { L: { p: [-w * 0.3, h / 2, 0], axis: [1, 0, 0], r: h / 2 }, R: { p: [w * 0.3, h / 2, 0], axis: [1, 0, 0], r: h / 2 } };
  return g;
};

/** Part-by-part wooden Pinoy bangko / stool (4 tapered legs + cross stretchers + beveled plank seat). */
export const stool3d = (kit, { w = 0.46, h = 0.44, d = 0.40 } = {}) => {
  const { THREE } = kit, g = new THREE.Group();
  const topM = texMat(kit, P.planks(88), 1, 1), legM = texMat(kit, P.beam(89, [26, 40, 32]));
  mesh(kit, new THREE.BoxGeometry(w, 0.055, d), topM, g, 0, h - 0.0275, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    mesh(kit, new THREE.CylinderGeometry(0.024, 0.030, h - 0.04, 8), legM, g, sx * (w * 0.38), (h - 0.04) / 2, sz * (d * 0.36), [sz * 0.05, 0, -sx * 0.05]);
  }
  mesh(kit, new THREE.BoxGeometry(w * 0.72, 0.036, 0.036), legM, g, 0, h * 0.34, d * 0.34);
  mesh(kit, new THREE.BoxGeometry(w * 0.72, 0.036, 0.036), legM, g, 0, h * 0.34, -d * 0.34);
  return g;
};

/** Part-by-part slatted wooden market crate (corner posts + horizontal slats + painted planks). Grips: L, R, TOP. */
export const crate3d = (kit, { w = 0.36, h = 0.28, d = 0.30 } = {}) => {
  const { THREE } = kit, g = new THREE.Group();
  const slatM = texMat(kit, P.planks(90), 1, 1), postM = texMat(kit, P.beam(91, [28, 38, 28]));
  // Inner solid core slightly inset so gaps between slats read cleanly
  mesh(kit, new THREE.BoxGeometry(w - 0.04, h - 0.03, d - 0.04), postM, g);
  // Corner posts + side plank slats
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) mesh(kit, new THREE.BoxGeometry(0.042, h, 0.042), postM, g, sx * (w / 2 - 0.02), 0, sz * (d / 2 - 0.02));
  for (const sy of [-h * 0.32, 0, h * 0.32]) {
    for (const sz of [-1, 1]) mesh(kit, new THREE.BoxGeometry(w, 0.068, 0.022), slatM, g, 0, sy, sz * (d / 2 - 0.008));
    for (const sx of [-1, 1]) mesh(kit, new THREE.BoxGeometry(0.022, 0.068, d), slatM, g, sx * (w / 2 - 0.008), sy, 0);
  }
  g.userData.grips = {
    L: { p: [-w * 0.48, 0.02, 0.04], axis: [0, 1, 0], r: 0.028 },
    R: { p: [w * 0.48, 0.02, 0.04], axis: [0, 1, 0], r: 0.028 },
    TOP: { p: [0, h * 0.5, 0], axis: [1, 0, 0], r: 0.035 },
  };
  return g;
};

/** Part-by-part wooden/metal bucket (timba) with pivoting handle! Grip: H on top of bail handle. */
export const bucket3d = (kit, { r = 0.16, h = 0.28, col = '#4a7ab0' } = {}) => {
  const { THREE } = kit, g = new THREE.Group();
  const bodyM = texMat(kit, P.metal(92, col, 0.2), 1, 1, { shiny: 0.72, shininess: 56 });
  const rimM = texMat(kit, P.metal(93, '#aeb6c0', 0.15), 1, 1, { shiny: 0.95, shininess: 88 });
  mesh(kit, new THREE.CylinderGeometry(r, r * 0.78, h, 14), bodyM, g, 0, h / 2, 0);
  mesh(kit, new THREE.TorusGeometry(r, 0.014, 8, 18), rimM, g, 0, h, 0, [Math.PI / 2, 0, 0]);
  const handle = new THREE.Group(); handle.position.set(0, h, 0); g.add(handle);
  mesh(kit, new THREE.TorusGeometry(r * 0.96, 0.011, 6, 18, Math.PI), rimM, handle, 0, 0, 0);
  g.userData.handle = handle;
  g.userData.grips = { H: { p: [0, h + r * 0.96, 0], axis: [1, 0, 0], r: 0.018 } };
  return g;
};
