// Ang Taga-Hatid ng Wedding Cake (Part 1) — V2 Polish (125.87 s, 3776 frames @ 30 fps)
// Fixes applied:
// 1. Continuity: Empty-handed during booking (f 285-440), carries cake into scooter (f 440-565), RIDES scooter through curves (f 566-794)
// 2. Tip hand-off: Visible 3D ₱200 green bill moving from groom's hand to Miko's hand (f 915-1005)
// 3. Flashback ribbon: Starts with bare helmet (kuyaMikoBare), Mika ties yellow ribbon live at f 2002-2058!
// 4. Receipt flip: True 2-sided 3D paper — printed front flips 180° (f 2884-2942) to blank cream back with natural ballpoint handwriting!
// 5. 9:16 Framing: Generous two-shot widths + slow push-ins + dedicated close-up on yellow ribbon at f 1480-1590 (zero edge cropping!)
// 6. Lighting: Warm practical porch/streetlamp lighting on characters from 1:20-2:05 so Miko's green jacket stays crisp & green!
// 7. Distinct golden-sepia flashback look + +2.0s breathing room on the Part 2 cliffhanger (f 3716-3775)!
import * as LT from './lighting.js';
import { focusCam } from './focuscam.js';
import { M, clamp, ramp } from './motion.js';
import { stepFrames } from './events.js';
import LIPS from './lips_data.js';
import { talk } from './lips.js';

export const FPS = 30;
export const TOTAL = 3776; // 125.87 s (+2.0 s breathing room on Part 2 cliffhanger!)
export const GROUND_Y = 0;

export const SHOTS = [
  { id: 'hook_road',      a: 0,    b: 794,  scene: 'hook_road' },
  { id: 'reception',      a: 795,  b: 1649, scene: 'reception' },
  { id: 'flashback',      a: 1650, b: 2470, scene: 'flashback' },
  { id: 'present_leave',  a: 2471, b: 2834, scene: 'present_leave' },
  { id: 'receipt_reveal', a: 2835, b: 3554, scene: 'receipt_reveal' },
  { id: 'part2_hook',     a: 3555, b: 3775, scene: 'part2_hook' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// Walk configs shared between actorsAt (walkPath) and EVENTS (stepFrames)
const WALK_MIKO_LOAD  = { f0: 440,  f1: 558,  from: [-0.95, 0, -0.35], to: [0.22, 0, -0.58],  run: false, stride: 0.40 };
const WALK_MIKO_GATE  = { f0: 795,  f1: 865,  from: [-3.80, 0, -2.40], to: [-2.95, 0, -2.55], run: false, stride: 0.40 };
const WALK_MIKA_DOOR  = { f0: 1244, f1: 1335, from: [-3.25, 0, -3.55], to: [-2.35, 0, -2.85], run: false, stride: 0.36 };
const WALK_MIKO_EXIT  = { f0: 2712, f1: 2830, from: [-2.95, 0, -2.55], to: [-4.25, 0, -1.95], run: false, stride: 0.42 };
const WALK_MIKA_TABLE = { f0: 2835, f1: 2884, from: [-2.35, 0, -2.85], to: [-2.55, 0, -2.55], run: false, stride: 0.34 };

// Smooth scooter ride path during f 566-794 ("Maingat ang bawat liko ng motor...")
const rideState = (f) => {
  const u = M.smooth(ramp(f, 566, 794));
  const x = 0.55 + 4.4 * u;
  const z = -0.65 + 0.55 * Math.sin(u * Math.PI * 1.35); // gentle S-curve turns!
  const dx = 4.4, dz = 0.55 * Math.PI * 1.35 * Math.cos(u * Math.PI * 1.35);
  const heading = Math.atan2(-dz, dx); // radians around Y
  const lean = clamp(-dz * 0.10, -0.18, 0.18);
  return { x, z, heading, lean, wheelSpin: (f - 566) * 0.32 };
};

// Balanced Lighting: Warm practical porch/streetlamp light on characters at dusk/night so Miko's green jacket NEVER turns black!
export const lightFor = (S, f) => {
  const s = S || shotAt(f);
  if (s.id === 'hook_road') {
    return LT.timeOfDay(16.0 + 0.35 * ramp(f, 0, 794));
  }
  if (s.id === 'reception') {
    return LT.timeOfDay(17.35 + 0.20 * ramp(f, 795, 1649), { sunColCard: '#ffe3b3', shadow: '#c4b8cc' });
  }
  if (s.id === 'flashback') {
    // Distinct warm golden-sepia nostalgia cue
    return LT.timeOfDay(17.95, {
      sat: 0.72,
      sun: '#ffaa4a',
      sunI: 2.45,
      sky: '#e5b882',
      fog: '#f0c688',
      skyTop: '#8e6b48',
      skyHor: '#f4ce90',
      sunColCard: '#ffd496',
      shadow: '#c9a998',
      vig: 0.54,
    });
  }
  if (s.id === 'present_leave') {
    // Warm porch-lit dusk: cool sky, warm porch light on characters so green jacket stays clearly green!
    return LT.timeOfDay(18.55, {
      sun: '#ffd094',
      sunI: 1.75,
      hemi: 0.58,
      sunColCard: '#ffe0b0',
      shadow: '#aeb6d4',
      night: 0.14,
      lightsOn: 1.0,
    });
  }
  if (s.id === 'receipt_reveal') {
    // Cozy warm porch lamp at night — deep starry night sky, warm readable faces & wedding dress!
    return LT.timeOfDay(20.1, {
      sun: '#ffd296',
      sunI: 1.45,
      hemi: 0.50,
      sunColCard: '#ffe2b6',
      shadow: '#a8b2d4',
      night: 0.16,
      lightsOn: 1.0,
    });
  }
  // part2_hook: Night kanto under warm amber streetlamp — Miko's signature green jacket stays unmistakable!
  return LT.timeOfDay(20.5, {
    sun: '#ffcf8c',
    sunI: 1.40,
    hemi: 0.48,
    sunColCard: '#ffe0ad',
    shadow: '#a6b2d4',
    night: 0.18,
    lightsOn: 1.0,
  });
};

export const worldAt = (f) => {
  const s = shotAt(f);
  const doorOpen = s.id === 'reception' ? M.smooth(ramp(f, 1240, 1285)) * 0.92
    : (s.id === 'present_leave' || s.id === 'receipt_reveal') ? 0.85 : 0.15;
  const lightsOn = s.id === 'hook_road' ? 0.15
    : s.id === 'reception' ? 0.55
    : s.id === 'flashback' ? 0.35
    : 1.0;
  const jeepX = s.id === 'part2_hook' ? -7.5 + 2.8 * M.smooth(ramp(f, 3555, 3775)) : -15;
  return {
    wind: 0.38 + 0.12 * Math.sin(f * 0.04),
    doorOpen,
    winOpen: 0.85,
    shutterOpen: s.id === 'receipt_reveal' || s.id === 'part2_hook' ? 0.15 : 0.9,
    lightsOn,
    streetLamps: lightsOn,
    jeep: { x: jeepX, z: 0.9, engine: s.id === 'part2_hook' ? 0.5 : 0 },
  };
};

// ---------------- Helper for crisp planar UV canvas textures ----------------
function makeCanvasPlane(THREE, w, h, drawFn) {
  const cv = document.createElement('canvas');
  cv.width = 512; cv.height = Math.round(512 * (h / w));
  const ctx = cv.getContext('2d');
  drawFn(ctx, cv.width, cv.height);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }));
}

