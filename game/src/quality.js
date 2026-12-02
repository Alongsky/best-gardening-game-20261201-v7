// Sunny Patch v7 — harvest quality. Rich soil, a long watering streak,
// compost and a nearby lantern push a crop from Normal to Gold (x2) or
// Perfect (x3). The score is small on purpose: Perfect stays special.
export function qualityScore(state, bedIndex) {
  const bed = state.beds[bedIndex];
  let score = bed.fertility; // 1..3
  if (state.streak >= 3) score += 1;
  if (state.streak >= 5) score += 1;
  if (bed.composted) score += 1;
  if (state.decorations.lantern && [10, 11, 6].includes(bedIndex)) score += 1;
  return score;
}

export function qualityForHarvest(state, bedIndex) {
  const score = qualityScore(state, bedIndex);
  if (score >= 6) return 'Perfect';
  if (score >= 4) return 'Gold';
  return 'Normal';
}

export function qualityMultiplier(quality) {
  return quality === 'Perfect' ? 3 : quality === 'Gold' ? 2 : 1;
}
