// Sunny Patch v7 — staged screenshot scenes. Each scene builds a real
// game state (newGame + scripted moves + direct staging of growth and
// inventory) so the screenshots are renders of the game's own code, at
// the moments that show it best. ?scene=grow|plant|harvest|autumn
import { newGame, addBasket, addLog } from './state.js';
import { plantSeed, startDay } from './actions.js';
import { CROPS } from './config.js';

function stageBed(state, i, crop, growth, opts = {}) {
  const bed = state.beds[i];
  bed.crop = crop;
  bed.growth = growth;
  bed.moisture = opts.moisture ?? 85;
  bed.fertility = opts.fertility ?? 3;
  bed.lastFamily = CROPS[crop].family;
  bed.composted = !!opts.composted;
  bed.pest = !!opts.pest;
  bed.bred = !!opts.bred;
  bed.pollinated = !!opts.pollinated;
}

function base(day, seed = 20261201) {
  const state = newGame(seed);
  state.day = day;
  state.coins = 120;
  state.level = 3;
  state.xp = 20;
  startDay(state);
  return state;
}

export function applyScene(name) {
  if (name === 'plant') {
    const s = base(2);
    s.coins = 46;
    s.level = 1;
    s.xp = 0;
    s.selectedSeed = 'tomato';
    stageBed(s, 0, 'lettuce', 8, { moisture: 90 });
    stageBed(s, 1, 'lettuce', 4, { moisture: 88 });
    stageBed(s, 4, 'strawberry', 12, { moisture: 80 });
    s.beds[2].moisture = 45;
    s.beds[3].moisture = 50;
    s.selectedBed = 2;
    s.log = ['Day 2 — Spring, Rain. The beds are soaked; plant the tomato seeds!', 'Neighbour wants 3 Lettuce — plant a few more.'];
    return s;
  }
  if (name === 'harvest') {
    const s = base(12);
    s.coins = 210;
    s.canLevel = 2;
    s.sprinkler = true;
    s.scarecrow = true;
    s.hive = true;
    s.hiveDays = 6;
    s.decorations = { flowers: true, pond: true, gnome: true, lantern: true };
    s.streak = 6;
    for (let i = 0; i < 12; i++) {
      const crops = ['tomato', 'corn', 'pumpkin', 'sunflower', 'strawberry', 'blueberry', 'carrot', 'lettuce', 'pumpcorn', 'sunberry', 'sunroot', 'moonmelon'];
      stageBed(s, i, crops[i], 100, { moisture: 95, fertility: 3, composted: i % 3 === 0 });
    }
    addBasket(s, 'tomato', 'Perfect', 2);
    addBasket(s, 'pumpkin', 'Gold', 1);
    addBasket(s, 'sunberry', 'Gold', 1);
    addBasket(s, 'corn', 'Normal', 2);
    s.honey = 2;
    s.preserves = { 'Berry Jam': 1 };
    s.preserveValue = { 'Berry Jam': 45 };
    s.seeds.sunberry = 1;
    s.seeds.moonmelon = 2;
    s.selectedSeed = 'pumpkin';
    s.selectedBed = 7;
    s.quests = [{ crop: 'pumpkin', need: 4, have: 4, reward: 32, done: true, text: 'Neighbour wants 4 Pumpkin' }];
    s.goal = { crop: 'tomato', need: 3, have: 3, reward: 25, xp: 15, done: true, text: "Today's goal: harvest 3 Tomato" };
    s.log = ['🎉 Festival in 2 days! Harvest 6 crops on day 14.', '🐝 Bees pollinated 3 beds (+8 growth).', '🍯 The hive yielded a jar of honey!'];
    return s;
  }
  if (name === 'autumn') {
    const s = base(20);
    s.coins = 165;
    s.canLevel = 1;
    s.sprinkler = true;
    s.decorations = { pond: true, gnome: true };
    s.streak = 4;
    stageBed(s, 0, 'pumpkin', 100, { moisture: 100, pest: true });
    stageBed(s, 1, 'pumpkin', 78, { moisture: 98 });
    stageBed(s, 2, 'carrot', 100, { moisture: 100 });
    stageBed(s, 3, 'carrot', 55, { moisture: 96 });
    stageBed(s, 4, 'sunroot', 62, { moisture: 94, bred: true });
    stageBed(s, 5, 'tomato', 40, { moisture: 92 });
    stageBed(s, 6, 'lettuce', 100, { moisture: 99 });
    stageBed(s, 7, 'sunflower', 88, { moisture: 97 });
    addBasket(s, 'pumpkin', 'Gold', 2);
    addBasket(s, 'carrot', 'Normal', 3);
    s.honey = 1;
    s.seeds.sunroot = 1;
    s.selectedSeed = 'carrot';
    s.selectedBed = 2;
    s.quests = [{ crop: 'carrot', need: 3, have: 2, reward: 26, done: false, text: 'Neighbour wants 3 Carrot' }];
    s.log = ['🐦 A bird stole your ripe Sunflower — the gnome guards beds 8-9 now.', 'Rain tonight — the soil is soaked for free.', '🧺 Mara the trader is here! She barters Moonmelon seed.'];
    s.traderHere = true;
    s.traderOffers = [
      { give: { crop: 'tomato', n: 3 }, get: { seed: 'moonmelon', n: 2 }, text: '3 Tomato → 2 Moonmelon seed', taken: false },
      { give: { honey: 2 }, get: { coins: 40 }, text: '2 Honey → 40 coins', taken: false },
      { give: { crop: 'pumpkin', n: 2 }, get: { coins: 55 }, text: '2 Pumpkin → 55 coins', taken: true },
    ];
    return s;
  }
  // Default: the cover — summer day 11, every growth stage on show.
  const s = base(11);
  s.coins = 148;
  s.canLevel = 1;
  s.hive = true;
  s.hiveDays = 5;
  s.sprinkler = false;
  s.decorations = { flowers: true };
  s.streak = 5;
  stageBed(s, 0, 'lettuce', 100, { fertility: 3, composted: true });
  stageBed(s, 1, 'strawberry', 72, { fertility: 3 });
  stageBed(s, 2, 'carrot', 45, { fertility: 2 });
  stageBed(s, 3, 'tomato', 18, { fertility: 2 });
  stageBed(s, 4, 'corn', 100, { fertility: 3, pest: true });
  stageBed(s, 5, 'sunflower', 58, { fertility: 3, pollinated: true });
  stageBed(s, 6, 'pumpkin', 30, { fertility: 2 });
  stageBed(s, 7, 'blueberry', 85, { fertility: 3, bred: true });
  stageBed(s, 8, 'sunberry', 66, { fertility: 3, bred: true });
  stageBed(s, 9, 'lettuce', 8, { fertility: 2 });
  stageBed(s, 10, 'pumpcorn', 50, { fertility: 3 });
  stageBed(s, 11, 'sunroot', 38, { fertility: 2 });
  addBasket(s, 'tomato', 'Perfect', 1);
  addBasket(s, 'strawberry', 'Gold', 2);
  addBasket(s, 'lettuce', 'Normal', 2);
  s.honey = 2;
  s.seeds.sunberry = 1;
  s.seeds.pumpkin = 2;
  s.selectedSeed = 'corn';
  s.selectedBed = 4;
  s.quests = [{ crop: 'pumpkin', need: 4, have: 1, reward: 32, done: false, text: 'Neighbour wants 4 Pumpkin' }];
  s.goal = { crop: 'tomato', need: 3, have: 1, reward: 25, xp: 15, done: false, text: "Today's goal: harvest 3 Tomato" };
  s.log = ['✿ Cross-pollination! A Sunberry seed landed in your pouch.', '🐝 Bees pollinated 3 beds (+8 growth).', 'Heatwave tomorrow — soak the beds!'];
  return s;
}

export { plantSeed };
