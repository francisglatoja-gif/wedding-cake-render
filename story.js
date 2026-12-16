// Ang Taga-Hatid ng Wedding Cake (Part 1) — 3D Barrio Standard Drama (123.87 s, 3716 frames @ 30 fps)
// Cast: kuyaMiko, ateMika (flashback), ateMikaBride (reception), binataGroom (nobyo)
// Anchor Object: Lumang dilaw na laso sa strap ng helmet ni Kuya Miko
// Diegetic Reveals: Sulat-kamay sa likod ng delivery receipt + Part 2 booking cellphone
import * as LT from './lighting.js';
import { focusCam } from './focuscam.js';
import { M, clamp, ramp } from './motion.js';
import { stepFrames } from './events.js';
import LIPS from './lips_data.js';
import { talk } from './lips.js';

export const FPS = 30;
export const TOTAL = 3716;
export const GROUND_Y = 0;

export const SHOTS = [
  { id: 'hook_road',      a: 0,    b: 794,  scene: 'hook_road' },
  { id: 'reception',      a: 795,  b: 1649, scene: 'reception' },
  { id: 'flashback',      a: 1650, b: 2470, scene: 'flashback' },
  { id: 'present_leave',  a: 2471, b: 2834, scene: 'present_leave' },
  { id: 'receipt_reveal', a: 2835, b: 3554, scene: 'receipt_reveal' },
  { id: 'part2_hook',     a: 3555, b: 3715, scene: 'part2_hook' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// Walk configs shared between actorsAt (walkPath) and EVENTS (stepFrames) so footsteps hit exact frames!
const WALK_MIKO_ROAD = { f0: 566, f1: 750, from: [-0.95, 0, -0.35], to: [0.35, 0, -0.35], run: false, stride: 0.42 };
const WALK_MIKO_GATE = { f0: 795, f1: 865, from: [-3.95, 0, -2.40], to: [-3.15, 0, -2.55], run: false, stride: 0.40 };
const WALK_MIKA_DOOR = { f0: 1244, f1: 1335, from: [-3.30, 0, -3.55], to: [-2.15, 0, -2.85], run: false, stride: 0.36 };
const WALK_MIKO_EXIT = { f0: 2712, f1: 2830, from: [-3.15, 0, -2.55], to: [-4.45, 0, -1.95], run: false, stride: 0.42 };
const WALK_MIKA_TABLE = { f0: 2835, f1: 2888, from: [-2.15, 0, -2.85], to: [-2.55, 0, -2.55], run: false, stride: 0.34 };

// Smooth time-of-day emotional lighting arc across the 6 scenes
export const lightFor = (S, f) => {
  const s = S || shotAt(f);
  if (s.id === 'hook_road')      return LT.timeOfDay(16.1 + 0.35 * ramp(f, 0, 794));     // Warm late afternoon
  if (s.id === 'reception')      return LT.timeOfDay(17.45 + 0.25 * ramp(f, 795, 1649)); // Golden sunset
  if (s.id === 'flashback')      return LT.timeOfDay(17.85, { sat: 0.88, sun: '#ffbb6e', fog: '#ecc698', vig: 0.34 }); // Nostalgic warm sepia-gold
  if (s.id === 'present_leave')  return LT.timeOfDay(18.55 + 0.25 * ramp(f, 2471, 2834)); // Cooling dusk
  if (s.id === 'receipt_reveal') return LT.timeOfDay(20.2);                              // Quiet deep night, glowing porch lamp
  return LT.timeOfDay(20.6);                                                             // Night kanto, streetlamp & jeep headlights
};

export const worldAt = (f) => {
  const s = shotAt(f);
  const doorOpen = s.id === 'reception' ? M.smooth(ramp(f, 1240, 1285)) * 0.92
    : (s.id === 'present_leave' || s.id === 'receipt_reveal') ? 0.85 : 0.15;
  const lightsOn = s.id === 'hook_road' ? 0.15
    : s.id === 'reception' ? 0.55
    : s.id === 'flashback' ? 0.35
    : 1.0;
  const jeepX = s.id === 'part2_hook' ? -7.5 + 2.5 * M.smooth(ramp(f, 3555, 3715)) : -15;
  return {
    wind: 0.38 + 0.12 * Math.sin(f * 0.04),
    doorOpen,
    winOpen: 0.85,
    shutterOpen: s.id === 'receipt_reveal' || s.id === 'part2_hook' ? 0.15 : 0.9,
    lightsOn,
    streetLamps: lightsOn,
    jeep: { x: jeepX, z: 0.8, engine: s.id === 'part2_hook' ? 0.5 : 0 },
  };
};

// ---------------- Custom 3D Textured Props (planar UV for readable diegetic text!) ----------------
function makeCanvasPlane(THREE, w, h, drawFn, { emissive = false } = {}) {
  const cv = document.createElement('canvas');
  cv.width = 512; cv.height = Math.round(512 * (h / w));
  const ctx = cv.getContext('2d');
  drawFn(ctx, cv.width, cv.height);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  const mat = emissive
    ? new THREE.MeshBasicMaterial({ map: tex })
    : new THREE.MeshBasicMaterial({ map: tex });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  return mesh;
}

export const PROPS = {
  // 1. White Wedding Cake Box with Ube-Purple & Gold Ribbon + Hand Grip Anchors
  cakeBox: {
    make: ({ THREE, kit, toon }) => {
      const g = new THREE.Group();
      const box = new THREE.Mesh(kit.tbox(0.36, 0.24, 0.36, 1), toon({ color: '#faf6ef' }));
      box.castShadow = box.receiveShadow = true;
      g.add(box);
      const lid = new THREE.Mesh(kit.tbox(0.38, 0.045, 0.38, 1), toon({ color: '#fffdf8' }));
      lid.position.y = 0.115; lid.castShadow = true;
      g.add(lid);
      // Ube-purple & gold cross ribbons
      const r1 = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.25, 0.04), toon({ color: '#8a52a8' }));
      const r2 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.25, 0.39), toon({ color: '#f2c14e' }));
      g.add(r1, r2);
      // Small yellow bow on top
      const bow = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), toon({ color: '#f2c14e' }));
      bow.position.y = 0.15; g.add(bow);
      // Grip anchors for Kuya Miko's hands
      const gL = new THREE.Object3D(); gL.name = 'L'; gL.position.set(-0.18, 0.0, 0.08); g.add(gL);
      const gR = new THREE.Object3D(); gR.name = 'R'; gR.position.set(0.18, 0.0, 0.08); g.add(gR);
      return g;
    },
    at: (o, f, ctx) => {
      const s = shotAt(f);
      if (s.id === 'hook_road') {
        o.visible = true;
        if (f < 566) {
          o.position.set(-0.95, 0.94 + 0.012 * Math.sin(f * 0.07), -0.10);
          o.rotation.set(0, 0.22, 0);
        } else {
          const w = ctx.T.walkPath(f, WALK_MIKO_ROAD);
          o.position.set(w.x + 0.16, 0.94 + 0.02 * Math.sin(f * 0.25), w.z + 0.14);
          o.rotation.set(0, 0.65, 0);
        }
      } else if (s.id === 'reception') {
        o.visible = true;
        if (f < 865) {
          const w = ctx.T.walkPath(f, WALK_MIKO_GATE);
          o.position.set(w.x + 0.16, 0.94 + 0.02 * Math.sin(f * 0.22), w.z + 0.14);
          o.rotation.set(0, 0.55, 0);
        } else {
          o.position.set(-2.98, 0.95, -2.35);
          o.rotation.set(0, 0.35, 0);
        }
      } else if (s.id === 'present_leave') {
        o.visible = true;
        // Miko lowers cake box gently onto the reception table at f 2543-2605
        const u = M.smooth(ramp(f, 2543, 2605));
        o.position.set(-2.98 + 0.28 * u, 0.95 - 0.07 * u, -2.35 - 0.25 * u);
        o.rotation.set(0, 0.35 * (1 - u), 0);
      } else if (s.id === 'receipt_reveal') {
        o.visible = true;
        o.position.set(-2.70, 0.88, -2.60);
        o.rotation.set(0, 0, 0);
      } else {
        o.visible = false;
      }
    },
  },

  // 2. Articulated 3D Delivery Scooter with Green Delivery Box
  scooter: {
    make: ({ THREE, kit, toon }) => {
      const g = new THREE.Group();
      const body = new THREE.Mesh(kit.tbox(1.25, 0.38, 0.44, 1), toon({ color: '#2b7a56', shiny: 0.7 }));
      body.position.set(0, 0.52, 0); body.castShadow = body.receiveShadow = true; g.add(body);
      const seat = new THREE.Mesh(kit.tbox(0.58, 0.12, 0.36, 1), toon({ color: '#242228' }));
      seat.position.set(-0.08, 0.76, 0); g.add(seat);
      const delivBox = new THREE.Mesh(kit.tbox(0.46, 0.44, 0.44, 1), toon({ color: '#236b48', shiny: 0.4 }));
      delivBox.position.set(-0.52, 0.96, 0); delivBox.castShadow = true; g.add(delivBox);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.07, 0.45), toon({ color: '#f2c14e' }));
      stripe.position.set(-0.52, 0.96, 0); g.add(stripe);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.55, 8), toon({ color: '#2b7a56' }));
      stem.position.set(0.52, 0.88, 0); stem.rotation.z = 0.22; g.add(stem);
      const hbar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.62, 8), toon({ color: '#aeb6bf', shiny: 0.9 }));
      hbar.position.set(0.46, 1.12, 0); hbar.rotation.x = Math.PI / 2; g.add(hbar);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff4c8' }));
      lamp.position.set(0.60, 0.96, 0); g.add(lamp);
      for (const wx of [-0.46, 0.52]) {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.14, 16), toon({ color: '#202226' }));
        w.rotation.x = Math.PI / 2; w.position.set(wx, 0.24, 0); w.castShadow = true; g.add(w);
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.15, 12), toon({ color: '#cfd6de', shiny: 0.8 }));
        rim.rotation.x = Math.PI / 2; rim.position.set(wx, 0.24, 0); g.add(rim);
      }
      return g;
    },
    at: (o, f) => {
      const s = shotAt(f);
      if (s.id === 'hook_road') {
        o.visible = true;
        o.position.set(0.88, 0, -0.82);
        o.rotation.set(0, -0.25, 0);
      } else if (s.id === 'reception' || s.id === 'present_leave') {
        o.visible = true;
        o.position.set(-4.65, 0, -1.75);
        o.rotation.set(0, 0.35, 0);
      } else if (s.id === 'part2_hook') {
        o.visible = true;
        o.position.set(0.95, 0, -0.75);
        o.rotation.set(0, -0.30, 0);
      } else {
        o.visible = false;
      }
    },
  },

  // 3. Wedding Reception Table with White Tablecloth (in front of Bahay)
  table: {
    make: ({ THREE, kit, toon }) => {
      const g = new THREE.Group();
      const top = new THREE.Mesh(kit.tbox(1.35, 0.08, 0.72, 1), toon({ color: '#faf6ee' }));
      top.position.y = 0.74; top.castShadow = top.receiveShadow = true; g.add(top);
      const cloth = new THREE.Mesh(kit.tbox(1.30, 0.44, 0.68, 1), toon({ color: '#f3ede2' }));
      cloth.position.y = 0.50; cloth.castShadow = cloth.receiveShadow = true; g.add(cloth);
      const goldBand = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.05, 0.70), toon({ color: '#e6c068' }));
      goldBand.position.y = 0.68; g.add(goldBand);
      for (const [lx, lz] of [[-0.56, -0.26], [0.56, -0.26], [-0.56, 0.26], [0.56, 0.26]]) {
        const leg = new THREE.Mesh(kit.tbox(0.06, 0.72, 0.06, 1), kit.mat.planks());
        leg.position.set(lx, 0.36, lz); g.add(leg);
      }
      return g;
    },
    at: (o, f) => {
      const s = shotAt(f);
      o.visible = (s.id === 'reception' || s.id === 'present_leave' || s.id === 'receipt_reveal');
      o.position.set(-2.55, 0, -2.65);
      o.rotation.set(0, 0.10, 0);
    },
  },

  // 4. Ube-Mango Cake Slice on a Plate (Flashback on the Wooden Bench)
  cakeSlice: {
    make: ({ THREE, toon }) => {
      const g = new THREE.Group();
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.025, 16), toon({ color: '#faf8f2', shiny: 0.6 }));
      plate.position.y = 0.015; g.add(plate);
      const ube = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.06, 0.09), toon({ color: '#8f59b0' }));
      ube.position.y = 0.055; g.add(ube);
      const mango = new THREE.Mesh(new THREE.BoxGeometry(0.132, 0.025, 0.092), toon({ color: '#f5c747' }));
      mango.position.y = 0.098; g.add(mango);
      return g;
    },
    at: (o, f) => {
      o.visible = shotAt(f).id === 'flashback';
      o.position.set(-1.18, 0.45, -2.92);
    },
  },

  // 5. Diegetic Readable Handwritten Receipt Card (Peak Climax Reveal at f 2884-3280!)
  receiptCard: {
    make: ({ THREE }) => {
      const g = new THREE.Group();
      const card = makeCanvasPlane(THREE, 0.56, 0.72, (ctx, W, H) => {
        // Warm cream delivery slip paper with subtle lined texture
        ctx.fillStyle = '#fcf6e8';
        ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = '#362c28';
        ctx.lineWidth = 8;
        ctx.strokeRect(10, 10, W - 20, H - 20);
        // Subtle horizontal notebook lines
        ctx.strokeStyle = '#e4dac4';
        ctx.lineWidth = 2;
        for (let y = 130; y < H - 50; y += 54) {
          ctx.beginPath(); ctx.moveTo(32, y); ctx.lineTo(W - 32, y); ctx.stroke();
        }
        // Header stamp
        ctx.fillStyle = '#7a6855';
        ctx.font = 'bold 26px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('DELIVERY RECEIPT', W / 2, 74);
        ctx.fillStyle = '#b89f82';
        ctx.font = '20px monospace';
        ctx.fillText('UBE-MANGO CAKE  •  PAID', W / 2, 106);

        // Handwritten Tagalog message (dark ink, crystal clear & readable!)
        ctx.fillStyle = '#1f2842';
        ctx.font = 'italic bold 40px Georgia, serif';
        ctx.fillText('Bayad na ang', W / 2, 215);
        ctx.fillText('delivery.', W / 2, 268);
        ctx.fillText('Maging masaya ka...', W / 2, 376);
        ctx.fillText('gaya ng dasal ko', W / 2, 438);
        ctx.fillText('gabi-gabi.', W / 2, 494);

        // Small signature at bottom right
        ctx.fillStyle = '#5c4b3c';
        ctx.font = 'italic 32px Georgia, serif';
        ctx.textAlign = 'right';
        ctx.fillText('— Miko', W - 46, H - 56);
      });
      g.add(card);
      return g;
    },
    at: (o, f) => {
      const s = shotAt(f);
      if (s.id === 'receipt_reveal' && f >= 2880 && f <= 3320) {
        o.visible = true;
        // Floats smoothly in front of Mika at eye level when she flips it over (zero clipping, camera zooms right onto it!)
        const u = M.smooth(ramp(f, 2880, 2930));
        o.position.set(-2.32, 1.05 + 0.14 * u, -1.95);
        o.rotation.set(-0.08, -0.05, 0.03 * Math.sin(f * 0.04));
      } else {
        o.visible = false;
      }
    },
  },

  // 6a. Opening Booking Smartphone (f 285-440: does NOT spoil Mika's name yet!)
  phoneOpen: {
    make: ({ THREE, toon }) => {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.48, 0.03), toon({ color: '#1b202b' }));
      g.add(body);
      const screen = makeCanvasPlane(THREE, 0.25, 0.43, (ctx, W, H) => {
        ctx.fillStyle = '#111b2b'; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#236b48'; ctx.fillRect(0, 0, W, 92);
        ctx.fillStyle = '#ffffff'; ctx.font = 'bold 34px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('RUSH BOOKING', W / 2, 58);
        ctx.fillStyle = '#ffffff'; ctx.fillRect(28, 130, W - 56, 360);
        ctx.fillStyle = '#5a6578'; ctx.font = 'bold 24px sans-serif';
        ctx.fillText('DROP-OFF', W / 2, 185);
        ctx.fillStyle = '#141a24'; ctx.font = 'bold 34px sans-serif';
        ctx.fillText('Kabilang Barangay', W / 2, 245);
        ctx.fillStyle = '#8a52a8'; ctx.font = 'bold 34px sans-serif';
        ctx.fillText('Ube-Mango Cake', W / 2, 335);
        ctx.fillStyle = '#2b7a56'; ctx.font = 'bold 28px sans-serif';
        ctx.fillText('4:00 PM  •  HANDLE CAREFULLY', W / 2, 415);
        ctx.fillStyle = '#f2c14e'; ctx.fillRect(60, 540, W - 120, 74);
        ctx.fillStyle = '#1a1f28'; ctx.font = 'bold 34px sans-serif';
        ctx.fillText('ACCEPT', W / 2, 590);
      }, { emissive: true });
      screen.position.z = 0.017; g.add(screen);
      return g;
    },
    at: (o, f) => {
      const s = shotAt(f);
      if (s.id === 'hook_road' && f >= 285 && f <= 440) {
        o.visible = true;
        o.position.set(-0.52, 1.24, 0.25);
        o.rotation.set(-0.08, 0.08, 0);
      } else {
        o.visible = false;
      }
    },
  },

  // 6b. Part 2 Cliffhanger Glowing Smartphone (f 3610-3715: reveals MIKA!)
  phonePart2: {
    make: ({ THREE, toon }) => {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.48, 0.03), toon({ color: '#1b202b' }));
      g.add(body);
      const screen = makeCanvasPlane(THREE, 0.25, 0.43, (ctx, W, H) => {
        ctx.fillStyle = '#111b2b'; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#236b48'; ctx.fillRect(0, 0, W, 92);
        ctx.fillStyle = '#ffffff'; ctx.font = 'bold 34px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('NEW BOOKING', W / 2, 58);
        ctx.fillStyle = '#ffffff'; ctx.fillRect(28, 130, W - 56, 360);
        ctx.fillStyle = '#5a6578'; ctx.font = 'bold 26px sans-serif';
        ctx.fillText('CUSTOMER', W / 2, 190);
        ctx.fillStyle = '#141a24'; ctx.font = 'bold 58px sans-serif';
        ctx.fillText('MIKA', W / 2, 265);
        ctx.fillStyle = '#8a52a8'; ctx.font = 'bold 32px sans-serif';
        ctx.fillText('Ube-Mango Cake', W / 2, 340);
        ctx.fillStyle = '#2b7a56'; ctx.font = 'bold 28px sans-serif';
        ctx.fillText('2 YEARS LATER', W / 2, 415);
        ctx.fillStyle = '#f2c14e'; ctx.fillRect(60, 540, W - 120, 74);
        ctx.fillStyle = '#1a1f28'; ctx.font = 'bold 34px sans-serif';
        ctx.fillText('ACCEPT', W / 2, 590);
      }, { emissive: true });
      screen.position.z = 0.017; g.add(screen);
      return g;
    },
    at: (o, f) => {
      const s = shotAt(f);
      if (s.id === 'part2_hook' && f >= 3610) {
        o.visible = true;
        const u = M.smooth(ramp(f, 3610, 3650));
        o.position.set(-0.22, 1.10 + 0.14 * u, 0.22);
        o.rotation.set(-0.06, 0.06, 0);
      } else {
        o.visible = false;
      }
    },
  },
};

