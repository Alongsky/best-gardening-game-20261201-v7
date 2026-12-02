// Sunny Patch v7 — the 3-day weather forecast and its planning hint.
// The hint is the point: rain tomorrow means skip watering today, a
// heatwave means soak the beds, snow means hardy crops only.
import { weatherForDay, WEATHER } from './weather.js';

export function forecastDays(state, n = 3) {
  const out = [];
  for (let d = 1; d <= n; d++) {
    const day = state.day + d;
    if (day > 28) break;
    out.push({ day, weather: weatherForDay(state.seed, day) });
  }
  return out;
}

export function forecastHint(state) {
  const next = forecastDays(state, 1)[0];
  if (!next) return 'Last day of the season — harvest everything!';
  const w = next.weather;
  if (w === 'rain' || w === 'storm' || w === 'snow') return `${WEATHER[w].label} tomorrow — skip watering.`;
  if (w === 'heatwave') return 'Heatwave tomorrow — soak the beds!';
  if (state.day >= 21) return 'Snow coming — hardy crops only.';
  return `${WEATHER[w].label} tomorrow — water as usual.`;
}
