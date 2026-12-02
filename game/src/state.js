// Sunny Patch v7 — the whole game state in one plain object, and the
// factory that starts a fresh season. Nothing here touches the DOM, so
// Node tests can drive the full season headlessly.
import { BED_COUNT, SHOP_IDS } from './config.js';

export function emptyBed() {
  return {
    crop: null, growth: 0, moisture: 50, fertility: 2, lastFamily: null,
    composted: false, pest: false, pollinated: false, bred: false,
    wateredToday: false,
  };
}

export function newGame(seed = 20261201) {
  const seeds = {};
  for (const id of SHOP_IDS) seeds[id] = id === 'lettuce' ? 3 : 1;
  seeds.lettuce = 3; seeds.strawberry = 2; seeds.carrot = 1; seeds.tomato = 1;
  return {
    seed,
    day: 1,
    coins: 40,
    xp: 0,
    level: 1,
    beds: Array.from({ length: BED_COUNT }, emptyBed),
    seeds,
    basket: {},          // crop id -> { n, quality: { Normal, Gold, Perfect } }
    honey: 0,
    preserves: {},       // preserve name -> count (sold at market)
    preserveValue: {},   // preserve name -> coins each (priced when cooked)
    compost: 0,
    fertiliser: 0,
    canLevel: 0,         // 0 Tin, 1 Brass, 2 Golden
    sprinkler: false,
    scarecrow: false,
    hive: false,
    hiveDays: 0,
    decorations: {},     // slot id -> true
    streak: 0,           // consecutive days every planted bed was watered
    bestStreak: 0,
    quests: [],          // today's neighbour quest { crop, need, have, reward, done }
    goal: null,          // today's goal { text, need, have, reward, xp, done }
    log: ['Welcome to Sunny Patch! Plant seeds, water daily, harvest ripe crops.'],
    weatherToday: 'sunny',
    festivalDone: false,
    finaleDone: false,
    festivalHarvests: 0,
    finaleHarvests: 0,
    traderHere: false,
    traderOffers: [],    // today's barter offers
    traderDone: false,
    kitchen: [],         // cooking slots { name, crops:[a,b], readyDay }
    stats: { planted: 0, watered: 0, harvested: 0, earned: 0, bred: 0, sold: 0, cooked: 0, traded: 0 },
    selectedSeed: 'lettuce',
    selectedBed: null,
    visitors: [],
    over: false,
  };
}

export function addLog(state, msg) {
  state.log.unshift(msg);
  if (state.log.length > 6) state.log.length = 6;
}

export function addBasket(state, crop, quality, n = 1) {
  const slot = state.basket[crop] ?? { n: 0, Normal: 0, Gold: 0, Perfect: 0 };
  slot.n += n;
  slot[quality] = (slot[quality] ?? 0) + n;
  state.basket[crop] = slot;
}

export function basketCount(state) {
  return Object.values(state.basket).reduce((t, s) => t + s.n, 0);
}

export function gainXp(state, amount) {
  state.xp += amount;
  let leveled = false;
  while (state.xp >= state.level * 50) {
    state.xp -= state.level * 50;
    state.level += 1;
    state.coins += 20;
    addLog(state, `Level up! You are now level ${state.level} (+20 coins).`);
    leveled = true;
  }
  return leveled;
}