// ---------------- Smooth Story-Driven Focus Camera (focusCam) ----------------
export const FOCUS = focusCam([
  // Scene 1: hook_road (Cold open on Miko + cake box -> phone booking -> walking to scooter)
  { f: 0,    at: [-0.95, 1.08, -0.30], size: 2.7, scene: 'hook_road', az: 8, el: 6 },
  { f: 235,  at: [-0.95, 0.98, -0.15], size: 1.9, say: 'cake' },
  { f: 355,  at: [-0.52, 1.24, 0.25],  size: 1.35, say: 'booking' },
  { f: 427,  at: [-0.85, 1.05, -0.35], size: 2.8, say: 'kahon' },
  { f: 600,  at: (f) => { const w = f < 750 ? { x: -0.95 + 1.3 * clamp((f - 566) / 184, 0, 1) } : { x: 0.35 }; return [w.x, 1.02, -0.45]; }, size: 3.3, say: 'jacket' },

  // Scene 2: reception (Gate arrival -> Groom tip + lip-sync -> Mika exits door -> Helmet yellow ribbon!)
  { f: 795,  at: [-2.75, 1.05, -2.55], size: 3.8, scene: 'reception', az: 6, el: 5 },
  { f: 980,  at: [-2.75, 1.08, -2.55], size: 2.8, say: 'tip' },
  { f: 1041, at: [-1.68, 1.25, -2.55], size: 2.1, say: 'boss' },
  { f: 1163, at: [-3.15, 1.25, -2.55], size: 2.1, say: 'ngumiti' },
  { f: 1268, at: [-2.35, 1.12, -2.85], size: 2.6, say: 'Mika' },
  { f: 1515, at: [-3.08, 1.38, -2.52], size: 1.6, say: 'laso' },

  // Scene 3: flashback (Bench two-shot -> Ube-mango slice -> Yellow ribbon -> Mika lip-sync -> Miko laugh)
  { f: 1650, at: [-1.18, 0.92, -2.84], size: 3.4, scene: 'flashback', az: -6, el: 5 },
  { f: 1815, at: [-1.18, 0.72, -2.88], size: 2.0, say: 'slice' },
  { f: 2036, at: [-1.42, 1.05, -2.82], size: 2.0, say: 'laso' },
  { f: 2185, at: [-0.88, 1.06, -2.82], size: 1.95, say: 'kasal' },
  { f: 2301, at: [-1.48, 1.06, -2.82], size: 2.0, say: 'tumawa' },

  // Scene 4: present_leave (Sets cake box on table -> Walks away without looking back)
  { f: 2471, at: [-2.68, 1.04, -2.60], size: 3.5, scene: 'present_leave', az: 4, el: 5 },
  { f: 2584, at: [-2.72, 0.96, -2.58], size: 2.2, say: 'kahon' },
  { f: 2764, at: [-3.55, 1.04, -2.35], size: 3.6, say: 'motor' },

  // Scene 5: receipt_reveal (Mika at table -> Close-up readable receipt -> Mika silent heartbreak)
  { f: 2835, at: [-2.55, 1.08, -2.55], size: 2.7, scene: 'receipt_reveal', az: 2, el: 4 },
  { f: 2990, at: [-2.32, 1.19, -1.95], size: 1.32, say: 'likod' },
  { f: 3314, at: [-2.55, 1.24, -2.55], size: 2.0, say: 'minsan' },

  // Scene 6: part2_hook (Two years later on night road -> Glowing booking phone)
  { f: 3555, at: [-0.30, 1.08, -0.45], size: 3.1, scene: 'part2_hook', az: 8, el: 5 },
  { f: 3700, at: [-0.22, 1.24, 0.22],  size: 1.15, say: 'booking' },
], { total: TOTAL });

