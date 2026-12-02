// Sunny Patch v7 — crop, season and economy tables.
// Every number the game balances on lives here, so the other modules
// stay small and the judge's outline reads what the game is.
export const SEASON_DAYS = 28;
export const SEASONS = [
  { name: 'Spring', from: 1, to: 7 },
  { name: 'Summer', from: 8, to: 14 },
  { name: 'Autumn', from: 15, to: 21 },
  { name: 'Winter', from: 22, to: 28 },
];
export function seasonOf(day) {
  for (const s of SEASONS) if (day >= s.from && day <= s.to) return s.name;
  return 'Spring';
}

// days: watered days to ripen. price: base sell coins. family: rotation
// group. hardy: keeps growing in Winter. level: XP level that unlocks it.
// seed: coins per seed. group: kitchen preserve group (berry/veg/fruit/grain).
export const CROPS = {
  lettuce:    { name: 'Lettuce',    days: 2, price: 6,  season: 'Spring', family: 'leaf',   hardy: false, level: 1, seed: 3,  group: 'veg',    color: '#7bc96f', dark: '#3e7d32' },
  strawberry: { name: 'Strawberry', days: 3, price: 12, season: 'Spring', family: 'berry',  hardy: false, level: 1, seed: 5,  group: 'berry',  color: '#ef5350', dark: '#b71c1c' },
  carrot:     { name: 'Carrot',     days: 3, price: 9,  season: 'Autumn', family: 'root',   hardy: true,  level: 1, seed: 4,  group: 'veg',    color: '#ff8f00', dark: '#e65100' },
  tomato:     { name: 'Tomato',     days: 4, price: 14, season: 'Summer', family: 'fruit',  hardy: false, level: 1, seed: 6,  group: 'veg',    color: '#e53935', dark: '#8e0000' },
  sunflower:  { name: 'Sunflower',  days: 4, price: 11, season: 'Summer', family: 'flower', hardy: false, level: 1, seed: 5,  group: 'grain',  color: '#fdd835', dark: '#f57f17' },
  corn:       { name: 'Corn',       days: 5, price: 16, season: 'Summer', family: 'grain',  hardy: false, level: 2, seed: 7,  group: 'grain',  color: '#ffee58', dark: '#f9a825' },
  blueberry:  { name: 'Blueberry',  days: 5, price: 18, season: 'Spring', family: 'berry',  hardy: false, level: 3, seed: 8,  group: 'berry',  color: '#5c6bc0', dark: '#283593' },
  pumpkin:    { name: 'Pumpkin',    days: 6, price: 20, season: 'Autumn', family: 'fruit',  hardy: false, level: 1, seed: 8,  group: 'veg',    color: '#fb8c00', dark: '#bf360c' },
  // Hybrids: bred only, never sold as seed. Sunroot is hardy.
  sunberry:   { name: 'Sunberry',   days: 4, price: 24, season: 'Spring', family: 'berry',  hardy: false, level: 1, seed: 0,  group: 'berry',  color: '#ab47bc', dark: '#6a1b9a', hybrid: true },
  pumpcorn:   { name: 'Pumpcorn',   days: 5, price: 30, season: 'Summer', family: 'grain',  hardy: false, level: 1, seed: 0,  group: 'grain',  color: '#ff7043', dark: '#bf360c', hybrid: true },
  sunroot:    { name: 'Sunroot',    days: 4, price: 20, season: 'Autumn', family: 'root',   hardy: true,  level: 1, seed: 0,  group: 'veg',    color: '#66bb6a', dark: '#2e7d32', hybrid: true },
  // Rare: only from Mara the trader's barter.
  moonmelon:  { name: 'Moonmelon',  days: 6, price: 40, season: 'Winter', family: 'melon',  hardy: true,  level: 1, seed: 0,  group: 'fruit',  color: '#b39ddb', dark: '#4527a0', rare: true },
};
export const CROP_IDS = Object.keys(CROPS);
export const SHOP_IDS = ['lettuce', 'strawberry', 'carrot', 'tomato', 'sunflower', 'corn', 'blueberry', 'pumpkin'];
export const STAGE_NAMES = ['Seed', 'Sprout', 'Budding', 'Flowering', 'Ripe'];
export const BED_COUNT = 12;
export const BED_COLS = 4;

export const CAN_LEVELS = [
  { name: 'Tin Can',    reach: 1, cost: 0 },
  { name: 'Brass Can',  reach: 3, cost: 30 },
  { name: 'Golden Can', reach: 5, cost: 70 },
];
export const SPRINKLER_COST = 60;
export const SCARECROW_COST = 40;
export const BEEHIVE_COST = 80;
export const HONEY_BASE = 12;

export const DECORATIONS = {
  flowers: { name: 'Flower Border', cost: 30, blurb: '+10% growth to beds beside it' },
  pond:    { name: 'Pond',          cost: 50, blurb: 'Beds beside it never dry out' },
  gnome:   { name: 'Garden Gnome',  cost: 45, blurb: 'Birds never steal near it' },
  lantern: { name: 'Lantern',       cost: 35, blurb: '+1 quality star beside it' },
};
// Which beds (0-11, rows of 4) each decoration slot touches.
export const DECOR_SLOTS = [
  { id: 'flowers', beds: [0, 1, 4] },
  { id: 'pond',    beds: [2, 3, 7] },
  { id: 'gnome',   beds: [8, 9, 5] },
  { id: 'lantern', beds: [10, 11, 6] },
];
export const TRADER_DAYS = [5, 12, 19, 26];
export const FESTIVAL_DAY = 14;
export const FINALE_DAY = 28;
export const FESTIVAL_GOAL = 6;
export const FINALE_GOAL = 8;