export const PROPS = {
  // 1. White Wedding Cake Box (hidden during booking f 285-439 so Miko is empty-handed!)
  cakeBox: {
    make: ({ THREE, kit, toon }) => {
      const g = new THREE.Group();
      const box = new THREE.Mesh(kit.tbox(0.36, 0.24, 0.36, 1), toon({ color: '#faf6ef' }));
      box.castShadow = box.receiveShadow = true; g.add(box);
      const lid = new THREE.Mesh(kit.tbox(0.38, 0.045, 0.38, 1), toon({ color: '#fffdf8' }));
      lid.position.y = 0.115; lid.castShadow = true; g.add(lid);
      const r1 = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.25, 0.04), toon({ color: '#8a52a8' }));
      const r2 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.25, 0.39), toon({ color: '#f2c14e' }));
      g.add(r1, r2);
      const bow = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), toon({ color: '#f2c14e' }));
      bow.position.y = 0.15; g.add(bow);
      const gL = new THREE.Object3D(); gL.name = 'L'; gL.position.set(-0.18, 0.0, 0.08); g.add(gL);
      const gR = new THREE.Object3D(); gR.name = 'R'; gR.position.set(0.18, 0.0, 0.08); g.add(gR);
      return g;
    },
    at: (o, f, ctx) => {
      const s = shotAt(f);
      if (s.id === 'hook_road') {
        if (f < 285) {
          // Cold open flash-forward: Miko holds cake box
          o.visible = true;
          o.position.set(-0.95, 0.94 + 0.012 * Math.sin(f * 0.07), -0.10);
          o.rotation.set(0, 0.22, 0);
        } else if (f < 440) {
          // Booking arrives: Miko is EMPTY-HANDED checking his phone!
          o.visible = false;
        } else if (f < 566) {
          // Carrying cake box to load onto scooter
          o.visible = true;
          const w = ctx.T.walkPath(f, WALK_MIKO_LOAD);
          o.position.set(w.x + 0.16, 0.94 + 0.02 * Math.sin(f * 0.25), w.z + 0.14);
          o.rotation.set(0, 0.65, 0);
        } else {
          // Secured visibly on top of scooter's rear delivery rack while riding!
          o.visible = true;
          const r = rideState(f);
          const ox = -0.52 * Math.cos(r.heading), oz = 0.52 * Math.sin(r.heading);
          o.position.set(r.x + ox, 1.26, r.z + oz);
          o.rotation.set(r.lean * 0.5, r.heading, 0);
        }
      } else if (s.id === 'reception') {
        o.visible = true;
        if (f < 865) {
          const w = ctx.T.walkPath(f, WALK_MIKO_GATE);
          o.position.set(w.x + 0.16, 0.94 + 0.02 * Math.sin(f * 0.22), w.z + 0.14);
          o.rotation.set(0, 0.55, 0);
        } else {
          o.position.set(-2.78, 0.95, -2.35);
          o.rotation.set(0, 0.35, 0);
        }
      } else if (s.id === 'present_leave') {
        o.visible = true;
        const u = M.smooth(ramp(f, 2543, 2605));
        o.position.set(-2.78 + 0.18 * u, 0.95 - 0.07 * u, -2.35 - 0.25 * u);
        o.rotation.set(0, 0.35 * (1 - u), 0);
      } else if (s.id === 'receipt_reveal') {
        o.visible = true;
        o.position.set(-2.60, 0.88, -2.60);
        o.rotation.set(0, 0, 0);
      } else {
        o.visible = false;
      }
    },
  },

  // 2. Articulated 3D Delivery Scooter (with spinning wheels & handlebars for riding!)
  scooter: {
    make: ({ THREE, kit, toon }) => {
      const g = new THREE.Group();
      const body = new THREE.Mesh(kit.tbox(1.25, 0.38, 0.44, 1), toon({ color: '#2b7a56', shiny: 0.7 }));
      body.position.set(0, 0.52, 0); body.castShadow = body.receiveShadow = true; g.add(body);
      const seat = new THREE.Mesh(kit.tbox(0.58, 0.12, 0.36, 1), toon({ color: '#242228' }));
      seat.position.set(-0.08, 0.76, 0); g.add(seat);
      const delivBox = new THREE.Mesh(kit.tbox(0.46, 0.40, 0.44, 1), toon({ color: '#236b48', shiny: 0.4 }));
      delivBox.position.set(-0.52, 0.94, 0); delivBox.castShadow = true; g.add(delivBox);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.07, 0.45), toon({ color: '#f2c14e' }));
      stripe.position.set(-0.52, 0.94, 0); g.add(stripe);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.55, 8), toon({ color: '#2b7a56' }));
      stem.position.set(0.52, 0.88, 0); stem.rotation.z = 0.22; g.add(stem);
      const hbar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.62, 8), toon({ color: '#aeb6bf', shiny: 0.9 }));
      hbar.position.set(0.46, 1.12, 0); hbar.rotation.x = Math.PI / 2; g.add(hbar);
      // Handlebar grip targets so Miko's hands actually grip the scooter while riding!
      const hL = new THREE.Object3D(); hL.name = 'HL'; hL.position.set(0.46, 1.12, -0.24); g.add(hL);
      const hR = new THREE.Object3D(); hR.name = 'HR'; hR.position.set(0.46, 1.12, 0.24); g.add(hR);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff4c8' }));
      lamp.position.set(0.60, 0.96, 0); g.add(lamp);
      g.userData.wheels = [];
      for (const wx of [-0.46, 0.52]) {
        const wg = new THREE.Group(); wg.position.set(wx, 0.24, 0);
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.14, 16), toon({ color: '#202226' }));
        w.rotation.x = Math.PI / 2; w.castShadow = true; wg.add(w);
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.04, 0.15), toon({ color: '#cfd6de', shiny: 0.8 }));
        wg.add(spoke);
        g.add(wg); g.userData.wheels.push(wg);
      }
      return g;
    },
    at: (o, f) => {
      const s = shotAt(f);
      if (s.id === 'hook_road') {
        o.visible = true;
        if (f < 566) {
          o.position.set(0.55, 0, -0.65);
          o.rotation.set(0, -0.18, 0);
          for (const w of o.userData.wheels) w.rotation.z = 0;
        } else {
          const r = rideState(f);
          o.position.set(r.x, 0, r.z);
          o.rotation.set(r.lean, r.heading, 0);
          for (const w of o.userData.wheels) w.rotation.z = -r.wheelSpin;
        }
      } else if (s.id === 'reception' || s.id === 'present_leave') {
        o.visible = true;
        o.position.set(-4.55, 0, -1.75);
        o.rotation.set(0, 0.35, 0);
      } else if (s.id === 'part2_hook') {
        o.visible = true;
        o.position.set(0.88, 0, -0.75);
        o.rotation.set(0, -0.30, 0);
      } else {
        o.visible = false;
      }
    },
  },

  // 3. Visible ₱200 Green Peso Bill for the Groom's Tip Hand-Off (f 915-1010)!
  tipBill: {
    make: ({ THREE }) => {
      const g = new THREE.Group();
      const bill = makeCanvasPlane(THREE, 0.22, 0.10, (ctx, W, H) => {
        ctx.fillStyle = '#4f9c68'; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = '#1f4d2e'; ctx.lineWidth = 10; ctx.strokeRect(8, 8, W - 16, H - 16);
        ctx.fillStyle = '#e7f5ea'; ctx.fillRect(28, 22, W - 56, H - 44);
        ctx.fillStyle = '#1f4d2e'; ctx.font = 'bold 96px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('200', W / 2, H / 2 + 34);
      });
      g.add(bill);
      return g;
    },
    at: (o, f) => {
      const s = shotAt(f);
      if (s.id === 'reception' && f >= 915 && f <= 1012) {
        o.visible = true;
        // Moves smoothly from Groom's outstretched hand (-2.05) to Miko's hand (-2.75)
        const u = M.smooth(ramp(f, 924, 986));
        o.position.set(-2.05 - 0.70 * u, 1.06 + 0.04 * Math.sin(u * Math.PI), -2.32);
        o.rotation.set(-0.15, 0.15, -0.10 + 0.20 * u);
      } else {
        o.visible = false;
      }
    },
  },

  // 4. Small 3D Yellow Ribbon Prop held by Mika right as she ties it onto Miko's bare helmet (f 2000-2058)!
  ribbonTie: {
    make: ({ THREE, toon }) => {
      const g = new THREE.Group();
      const m = toon({ color: '#f5cf54' });
      const bow = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.045, 0.03), m);
      const t1 = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.12, 0.02), m); t1.position.set(-0.02, -0.06, 0); t1.rotation.z = 0.25;
      const t2 = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.12, 0.02), m); t2.position.set(0.02, -0.06, 0); t2.rotation.z = -0.25;
      g.add(bow, t1, t2);
      return g;
    },
    at: (o, f) => {
      const s = shotAt(f);
      if (s.id === 'flashback' && f >= 1995 && f < 2058) {
        o.visible = true;
        const u = M.smooth(ramp(f, 1995, 2055));
        // Moves from Mika's hand (-1.05) cleanly to Miko's helmet strap (-1.34, 1.24)
        o.position.set(-1.05 - 0.29 * u, 1.04 + 0.20 * u, -2.68);
        o.rotation.set(0, 0.2, 0.15 * Math.sin(f * 0.2));
      } else {
        o.visible = false;
      }
    },
  },

  // 5. Wedding Reception Table with White Tablecloth
  table: {
    make: ({ THREE, kit, toon }) => {
      const g = new THREE.Group();
      const top = new THREE.Mesh(kit.tbox(1.30, 0.08, 0.70, 1), toon({ color: '#faf6ee' }));
      top.position.y = 0.74; top.castShadow = top.receiveShadow = true; g.add(top);
      const cloth = new THREE.Mesh(kit.tbox(1.25, 0.44, 0.66, 1), toon({ color: '#f3ede2' }));
      cloth.position.y = 0.50; cloth.castShadow = cloth.receiveShadow = true; g.add(cloth);
      const goldBand = new THREE.Mesh(new THREE.BoxGeometry(1.27, 0.05, 0.68), toon({ color: '#e6c068' }));
      goldBand.position.y = 0.68; g.add(goldBand);
      for (const [lx, lz] of [[-0.54, -0.25], [0.54, -0.25], [-0.54, 0.25], [0.54, 0.25]]) {
        const leg = new THREE.Mesh(kit.tbox(0.06, 0.72, 0.06, 1), kit.mat.planks());
        leg.position.set(lx, 0.36, lz); g.add(leg);
      }
      return g;
    },
    at: (o, f) => {
      const s = shotAt(f);
      o.visible = (s.id === 'reception' || s.id === 'present_leave' || s.id === 'receipt_reveal');
      o.position.set(-2.55, 0, -2.65);
      o.rotation.set(0, 0.08, 0);
    },
  },

  // 6. Ube-Mango Cake Slice on Plate (Flashback on Wooden Bench)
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

  // 7. TRUE 2-SIDED FLIPPING RECEIPT: Printed front -> flips 180° to BLANK BACK with natural ballpoint handwriting!
  receiptCard: {
    make: ({ THREE }) => {
      const g = new THREE.Group();
      // FRONT FACE: Printed delivery slip (visible before the flip!)
      const front = makeCanvasPlane(THREE, 0.56, 0.72, (ctx, W, H) => {
        ctx.fillStyle = '#f8f5ee'; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = '#362c28'; ctx.lineWidth = 8; ctx.strokeRect(10, 10, W - 20, H - 20);
        ctx.fillStyle = '#222'; ctx.font = 'bold 30px monospace'; ctx.textAlign = 'center';
        ctx.fillText('OFFICIAL DELIVERY SLIP', W / 2, 76);
        ctx.fillStyle = '#666'; ctx.font = '22px monospace';
        ctx.fillText('--------------------------------', W / 2, 114);
        ctx.textAlign = 'left'; ctx.fillStyle = '#2b2b2b'; ctx.font = '26px monospace';
        ctx.fillText('ITEM:  UBE-MANGO CAKE', 46, 178);
        ctx.fillText('QTY:   1 BOX (RUSH)', 46, 224);
        ctx.fillText('TIME:  4:00 PM', 46, 270);
        ctx.fillText('RIDER: MIKO', 46, 316);
        ctx.fillStyle = '#666'; ctx.fillText('--------------------------------', 46, 366);
        ctx.fillStyle = '#1b5e38'; ctx.font = 'bold 36px monospace'; ctx.textAlign = 'center';
        ctx.fillText('STATUS: PAID', W / 2, 434);
        // Fake barcode bars
        ctx.fillStyle = '#222';
        for (let i = 0; i < 34; i++) {
          const bw = (i * 7) % 3 === 0 ? 6 : 3;
          ctx.fillRect(76 + i * 10.5, 500, bw, 76);
        }
      });
      front.position.z = 0.003;
      g.add(front);

      // BACK FACE (rotated Y = PI): Blank unprinted paper back with organic handwritten ballpoint note!
      const back = makeCanvasPlane(THREE, 0.56, 0.72, (ctx, W, H) => {
        // Blank warm cream back of paper (slight paper grain, NO printed header!)
        ctx.fillStyle = '#fbf5e6'; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = '#3b302a'; ctx.lineWidth = 8; ctx.strokeRect(10, 10, W - 20, H - 20);
        // Faint paper fold crease across the middle
        ctx.strokeStyle = 'rgba(130, 112, 90, 0.18)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(16, H * 0.51); ctx.lineTo(W - 16, H * 0.49); ctx.stroke();

        // Natural handwritten blue-black ballpoint pen style (tilted slightly, organic line rhythm)
        ctx.save();
        ctx.translate(W / 2, H / 2);
        ctx.rotate(-0.025);
        ctx.translate(-W / 2, -H / 2);
        ctx.fillStyle = '#1b2c5c';
        ctx.textAlign = 'center';
        ctx.font = 'italic 44px "Comic Sans MS", "Segoe Script", "Brush Script MT", cursive';
        ctx.fillText('Bayad na ang', W / 2 - 6, 195);
        ctx.fillText('delivery.', W / 2 + 8, 254);

        ctx.fillText('Maging masaya ka...', W / 2 - 4, 368);
        ctx.fillText('gaya ng dasal ko', W / 2 + 4, 432);
        ctx.fillText('gabi-gabi.', W / 2 - 8, 492);

        // Soft handwritten underline + signature
        ctx.strokeStyle = '#1b2c5c'; ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(W / 2 - 110, 506);
        ctx.quadraticCurveTo(W / 2, 514, W / 2 + 95, 502);
        ctx.stroke();

        ctx.font = 'italic 36px "Comic Sans MS", "Segoe Script", cursive';
        ctx.textAlign = 'right';
        ctx.fillText('- Miko', W - 54, H - 62);
        ctx.restore();
      });
      back.position.z = -0.003;
      back.rotation.y = Math.PI;
      g.add(back);
      return g;
    },
    at: (o, f) => {
      const s = shotAt(f);
      if (s.id === 'receipt_reveal' && f >= 2860 && f <= 3315) {
        o.visible = true;
        const lift = M.smooth(ramp(f, 2860, 2890));
        // Smooth 180° flip right as narration says "binaliktad ni Mika ang papel" (f 2888 -> f 2948)!
        const flip = M.smooth(ramp(f, 2888, 2948));
        o.position.set(-2.35, 1.02 + 0.16 * lift, -1.92);
        o.rotation.set(-0.06, Math.PI * flip, 0.025 * Math.sin(f * 0.04));
      } else {
        o.visible = false;
      }
    },
  },

  // 8a. Opening Booking Smartphone (f 285-440: Kabilang Barangay — no spoiler!)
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
        ctx.fillStyle = '#2b7a56'; ctx.font = 'bold 26px sans-serif';
        ctx.fillText('4:00 PM  •  HANDLE CAREFULLY', W / 2, 415);
        ctx.fillStyle = '#f2c14e'; ctx.fillRect(60, 540, W - 120, 74);
        ctx.fillStyle = '#1a1f28'; ctx.font = 'bold 34px sans-serif';
        ctx.fillText('ACCEPT', W / 2, 590);
      });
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

  // 8b. Part 2 Cliffhanger Glowing Smartphone (f 3610-3775: holds +2s so the twist lands!)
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
      });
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

