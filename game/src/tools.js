// Sunny Patch v7 — tools. The watering can upgrades Tin (1 bed) to
// Brass (3 beds in a row) to Golden (5 beds, capped at the row's end).
// The sprinkler waters every bed a little each morning; the scarecrow
// keeps birds off ripe crops.
import { CAN_LEVELS, SPRINKLER_COST, SCARECROW_COST, BED_COLS } from './config.js';
import { addLog } from './state.js';

export function canReach(state) {
  return CAN_LEVELS[state.canLevel].reach;
}

export function canName(state) {
  return CAN_LEVELS[state.canLevel].name;
}

export function upgradeCan(state) {
  if (state.canLevel >= CAN_LEVELS.length - 1) return false;
  const next = CAN_LEVELS[state.canLevel + 1];
  if (state.coins < next.cost) return false;
  state.coins -= next.cost;
  state.canLevel += 1;
  addLog(state, `Upgraded to the ${next.name} (waters ${next.reach} beds)!`);
  return true;
}

export function buySprinkler(state) {
  if (state.sprinkler || state.coins < SPRINKLER_COST) return false;
  state.coins -= SPRINKLER_COST;
  state.sprinkler = true;
  addLog(state, 'Sprinkler installed — every bed gets +35 moisture each morning.');
  return true;
}

export function buyScarecrow(state) {
  if (state.scarecrow || state.coins < SCARECROW_COST) return false;
  state.coins -= SCARECROW_COST;
  state.scarecrow = true;
  addLog(state, 'Scarecrow up! Birds will leave your ripe crops alone.');
  return true;
}

// Water starting at bedIndex: the can reaches `reach` beds along the row,
// stopping at the row's end (Golden never spills into the next row).
export function waterBeds(state, bedIndex) {
  const reach = canReach(state);
  const rowStart = Math.floor(bedIndex / BED_COLS) * BED_COLS;
  const rowEnd = rowStart + BED_COLS;
  let watered = 0;
  for (let i = bedIndex; i < Math.min(rowEnd, bedIndex + reach); i++) {
    const bed = state.beds[i];
    bed.moisture = 100;
    bed.wateredToday = true;
    watered += 1;
  }
  state.stats.watered += watered;
  return watered;
}

export function sprinklerMorning(state) {
  if (!state.sprinkler) return;
  for (const bed of state.beds) {
    bed.moisture = Math.min(100, bed.moisture + 35);
    if (bed.crop) bed.wateredToday = true;
  }
}
