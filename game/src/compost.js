// Sunny Patch v7 — the compost bin. Every harvest drops a scrap of
// compost; three scraps press into one fertiliser, and fertiliser on a
// bed adds a fertility star and a burst of growth.
import { addLog } from './state.js';

export function addCompost(state, n = 1) {
  state.compost += n;
}

export function pressFertiliser(state) {
  if (state.compost < 3) return false;
  state.compost -= 3;
  state.fertiliser += 1;
  addLog(state, 'Pressed 3 compost into 1 fertiliser.');
  return true;
}

export function useFertiliser(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (state.fertiliser < 1 || !bed.crop) return false;
  state.fertiliser -= 1;
  bed.fertility = Math.min(3, bed.fertility + 1);
  bed.growth = Math.min(100, bed.growth + 20);
  bed.composted = true;
  addLog(state, `Fertiliser on bed ${bedIndex + 1}: +1 star, +20 growth.`);
  return true;
}
