// Canvas2D painted textures (our own). All deterministic.
import * as THREE from './lib/three.module.js';

export const rng = (seed) => { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
export const tex = (c, rx = 1, ry = 1) => {
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
};
const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;
const speckle = (g, w, h, r, n, cols, rad = [1, 3]) => { for (let i = 0; i < n; i++) { g.fillStyle = cols[(r() * cols.length) | 0]; g.beginPath(); g.ellipse(r() * w, r() * h, rad[0] + r() * rad[1], rad[0] + r() * rad[1] * 0.7, r() * 3, 0, 7); g.fill(); } };

export function planks(seed = 1, rot = 0) {
  const [c, g] = cv(512, 512), r = rng(seed), n = 8, w = 512 / n;
  for (let i = 0; i < n; i++) {
    const L = 52 + r() * 10, H = 30 + r() * 6;
    g.fillStyle = hsl(H, 42, L); g.fillRect(i * w, 0, w, 512);
    for (let k = 0; k < 14; k++) { g.strokeStyle = hsl(H - 4, 40, L - 10 - r() * 8, 0.5); g.lineWidth = 1 + r() * 2; g.beginPath(); const x = i * w + 4 + r() * (w - 8); g.moveTo(x, 0); g.bezierCurveTo(x + r() * 6 - 3, 170, x + r() * 6 - 3, 340, x + r() * 4 - 2, 512); g.stroke(); }
    const cut = r() * 512; g.fillStyle = 'rgba(40,24,14,.9)'; g.fillRect(i * w, cut, w, 4);
    for (const y of [cut - 18, cut + 18]) { g.fillStyle = '#2b2620'; g.beginPath(); g.arc(i * w + w * 0.3, y, 2.6, 0, 7); g.arc(i * w + w * 0.7, y, 2.6, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(30,18,10,.95)'; g.fillRect(i * w, 0, 3, 512);
    if (r() < 0.5) { g.fillStyle = hsl(H, 40, L - 16, .8); g.beginPath(); g.ellipse(i * w + w / 2, r() * 512, 5, 9, 0, 0, 7); g.fill(); }
  }
  return c;
}
export function beam(seed = 2, base = [30, 40, 40]) {
  const [c, g] = cv(256, 512), r = rng(seed);
  g.fillStyle = hsl(base[0], base[1], base[2]); g.fillRect(0, 0, 256, 512);
  for (let k = 0; k < 40; k++) { g.strokeStyle = hsl(base[0] - 3, base[1], base[2] - 8 - r() * 10, .45); g.lineWidth = 1 + r() * 3; g.beginPath(); const x = r() * 256; g.moveTo(x, 0); g.bezierCurveTo(x + 8, 170, x - 8, 340, x + r() * 10 - 5, 512); g.stroke(); }
  return c;
}
/** rotting pile: wet dark lower part, moss, rot holes, pale fungus streaks */
export function rotten(seed = 3) {
  const [c, g] = cv(256, 1024), r = rng(seed);
  const gr = g.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, '#6b4a2e'); gr.addColorStop(0.45, '#4f3722'); gr.addColorStop(0.8, '#33281c'); gr.addColorStop(1, '#22231a');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 1024);
  for (let k = 0; k < 50; k++) { g.strokeStyle = `rgba(20,12,6,${.3 + r() * .4})`; g.lineWidth = 1 + r() * 3; g.beginPath(); const x = r() * 256; g.moveTo(x, 0); g.bezierCurveTo(x + 10, 300, x - 10, 700, x + r() * 10 - 5, 1024); g.stroke(); }
  // moss bands near the water line and patches
  for (let i = 0; i < 260; i++) { const y = 650 + Math.pow(r(), 0.6) * 374; g.fillStyle = hsl(85 + r() * 25, 45, 26 + r() * 14, .85); g.beginPath(); g.ellipse(r() * 256, y, 4 + r() * 12, 3 + r() * 6, 0, 0, 7); g.fill(); }
  for (let i = 0; i < 70; i++) { g.fillStyle = hsl(95, 40, 30 + r() * 10, .8); g.beginPath(); g.ellipse(r() * 256, r() * 650, 3 + r() * 8, 2 + r() * 5, 0, 0, 7); g.fill(); }
  // rot holes with cracks
  for (let i = 0; i < 9; i++) {
    const x = r() * 256, y = 200 + r() * 760, w = 10 + r() * 26, h = 18 + r() * 50;
    g.fillStyle = '#120c08'; g.beginPath(); g.ellipse(x, y, w, h, 0, 0, 7); g.fill();
    g.strokeStyle = '#8a6a48'; g.lineWidth = 3; g.beginPath(); g.ellipse(x - 2, y - 2, w, h, 0, 3.6, 5.6); g.stroke();
    g.strokeStyle = '#120c08'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, y - h); g.lineTo(x + 6, y - h - 40 - r() * 60); g.moveTo(x, y + h); g.lineTo(x - 5, y + h + 30 + r() * 50); g.stroke();
  }
  // pale fungus spots
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(226,214,180,${.5 + r() * .4})`; g.beginPath(); g.ellipse(r() * 256, 150 + r() * 700, 2 + r() * 4, 2 + r() * 3, 0, 0, 7); g.fill(); }
  return c;
}
export function stone(seed = 4, hue = 36, sat = 14, lig = 66, bw = 128, bh = 64) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = '#4a4238'; g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 512 / bh; row++) for (let col = -1; col < 512 / bw + 1; col++) {
    const x = col * bw + (row % 2) * bw / 2, y = row * bh, L = lig - 6 + r() * 12;
    g.fillStyle = hsl(hue + r() * 8 - 4, sat, L); g.beginPath(); g.roundRect(x + 3, y + 3, bw - 6, bh - 6, 6); g.fill();
    g.fillStyle = hsl(hue, sat, L + 7, .6); g.fillRect(x + 6, y + 5, bw - 14, 5);
    g.fillStyle = hsl(hue, sat, L - 12, .5); g.fillRect(x + 6, y + bh - 10, bw - 12, 5);
    speckle(g, 0, 0, r, 0, ['#000']);
    for (let k = 0; k < 6; k++) { g.fillStyle = hsl(hue, sat, L - 8 - r() * 8, .6); g.beginPath(); g.ellipse(x + r() * bw, y + r() * bh, 2 + r() * 5, 1 + r() * 3, 0, 0, 7); g.fill(); }
  }
  return c;
}
export function mossy(c0, seed = 5, amt = 1) {
  const [c, g] = cv(c0.width, c0.height), r = rng(seed); g.drawImage(c0, 0, 0);
  for (let i = 0; i < 500 * amt; i++) { const y = c.height * (0.4 + 0.6 * Math.pow(r(), 0.5)); g.fillStyle = hsl(90 + r() * 30, 40, 28 + r() * 16, .85); g.beginPath(); g.ellipse(r() * c.width, y, 4 + r() * 10, 3 + r() * 6, 0, 0, 7); g.fill(); }
  // ivy strands with leaves
  for (let s = 0; s < 8 * amt; s++) {
    let x = r() * c.width, y = c.height;
    for (let k = 0; k < 40; k++) { x += (r() - 0.5) * 18; y -= 8 + r() * 6; g.fillStyle = hsl(100 + r() * 20, 45, 30 + r() * 15); g.beginPath(); g.ellipse(x, y, 7, 5, r() * 3, 0, 7); g.fill(); g.strokeStyle = '#1d2b14'; g.lineWidth = 1.5; g.stroke(); }
  }
  return c;
}
export function grass(seed = 6) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = '#6fa04a'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 90; i++) { g.fillStyle = hsl(85 + r() * 20, 42, 38 + r() * 14, .5); g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + r() * 50, 12 + r() * 30, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 1400; i++) { const x = r() * 512, y = r() * 512; g.strokeStyle = hsl(80 + r() * 30, 45, 30 + r() * 25, .9); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + r() * 4 - 2, y - 5 - r() * 7); g.stroke(); }
  for (let i = 0; i < 30; i++) { g.fillStyle = ['#f3e27a', '#ffffff', '#e8a0c0'][i % 3]; g.beginPath(); g.arc(r() * 512, r() * 512, 2.5, 0, 7); g.fill(); }
  return c;
}
export function dirt(seed = 7) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = '#a88a62'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 300; i++) { g.fillStyle = hsl(30 + r() * 10, 25, 40 + r() * 25, .6); g.beginPath(); g.ellipse(r() * 512, r() * 512, 3 + r() * 14, 2 + r() * 8, r() * 3, 0, 7); g.fill(); }
  return c;
}
export function plaster(seed = 8, hue = 40) {
  const [c, g] = cv(256, 256), r = rng(seed);
  g.fillStyle = hsl(hue, 40, 86); g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 40; i++) { g.fillStyle = hsl(hue, 30, 76 + r() * 8, .5); g.beginPath(); g.ellipse(r() * 256, r() * 256, 10 + r() * 30, 6 + r() * 16, 0, 0, 7); g.fill(); }
  g.fillStyle = hsl(hue, 20, 60, .5); g.fillRect(0, 236, 256, 20);
  return c;
}
export function roof(seed = 9) {
  const [c, g] = cv(256, 256), r = rng(seed);
  g.fillStyle = '#7b2e1c'; g.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 8; row++) for (let col = 0; col < 8; col++) {
    const x = col * 32 + (row % 2) * 16, y = row * 32; g.fillStyle = hsl(12 + r() * 8, 58, 42 + r() * 10);
    g.beginPath(); g.ellipse(x + 16, y + 16, 14, 17, 0, 0, Math.PI); g.lineTo(x + 2, y); g.fill();
    g.fillStyle = 'rgba(255,220,180,.25)'; g.fillRect(x + 6, y + 2, 5, 22);
  }
  return c;
}
export function marble(seed = 10) {
  const [c, g] = cv(256, 512), r = rng(seed);
  g.fillStyle = '#efe7d6'; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(160,140,110,.25)'; g.fillRect(i * 32 + 2, 0, 6, 512); }
  for (let k = 0; k < 10; k++) { g.strokeStyle = 'rgba(150,140,130,.35)'; g.lineWidth = 1.5; g.beginPath(); let x = r() * 256, y = 0; g.moveTo(x, y); while (y < 512) { x += r() * 30 - 15; y += 20 + r() * 30; g.lineTo(x, y); } g.stroke(); }
  return c;
}
export function banner() {
  const [c, g] = cv(256, 512);
  g.fillStyle = '#b8282b'; g.fillRect(0, 0, 256, 512);
  g.fillStyle = '#8a1c22'; for (let i = 0; i < 5; i++) g.fillRect(20 + i * 50, 0, 12, 512);
  g.strokeStyle = '#e6b84a'; g.lineWidth = 12; g.strokeRect(14, 14, 228, 484);
  g.fillStyle = '#e6b84a'; g.font = 'bold 66px DejaVu Serif, serif'; g.textAlign = 'center'; g.fillText('SPQR', 128, 300);
  g.lineWidth = 9; g.beginPath(); g.arc(128, 180, 60, 0.4, Math.PI - 0.4, true); g.stroke();
  for (let i = 0; i < 9; i++) { const a = Math.PI + 0.35 + i * 0.3; g.beginPath(); g.ellipse(128 + Math.cos(a) * 60, 180 - Math.sin(a) * 60 * -1, 10, 5, a, 0, 7); g.fill(); }
  for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(i * 32, 512); g.lineTo(i * 32 + 16, 470); g.lineTo(i * 32 + 32, 512); g.fillStyle = '#000'; g.globalCompositeOperation = 'destination-out'; g.fill(); g.globalCompositeOperation = 'source-over'; }
  return c;
}
/** interior of the helmet, planar-mapped: rusty iron + the carved message */
export function helmetInside(reveal = 1) {
  const [c, g] = cv(1024, 1024), r = rng(77);
  const gr = g.createRadialGradient(512, 512, 40, 512, 512, 520); gr.addColorStop(0, '#6d675e'); gr.addColorStop(0.7, '#575148'); gr.addColorStop(1, '#3a352f');
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 220; i++) { g.fillStyle = hsl(22 + r() * 12, 55, 28 + r() * 16, .35 + r() * .4); g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 4 + r() * 26, 3 + r() * 14, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(30,26,22,${.2 + r() * .3})`; g.lineWidth = 1 + r() * 2; g.beginPath(); const x = r() * 1024, y = r() * 1024; g.moveTo(x, y); g.lineTo(x + r() * 60 - 30, y + r() * 60 - 30); g.stroke(); }
  const lines = ['THE BRIDGE', 'IS NOT', 'SAFE'], ys = [400, 530, 670], sz = [104, 112, 150];
  g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((t, li) => {
    g.font = `bold ${sz[li]}px DejaVu Serif, serif`;
    const w = g.measureText(t).width; let x = 512 - w / 2;
    for (const ch of t) {
      const cw = g.measureText(ch).width, a = (r() - 0.5) * 0.12, dy = (r() - 0.5) * 10;
      g.save(); g.translate(x + cw / 2, ys[li] + dy); g.rotate(a);
      g.fillStyle = '#d6cdbd'; g.fillText(ch, 3, 4);       // lit lower lip of the groove
      g.fillStyle = '#16120f'; g.fillText(ch, 0, 0);       // groove
      g.fillStyle = 'rgba(70,60,50,.9)'; g.fillText(ch, -2, -3);
      g.restore(); x += cw;
    }
  });
  // scratch-out flourish under the words
  g.strokeStyle = '#16120f'; g.lineWidth = 7; g.beginPath(); g.moveTo(330, 765); g.lineTo(700, 760); g.stroke();
  g.strokeStyle = '#cbbfa9'; g.lineWidth = 3; g.beginPath(); g.moveTo(332, 772); g.lineTo(702, 767); g.stroke();
  return c;
}
export function radial(col = '0,0,0', a = 0.55) {
  const [c, g] = cv(128, 128), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(0.55, `rgba(${col},${a * 0.6})`); gr.addColorStop(1, `rgba(${col},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return c;
}

// ================= Rich procedural Pinoy & natural world textures (zero flat untextured surfaces!) =================

/** Corrugated galvanized iron roof (yero) with ribbed ridges, lap seams, rivets, and natural rust patina. */
export function yero(seed = 21, rustAmt = 0.55, hue = 208) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = hsl(hue, 12, 58); g.fillRect(0, 0, 512, 512);
  const ribs = 16, rw = 512 / ribs;
  for (let i = 0; i < ribs; i++) {
    const x = i * rw;
    const gr = g.createLinearGradient(x, 0, x + rw, 0);
    gr.addColorStop(0, hsl(hue, 14, 42));
    gr.addColorStop(0.28, hsl(hue, 10, 76));
    gr.addColorStop(0.55, hsl(hue, 12, 60));
    gr.addColorStop(0.85, hsl(hue, 16, 36));
    gr.addColorStop(1, hsl(hue, 14, 42));
    g.fillStyle = gr; g.fillRect(x, 0, rw + 0.5, 512);
  }
  // Horizontal sheet overlap seams + nail/rivet heads
  for (const y of [170, 355]) {
    g.fillStyle = 'rgba(28,22,20,.65)'; g.fillRect(0, y, 512, 5);
    g.fillStyle = 'rgba(255,248,238,.35)'; g.fillRect(0, y + 5, 512, 2);
    for (let i = 0; i < ribs; i++) {
      g.fillStyle = '#382a24'; g.beginPath(); g.arc(i * rw + rw * 0.28, y - 8, 2.5, 0, 7); g.fill();
    }
  }
  // Warm rust blotches & vertical rain-runoff streaks
  for (let i = 0; i < Math.round(240 * rustAmt); i++) {
    const x = r() * 512, y = r() * 512;
    g.fillStyle = hsl(16 + r() * 14, 52 + r() * 22, 28 + r() * 20, 0.28 + r() * 0.42);
    g.beginPath(); g.ellipse(x, y, 4 + r() * 18, 8 + r() * 44, (r() - 0.5) * 0.25, 0, 7); g.fill();
  }
  return c;
}

/** Textured tree bark with deep vertical fissures, knots, sunlit ridges, and subtle moss patches. */
export function bark(seed = 22, hue = 27, lig = 32) {
  const [c, g] = cv(256, 512), r = rng(seed);
  g.fillStyle = hsl(hue, 34, lig); g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 65; i++) {
    const x = r() * 256, w = 2 + r() * 7;
    g.strokeStyle = hsl(hue - 4, 36, lig - 12 - r() * 8, 0.72); g.lineWidth = w;
    g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + (r() - 0.5) * 26, 170, x + (r() - 0.5) * 26, 340, x + (r() - 0.5) * 18, 512); g.stroke();
    g.strokeStyle = hsl(hue + 5, 32, lig + 11, 0.42); g.lineWidth = Math.max(1, w * 0.4);
    g.beginPath(); g.moveTo(x + w * 0.7, 0); g.bezierCurveTo(x + w * 0.7 + (r() - 0.5) * 22, 170, x + w * 0.7 + (r() - 0.5) * 22, 340, x + w * 0.7, 512); g.stroke();
  }
  // Horizontal palm/bark rings & knots
  for (let i = 0; i < 16; i++) {
    const y = i * 32 + r() * 10;
    g.strokeStyle = hsl(hue - 4, 32, lig - 10, 0.35); g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(128, y + (r() - 0.5) * 14, 256, y); g.stroke();
  }
  for (let i = 0; i < 45; i++) {
    g.fillStyle = hsl(92 + r() * 24, 38, 28 + r() * 12, 0.5);
    g.beginPath(); g.ellipse(r() * 256, 220 + r() * 292, 4 + r() * 10, 3 + r() * 6, r() * 3, 0, 7); g.fill();
  }
  return c;
}

/** Painted foliage leaf-cluster texture (layered sunlit & shaded hand-painted leaves — never flat green!). */
export function foliage(seed = 23, hue = 104, lig = 38) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = hsl(hue, 44, lig - 8); g.fillRect(0, 0, 512, 512);
  // Deep shadow leaf bed -> midtone leaves -> sunlit crown highlights
  const passes = [
    { n: 260, dl: -11, ds: 6, dh: -6, rx: [14, 24], ry: [8, 14], a: 0.9 },
    { n: 340, dl: 0,   ds: 4, dh: 0,  rx: [11, 20], ry: [6, 12], a: 0.9 },
    { n: 240, dl: 11,  ds: 8, dh: 8,  rx: [8, 15],  ry: [5, 9],  a: 0.85 },
    { n: 90,  dl: 20,  ds: 12, dh: 14, rx: [5, 10], ry: [3, 6],  a: 0.72 },
  ];
  for (const p of passes) {
    for (let i = 0; i < p.n; i++) {
      const x = r() * 512, y = r() * 512, a = r() * Math.PI * 2;
      const rx = p.rx[0] + r() * (p.rx[1] - p.rx[0]), ry = p.ry[0] + r() * (p.ry[1] - p.ry[0]);
      g.fillStyle = hsl(hue + p.dh + (r() - 0.5) * 14, 44 + p.ds, lig + p.dl + (r() - 0.5) * 6, p.a);
      g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, 7); g.fill();
      g.strokeStyle = hsl(hue - 8, 42, Math.max(12, lig - 18), 0.35); g.lineWidth = 1.2; g.stroke();
    }
  }
  return c;
}

/** Painted palm/coconut frond texture with central stem rib and angled feathered leaflets. */
export function palmFrond(seed = 24, hue = 102) {
  const [c, g] = cv(512, 256), r = rng(seed);
  g.fillStyle = hsl(hue, 48, 36); g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 48; i++) {
    const x = i * (512 / 48);
    for (const sd of [-1, 1]) {
      g.strokeStyle = hsl(hue + (r() - 0.5) * 12, 52, 32 + r() * 18); g.lineWidth = 6 + r() * 4;
      g.beginPath(); g.moveTo(x, 128); g.quadraticCurveTo(x + 14, 128 + sd * 62, x + 28, 128 + sd * 124); g.stroke();
      g.strokeStyle = hsl(hue + 10, 55, 52, 0.45); g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(x + 2, 128); g.quadraticCurveTo(x + 15, 128 + sd * 60, x + 26, 128 + sd * 116); g.stroke();
    }
  }
  // Central stem rib
  g.fillStyle = hsl(hue - 18, 44, 52); g.fillRect(0, 121, 512, 14);
  g.fillStyle = hsl(hue - 22, 40, 34); g.fillRect(0, 132, 512, 4);
  return c;
}

/** Woven sawali bamboo / nipa thatch texture for bahay kubo walls and roofs. */
export function nipa(seed = 25, woven = false) {
  const [c, g] = cv(512, 512), r = rng(seed);
  if (woven) {
    g.fillStyle = '#b9935c'; g.fillRect(0, 0, 512, 512);
    const step = 32;
    for (let y = 0; y < 512; y += step) for (let x = 0; x < 512; x += step) {
      const alt = ((x / step + y / step) | 0) % 2;
      const L = (alt ? 58 : 48) + (r() - 0.5) * 8;
      g.fillStyle = hsl(36 + (r() - 0.5) * 6, 42, L);
      g.fillRect(x + 2, y + 2, step - 4, step - 4);
      g.strokeStyle = 'rgba(54,34,16,.55)'; g.lineWidth = 2; g.strokeRect(x + 1, y + 1, step - 2, step - 2);
      g.strokeStyle = hsl(38, 45, L + 10, 0.4); g.lineWidth = 1.2;
      g.beginPath();
      if (alt) { g.moveTo(x + 4, y + step / 2); g.lineTo(x + step - 4, y + step / 2); }
      else { g.moveTo(x + step / 2, y + 4); g.lineTo(x + step / 2, y + step - 4); }
      g.stroke();
    }
    return c;
  }
  // Layered nipa thatch bundles
  g.fillStyle = '#8b6a3e'; g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 12; row++) {
    const y0 = row * (512 / 12);
    g.fillStyle = 'rgba(34,22,10,.45)'; g.fillRect(0, y0 + 36, 512, 8);
    for (let i = 0; i < 160; i++) {
      const x = r() * 512;
      g.strokeStyle = hsl(34 + r() * 10, 38 + r() * 14, 34 + r() * 24);
      g.lineWidth = 1.5 + r() * 2.5;
      g.beginPath(); g.moveTo(x, y0 - 4); g.lineTo(x + (r() - 0.5) * 10, y0 + 44 + r() * 8); g.stroke();
    }
  }
  return c;
}

/** Weathered barrio / city asphalt road with aggregate grain, hairline cracks, dusty curbs, and yellow center dashes. */
export function asphalt(seed = 26, centerLine = true) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = '#4e4d52'; g.fillRect(0, 0, 512, 512);
  // Subtle wheel-track wear & dusty edges
  const ed = g.createLinearGradient(0, 0, 512, 0);
  ed.addColorStop(0, 'rgba(164,138,100,.42)'); ed.addColorStop(0.14, 'rgba(0,0,0,0)');
  ed.addColorStop(0.86, 'rgba(0,0,0,0)'); ed.addColorStop(1, 'rgba(164,138,100,.42)');
  g.fillStyle = ed; g.fillRect(0, 0, 512, 512);
  speckle(g, 512, 512, r, 1600, ['rgba(255,250,240,.14)', 'rgba(20,18,24,.24)', 'rgba(130,126,134,.18)'], [0.8, 2.2]);
  // Tar cracks
  for (let k = 0; k < 7; k++) {
    g.strokeStyle = 'rgba(22,20,26,.55)'; g.lineWidth = 1.6;
    let x = r() * 512, y = r() * 512; g.beginPath(); g.moveTo(x, y);
    for (let s = 0; s < 8; s++) { x += (r() - 0.5) * 44; y += (r() - 0.5) * 44; g.lineTo(x, y); }
    g.stroke();
  }
  if (centerLine) {
    g.fillStyle = 'rgba(235,196,74,.82)';
    for (let y = 24; y < 512; y += 128) g.fillRect(248, y, 16, 72);
    // Faint weathered edge lines
    g.fillStyle = 'rgba(240,236,228,.45)'; g.fillRect(46, 0, 8, 512); g.fillRect(458, 0, 8, 512);
  }
  return c;
}

/** Weathered Pinoy concrete / hollow-block stucco wall with eave water stains, subtle patches, and base grime. */
export function concrete(seed = 27, hue = 42, sat = 28, lig = 82) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = hsl(hue, sat, lig); g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 80; i++) {
    g.fillStyle = hsl(hue + (r() - 0.5) * 8, sat * 0.9, lig - 10 + r() * 14, 0.35);
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 12 + r() * 48, 8 + r() * 32, r() * 3, 0, 7); g.fill();
  }
  // Rain drip stains from top + earthy splash near bottom
  for (let i = 0; i < 28; i++) {
    const x = r() * 512, h = 40 + r() * 180;
    const gr = g.createLinearGradient(x, 0, x, h);
    gr.addColorStop(0, 'rgba(62,52,44,.28)'); gr.addColorStop(1, 'rgba(62,52,44,0)');
    g.fillStyle = gr; g.fillRect(x, 0, 3 + r() * 8, h);
  }
  const bot = g.createLinearGradient(0, 410, 0, 512);
  bot.addColorStop(0, 'rgba(72,58,42,0)'); bot.addColorStop(1, 'rgba(72,58,42,.38)');
  g.fillStyle = bot; g.fillRect(0, 410, 512, 102);
  speckle(g, 512, 512, r, 600, ['rgba(40,32,26,.12)', 'rgba(255,252,245,.16)'], [0.8, 2]);
  return c;
}

/** Paneled wooden door with grain, recessed moldings, and brass knob detail. */
export function woodDoor(seed = 28, hue = 25, lig = 36) {
  const [c, g] = cv(256, 512), r = rng(seed);
  g.fillStyle = hsl(hue, 44, lig); g.fillRect(0, 0, 256, 512);
  for (let k = 0; k < 55; k++) {
    g.strokeStyle = hsl(hue - 3, 42, lig - 8 - r() * 8, 0.45); g.lineWidth = 1.2 + r() * 2;
    const x = r() * 256; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 6, 170, x - 6, 340, x, 512); g.stroke();
  }
  // Recessed panels (2 upper, 2 lower)
  const panels = [[28, 34, 88, 190], [140, 34, 88, 190], [28, 260, 88, 210], [140, 260, 88, 210]];
  for (const [x, y, w, h] of panels) {
    g.fillStyle = hsl(hue, 42, lig - 7); g.fillRect(x, y, w, h);
    g.strokeStyle = hsl(hue, 40, lig - 15); g.lineWidth = 4; g.strokeRect(x, y, w, h);
    g.strokeStyle = hsl(hue + 4, 42, lig + 10, 0.55); g.lineWidth = 2; g.strokeRect(x + 4, y + 4, w - 8, h - 8);
  }
  g.strokeStyle = '#241714'; g.lineWidth = 6; g.strokeRect(3, 3, 250, 506);
  return c;
}

/** Traditional Pinoy capiz shell lattice window (wood mullions + translucent or warm-lit pearl panes). */
export function capizWindow(seed = 29, warmGlow = 0) {
  const [c, g] = cv(256, 256), r = rng(seed);
  g.fillStyle = '#4a311e'; g.fillRect(0, 0, 256, 256);
  const n = 4, cell = 232 / n;
  for (let row = 0; row < n; row++) for (let col = 0; col < n; col++) {
    const x = 12 + col * cell, y = 12 + row * cell;
    const base = warmGlow > 0.3
      ? hsl(40 + r() * 8, 82, 68 + r() * 14)
      : hsl(205 + r() * 14, 18, 76 + r() * 10);
    g.fillStyle = base; g.fillRect(x + 4, y + 4, cell - 8, cell - 8);
    // Pearlescent diagonal sheen
    const gr = g.createLinearGradient(x, y, x + cell, y + cell);
    gr.addColorStop(0, 'rgba(255,255,248,.42)'); gr.addColorStop(0.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(80,68,54,.18)');
    g.fillStyle = gr; g.fillRect(x + 4, y + 4, cell - 8, cell - 8);
  }
  g.strokeStyle = '#362112'; g.lineWidth = 10; g.strokeRect(5, 5, 246, 246);
  return c;
}

/** Painted/brushed metal texture (jeepney body, iron railings, lamp posts, chrome trim). */
export function metal(seed = 30, col = '#5a6270', rust = 0.2) {
  const [c, g] = cv(256, 256), r = rng(seed);
  g.fillStyle = col; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 90; i++) {
    const y = r() * 256;
    g.strokeStyle = i % 2 ? 'rgba(255,255,255,.11)' : 'rgba(18,16,24,.14)';
    g.lineWidth = 1 + r() * 2;
    g.beginPath(); g.moveTo(0, y); g.lineTo(256, y + (r() - 0.5) * 6); g.stroke();
  }
  if (rust > 0) for (let i = 0; i < 36 * rust; i++) {
    g.fillStyle = hsl(18 + r() * 12, 55, 32 + r() * 14, 0.35);
    g.beginPath(); g.ellipse(r() * 256, r() * 256, 3 + r() * 12, 2 + r() * 8, r() * 3, 0, 7); g.fill();
  }
  // Rivets along seams
  for (let x = 16; x < 256; x += 32) { g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.arc(x, 14, 2.2, 0, 7); g.fill(); }
  return c;
}

/** Woven cloth / curtain / sampayan laundry / tarpaulin texture. */
export function fabric(seed = 31, col = '#d9577a', stripe = null) {
  const [c, g] = cv(256, 256), r = rng(seed);
  g.fillStyle = col; g.fillRect(0, 0, 256, 256);
  if (stripe) {
    g.fillStyle = stripe;
    for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 12, 256);
  }
  // Subtle woven linen grain + soft vertical drape folds
  for (let i = 0; i < 256; i += 6) {
    g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(i, 0, 2, 256);
    g.fillStyle = 'rgba(30,16,42,.05)'; g.fillRect(0, i, 256, 2);
  }
  for (let i = 0; i < 5; i++) {
    const x = i * 52 + 12, gr = g.createLinearGradient(x, 0, x + 36, 0);
    gr.addColorStop(0, 'rgba(30,16,42,.18)'); gr.addColorStop(0.5, 'rgba(255,250,240,.12)'); gr.addColorStop(1, 'rgba(30,16,42,.18)');
    g.fillStyle = gr; g.fillRect(x, 0, 36, 256);
  }
  return c;
}

/** Textured rolling hillside / distant mountain ridge with painted foliage bands, rock striations, and atmospheric depth. */
export function terrainHill(seed = 32, hue = 104, sat = 36, lig = 44) {
  const [c, g] = cv(512, 512), r = rng(seed);
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, hsl(hue + 6, sat * 0.85, lig + 12));
  gr.addColorStop(0.55, hsl(hue, sat, lig));
  gr.addColorStop(1, hsl(hue - 8, sat * 1.1, lig - 10));
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  // Painted ridge bands & forest stippling
  for (let i = 0; i < 140; i++) {
    const y = r() * 512;
    g.fillStyle = hsl(hue + (r() - 0.5) * 16, sat + (r() - 0.5) * 10, lig - 10 + r() * 20, 0.42);
    g.beginPath(); g.ellipse(r() * 512, y, 22 + r() * 70, 6 + r() * 18, (r() - 0.5) * 0.35, 0, 7); g.fill();
  }
  for (let i = 0; i < 420; i++) {
    g.fillStyle = hsl(hue - 4 + r() * 16, sat + 8, lig - 12 + r() * 16, 0.55);
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 3 + r() * 8, 2 + r() * 5, 0, 0, 7); g.fill();
  }
  return c;
}

/** Golden-green Pinoy rice paddies (bukid ng palay) texture for rural horizons. */
export function riceField(seed = 33) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = '#89b048'; g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 6; row++) {
    const y = row * (512 / 6);
    g.fillStyle = hsl(72 + r() * 22, 48, 44 + r() * 12); g.fillRect(0, y, 512, 512 / 6 - 6);
    g.fillStyle = '#756444'; g.fillRect(0, y + 512 / 6 - 6, 512, 6); // pilapil bund
    for (let i = 0; i < 240; i++) {
      const x = r() * 512, sy = y + r() * (512 / 6 - 10);
      g.strokeStyle = hsl(58 + r() * 30, 55, 36 + r() * 24, 0.85); g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(x, sy); g.lineTo(x + (r() - 0.5) * 5, sy - 7 - r() * 8); g.stroke();
    }
  }
  return c;
}

/** Hand-painted diegetic Pinoy signboard (e.g., "SARI-SARI", "BARANGAY", route board). Guaranteed readable, never mirrored. */
export function signboard(text = 'SARI-SARI', bg = '#f2c14e', fg = '#2a1820', border = '#b8322f') {
  const [c, g] = cv(512, 160), r = rng(text.length * 13 + 7);
  g.fillStyle = bg; g.fillRect(0, 0, 512, 160);
  speckle(g, 512, 160, r, 140, ['rgba(255,255,255,.16)', 'rgba(60,36,20,.10)'], [2, 8]);
  g.strokeStyle = border; g.lineWidth = 14; g.strokeRect(10, 10, 492, 140);
  g.strokeStyle = '#ffffff88'; g.lineWidth = 3; g.strokeRect(22, 22, 468, 116);
  g.fillStyle = fg; g.font = '900 54px "Arial Black", Impact, sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, 256, 84, 430);
  return c;
}

