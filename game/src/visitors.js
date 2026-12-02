// Sunny Patch v7 — garden visitors. A bee adds growth, a ladybug eats a
// pest, and a bird steals a ripe crop unless the scarecrow stands or a
// garden gnome guards the bed. One visitor a day at most, seeded.
import { hash2 } from './rng.js';
import { isRipe } from './plants.js';

export function visitToday(state) {
  const r = hash2(state.seed, state.day * 29 + 4);
  if (r < 0.3) return 'bee';
  if (r < 0.5) return 'ladybug';
  if (r < 0.65) return 'bird';
  return null;
}

export function applyVisitor(state, kind) {
  if (!kind) return null;
  if (kind === 'bee') {
    const planted = state.beds.map((b, i) => (b.crop && !isRipe(b) ? i : -1)).filter((i) => i >= 0);
    if (!planted.length) return null;
    const idx = planted[Math.floor(hash2(state.seed, state.day * 31 + 1) * planted.length)];
    state.beds[idx].growth = Math.min(100, state.beds[idx].growth + 12);
    state.beds[idx].pollinated = true;
    state.visitors.push(`🐝 A bee visited bed ${idx + 1} (+12 growth)!`);
    return 'bee';
  }
  if (kind === 'ladybug') {
    const pestBed = state.beds.findIndex((b) => b.pest);
    if (pestBed < 0) return null;
    state.beds[pestBed].pest = false;
    state.visitors.push(`🐞 A ladybug ate the pest on bed ${pestBed + 1}!`);
    return 'ladybug';
  }
  // bird
  const ripe = state.beds.map((b, i) => (isRipe(b) ? i : -1)).filter((i) => i >= 0);
  if (!ripe.length) return null;
  const guarded = state.scarecrow || state.decorations.gnome;
  const idx = ripe[Math.floor(hash2(state.seed, state.day * 37 + 6) * ripe.length)];
  if (guarded) {
    state.visitors.push(state.scarecrow ? '🐦 A bird circled, but the scarecrow kept it away!' : '🐦 A bird circled, but the gnome kept it away!');
    return 'bird-blocked';
  }
  const crop = state.beds[idx].crop;
  state.beds[idx].crop = null;
  state.beds[idx].growth = 0;
  state.visitors.push(`🐦 A bird stole your ripe ${crop} from bed ${idx + 1}!`);
  return 'bird';
}
