// Sunny Patch v7 — the beehive honey economy. The hive costs 80 coins.
// Each morning the bees pollinate up to three planted beds (+8 growth
// each) and double the breeding odds; every third hive day it yields a
// jar of honey to sell at the market's daily honey price.
import { BEEHIVE_COST, HONEY_BASE } from './config.js';
import { addLog } from './state.js';

export function buyHive(state) {
  if (state.hive || state.coins < BEEHIVE_COST) return false;
  state.coins -= BEEHIVE_COST;
  state.hive = true;
  state.hiveDays = 0;
  addLog(state, 'Beehive built! Bees will pollinate your beds and make honey.');
  return true;
}

export function beehiveMorning(state) {
  if (!state.hive) return 0;
  state.hiveDays += 1;
  const planted = state.beds.map((b, i) => (b.crop && b.growth < 100 ? i : -1)).filter((i) => i >= 0);
  let pollinated = 0;
  for (const idx of planted.slice(0, 3)) {
    state.beds[idx].growth = Math.min(100, state.beds[idx].growth + 8);
    state.beds[idx].pollinated = true;
    pollinated += 1;
  }
  if (pollinated > 0) addLog(state, `🐝 Bees pollinated ${pollinated} bed${pollinated > 1 ? 's' : ''} (+8 growth).`);
  if (state.hiveDays % 3 === 0) {
    state.honey += 1;
    addLog(state, `🍯 The hive yielded a jar of honey (base ${HONEY_BASE} coins)!`);
  }
  return pollinated;
}
