// Sunny Patch v7 — NEW: garden decorations. Four slots around the beds,
// each with a job that changes how the garden plays: the flower border
// speeds growth beside it, the pond keeps neighbouring soil from drying
// out, the gnome scares birds away, and the lantern lifts harvest
// quality beside it. Bought once, working every day after.
import { DECORATIONS, DECOR_SLOTS } from './config.js';
import { addLog } from './state.js';

export function buyDecoration(state, slotId) {
  if (state.decorations[slotId]) return false;
  const def = DECORATIONS[slotId];
  if (!def || state.coins < def.cost) return false;
  state.coins -= def.cost;
  state.decorations[slotId] = true;
  addLog(state, `${def.name} placed! ${def.blurb}.`);
  return true;
}

export function bedsNearDecoration(slotId) {
  const slot = DECOR_SLOTS.find((s) => s.id === slotId);
  return slot ? slot.beds : [];
}

// Which decoration, if any, touches this bed.
export function decorationForBed(state, bedIndex) {
  for (const slot of DECOR_SLOTS) {
    if (state.decorations[slot.id] && slot.beds.includes(bedIndex)) return slot.id;
  }
  return null;
}
