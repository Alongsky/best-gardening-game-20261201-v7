// Sunny Patch v7 — XP and levels. Harvests, quests and festival goals
// pay XP; every level-up pays 20 coins and unlocks harder crops
// (corn at level 2, blueberry at level 3).
import { CROPS } from './config.js';
import { gainXp } from './state.js';

export function xpForLevel(level) {
  return level * 50;
}

export function unlockedCrops(level) {
  return Object.keys(CROPS).filter((id) => CROPS[id].level <= level && CROPS[id].seed > 0);
}

export function isUnlocked(state, cropId) {
  return CROPS[cropId].level <= state.level;
}

export function awardHarvestXp(state, cropId) {
  gainXp(state, 4);
}