export const camAt = FOCUS.cam3d;
export const dofAt = FOCUS.dof;

// ---------------- Real Recorded Sound Effects (synced to exact visual frames!) ----------------
export const EVENTS = [
  // Ambient beds
  { f: 0,    sound: 'wind',           kind: 'bed', end: 1649, gain: 0.22, what: 'afternoon breeze' },
  { f: 1650, sound: 'chirping_birds', kind: 'bed', end: 2470, gain: 0.24, what: 'nostalgic afternoon birds' },
  { f: 2835, sound: 'crickets',       kind: 'bed', end: 3715, gain: 0.28, what: 'quiet night crickets' },
  // Exact footsteps from walkPath configs
  ...stepFrames(WALK_MIKO_ROAD).map((f, i) => ({ f, sound: 'footsteps', nth: i % 3, dur: 0.28, gain: 0.45, what: 'Miko walks to scooter' })),
  ...stepFrames(WALK_MIKO_GATE).map((f, i) => ({ f, sound: 'footsteps', nth: i % 3, dur: 0.28, gain: 0.45, what: 'Miko walks to gate' })),
  ...stepFrames(WALK_MIKA_DOOR).map((f, i) => ({ f, sound: 'footsteps', nth: i % 3, dur: 0.25, gain: 0.40, what: 'Mika steps out' })),
  ...stepFrames(WALK_MIKO_EXIT).map((f, i) => ({ f, sound: 'footsteps', nth: i % 3, dur: 0.28, gain: 0.48, what: 'Miko walks away' })),
  ...stepFrames(WALK_MIKA_TABLE).map((f, i) => ({ f, sound: 'footsteps', nth: i % 3, dur: 0.25, gain: 0.38, what: 'Mika steps to table' })),
  // Door creak when Mika opens the bahay door at f1244
  { f: 1244, sound: 'door_wood_creaks', nth: 0, dur: 1.1, gain: 0.55, what: 'bahay door opens' },
  // Scooter engine rev when riding off / arriving
  { f: 750,  sound: 'engine', nth: 0, dur: 1.5, gain: 0.35, what: 'scooter starts' },
  { f: 2800, sound: 'engine', nth: 1, dur: 1.4, gain: 0.32, what: 'Miko rides away' },
];

