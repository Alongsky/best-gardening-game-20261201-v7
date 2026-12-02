// Sunny Patch v7 — pests. Each night a bug may settle on a planted bed
// and eat 15 growth a night until the gardener clicks it away. A bed a
// pest sits on cannot ripen past 85, so squashing matters.
import { hash2 } from './rng.js';

export function spawnPests(state) {
  const planted = state.beds.map((b, i) => (b.crop && !b.pest ? i : -1)).filter((i) => i >= 0);
  if (planted.length === 0) return;
  const r = hash2(state.seed, state.day * 19 + 2);
  if (r < 0.4) {
    const idx = planted[Math.floor(hash2(state.seed, state.day * 23 + 9) * planted.length)];
    state.beds[idx].pest = true;
  }
}

export function pestsEat(state) {
  for (const bed of state.beds) {
    if (bed.pest && bed.crop) bed.growth = Math.max(0, bed.growth - 15);
  }
}

export function squashPest(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed.pest) return false;
  bed.pest = false;
  return true;
}
