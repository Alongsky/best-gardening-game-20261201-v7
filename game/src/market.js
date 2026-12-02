// Sunny Patch v7 — the market. Prices wobble day to day from the seed,
// one crop a day is the favourite and pays double, honey has its own
// daily swing, and preserves sell at the price they were cooked for.
import { CROPS } from './config.js';
import { hash2 as hash } from './rng.js';

export function favouriteCrop(seed, day) {
  const ids = Object.keys(CROPS).filter((id) => CROPS[id].seed > 0);
  return ids[Math.floor(hash(seed, day * 13 + 5) * ids.length)];
}

export function priceSwing(seed, day, cropId) {
  const r = hash(seed, day * 31 + cropId.length * 7 + cropId.charCodeAt(0));
  return 0.8 + r * 0.5; // 0.8x .. 1.3x
}

export function priceFor(state, cropId) {
  const base = CROPS[cropId].price;
  let p = base * priceSwing(state.seed, state.day, cropId);
  if (cropId === favouriteCrop(state.seed, state.day)) p *= 2;
  return Math.max(1, Math.round(p));
}

export function honeyPrice(state) {
  const r = hash(state.seed, state.day * 17 + 11);
  return Math.max(6, Math.round(12 * (0.8 + r * 0.6)));
}

export function sellBasket(state) {
  let earned = 0;
  for (const [crop, slot] of Object.entries(state.basket)) {
    const unit = priceFor(state, crop);
    const mult = { Normal: 1, Gold: 2, Perfect: 3 };
    for (const q of ['Normal', 'Gold', 'Perfect']) {
      earned += (slot[q] ?? 0) * unit * (mult[q] ?? 1);
    }
  }
  const honeyEarned = state.honey * honeyPrice(state);
  earned += honeyEarned;
  let preserveEarned = 0;
  for (const [name, n] of Object.entries(state.preserves)) {
    preserveEarned += n * (state.preserveValue[name] ?? 0);
  }
  earned += preserveEarned;
  const soldCrops = Object.values(state.basket).reduce((t, s) => t + s.n, 0);
  state.stats.sold += soldCrops + state.honey + Object.values(state.preserves).reduce((t, n) => t + n, 0);
  state.stats.earned += earned;
  state.coins += earned;
  state.basket = {};
  state.honey = 0;
  state.preserves = {};
  return { earned, honeyEarned, preserveEarned };
}
