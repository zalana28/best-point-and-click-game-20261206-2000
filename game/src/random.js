// A tiny seeded random generator (mulberry32) so dust motes, flame flicker and
// grain are the same on every run with the same seed: screenshots stay deterministic.
export function makeRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A fixed list of values from one seed, so a frame can be drawn without a live RNG. */
export function seededValues(seed, count) {
  const next = makeRandom(seed);
  const out = [];
  for (let i = 0; i < count; i += 1) out.push(next());
  return out;
}
