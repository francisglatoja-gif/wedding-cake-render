// Pagbuka ng bibig habang nagsasalita. Data: web/lips_data.js (gawa ng tools/lipsync.py).
// Nananatili ang emosyon ng mukha (sulok ng labi, mata, kilay); buka at lapad lang ng bibig ang pinapalitan.
const lerp = (a, b, t) => a + (b - a) * t;
/** face = buong face tree (hal. fl.face mula sa faceTrack); m = [open 0..1, width, round 0..1, weight 0..1] o undefined */
export const talk = (face, m) => {
  if (!m) return face;
  const [open, w, rd, k] = m, M = face.mouth, up = -1.8 * open;
  return { ...face, mouth: { ...M,
    w: lerp(M.w, w, k), up: lerp(M.up, up, k), lo: lerp(M.lo, up + 9 * open + 0.4, k), rd: lerp(M.rd, rd, k),
    bx: lerp(M.bx, 0, k), th: lerp(M.th, open > 0.35 ? 0.3 : 0, k), tg: lerp(M.tg, open > 0.45 ? 0.6 : 0, k),
    gr: lerp(M.gr, 0, k), wb: lerp(M.wb, 0, k), to: lerp(M.to, 0, k) } };
};
