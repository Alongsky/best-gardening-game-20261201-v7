// Sunny Patch v7 — NEW: the kitchen. Two harvested crops of one group
// cook overnight into a preserve worth more than the raw crops: berries
// become jam, vegetables become pickles, pumpkin and corn become pie.
// Preserves wait in the basket and sell at the market at the price they
// were cooked for — cooking at a favourite-price day pays best.
import { CROPS } from './config.js';
import { priceFor } from './market.js';
import { addLog } from './state.js';

export const PRESERVE_RECIPES = [
  { group: 'berry', name: 'Berry Jam', needs: 2 },
  { group: 'veg', name: 'Pickles', needs: 2 },
  { group: 'grain', name: 'Corn Pie', needs: 2 },
];

export function preserveForGroup(group) {
  return PRESERVE_RECIPES.find((r) => r.group === group) ?? null;
}

// Crops in the basket that could go into the pot, grouped by kitchen group.
export function cookableGroups(state) {
  const out = {};
  for (const [crop, slot] of Object.entries(state.basket)) {
    if (slot.n < 2) continue;
    const group = CROPS[crop].group;
    if (!preserveForGroup(group)) continue;
    out[group] = out[group] ?? [];
    out[group].push(crop);
  }
  return out;
}

export function cookPreserve(state, group) {
  const recipe = preserveForGroup(group);
  if (!recipe || state.kitchen.length >= 2) return false;
  const candidates = Object.entries(state.basket)
    .filter(([crop, slot]) => CROPS[crop].group === group && slot.n >= 2);
  if (!candidates.length) return false;
  // Use the first crop with a pair; prefer the cheaper one for the pot.
  candidates.sort((a, b) => CROPS[a[0]].price - CROPS[b[0]].price);
  const [crop, slot] = candidates[0];
  let left = 2;
  for (const q of ['Normal', 'Gold', 'Perfect']) {
    const take = Math.min(slot[q] ?? 0, left);
    slot[q] -= take;
    slot.n -= take;
    left -= take;
    if (left === 0) break;
  }
  const value = Math.round(priceFor(state, crop) * 2 * 1.5);
  state.kitchen.push({ name: recipe.name, crops: [crop, crop], readyDay: state.day + 1, value });
  state.stats.cooked += 1;
  addLog(state, `🍳 Cooking ${recipe.name} (2 ${CROPS[crop].name}) — ready tomorrow, worth ${value} coins.`);
  return true;
}

export function finishCooking(state) {
  const done = state.kitchen.filter((k) => k.readyDay <= state.day);
  for (const k of done) {
    state.preserves[k.name] = (state.preserves[k.name] ?? 0) + 1;
    state.preserveValue[k.name] = k.value;
    addLog(state, `🍯 ${k.name} is ready! In the basket, worth ${k.value} coins.`);
  }
  state.kitchen = state.kitchen.filter((k) => k.readyDay > state.day);
  return done.length;
}
