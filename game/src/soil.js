// Sunny Patch v7 — soil fertility and rotation. A bed holds 1–3 stars.
// Planting the same family twice in a row drains a star; rotating to a
// new family restores one. Stars feed crop quality and growth.
export function fertilityStars(bed) {
  return Math.max(1, Math.min(3, bed.fertility));
}

export function onPlant(bed, family) {
  if (bed.lastFamily === family) {
    bed.fertility = Math.max(1, bed.fertility - 1);
  } else if (bed.lastFamily !== null) {
    bed.fertility = Math.min(3, bed.fertility + 1);
  }
  bed.lastFamily = family;
}

export function dryBeds(state, amount) {
  for (const bed of state.beds) {
    bed.moisture = Math.max(0, bed.moisture - amount);
  }
}

// Pond-adjacent beds never dry below 40 moisture overnight.
export function pondFloor(state, bedIndex, pondBeds) {
  if (pondBeds.includes(bedIndex)) {
    const bed = state.beds[bedIndex];
    if (bed.moisture < 40) bed.moisture = 40;
  }
}
