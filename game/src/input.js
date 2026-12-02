// Sunny Patch v7 — mouse and keyboard input. Clicks are resolved against
// the hit regions render.js records each frame: beds (plant / water /
// harvest / squash), seed packets, shop buttons, trader offers and the
// End Day button. Keyboard: 1-8 pick a seed, Space ends the day.
import { hits } from './render.js';
import { clickBed, buySeed, endDay } from './actions.js';
import { upgradeCan, buySprinkler, buyScarecrow } from './tools.js';
import { buyHive } from './beehive.js';
import { pressFertiliser } from './compost.js';
import { cookPreserve, cookableGroups } from './kitchen.js';
import { acceptOffer } from './trader.js';
import { sellBasket } from './market.js';
import { buyDecoration } from './decorations.js';
import { addLog } from './state.js';
import { CROPS, DECOR_SLOTS } from './config.js';

function inside(r, x, y) {
  return r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function handleClick(state, x, y) {
  if (state.over) return;
  // Beds first: the garden is the hero.
  for (let i = 0; i < hits.beds.length; i++) {
    if (inside(hits.beds[i], x, y)) {
      state.selectedBed = i;
      clickBed(state, i);
      return;
    }
  }
  // Seed packets.
  for (const s of hits.seeds) {
    if (inside(s, x, y)) {
      state.selectedSeed = s.id;
      return;
    }
  }
  // Shop buttons.
  if (inside(hits.buttons.sell, x, y)) {
    const r = sellBasket(state);
    addLog(state, r.earned > 0 ? `Sold the basket for ${r.earned} coins!` : 'Nothing to sell yet.');
    return;
  }
  if (inside(hits.buttons.can, x, y)) {
    if (!upgradeCan(state)) addLog(state, 'Need more coins for the next can (or already Golden).');
    return;
  }
  if (inside(hits.buttons.sprinkler, x, y)) {
    if (!buySprinkler(state)) addLog(state, 'Sprinkler needs 60 coins (or is already installed).');
    return;
  }
  if (inside(hits.buttons.scarecrow, x, y)) {
    if (!buyScarecrow(state)) addLog(state, 'Scarecrow needs 40 coins (or is already up).');
    return;
  }
  if (inside(hits.buttons.hive, x, y)) {
    if (!buyHive(state)) addLog(state, 'Beehive needs 80 coins (or is already built).');
    return;
  }
  if (inside(hits.buttons.compost, x, y)) {
    if (!pressFertiliser(state)) addLog(state, 'Need 3 compost to press fertiliser (harvests give compost).');
    return;
  }
  if (inside(hits.buttons.kitchen, x, y)) {
    const groups = cookableGroups(state);
    const first = Object.keys(groups)[0];
    if (first) cookPreserve(state, first);
    else addLog(state, 'Kitchen needs 2 of one group (berries, veg or grain) in the basket.');
    return;
  }
  for (let i = 0; i < 3; i++) {
    if (inside(hits.buttons[`offer${i}`], x, y)) {
      if (!acceptOffer(state, i)) addLog(state, 'Not enough in the basket for that trade.');
      return;
    }
  }
  // Decoration strip: click a decoration's slot in the garden header.
  // (Hit boxes are computed from the same layout as render.js.)
  for (let s = 0; s < DECOR_SLOTS.length; s++) {
    const dx = 14 + 8 + s * 150;
    if (x >= dx && x <= dx + 140 && y >= 56 + 18 && y <= 56 + 48) {
      const id = DECOR_SLOTS[s].id;
      if (!buyDecoration(state, id)) addLog(state, `Need ${CROPS ? '' : ''}${state.decorations[id] ? 'already placed' : 'more coins'} for that decoration.`);
      return;
    }
  }
  if (inside(hits.buttons.endDay, x, y)) {
    endDay(state);
  }
}

export function handleKey(state, key) {
  if (state.over) return;
  const seedIds = ['lettuce', 'strawberry', 'carrot', 'tomato', 'sunflower', 'corn', 'blueberry', 'pumpkin'];
  const n = parseInt(key, 10);
  if (n >= 1 && n <= 8) {
    state.selectedSeed = seedIds[n - 1];
    return;
  }
  if (key === ' ' || key === 'Enter') {
    endDay(state);
  }
}

export function buySeedPacket(state, cropId) {
  return buySeed(state, cropId);
}
