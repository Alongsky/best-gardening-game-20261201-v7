// Sunny Patch v7 — the Harvest Festival (day 14, last day of Summer)
// and the Grand Harvest finale (day 28). Each sets a harvest-count goal
// for the day; hitting it pays coins and XP. Bunting flies on festival day.
import { FESTIVAL_DAY, FINALE_DAY, FESTIVAL_GOAL, FINALE_GOAL } from './config.js';
import { addLog, gainXp } from './state.js';

export function isFestivalDay(state) {
  return state.day === FESTIVAL_DAY;
}

export function isFinaleDay(state) {
  return state.day === FINALE_DAY;
}

export function festivalGoal(state) {
  if (state.day === FESTIVAL_DAY) {
    return { text: `🎉 Festival! Harvest ${FESTIVAL_GOAL} crops today`, need: FESTIVAL_GOAL, have: state.festivalHarvests, reward: 60, xp: 30 };
  }
  if (state.day === FINALE_DAY) {
    return { text: `🏆 Grand Harvest! Harvest ${FINALE_GOAL} crops today`, need: FINALE_GOAL, have: state.finaleHarvests, reward: 100, xp: 50 };
  }
  return null;
}

export function noteFestivalHarvest(state) {
  if (state.day === FESTIVAL_DAY) {
    state.festivalHarvests += 1;
    if (state.festivalHarvests === FESTIVAL_GOAL && !state.festivalDone) {
      state.festivalDone = true;
      state.coins += 60;
      gainXp(state, 30);
      addLog(state, '🎉 Festival goal met! +60 coins, +30 XP.');
    }
  }
  if (state.day === FINALE_DAY) {
    state.finaleHarvests += 1;
    if (state.finaleHarvests === FINALE_GOAL && !state.finaleDone) {
      state.finaleDone = true;
      state.coins += 100;
      gainXp(state, 50);
      addLog(state, '🏆 Grand Harvest goal met! +100 coins, +50 XP.');
    }
  }
}
