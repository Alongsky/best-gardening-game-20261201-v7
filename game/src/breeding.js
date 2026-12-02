// Sunny Patch v7 — seed breeding / cross-pollination. Two different
// crops growing side by side, both at least budding, can cross overnight
// and drop a hybrid seed in the pouch. The recipe table is the authority:
// family does not matter, the pair does. Hybrids never breed further,
// and a beehive doubles the nightly odds.
import { hash2 } from './rng.js';
import { stageOf } from './plants.js';
import { addLog } from './state.js';

export const RECIPES = [
  { a: 'strawberry', b: 'blueberry', out: 'sunberry' },
  { a: 'pumpkin', b: 'corn', out: 'pumpcorn' },
  { a: 'carrot', b: 'sunflower', out: 'sunroot' },
];

export function hybridForPair(a, b) {
  for (const r of RECIPES) {
    if ((r.a === a && r.b === b) || (r.a === b && r.b === a)) return r.out;
  }
  return null;
}

export function isHybrid(cropId) {
  return RECIPES.some((r) => r.out === cropId);
}

// Neighbour pairs: beds next to each other in the same row.
export function neighbourPairs() {
  const pairs = [];
  for (let row = 0; row < 3; row++) {
    for (let c = 0; c < 3; c++) {
      pairs.push([row * 4 + c, row * 4 + c + 1]);
    }
  }
  return pairs;
}

export function breedNight(state) {
  const odds = state.hive ? 0.5 : 0.25;
  let bred = 0;
  for (const [i, j] of neighbourPairs()) {
    const a = state.beds[i];
    const b = state.beds[j];
    if (!a.crop || !b.crop || a.crop === b.crop) continue;
    if (isHybrid(a.crop) || isHybrid(b.crop)) continue;
    if (stageOf(a) < 2 || stageOf(b) < 2) continue;
    const out = hybridForPair(a.crop, b.crop);
    if (!out) continue;
    const r = hash2(state.seed, state.day * 53 + i * 3 + j);
    if (r < odds) {
      state.seeds[out] = (state.seeds[out] ?? 0) + 1;
      state.beds[i].bred = true;
      state.beds[j].bred = true;
      state.stats.bred += 1;
      bred += 1;
      addLog(state, `✿ Cross-pollination! A ${out} seed landed in your pouch.`);
    }
  }
  return bred;
}
