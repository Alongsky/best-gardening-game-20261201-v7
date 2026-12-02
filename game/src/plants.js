// Sunny Patch v7 — growth. A watered bed grows 100/days per day; a dry
// bed stalls; Winter stops every crop that is not hardy. Season-favoured
// crops, compost, watering streaks, flower borders and bee pollination
// all speed growth. Stage is growth/20, Ripe at 100.
import { CROPS, seasonOf } from './config.js';
import { fertilityStars } from './soil.js';

export function stageOf(bed) {
  if (!bed.crop) return -1;
  return Math.min(4, Math.floor(bed.growth / 20));
}

export function isRipe(bed) {
  return bed.crop !== null && bed.growth >= 100;
}

export function isInSeason(cropId, day) {
  return CROPS[cropId].season === seasonOf(day);
}

export function canGrowToday(cropId, day, weather) {
  const crop = CROPS[cropId];
  if (seasonOf(day) === 'Winter' && !crop.hardy) return false;
  if (weather === 'snow' && !crop.hardy) return false;
  return true;
}

export function growthPerDay(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed.crop) return 0;
  const crop = CROPS[bed.crop];
  if (!canGrowToday(bed.crop, state.day, state.weatherToday)) return 0;
  if (bed.moisture <= 0) return 0; // a dry bed stalls
  let rate = 100 / crop.days;
  if (isInSeason(bed.crop, state.day)) rate *= 1.5;
  if (bed.composted) rate *= 1.5;
  rate *= 1 + Math.min(0.25, state.streak * 0.05); // watering streak
  rate *= 1 + (fertilityStars(bed) - 1) * 0.05;    // rich soil
  if (state.decorations.flowers) {
    const near = [0, 1, 4].includes(bedIndex);
    if (near) rate *= 1.1;
  }
  if (bed.pollinated) rate += 8; // bee visit this morning, flat bonus
  return rate;
}

export function growOneDay(state) {
  for (let i = 0; i < state.beds.length; i++) {
    const bed = state.beds[i];
    if (!bed.crop) continue;
    bed.growth = Math.min(100, bed.growth + growthPerDay(state, i));
    bed.pollinated = false;
  }
}
