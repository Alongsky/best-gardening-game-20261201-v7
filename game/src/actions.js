// Sunny Patch v7 — every move the player makes, and the night that
// follows it. endDay runs the whole overnight simulation in order:
// weather soaks or dries, the sprinkler and bees work, crops grow,
// pests eat, breeding crosses, visitors drop by, the trader arrives,
// the kitchen finishes, and the new day's quest and goal roll in.
import { CROPS, CAN_LEVELS, seasonOf } from './config.js';
import { addLog, addBasket, gainXp } from './state.js';
import { addCompost } from './compost.js';
import { onPlant, dryBeds, pondFloor } from './soil.js';
import { weatherForDay, soakBeds, WEATHER } from './weather.js';
import { growOneDay, isRipe, isInSeason } from './plants.js';
import { qualityForHarvest } from './quality.js';
import { spawnPests, pestsEat, squashPest } from './pests.js';
import { visitToday, applyVisitor } from './visitors.js';
import { waterBeds, sprinklerMorning } from './tools.js';
import { breedNight } from './breeding.js';
import { beehiveMorning } from './beehive.js';
import { rollQuest, rollGoal, noteHarvest } from './quests.js';
import { noteFestivalHarvest, festivalGoal } from './festival.js';
import { rollTraderOffers, traderVisitsToday } from './trader.js';
import { finishCooking } from './kitchen.js';
import { awardHarvestXp, isUnlocked } from './progress.js';

export function startDay(state) {
  state.weatherToday = weatherForDay(state.seed, state.day);
  state.visitors = [];
  rollQuest(state);
  rollGoal(state);
  if (traderVisitsToday(state)) rollTraderOffers(state);
  else { state.traderHere = false; state.traderOffers = []; }
  const fg = festivalGoal(state);
  if (fg) addLog(state, `${fg.text} — reward ${fg.reward} coins + ${fg.xp} XP!`);
}

export function plantSeed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  const cropId = state.selectedSeed;
  if (bed.crop) return false;
  if (!isUnlocked(state, cropId)) return false;
  if ((state.seeds[cropId] ?? 0) < 1) return false;
  state.seeds[cropId] -= 1;
  bed.crop = cropId;
  bed.growth = 0;
  bed.moisture = Math.max(bed.moisture, 40);
  bed.composted = false;
  bed.bred = false;
  onPlant(bed, CROPS[cropId].family);
  state.stats.planted += 1;
  addLog(state, `Planted ${CROPS[cropId].name} in bed ${bedIndex + 1}.`);
  return true;
}

export function waterAt(state, bedIndex) {
  return waterBeds(state, bedIndex);
}

export function harvestBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed.crop || !isRipe(bed)) return false;
  const cropId = bed.crop;
  const quality = qualityForHarvest(state, bedIndex);
  const yieldN = 1 + (isInSeason(cropId, state.day) ? 1 : 0) + (bed.composted ? 1 : 0);
  addBasket(state, cropId, quality, yieldN);
  addCompost(state, 1);
  state.stats.harvested += yieldN;
  awardHarvestXp(state, cropId);
  noteHarvest(state, cropId);
  noteFestivalHarvest(state);
  addLog(state, `Harvested ${yieldN}× ${CROPS[cropId].name} (${quality}) from bed ${bedIndex + 1}.`);
  bed.crop = null;
  bed.growth = 0;
  bed.composted = false;
  bed.bred = false;
  return true;
}

export function clickBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (bed.pest) {
    squashPest(state, bedIndex);
    addLog(state, `Squashed the bug on bed ${bedIndex + 1}!`);
    return 'squash';
  }
  if (bed.crop && isRipe(bed)) {
    harvestBed(state, bedIndex);
    return 'harvest';
  }
  if (bed.crop) {
    const n = waterAt(state, bedIndex);
    addLog(state, `Watered ${n} bed${n > 1 ? 's' : ''} with the ${CAN_LEVELS[state.canLevel].name}.`);
    return 'water';
  }
  if (plantSeed(state, bedIndex)) return 'plant';
  return 'none';
}

export function buySeed(state, cropId) {
  const crop = CROPS[cropId];
  if (!crop || crop.seed <= 0) return false;
  if (!isUnlocked(state, cropId)) return false;
  if (state.coins < crop.seed) return false;
  state.coins -= crop.seed;
  state.seeds[cropId] = (state.seeds[cropId] ?? 0) + 1;
  return true;
}

export function endDay(state) {
  // 1. Tonight's weather decides soaking and drying.
  const weather = state.weatherToday;
  if (WEATHER[weather].soak) {
    soakBeds(state);
    addLog(state, `${WEATHER[weather].label} tonight — the soil is soaked for free.`);
  } else {
    dryBeds(state, WEATHER[weather].dry);
    if (state.decorations.pond) {
      for (let i = 0; i < state.beds.length; i++) pondFloor(state, i, [2, 3, 7]);
    }
  }
  // 2. Morning helpers: sprinkler, then bees.
  sprinklerMorning(state);
  beehiveMorning(state);
  // 3. Growth, pests, breeding, visitors.
  growOneDay(state);
  pestsEat(state);
  spawnPests(state);
  breedNight(state);
  applyVisitor(state, visitToday(state));
  // 4. Watering streak: every planted bed watered today?
  const planted = state.beds.filter((b) => b.crop);
  const allWatered = planted.length > 0 && planted.every((b) => b.wateredToday || b.moisture >= 90);
  if (allWatered) {
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    if (state.streak >= 2) addLog(state, `Watering streak: ${state.streak} days (+${Math.min(25, state.streak * 5)}% growth)!`);
  } else if (planted.length > 0) {
    if (state.streak >= 2) addLog(state, 'Watering streak broken — a bed went thirsty.');
    state.streak = 0;
  }
  for (const bed of state.beds) bed.wateredToday = false;
  // 5. Kitchen finishes; season ends or the next day begins.
  finishCooking(state);
  state.day += 1;
  if (state.day > 28) {
    state.over = true;
    addLog(state, `Season over! You harvested ${state.stats.harvested} crops and earned ${state.stats.earned} coins.`);
    return;
  }
  startDay(state);
  addLog(state, `Day ${state.day} — ${seasonOf(state.day)}, ${WEATHER[state.weatherToday].label}.`);
}