// ---------------- Tightened 9:16 Focus Camera (Zero Edge Cropping + Dynamic Push-Ins!) ----------------
export const FOCUS = focusCam([
  // Scene 1: hook_road (Dynamic push-in on Miko -> cake -> empty-handed phone -> riding scooter through curves!)
  { f: 0,    at: [-0.95, 1.10, -0.35], size: 3.1, scene: 'hook_road', az: 10, el: 6 },
  { f: 98,   at: [-0.95, 1.24, -0.32], size: 2.2, say: 'handa' },
  { f: 235,  at: [-0.95, 0.98, -0.15], size: 2.0, say: 'cake' },
  { f: 355,  at: [-0.52, 1.24, 0.25],  size: 1.45, say: 'booking' },
  { f: 458,  at: [-0.55, 1.04, -0.45], size: 3.4, say: 'cake' },
  { f: 600,  at: (f) => { const r = rideState(f); return [r.x, 1.05, r.z]; }, size: 3.8, say: 'jacket' },
  { f: 742,  at: (f) => { const r = rideState(f); return [r.x, 1.02, r.z]; }, size: 3.2, say: 'icing' },

  // Scene 2: reception (Generous two-shot width 4.6 -> visible tip hand-off -> groom lip-sync -> Mika exits -> DEDICATED yellow ribbon close-up!)
  { f: 795,  at: [-2.65, 1.05, -2.55], size: 4.6, scene: 'reception', az: 6, el: 5 },
  { f: 980,  at: [-2.52, 1.08, -2.42], size: 3.2, say: 'tip' },
  { f: 1041, at: [-1.95, 1.24, -2.55], size: 2.5, say: 'boss' },
  { f: 1163, at: [-2.95, 1.24, -2.55], size: 2.4, say: 'ngumiti' },
  { f: 1268, at: [-2.40, 1.12, -2.75], size: 3.6, say: 'Mika' },
  { f: 1390, at: [-2.65, 1.14, -2.65], size: 3.5, say: 'jacket' },
  { f: 1515, at: [-2.88, 1.40, -2.52], size: 1.38, say: 'laso' }, // Dedicated close-up of yellow ribbon on helmet!

  // Scene 3: flashback (Wider bench two-shot 4.1 -> cake slice -> bare helmet + Mika tying ribbon -> Mika lip-sync -> Miko laugh)
  { f: 1650, at: [-1.18, 0.96, -2.84], size: 4.1, scene: 'flashback', az: -5, el: 5 },
  { f: 1815, at: [-1.18, 0.78, -2.88], size: 2.6, say: 'slice' },
  { f: 2036, at: [-1.32, 1.14, -2.78], size: 2.3, say: 'laso' },
  { f: 2185, at: [-0.90, 1.08, -2.82], size: 2.35, say: 'kasal' },
  { f: 2301, at: [-1.42, 1.08, -2.82], size: 2.4, say: 'tumawa' },

  // Scene 4: present_leave (Generous table two-shot -> sets cake down -> walks away)
  { f: 2471, at: [-2.62, 1.04, -2.60], size: 4.2, scene: 'present_leave', az: 4, el: 5 },
  { f: 2584, at: [-2.68, 0.96, -2.58], size: 2.6, say: 'kahon' },
  { f: 2764, at: [-3.55, 1.04, -2.35], size: 4.2, say: 'motor' },

  // Scene 5: receipt_reveal (Mika at table -> flips receipt 180° -> close-up handwritten back -> slow push-in on Mika's face)
  { f: 2835, at: [-2.50, 1.08, -2.55], size: 3.2, scene: 'receipt_reveal', az: 2, el: 4 },
  { f: 2990, at: [-2.35, 1.18, -1.92], size: 1.30, say: 'likod' },
  { f: 3314, at: [-2.55, 1.24, -2.55], size: 2.4, say: 'minsan' },
  { f: 3510, at: [-2.55, 1.28, -2.55], size: 1.9, say: 'masaya' }, // Slow push-in breaks up static hold at 1:50-1:57!

  // Scene 6: part2_hook (Night kanto -> dramatic slow hold on MIKA booking for +2s!)
  { f: 3555, at: [-0.35, 1.08, -0.45], size: 3.5, scene: 'part2_hook', az: 8, el: 5 },
  { f: 3700, at: [-0.22, 1.24, 0.22],  size: 1.25, say: 'booking' },
  { f: 3770, at: [-0.22, 1.24, 0.22],  size: 1.12 }, // Gentle breathing push-in during +2s cliffhanger hold!
], { total: TOTAL });