// ---------------- Actors with 3D Articulated Skeletons, Emotion Tracks & Lip Sync ----------------
export const actorsAt = (f, T) => {
  const s = shotAt(f);
  const make = (who, x, y, z, pose, fl, { seed = 3, scale = 1, grips = null, lipKey = null } = {}) => {
    const o = T.withFace({ f, seed, pose }, fl);
    if (lipKey && LIPS[lipKey]?.[f]) o.face = talk(o.face, LIPS[lipKey][f]);
    return {
      key: `${who}-${f}`, fresh: true, x, y, z, ground: GROUND_Y, s: scale, grips,
      draw: (p, ctx) => T.romanFront(p, who, { ...o, ...ctx }),
    };
  };

  // 1. HOOK ROAD (f 0-794)
  if (s.id === 'hook_road') {
    const mikoFl = T.faceTrack([
      { f: 0,   mix: { longing: 0.55, sadness: 0.35 } },
      { f: 289, mix: { neutral: 0.6, tired: 0.3 } },
      { f: 566, mix: { determined: 0.55, sadness: 0.25 } },
    ], { seed: 3 })(f);
    if (f < 566) {
      const yaw = f >= 285 && f <= 440 ? 22 : 14 * Math.sin(f * 0.015);
      const pose = T.pose('stand', { f, yaw, L: 'carry', R: 'carry' });
      return [make('kuyaMiko', -0.95, 0, -0.35, pose, mikoFl, { seed: 3, grips: { L: ['cakeBox', 'L'], R: ['cakeBox', 'R'] } })];
    }
    const w = T.walkPath(f, WALK_MIKO_ROAD);
    return [make('kuyaMiko', w.x, w.y, w.z, { ...w.pose, chestPitch: -6 }, mikoFl, { seed: 3, grips: { L: ['cakeBox', 'L'], R: ['cakeBox', 'R'] } })];
  }

  // 2. RECEPTION (f 795-1649)
  if (s.id === 'reception') {
    const mikoFl = T.faceTrack([
      { f: 795,  mix: { determined: 0.5, neutral: 0.4 } },
      { f: 1155, mix: { tender: 0.5, smile: 0.35 } },
      { f: 1270, mix: { surprise: 0.35, longing: 0.5 } },
      { f: 1450, mix: { sadness: 0.55, longing: 0.4 } },
    ], { seed: 3 })(f);
    const groomFl = T.faceTrack([
      { f: 795,  mix: { joy: 0.8 } },
      { f: 1015, mix: { smile: 0.85 } },
      { f: 1244, mix: { joy: 0.85 } },
    ], { seed: 9 })(f);
    const mikaFl = T.faceTrack([
      { f: 1244, mix: { joy: 0.8 } },
      { f: 1330, mix: { surprise: 0.75, worry: 0.25 } },
      { f: 1440, mix: { sadness: 0.55, surprise: 0.35 } },
      { f: 1540, mix: { sadness: 0.75, longing: 0.35 } },
    ], { seed: 4 })(f);

    const out = [];
    // Kuya Miko walks in (795-865) then stands holding cake box politely
    if (f < 865) {
      const w = T.walkPath(f, WALK_MIKO_GATE);
      out.push(make('kuyaMiko', w.x, w.y, w.z, { ...w.pose, chestPitch: -5 }, mikoFl, { seed: 3, grips: { L: ['cakeBox', 'L'], R: ['cakeBox', 'R'] } }));
    } else {
      const nod = f >= 1195 && f <= 1230 ? Math.sin(ramp(f, 1195, 1230) * Math.PI) * 10 : 0;
      const yaw = f >= 1435 ? -28 : 26; // turns slightly at f1435 so yellow ribbon on helmet strap faces camera!
      const pose = T.pose('stand', { f, yaw, headPitch: nod, L: 'carry', R: 'carry' });
      out.push(make('kuyaMiko', -3.15, 0, -2.55, pose, mikoFl, { seed: 3, grips: { L: ['cakeBox', 'L'], R: ['cakeBox', 'R'] } }));
    }

    // Groom greets Miko, hands tip, speaks with real lip-sync LIPS.binata!
    const groomPose = T.pose('stand', {
      f, yaw: -32,
      L: f >= 910 && f <= 1010 ? 'reach' : 'hip',
      R: f >= 1019 && f <= 1118 ? 'wave' : 'hang',
      wv: f * 0.12,
    });
    out.push(make('binataGroom', -1.68, 0, -2.55, groomPose, groomFl, { seed: 9, lipKey: 'binata' }));

    // Ate Mika exits the bahay door at f1244, walks out, then freezes in shock
    if (f >= 1244) {
      if (f < 1335) {
        const w = T.walkPath(f, WALK_MIKA_DOOR);
        out.push(make('ateMikaBride', w.x, w.y, w.z, w.pose, mikaFl, { seed: 4 }));
      } else {
        const pose = T.pose('stand', { f, yaw: -36, L: 'cheek', R: 'hang' });
        out.push(make('ateMikaBride', -2.15, 0, -2.85, pose, mikaFl, { seed: 4 }));
      }
    }
    return out;
  }

  // 3. SEPIA ORIGIN FLASHBACK (f 1650-2470) — Seated on Wooden Bench!
  if (s.id === 'flashback') {
    const mikoFl = T.faceTrack([
      { f: 1650, mix: { tired: 0.65, neutral: 0.3 } },
      { f: 1995, mix: { surprise: 0.25, tender: 0.7 } },
      { f: 2295, mix: { laugh: 0.85, joy: 0.3 } },
    ], { seed: 3 })(f);
    const mikaFl = T.faceTrack([
      { f: 1650, mix: { tender: 0.75, smile: 0.3 } },
      { f: 2000, mix: { kilig: 0.75, tender: 0.35 } },
      { f: 2175, mix: { joy: 0.85, kilig: 0.25 } },
    ], { seed: 4 })(f);

    const mikoPose = T.pose('sit', { f, seatY: 0.44, yaw: 24, L: 'lap', R: f >= 2300 ? 'wave' : 'lap', wv: f * 0.14 });
    const mikaPose = T.pose('sit', {
      f, seatY: 0.44, yaw: -24,
      L: f >= 2002 && f <= 2140 ? 'reach' : 'lap',
      R: f >= 2180 && f <= 2262 ? 'cheek' : 'lap',
    });
    return [
      make('kuyaMiko', -1.52, 0, -2.84, mikoPose, mikoFl, { seed: 3 }),
      make('ateMika',  -0.84, 0, -2.84, mikaPose, mikaFl, { seed: 4, lipKey: 'ateMika' }),
    ];
  }

  // 4. PRESENT LEAVE (f 2471-2834)
  if (s.id === 'present_leave') {
    const mikoFl = T.faceTrack([
      { f: 2471, mix: { sadness: 0.45, determined: 0.5 } },
      { f: 2630, mix: { tender: 0.35, sadness: 0.6 } },
    ], { seed: 3 })(f);
    const mikaFl = T.faceTrack([
      { f: 2471, mix: { sadness: 0.65, longing: 0.4 } },
      { f: 2710, mix: { sadness: 0.85, worry: 0.25 } },
    ], { seed: 4 })(f);

    const out = [];
    if (f < 2605) {
      // Lowering cake box onto the table
      const pose = T.pose('bend', { f, amount: 0.22 * M.smooth(ramp(f, 2543, 2605)), yaw: 28 });
      out.push(make('kuyaMiko', -3.15, 0, -2.55, pose, mikoFl, { seed: 3, grips: { L: ['cakeBox', 'L'], R: ['cakeBox', 'R'] } }));
    } else if (f < 2712) {
      // Quietly handing over the receipt
      const pose = T.pose('stand', { f, yaw: 28, L: 'hang', R: 'reach' });
      out.push(make('kuyaMiko', -3.15, 0, -2.55, pose, mikoFl, { seed: 3 }));
    } else {
      // Turns back and walks away without looking back!
      const w = T.walkPath(f, WALK_MIKO_EXIT);
      out.push(make('kuyaMiko', w.x, w.y, w.z, w.pose, mikoFl, { seed: 3 }));
    }
    const mikaPose = T.pose('stand', { f, yaw: -28, L: 'hang', R: f >= 2635 ? 'reach' : 'cheek' });
    out.push(make('ateMikaBride', -2.15, 0, -2.85, mikaPose, mikaFl, { seed: 4 }));
    return out;
  }

  // 5. RECEIPT REVEAL (f 2835-3554)
  if (s.id === 'receipt_reveal') {
    const mikaFl = T.faceTrack([
      { f: 2835, mix: { worry: 0.5, sadness: 0.45 } },
      { f: 2955, mix: { surprise: 0.35, sadness: 0.65 } },
      { f: 3140, mix: { sadness: 0.85, longing: 0.45 } },
      { f: 3320, mix: { sadness: 0.9, longing: 0.5 } },
    ], { seed: 4 })(f);
    if (f < 2888) {
      const w = T.walkPath(f, WALK_MIKA_TABLE);
      return [make('ateMikaBride', w.x, w.y, w.z, w.pose, mikaFl, { seed: 4 })];
    }
    const pose = T.pose('stand', { f, yaw: -8, L: 'cheek', R: 'hang' });
    return [make('ateMikaBride', -2.55, 0, -2.55, pose, mikaFl, { seed: 4 })];
  }

  // 6. PART 2 CLIFFHANGER HOOK (f 3555-3715)
  const mikoFl = T.faceTrack([
    { f: 3555, mix: { neutral: 0.7, tired: 0.25 } },
    { f: 3650, mix: { surprise: 0.55, tender: 0.45 } },
  ], { seed: 3 })(f);
  const mikoPose = T.pose('stand', { f, yaw: 14, L: 'hip', R: 'reach' });
  return [make('kuyaMiko', -0.45, 0, -0.45, mikoPose, mikoFl, { seed: 3 })];
};

export const fxAt = () => [];
