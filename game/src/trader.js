// Sunny Patch v7 — NEW: Mara the travelling trader. She stops by on
// days 5, 12, 19 and 26 with three barter offers: crops or honey in,
// things coins cannot buy out — above all Moonmelon seed, a rare
// Winter-hardy crop no shop sells. Offers are seeded per visit so every
// season's trader is different.
import { TRADER_DAYS } from './config.js';
import { hash2 } from './rng.js';
import { addLog } from './state.js';

export function traderVisitsToday(state) {
  return TRADER_DAYS.includes(state.day);
}

function offerPool(state) {
  return [
    { give: { crop: 'tomato', n: 3 }, get: { seed: 'moonmelon', n: 2 }, text: '3 Tomato → 2 Moonmelon seed' },
    { give: { crop: 'strawberry', n: 4 }, get: { coins: 45 }, text: '4 Strawberry → 45 coins' },
    { give: { honey: 2 }, get: { coins: 40 }, text: '2 Honey → 40 coins' },
    { give: { crop: 'carrot', n: 5 }, get: { seed: 'sunberry', n: 1 }, text: '5 Carrot → 1 Sunberry seed' },
    { give: { crop: 'pumpkin', n: 2 }, get: { coins: 55 }, text: '2 Pumpkin → 55 coins' },
    { give: { crop: 'lettuce', n: 6 }, get: { coins: 30 }, text: '6 Lettuce → 30 coins' },
    { give: { crop: 'corn', n: 3 }, get: { seed: 'moonmelon', n: 1 }, text: '3 Corn → 1 Moonmelon seed' },
    { give: { crop: 'blueberry', n: 3 }, get: { coins: 60, xp: 10 }, text: '3 Blueberry → 60 coins + 10 XP' },
  ];
}

export function rollTraderOffers(state) {
  const pool = offerPool(state);
  // The flagship barter is always on the table: Moonmelon seed is the
  // one thing no shop sells, so every visit offers a way to earn it.
  const moon = state.day <= 12
    ? { give: { crop: 'tomato', n: 3 }, get: { seed: 'moonmelon', n: 2 }, text: '3 Tomato → 2 Moonmelon seed' }
    : { give: { crop: 'corn', n: 3 }, get: { seed: 'moonmelon', n: 1 }, text: '3 Corn → 1 Moonmelon seed' };
  const picked = [{ ...moon, taken: false }];
  const used = new Set([pool.findIndex((o) => o.text === moon.text)]);
  let i = 0;
  while (picked.length < 3 && i < 40) {
    const idx = Math.floor(hash2(state.seed, state.day * 59 + i) * pool.length);
    i += 1;
    if (used.has(idx)) continue;
    used.add(idx);
    picked.push({ ...pool[idx], taken: false });
  }
  state.traderOffers = picked;
  state.traderHere = true;
  state.traderDone = false;
  addLog(state, '🧺 Mara the trader is here! She barters for things coins cannot buy.');
}

function canAfford(state, give) {
  if (give.crop) return (state.basket[give.crop]?.n ?? 0) >= give.n;
  if (give.honey) return state.honey >= give.honey;
  return false;
}

export function acceptOffer(state, offerIndex) {
  const offer = state.traderOffers[offerIndex];
  if (!offer || offer.taken) return false;
  if (!canAfford(state, offer.give)) return false;
  if (offer.give.crop) {
    const slot = state.basket[offer.give.crop];
    // Take from the plainest stock first: Normal, then Gold, then Perfect.
    let left = offer.give.n;
    for (const q of ['Normal', 'Gold', 'Perfect']) {
      const take = Math.min(slot[q] ?? 0, left);
      slot[q] -= take;
      slot.n -= take;
      left -= take;
      if (left === 0) break;
    }
  }
  if (offer.give.honey) state.honey -= offer.give.honey;
  if (offer.get.seed) state.seeds[offer.get.seed] = (state.seeds[offer.get.seed] ?? 0) + offer.get.n;
  if (offer.get.coins) state.coins += offer.get.coins;
  if (offer.get.xp) {
    state.xp += offer.get.xp;
  }
  offer.taken = true;
  state.stats.traded += 1;
  addLog(state, `🧺 Traded! ${offer.text}.`);
  return true;
}
