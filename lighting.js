// ================= Continuous Real-Sun & Time-of-Day Lighting Engine =================
// Shared by 3D (main.js) and 2D (main2d.js) engines.
// Drives a real sun moving across the sky arc: morning -> bright day -> golden sunset -> dusk -> dark night,
// with high-contrast directional light, drifting cloud shadows, shiny specular highlights, moon & stars,
// real night headlight/lamp pools, and clean white character faces even in pitch-dark night!

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;

function hexToRgb(hex) {
  const h = (hex || '#ffffff').replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function rgbToHex([r, g, b]) {
  const c = (v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0');
  return '#' + c(r) + c(g) + c(b);
}
export function mixHex(a, b, t) {
  const A = hexToRgb(a), B = hexToRgb(b);
  return rgbToHex([lerp(A[0], B[0], t), lerp(A[1], B[1], t), lerp(A[2], B[2], t)]);
}

// High-contrast, non-flat lighting keyframes across the 24-hour cycle.
// Notice the strong sunI vs. moderate/low hemi ratio so every object has a crisp lit side & rich shadow side!
export const TIME_KEYFRAMES = [
  {
    hour: 0, name: 'night',
    az: 218, el: 34, sun: '#7894d8', sunI: 0.30, sky: '#101b38', ground: '#070a14', hemi: 0.16,
    fog: '#081020', fogNear: 18, fogFar: 220, skyTop: '#040712', skyHor: '#0c162e',
    sunDisc: '#000000', sunSize: 0, moonDir: [218, 34], moonAmt: 1.0, starAmt: 1.0,
    cloudCol: '#182442', cloudAmt: 0.0, cloudScale: 0.015, sunSpec: 0.28,
    sat: 0.96, shadow: '#9fb0dc', shadowAmt: 0.92, cast: '#36446e', night: 1.0, lightsOn: 1.0, vig: 0.44,
    sunColCard: '#98b4f0',
  },
  {
    hour: 6.2, name: 'dawn',
    az: 66, el: 14, sun: '#ffb478', sunI: 2.25, sky: '#9ab4e4', ground: '#5c4b42', hemi: 0.56,
    fog: '#e4b89c', fogNear: 38, fogFar: 520, skyTop: '#3c5ea6', skyHor: '#f2b88c',
    sunDisc: '#ffe09c', sunSize: 0.0052, moonDir: [240, 22], moonAmt: 0.15, starAmt: 0.15,
    cloudCol: '#ffe2c8', cloudAmt: 0.32, cloudScale: 0.015, sunSpec: 1.05,
    sat: 1.08, shadow: '#d6bec8', shadowAmt: 0.95, cast: '#8e788e', night: 0.14, lightsOn: 0.35, vig: 0.26,
    sunColCard: '#ffd4a6',
  },
  {
    hour: 9.5, name: 'morning',
    az: 102, el: 38, sun: '#fff4df', sunI: 2.60, sky: '#b8d8ff', ground: '#645840', hemi: 0.64,
    fog: '#cfe4f7', fogNear: 52, fogFar: 700, skyTop: '#3678d8', skyHor: '#d2e7fa',
    sunDisc: '#fff2c4', sunSize: 0.0030, moonDir: [240, -10], moonAmt: 0, starAmt: 0,
    cloudCol: '#ffffff', cloudAmt: 0.44, cloudScale: 0.015, sunSpec: 1.0,
    sat: 1.08, shadow: '#c2cae8', shadowAmt: 0.96, cast: '#7c88b4', night: 0.0, lightsOn: 0.0, vig: 0.20,
    sunColCard: '#fff7e6',
  },
  {
    hour: 13.0, name: 'day',
    az: 136, el: 54, sun: '#fff8ec', sunI: 2.75, sky: '#bedeff', ground: '#6c5f44', hemi: 0.62,
    fog: '#d4e8fa', fogNear: 58, fogFar: 740, skyTop: '#2c70d6', skyHor: '#d6eafb',
    sunDisc: '#fff7d8', sunSize: 0.0024, moonDir: [240, -20], moonAmt: 0, starAmt: 0,
    cloudCol: '#ffffff', cloudAmt: 0.48, cloudScale: 0.015, sunSpec: 1.05,
    sat: 1.08, shadow: '#bcc6e6', shadowAmt: 0.98, cast: '#7482b0', night: 0.0, lightsOn: 0.0, vig: 0.19,
    sunColCard: '#fffaf0',
  },
  {
    hour: 16.5, name: 'afternoon',
    az: 178, el: 28, sun: '#ffdfa8', sunI: 2.65, sky: '#c8d6f0', ground: '#6a523c', hemi: 0.56,
    fog: '#e4cca8', fogNear: 46, fogFar: 620, skyTop: '#3864b8', skyHor: '#edcba2',
    sunDisc: '#ffe49e', sunSize: 0.0040, moonDir: [45, -10], moonAmt: 0, starAmt: 0,
    cloudCol: '#fff0d8', cloudAmt: 0.42, cloudScale: 0.015, sunSpec: 1.12,
    sat: 1.11, shadow: '#ccb8c6', shadowAmt: 0.98, cast: '#806d88', night: 0.0, lightsOn: 0.0, vig: 0.24,
    sunColCard: '#ffe5b8',
  },
  {
    hour: 18.0, name: 'sunset',
    az: 206, el: 11, sun: '#ff9644', sunI: 2.55, sky: '#df9476', ground: '#4a322e', hemi: 0.48,
    fog: '#e49266', fogNear: 34, fogFar: 480, skyTop: '#2e3878', skyHor: '#f2945c',
    sunDisc: '#ffd672', sunSize: 0.0072, moonDir: [30, 12], moonAmt: 0.15, starAmt: 0.12,
    cloudCol: '#ffba86', cloudAmt: 0.34, cloudScale: 0.015, sunSpec: 1.25,
    sat: 1.15, shadow: '#cfa6b4', shadowAmt: 0.98, cast: '#785a74', night: 0.18, lightsOn: 0.65, vig: 0.30,
    sunColCard: '#ffb676',
  },
  {
    hour: 19.0, name: 'dusk',
    az: 214, el: 6, sun: '#d4746a', sunI: 0.95, sky: '#444b7a', ground: '#1d1b2c', hemi: 0.32,
    fog: '#3a3c62', fogNear: 26, fogFar: 320, skyTop: '#101534', skyHor: '#6c4d6e',
    sunDisc: '#ff9854', sunSize: 0.0030, moonDir: [216, 26], moonAmt: 0.60, starAmt: 0.55,
    cloudCol: '#4c466a', cloudAmt: 0.14, cloudScale: 0.015, sunSpec: 0.55,
    sat: 1.04, shadow: '#aeb4d8', shadowAmt: 0.95, cast: '#4c527a', night: 0.68, lightsOn: 1.0, vig: 0.36,
    sunColCard: '#c2a6dc',
  },
  {
    hour: 20.5, name: 'night',
    az: 218, el: 34, sun: '#7894d8', sunI: 0.30, sky: '#101b38', ground: '#070a14', hemi: 0.16,
    fog: '#081020', fogNear: 18, fogFar: 220, skyTop: '#040712', skyHor: '#0c162e',
    sunDisc: '#000000', sunSize: 0, moonDir: [218, 34], moonAmt: 1.0, starAmt: 1.0,
    cloudCol: '#182442', cloudAmt: 0.0, cloudScale: 0.015, sunSpec: 0.28,
    sat: 0.96, shadow: '#9fb0dc', shadowAmt: 0.92, cast: '#36446e', night: 1.0, lightsOn: 1.0, vig: 0.44,
    sunColCard: '#98b4f0',
  },
  {
    hour: 24.0, name: 'night',
    az: 218, el: 34, sun: '#7894d8', sunI: 0.30, sky: '#101b38', ground: '#070a14', hemi: 0.16,
    fog: '#081020', fogNear: 18, fogFar: 220, skyTop: '#040712', skyHor: '#0c162e',
    sunDisc: '#000000', sunSize: 0, moonDir: [218, 34], moonAmt: 1.0, starAmt: 1.0,
    cloudCol: '#182442', cloudAmt: 0.0, cloudScale: 0.015, sunSpec: 0.28,
    sat: 0.96, shadow: '#9fb0dc', shadowAmt: 0.92, cast: '#36446e', night: 1.0, lightsOn: 1.0, vig: 0.44,
    sunColCard: '#98b4f0',
  },
];

const NUM_KEYS = ['az', 'el', 'sunI', 'hemi', 'fogNear', 'fogFar', 'sunSize', 'moonAmt', 'starAmt', 'cloudAmt', 'cloudScale', 'sunSpec', 'sat', 'shadowAmt', 'night', 'lightsOn', 'vig'];
const COL_KEYS = ['sun', 'sky', 'ground', 'fog', 'skyTop', 'skyHor', 'sunDisc', 'cloudCol', 'shadow', 'cast', 'sunColCard'];

/** Smoothly evaluate a complete real-sun lighting state for any continuous hour in [0, 24]. */
export function timeOfDay(hour, overrides = {}) {
  const h = ((hour % 24) + 24) % 24;
  let a = TIME_KEYFRAMES[0], b = TIME_KEYFRAMES[TIME_KEYFRAMES.length - 1];
  for (let i = 0; i < TIME_KEYFRAMES.length - 1; i++) {
    if (h >= TIME_KEYFRAMES[i].hour && h <= TIME_KEYFRAMES[i + 1].hour) {
      a = TIME_KEYFRAMES[i]; b = TIME_KEYFRAMES[i + 1]; break;
    }
  }
  const span = Math.max(0.001, b.hour - a.hour);
  const raw = clamp((h - a.hour) / span, 0, 1);
  const t = raw * raw * (3 - 2 * raw); // smoothstep between keyframes
  const out = { hour: h, shadowExt: 22 };
  for (const k of NUM_KEYS) out[k] = lerp(a[k], b[k], t);
  for (const k of COL_KEYS) out[k] = mixHex(a[k], b[k], t);
  out.moonDir = [lerp(a.moonDir[0], b.moonDir[0], t), lerp(a.moonDir[1], b.moonDir[1], t)];
  return Object.assign(out, overrides);
}

/** Named presets built straight from timeOfDay() so every preset shares the same high-contrast sun model. */
export const PRESETS = {
  dawn:      timeOfDay(6.2),
  morning:   timeOfDay(9.5),
  day:       timeOfDay(13.0),
  afternoon: timeOfDay(16.5),
  sunset:    timeOfDay(18.0),
  golden:    timeOfDay(18.0),
  dusk:      timeOfDay(19.0),
  night:     timeOfDay(21.5),
  storm: {
    ...timeOfDay(14.0),
    az: 148, el: 28, sun: '#94aac2', sunI: 0.95, sky: '#5c7084', ground: '#2e363c', hemi: 0.62,
    fog: '#627488', fogNear: 20, fogFar: 300, skyTop: '#2e3b4e', skyHor: '#68798b',
    sunDisc: '#000000', sunSize: 0, cloudCol: '#485668', cloudAmt: 0.35, sunSpec: 0.35,
    sat: 0.86, shadow: '#a8b4cc', cast: '#6c7894', night: 0.22, lightsOn: 1.0, vig: 0.36,
    sunColCard: '#b8cce0',
  },
};

/** Helper: continuously map normalized progress u in [0..1] across a full Day -> Sunset -> Dark Night arc! */
export function dayToNight(u, overrides = {}) {
  return timeOfDay(lerp(10.5, 21.5, clamp(u, 0, 1)), overrides);
}
