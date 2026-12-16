// Mga sandali ng tunog, galing sa parehong numero na nagpapagalaw sa larawan.
// event = { f, sound, what, gain?, kind?: 'bed', end?, nth?, dur? }
//   f = frame kung kailan NAKIKITA ang pagtama/pagsara/pagbagsak; sound = pangalan ng folder sa sounds/ o recordings/
/** Mga frame ng paglapat ng paa para sa T.walkPath na may f0, f1, from, to (parehong cfg ang ipasa). */
export const stepFrames = ({ f0 = 0, f1, from, to, run = false, s = 1, stride, speed }) => {
  const D = Math.hypot(to[0] - from[0], to[2] - from[2]);
  const N = Math.max(1, Math.round(D / (stride ?? (run ? 0.64 : 0.42) * s)));
  const end = f1 ?? f0 + Math.round((D / (speed ?? (run ? 2.4 : 1.15))) * 30);
  const land = run ? 1.02 : 0.92;
  return Array.from({ length: N + 1 }, (_, i) => Math.ceil(f0 + ((i + land) / (N + 1)) * (end - f0) - 1e-6))
    .map((f) => Math.min(f, end));
};