export const camAt = FOCUS.cam3d;
export const dofAt = (f) => {
  const base = FOCUS.dof(f);
  // Subtle dreamy edge blur during flashback for instant visual differentiation
  if (shotAt(f).id === 'flashback') return { ...base, cinf: Math.max(base.cinf || 6, 10) };
  return base;
};

// ---------------- Real Recorded Sound Effects ----------------
export const EVENTS = [
  { f: 0,    sound: 'wind',           kind: 'bed', end: 1649, gain: 0.20, what: 'afternoon breeze' },
  { f: 1650, sound: 'chirping_birds', kind: 'bed', end: 2470, gain: 0.22, what: 'nostalgic afternoon birds' },
  { f: 2835, sound: 'crickets',       kind: 'bed', end: 3775, gain: 0.25, what: 'quiet night crickets' },
  ...stepFrames(WALK_MIKO_LOAD).map((f, i) => ({ f, sound: 'footsteps', nth: i % 3, dur: 0.28, gain: 0.42, what: 'Miko carries cake to scooter' })),
  ...stepFrames(WALK_MIKO_GATE).map((f, i) => ({ f, sound: 'footsteps', nth: i % 3, dur: 0.28, gain: 0.42, what: 'Miko walks to gate' })),
  ...stepFrames(WALK_MIKA_DOOR).map((f, i) => ({ f, sound: 'footsteps', nth: i % 3, dur: 0.25, gain: 0.38, what: 'Mika steps out' })),
  ...stepFrames(WALK_MIKO_EXIT).map((f, i) => ({ f, sound: 'footsteps', nth: i % 3, dur: 0.28, gain: 0.45, what: 'Miko walks away' })),
  ...stepFrames(WALK_MIKA_TABLE).map((f, i) => ({ f, sound: 'footsteps', nth: i % 3, dur: 0.25, gain: 0.36, what: 'Mika steps to table' })),
  { f: 570,  sound: 'engine', nth: 0, dur: 6.5, gain: 0.34, what: 'scooter riding smoothly through curves' },
  { f: 1244, sound: 'door_wood_creaks', nth: 0, dur: 1.1, gain: 0.52, what: 'bahay door opens' },
  { f: 2800, sound: 'engine', nth: 1, dur: 1.4, gain: 0.32, what: 'Miko rides away' },
];

