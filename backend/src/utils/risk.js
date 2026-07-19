const SEVERITY_LABEL = { 1: 'Low', 2: 'Moderate', 3: 'High' };
const CATEGORIES = ['weather', 'health', 'political', 'disaster'];

/** Merge a destination's base risk levels with any admin override, override wins. */
function effectiveRisk(destination, override) {
  const o = override || {};
  const out = {};
  CATEGORIES.forEach((c) => {
    out[c] = o[c] || destination[c];
  });
  return out;
}

function overallSeverity(effective) {
  return Math.max(effective.weather, effective.health, effective.political, effective.disaster);
}

/** Deterministic pseudo-random generator so the same destination always produces the
 *  same-looking 30-day trend within a session — stands in for a real historical feed. */
function mulberry32(seed) {
  let a = seed;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seedFromString(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
  return h;
}

function trend(slug, currentSeverity, points = 10) {
  const rand = mulberry32(seedFromString(slug));
  let val = currentSeverity;
  const out = [];
  for (let i = 0; i < points; i++) {
    val = Math.min(3, Math.max(1, val + (rand() - 0.5) * 0.9));
    out.push(Number(val.toFixed(2)));
  }
  out.push(currentSeverity);
  return out;
}

module.exports = { SEVERITY_LABEL, CATEGORIES, effectiveRisk, overallSeverity, trend };
