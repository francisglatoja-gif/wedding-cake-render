// Face lab: draws expression test sheets with the real cast code (same toon.js the story uses). Works in the browser (facelab.html) and in
// node with a canvas factory. items: [{ label, who, opts }]  ->  a grid of head crops.
import * as T from './toon.js';

export const drawHeads = (g, mk, items, { cols = 6, cell = 220, pad = 8 } = {}) => {
  const rows = Math.ceil(items.length / cols), lab = 20;
  g.fillStyle = '#f4efe6'; g.fillRect(0, 0, cols * cell, rows * (cell + lab));
  items.forEach((it, i) => {
    const c = mk(600, 1000), k = c.getContext('2d'); k.clearRect(0, 0, 600, 1000);
    T.setSceneLight(T.sunView(-50, 45), { shadow: '#d3d6ea' });
    T.romanFront(new T.Pen(k), it.who || 'lola', { seed: 3, ...it.opts });
    const hc = T.headCenter(it.opts?.seed ?? 3) - 25, sw = 400;   // crop around the head
    const x = (i % cols) * cell, y = Math.floor(i / cols) * (cell + lab);
    g.drawImage(c, 300 - sw / 2, hc - sw / 2, sw, sw, x + pad / 2, y + pad / 2 + lab, cell - pad, cell - pad);
    g.fillStyle = '#241726'; g.font = '13px sans-serif'; g.fillText(it.label, x + 8, y + 15);
  });
};

/** every reference face, then some blends, on one sheet */
export const refSheet = (g, mk, who = 'lola') => {
  const items = T.EMOTIONS.map((n) => ({ label: n, who, opts: { expr: n } }));
  drawHeads(g, mk, items, { cols: 7 });
};
export const blendSheet = (g, mk, blends, who = 'lola') => drawHeads(g, mk, blends.map((b) => ({ label: b.label, who, opts: { face: b.spec } })), { cols: 6 });

/** frames of a track: [frame list] */
export const trackSheet = (g, mk, track, frames, who = 'lola', cols = 8, base = {}) =>
  drawHeads(g, mk, frames.map((f) => { const fl = track(f); return { label: 'f' + f + (fl.blinkL || fl.blinkR ? ' blink' : ''), who, opts: T.withFace({ seed: 3, ...base }, fl) }; }), { cols, cell: 180 });