// ---------------- Actors ----------------
export const actorsAt = (f, T) => {
  const s = shotAt(f);
  const make = (who, x, y, z, pose, fl, { seed = 3, scale = 1, grips = null, lipKey = null, lightDir = null } = {}) => {
    const o = T.withFace({ f, seed, pose, ...(lightDir ? { lightDir } : {}) }, fl);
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
      { f: 285, mix: { neutral: 0.6, tired: 0.3 } },
      { f: 440, mix: { determined: 0.55, sadness: 0.20 } },
    ], { seed: 3 })(f);

    if (f < 285) {
      // Cold open flash-forward: holding cake box
      const pose = T.pose('stand', { f, yaw: 14 * Math.sin(f * 0.015), L: 'carry', R: 'carry' });
      return [make('kuyaMiko', -0.95, 0, -0.35, pose, mikoFl, { seed: 3, grips: { L: ['cakeBox', 'L'], R: ['cakeBox', 'R'] } })];
    }
    if (f < 440) {
      // Booking arrives: EMPTY-HANDED checking his phone!
      const pose = T.pose('stand', { f, yaw: 20, L: 'hip', R: 'reach' });
      return [make('kuyaMiko', -0.95, 0, -0.35, pose, mikoFl, { seed: 3 })];
    }
    if (f < 566) {
      // Carrying cake box to scooter
      const w = T.walkPath(f, WALK_MIKO_LOAD);
      return [make('kuyaMiko', w.x, w.y, w.z, { ...w.pose, chestPitch: -5 }, mikoFl, { seed: 3, grips: { L: ['cakeBox', 'L'], R: ['cakeBox', 'R'] } })];
    }
    // ACTUALLY RIDING THE SCOOTER through gentle curves!
    const r = rideState(f);
    const yawDeg = 72 + (r.heading * 180 / Math.PI) * 0.6;
    const pose = T.pose('sit', { f, seatY: 0.72, yaw: yawDeg, chestPitch: 12 });
    return [make('kuyaMiko', r.x - 0.06, 0, r.z, pose, mikoFl, { seed: 3, grips: { L: ['scooter', 'HL'], R: ['scooter', 'HR'] } })];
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
    if (f < 865) {
      const w = T.walkPath(f, WALK_MIKO_GATE);
      out.push(make('kuyaMiko', w.x, w.y, w.z, { ...w.pose, chestPitch: -5 }, mikoFl, { seed: 3, grips: { L: ['cakeBox', 'L'], R: ['cakeBox', 'R'] } }));
    } else {
      const nod = f >= 1195 && f <= 1230 ? Math.sin(ramp(f, 1195, 1230) * Math.PI) * 10 : 0;
      const takingTip = f >= 945 && f <= 1012;
      const yaw = f >= 1435 ? -26 : 24;
      const pose = T.pose('stand', { f, yaw, headPitch: nod, L: 'carry', R: takingTip ? 'reach' : 'carry' });
      const grips = takingTip ? { L: ['cakeBox', 'L'] } : { L: ['cakeBox', 'L'], R: ['cakeBox', 'R'] };
      out.push(make('kuyaMiko', -2.95, 0, -2.55, pose, mikoFl, { seed: 3, grips }));
    }

    const groomPose = T.pose('stand', {
      f, yaw: -32,
      L: f >= 915 && f <= 1005 ? 'reach' : 'hip',
      R: f >= 1019 && f <= 1118 ? 'wave' : 'hang',
      wv: f * 0.12,
    });
    out.push(make('binataGroom', -1.88, 0, -2.55, groomPose, groomFl, { seed: 9, lipKey: 'binata' }));

    if (f >= 1244) {
      if (f < 1335) {
        const w = T.walkPath(f, WALK_MIKA_DOOR);
        out.push(make('ateMikaBride', w.x, w.y, w.z, w.pose, mikaFl, { seed: 4 }));
      } else {
        const pose = T.pose('stand', { f, yaw: -34, L: 'cheek', R: 'hang' });
        out.push(make('ateMikaBride', -2.35, 0, -2.85, pose, mikaFl, { seed: 4 }));
      }
    }
    return out;
  }

  // 3. SEPIA ORIGIN FLASHBACK (f 1650-2470) — BARE HELMET until Mika ties the yellow ribbon at f 2058!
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

    const mikoKey = f < 2058 ? 'kuyaMikoBare' : 'kuyaMiko'; // Bare helmet BEFORE she ties it!
    const mikoPose = T.pose('sit', { f, seatY: 0.44, yaw: 24, L: 'lap', R: f >= 2300 ? 'wave' : 'lap', wv: f * 0.14 });
    const mikaPose = T.pose('sit', {
      f, seatY: 0.44, yaw: -24,
      L: f >= 1995 && f <= 2075 ? 'reach' : 'lap',
      R: f >= 2180 && f <= 2262 ? 'cheek' : 'lap',
    });
    return [
      make(mikoKey,   -1.50, 0, -2.84, mikoPose, mikoFl, { seed: 3 }),
      make('ateMika', -0.86, 0, -2.84, mikaPose, mikaFl, { seed: 4, lipKey: 'ateMika' }),
    ];
  }

  // Warm porch light direction for dusk/night scenes so characters stay warmly lit & green jacket stays green!
  const porchLight = [0.25, 0.72, 0.65];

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
      const pose = T.pose('bend', { f, amount: 0.22 * M.smooth(ramp(f, 2543, 2605)), yaw: 26 });
      out.push(make('kuyaMiko', -2.95, 0, -2.55, pose, mikoFl, { seed: 3, lightDir: porchLight, grips: { L: ['cakeBox', 'L'], R: ['cakeBox', 'R'] } }));
    } else if (f < 2712) {
      const pose = T.pose('stand', { f, yaw: 26, L: 'hang', R: 'reach' });
      out.push(make('kuyaMiko', -2.95, 0, -2.55, pose, mikoFl, { seed: 3, lightDir: porchLight }));
    } else {
      const w = T.walkPath(f, WALK_MIKO_EXIT);
      out.push(make('kuyaMiko', w.x, w.y, w.z, w.pose, mikoFl, { seed: 3, lightDir: porchLight }));
    }
    const mikaPose = T.pose('stand', { f, yaw: -28, L: 'hang', R: f >= 2635 ? 'reach' : 'cheek' });
    out.push(make('ateMikaBride', -2.35, 0, -2.85, mikaPose, mikaFl, { seed: 4, lightDir: porchLight }));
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
    if (f < 2884) {
      const w = T.walkPath(f, WALK_MIKA_TABLE);
      return [make('ateMikaBride', w.x, w.y, w.z, w.pose, mikaFl, { seed: 4, lightDir: porchLight })];
    }
    const pose = T.pose('stand', { f, yaw: -8, L: 'cheek', R: 'hang' });
    return [make('ateMikaBride', -2.55, 0, -2.55, pose, mikaFl, { seed: 4, lightDir: porchLight })];
  }

  // 6. PART 2 CLIFFHANGER HOOK (f 3555-3775 — +2s hold with warm streetlamp light!)
  const mikoFl = T.faceTrack([
    { f: 3555, mix: { neutral: 0.7, tired: 0.25 } },
    { f: 3650, mix: { surprise: 0.55, tender: 0.45 } },
  ], { seed: 3 })(f);
  const mikoPose = T.pose('stand', { f, yaw: 14, L: 'hip', R: 'reach' });
  return [make('kuyaMiko', -0.45, 0, -0.45, mikoPose, mikoFl, { seed: 3, lightDir: porchLight })];
};

export const fxAt = () => [];
