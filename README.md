[![Sunny Patch](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Rank](https://make.fun/badge/best-gardening-game-20261201-2200/Alongsky/best-gardening-game-20261201-v7/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Reward](https://make.fun/badge/best-gardening-game-20261201-2200/Alongsky/best-gardening-game-20261201-v7/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

# Sunny Patch v7 — a gardening game

Grow a garden through a 28-day season: 12 beds, 8 shop crops plus 3 bred
hybrids and a rare trader-only Moonmelon, 5 growth stages, watering-can
upgrades, sprinklers, scarecrows, compost and fertiliser, soil fertility
and rotation, a market with daily prices and a 2× favourite crop, garden
visitors, pests, watering streaks, weather with heatwaves and snow, a
3-day forecast, daily neighbour quests, XP and levels — and v7's new
systems: garden decorations that shape growth, Mara the travelling
trader with barter offers, a kitchen that cooks harvests into preserves,
and a Grand Harvest finale on day 28.

## Play

Serve `game/` with any static server and open `game/index.html` in
desktop Chrome. Click a bed to plant the selected seed, water it, or
harvest it when ripe. Click a seed packet to pick it, shop buttons to
buy tools, and **End day** to sleep and grow the garden overnight.
Keys 1–8 pick seeds; Space ends the day.

## Layout

- `game/index.html`, `game/style.css` — page and canvas
- `game/src/config.js` — crops, seasons, prices, decorations, trader days
- `game/src/rng.js` — seeded RNG (the season is deterministic)
- `game/src/state.js` — game state, basket, XP
- `game/src/weather.js` — daily weather rolls
- `game/src/soil.js` — fertility stars and rotation
- `game/src/plants.js` — growth, stages, season rules
- `game/src/market.js` — prices, favourite crop, selling
- `game/src/quality.js` — Normal / Gold / Perfect harvests
- `game/src/pests.js` — bugs that eat growth overnight
- `game/src/visitors.js` — bees, ladybugs and thieving birds
- `game/src/progress.js` — levels and unlocks
- `game/src/quests.js` — daily neighbour quests and goals
- `game/src/compost.js` — compost bin and fertiliser
- `game/src/tools.js` — watering cans, sprinkler, scarecrow
- `game/src/breeding.js` — cross-pollination into hybrid seeds
- `game/src/beehive.js` — pollination and the honey economy
- `game/src/forecast.js` — 3-day forecast and planning hints
- `game/src/festival.js` — day-14 Harvest Festival, day-28 Grand Harvest
- `game/src/decorations.js` — flower border, pond, gnome, lantern
- `game/src/trader.js` — Mara's barter visits
- `game/src/kitchen.js` — jam, pickles and pies from harvests
- `game/src/actions.js` — planting, watering, harvesting, the night cycle
- `game/src/render.js` — the 1280×720 canvas frame
- `game/src/input.js` — mouse and keyboard
- `game/src/scenes.js` — staged states for the screenshots
- `game/src/main.js` — boot
- `main.ts` — hands the game in (copies `game/` + `screenshots/`, writes `dossier.json`)

## Screenshots

`1-grow.jpg` (cover), `2-plant.jpg`, `3-harvest.jpg`, `4-autumn.jpg` —
real headless-Chrome renders of the game (`?scene=grow|plant|harvest|autumn`).

## License

MIT — see `LICENSE`.
