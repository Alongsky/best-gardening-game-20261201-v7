// Sunny Patch v7 — one deterministic weather roll per day. Rain, storm
// and snow soak the soil for free; heatwaves dry it fast; Winter leans
// snowy, Summer leans hot. The forecast module reads the same rolls.
import { hash2 } from './rng.js';
import { seasonOf } from './config.js';

export const WEATHER = {
  sunny:    { icon: '☀', label: 'Sunny',    soak: false, dry: 20 },
  rain:     { icon: '🌧', label: 'Rain',     soak: true,  dry: 0 },
  storm:    { icon: '⛈', label: 'Storm',    soak: true,  dry: 0 },
  snow:     { icon: '❄', label: 'Snow',     soak: true,  dry: 0 },
  heatwave: { icon: '🔥', label: 'Heatwave', soak: false, dry: 45 },
};

export function weatherForDay(seed, day) {
  const r = hash2(seed, day * 7 + 3);
  const season = seasonOf(day);
  if (season === 'Winter') {
    if (r < 0.45) return 'snow';
    if (r < 0.62) return 'sunny';
    if (r < 0.8) return 'rain';
    return 'storm';
  }
  if (season === 'Summer') {
    if (r < 0.5) return 'sunny';
    if (r < 0.68) return 'heatwave';
    if (r < 0.85) return 'rain';
    return 'storm';
  }
  if (season === 'Autumn') {
    if (r < 0.42) return 'rain';
    if (r < 0.72) return 'sunny';
    if (r < 0.86) return 'storm';
    return 'snow';
  }
  // Spring
  if (r < 0.55) return 'sunny';
  if (r < 0.8) return 'rain';
  if (r < 0.92) return 'storm';
  return 'heatwave';
}

export function soakBeds(state) {
  for (const bed of state.beds) bed.moisture = 100;
}
