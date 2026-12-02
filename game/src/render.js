// Sunny Patch v7 — canvas renderer. One 1280x720 frame: a top bar, the
// 12-bed garden on the left, and a compact sidebar on the right carrying
// the 28-day calendar, the forecast, the seed pouch, the harvest basket,
// the market, the shop, the kitchen, the trader, quests and the log.
// Every panel is drawn every frame from state, so a screenshot always
// shows the real game. Hit regions are recorded for input.js.
import { CROPS, SEASONS, seasonOf, CAN_LEVELS, DECORATIONS, DECOR_SLOTS, FESTIVAL_DAY, FINALE_DAY, TRADER_DAYS } from './config.js';
import { stageOf, isRipe, isInSeason } from './plants.js';
import { favouriteCrop, priceFor, honeyPrice } from './market.js';
import { forecastDays, forecastHint } from './forecast.js';
import { festivalGoal } from './festival.js';
import { WEATHER, weatherForDay } from './weather.js';
import { canName } from './tools.js';
import { basketCount } from './state.js';

export const W = 1280;
export const H = 720;
export const hits = { beds: [], seeds: [], buttons: {} };

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = 'rgba(255,251,235,0.95)';
  rr(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = '#d7c9a3';
  ctx.lineWidth = 1;
  ctx.stroke();
  if (title) {
    ctx.fillStyle = '#5d4037';
    ctx.font = 'bold 12px Trebuchet MS, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(title, x + 8, y + 6);
  }
}

function text(ctx, s, x, y, size, color, align = 'left', bold = false) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? 'bold ' : ''}${size}px Trebuchet MS, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'top';
  ctx.fillText(s, x, y);
}

// Draw one plant at a growth stage inside a bed rect.
function drawPlant(ctx, cropId, stage, cx, cy, s) {
  const crop = CROPS[cropId];
  if (stage === 0) {
    ctx.fillStyle = '#5d4037';
    for (const [dx, dy] of [[-14, 6], [0, 10], [14, 6]]) {
      ctx.beginPath();
      ctx.arc(cx + dx * s, cy + dy * s, 3.5 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  const stemH = [0, 16, 30, 42, 52][stage] * s;
  ctx.strokeStyle = '#2e7d32';
  ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.moveTo(cx, cy + 14 * s);
  ctx.lineTo(cx, cy + 14 * s - stemH);
  ctx.stroke();
  // leaves
  ctx.fillStyle = '#43a047';
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(cx + dir * 10 * s, cy + 6 * s - stemH * 0.45, 9 * s, 4.5 * s, dir * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage >= 2) {
    ctx.fillStyle = crop.color;
    for (const dx of [-8, 8]) {
      ctx.beginPath();
      ctx.arc(cx + dx * s, cy + 12 * s - stemH, 4.5 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (stage >= 3) {
    ctx.fillStyle = '#fff176';
    ctx.beginPath();
    ctx.arc(cx, cy + 10 * s - stemH, 6 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.dark;
    ctx.beginPath();
    ctx.arc(cx, cy + 10 * s - stemH, 2.5 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage >= 4) {
    ctx.fillStyle = crop.color;
    for (const [dx, dy] of [[-12, -6], [12, -8], [0, -16]]) {
      ctx.beginPath();
      ctx.arc(cx + dx * s, cy + dy * s, 7 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath();
      ctx.arc(cx + dx * s - 2 * s, cy + dy * s - 2 * s, 2 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.color;
    }
    ctx.fillStyle = '#ffd54f';
    ctx.font = `bold ${Math.round(13 * s)}px Trebuchet MS, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('★', cx, cy - 30 * s);
  }
}

// A watering can, drawn tilted as if held over a bed.
function drawCan(ctx, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.25);
  ctx.fillStyle = color;
  rr(ctx, -16 * s, -10 * s, 32 * s, 22 * s, 5 * s);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.moveTo(14 * s, -4 * s);
  ctx.lineTo(26 * s, -14 * s);
  ctx.stroke();
  ctx.fillStyle = '#90caf9';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc((28 + i * 4) * s, (-10 + i * 6) * s, 2 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#5d4037';
  ctx.lineWidth = 2.5 * s;
  ctx.beginPath();
  ctx.arc(-16 * s, 1 * s, 8 * s, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.restore();
}

function drawDecorationIcon(ctx, id, x, y) {
  if (id === 'flowers') {
    for (const [dx, c] of [[-10, '#ef5350'], [0, '#fdd835'], [10, '#ab47bc']]) {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(x + dx, y, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#43a047';
    ctx.fillRect(x - 16, y + 6, 32, 4);
  } else if (id === 'pond') {
    ctx.fillStyle = '#4fc3f7';
    ctx.beginPath();
    ctx.ellipse(x, y + 2, 18, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.beginPath();
    ctx.ellipse(x - 5, y, 7, 3, -0.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'gnome') {
    ctx.fillStyle = '#e53935';
    ctx.beginPath();
    ctx.moveTo(x, y - 14);
    ctx.lineTo(x - 8, y + 2);
    ctx.lineTo(x + 8, y + 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffccbc';
    ctx.beginPath();
    ctx.arc(x, y + 4, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5d4037';
    ctx.fillRect(x - 7, y + 9, 14, 5);
  } else if (id === 'lantern') {
    ctx.fillStyle = '#ffb300';
    rr(ctx, x - 7, y - 12, 14, 20, 3);
    ctx.fill();
    ctx.fillStyle = '#fff176';
    ctx.fillRect(x - 4, y - 8, 8, 12);
    ctx.fillStyle = '#5d4037';
    ctx.fillRect(x - 8, y - 14, 16, 3);
  }
}

export function render(state, ctx) {
  // Sky + grass.
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#aee2ff');
  sky.addColorStop(0.5, '#d8f3dc');
  sky.addColorStop(1, '#c8e6a0');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // ---- Top bar ----
  ctx.fillStyle = 'rgba(46,125,50,0.92)';
  ctx.fillRect(0, 0, W, 46);
  text(ctx, '☀ Sunny Patch', 14, 10, 22, '#fffde7', 'left', true);
  const season = seasonOf(state.day);
  text(ctx, `Day ${state.day}/28 · ${season}`, 220, 13, 16, '#ffffff', 'left', true);
  const w = WEATHER[state.weatherToday];
  text(ctx, `${w.icon} ${w.label}`, 400, 13, 16, '#ffffff');
  text(ctx, `🪙 ${state.coins}`, 520, 13, 16, '#ffe082', 'left', true);
  text(ctx, `Lv ${state.level} · ${state.xp}/${state.level * 50} XP`, 620, 13, 16, '#ffffff');
  text(ctx, `🔥 Streak ${state.streak}d`, 780, 13, 16, '#ffffff');
  text(ctx, `🪣 ${canName(state)}`, 900, 13, 16, '#bbdefb', 'left', true);
  const fav = favouriteCrop(state.seed, state.day);
  text(ctx, `★ Favourite: ${CROPS[fav].name} ×2`, 1040, 13, 14, '#ffe082');

  // ---- Garden ----
  const gx = 14, gy = 56, bedW = 184, bedH = 148, gapX = 12, gapY = 12;
  panel(ctx, gx - 4, gy - 4, 4 * bedW + 3 * gapX + 8, 3 * bedH + 2 * gapY + 56, '🌱 Garden — click a bed to plant · water · harvest');
  // Decoration strip along the top of the garden.
  const decoY = gy + 18;
  for (const slot of DECOR_SLOTS) {
    const dx = gx + 8 + DECOR_SLOTS.indexOf(slot) * 150;
    const owned = !!state.decorations[slot.id];
    ctx.fillStyle = owned ? '#fff8e1' : 'rgba(255,255,255,0.45)';
    rr(ctx, dx, decoY, 140, 30, 6);
    ctx.fill();
    drawDecorationIcon(ctx, slot.id, dx + 16, decoY + 15);
    text(ctx, owned ? DECORATIONS[slot.id].name : `${DECORATIONS[slot.id].name} ${DECORATIONS[slot.id].cost}🪙`, dx + 30, decoY + 9, 10, owned ? '#5d4037' : '#8d6e63', 'left', owned);
  }
  // Beehive in the garden's top-right corner.
  if (state.hive) {
    const hx = gx + 4 * bedW + 3 * gapX - 74, hy = gy + 18;
    ctx.fillStyle = '#ffb300';
    rr(ctx, hx, hy, 64, 34, 6);
    ctx.fill();
    ctx.fillStyle = '#5d4037';
    ctx.fillRect(hx, hy + 10, 64, 2);
    ctx.fillRect(hx, hy + 20, 64, 2);
    text(ctx, '🐝 Hive', hx + 32, hy + 24, 10, '#4e342e', 'center', true);
  }
  hits.beds = [];
  for (let i = 0; i < 12; i++) {
    const col = i % 4, row = Math.floor(i / 4);
    const bx = gx + col * (bedW + gapX);
    const by = gy + 56 + row * (bedH + gapY);
    hits.beds.push({ x: bx, y: by, w: bedW, h: bedH });
    const bed = state.beds[i];
    const soilColor = bed.moisture > 60 ? '#6d4c41' : bed.moisture > 25 ? '#8d6e63' : '#a1887f';
    ctx.fillStyle = soilColor;
    rr(ctx, bx, by, bedW, bedH, 10);
    ctx.fill();
    ctx.strokeStyle = state.selectedBed === i ? '#ffd54f' : '#5d4037';
    ctx.lineWidth = state.selectedBed === i ? 3 : 1.5;
    rr(ctx, bx, by, bedW, bedH, 10);
    ctx.stroke();
    // moisture bar
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(bx + 8, by + bedH - 12, bedW - 16, 5);
    ctx.fillStyle = '#4fc3f7';
    ctx.fillRect(bx + 8, by + bedH - 12, (bedW - 16) * (bed.moisture / 100), 5);
    text(ctx, `Bed ${i + 1} · 💧${Math.round(bed.moisture)}%`, bx + 8, by + 6, 11, '#fff8e1', 'left', true);
    // fertility stars
    text(ctx, '★'.repeat(bed.fertility) + '☆'.repeat(3 - bed.fertility), bx + bedW - 8, by + 6, 11, '#ffd54f', 'right');
    if (bed.crop) {
      const stage = stageOf(bed);
      drawPlant(ctx, bed.crop, stage, bx + bedW / 2, by + bedH / 2 + 8, 1.15);
      const label = `${CROPS[bed.crop].name} · ${['Seed', 'Sprout', 'Budding', 'Flowering', 'RIPE'][stage]}`;
      text(ctx, label, bx + bedW / 2, by + 24, 12, '#ffffff', 'center', true);
      if (isInSeason(bed.crop, state.day)) text(ctx, 'in season!', bx + 8, by + 42, 10, '#c8e6c9', 'left');
      if (bed.bred) text(ctx, '✿ bred', bx + bedW - 8, by + 42, 11, '#f48fb1', 'right', true);
      if (bed.pollinated) text(ctx, '✿', bx + 10, by + 26, 12, '#ffee58', 'left');
      if (isRipe(bed)) {
        ctx.fillStyle = 'rgba(255,213,79,0.9)';
        rr(ctx, bx + bedW / 2 - 34, by + bedH - 34, 68, 18, 9);
        ctx.fill();
        text(ctx, 'READY!', bx + bedW / 2, by + bedH - 31, 11, '#4e342e', 'center', true);
      }
      if (bed.pest) {
        ctx.fillStyle = '#212121';
        ctx.beginPath();
        ctx.ellipse(bx + bedW - 26, by + 44, 9, 6, 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#d32f2f';
        rr(ctx, bx + bedW - 62, by + 58, 54, 16, 8);
        ctx.fill();
        text(ctx, 'PEST!', bx + bedW - 35, by + 61, 11, '#ffffff', 'center', true);
      }
    } else {
      text(ctx, 'empty — click to plant', bx + bedW / 2, by + bedH / 2, 12, 'rgba(255,248,225,0.75)', 'center');
      if (bed.lastFamily) text(ctx, `last: ${bed.lastFamily}`, bx + bedW / 2, by + bedH / 2 + 18, 10, 'rgba(255,248,225,0.6)', 'center');
    }
    // Watering can in hand over the selected bed (bottom-right, clear of labels).
    if (state.selectedBed === i) {
      drawCan(ctx, bx + bedW - 36, by + bedH - 46, 1, state.canLevel === 2 ? '#ffd54f' : state.canLevel === 1 ? '#bcaaa4' : '#90a4ae');
    }
  }
  // Festival bunting on day 14.
  if (state.day === FESTIVAL_DAY) {
    for (let x = 20; x < 800; x += 34) {
      ctx.fillStyle = ['#ef5350', '#fdd835', '#66bb6a', '#42a5f5'][Math.floor(x / 34) % 4];
      ctx.beginPath();
      ctx.moveTo(x, 60);
      ctx.lineTo(x + 16, 60);
      ctx.lineTo(x + 8, 74);
      ctx.closePath();
      ctx.fill();
    }
  }

  // ---- Sidebar ----
  const sx = 812, sw = 454;
  let y = 56;
  // Calendar
  panel(ctx, sx, y, sw, 108, '📅 Season calendar — 28 days');
  const calX = sx + 8, calY = y + 24, cellW = 62, cellH = 19;
  for (let d = 1; d <= 28; d++) {
    const cx = calX + ((d - 1) % 7) * cellW;
    const cy = calY + Math.floor((d - 1) / 7) * cellH;
    const wd = WEATHER[weatherForDay(state.seed, d)];
    ctx.fillStyle = d === state.day ? '#ffd54f' : d < state.day ? '#e0e0e0' : '#ffffff';
    ctx.fillRect(cx, cy, cellW - 2, cellH - 2);
    ctx.strokeStyle = '#bcaaa4';
    ctx.strokeRect(cx, cy, cellW - 2, cellH - 2);
    let label = `${d}${wd.icon}`;
    if (d === FESTIVAL_DAY) label = `${d}🎉`;
    if (d === FINALE_DAY) label = `${d}🏆`;
    if (TRADER_DAYS.includes(d)) label = `${d}🧺`;
    text(ctx, label, cx + 3, cy + 3, 11, d === state.day ? '#4e342e' : '#5d4037', 'left', d === state.day);
  }
  y += 116;
  // Forecast
  panel(ctx, sx, y, sw, 52, '🔮 3-day forecast');
  const fc = forecastDays(state);
  fc.forEach((f, i) => {
    text(ctx, `D${f.day} ${WEATHER[f.weather].icon} ${WEATHER[f.weather].label}`, sx + 10 + i * 130, y + 24, 12, '#5d4037', 'left', true);
  });
  text(ctx, forecastHint(state), sx + 10, y + 38, 11, '#2e7d32', 'left', true);
  y += 60;
  // Seeds
  panel(ctx, sx, y, sw, 62, '🌰 Seed pouch — click to pick');
  hits.seeds = [];
  const seedIds = ['lettuce', 'strawberry', 'carrot', 'tomato', 'sunflower', 'corn', 'blueberry', 'pumpkin', 'sunberry', 'pumpcorn', 'sunroot', 'moonmelon'];
  seedIds.forEach((id, i) => {
    const px = sx + 8 + (i % 6) * 74;
    const py = y + 22 + Math.floor(i / 6) * 20;
    hits.seeds.push({ id, x: px, y: py, w: 70, h: 18 });
    const owned = state.seeds[id] ?? 0;
    const locked = CROPS[id].level > state.level;
    ctx.fillStyle = state.selectedSeed === id ? '#ffe082' : '#ffffff';
    ctx.fillRect(px, py, 70, 18);
    ctx.strokeStyle = state.selectedSeed === id ? '#f9a825' : '#bcaaa4';
    ctx.strokeRect(px, py, 70, 18);
    const label = locked ? `${CROPS[id].name} 🔒Lv${CROPS[id].level}` : `${CROPS[id].name} ×${owned}`;
    text(ctx, label, px + 35, py + 3, 10, owned > 0 && !locked ? '#5d4037' : '#9e9e9e', 'center', state.selectedSeed === id);
  });
  y += 70;
  // Basket + market
  // Basket + market: items flow in two columns, panel sized to fit.
  const basketLines = [];
  for (const [crop, slot] of Object.entries(state.basket)) {
    if (slot.n <= 0) continue;
    const parts = ['Normal', 'Gold', 'Perfect'].filter((q) => slot[q] > 0).map((q) => `${slot[q]}${q === 'Normal' ? '' : q === 'Gold' ? '★' : '★★'}`).join(' ');
    basketLines.push(`${CROPS[crop].name} ${parts} @${priceFor(state, crop)}🪙`);
  }
  if (state.honey > 0) basketLines.push(`🍯 Honey ×${state.honey} @${honeyPrice(state)}🪙`);
  for (const [name, n] of Object.entries(state.preserves)) {
    basketLines.push(`🍯 ${name} ×${n} @${state.preserveValue[name]}🪙`);
  }
  const basketRows = Math.max(1, Math.ceil(basketLines.length / 2));
  const basketH = 24 + basketRows * 14 + 24;
  panel(ctx, sx, y, sw, basketH, `🧺 Harvest basket (${basketCount(state)}) — sell at market`);
  if (!basketLines.length) {
    text(ctx, 'Empty — harvest ripe crops to fill it.', sx + 10, y + 24, 11, '#8d6e63');
  } else {
    basketLines.forEach((line, i) => {
      const lx = sx + 10 + (i % 2) * 228;
      const ly = y + 24 + Math.floor(i / 2) * 14;
      text(ctx, line, lx, ly, 11, '#5d4037');
    });
  }
  const sellY = y + 24 + basketRows * 14 + 4;
  text(ctx, 'Sell all: market pays now', sx + 10, sellY, 11, '#2e7d32', 'left', true);
  hits.buttons.sell = { x: sx + sw - 92, y: sellY - 2, w: 84, h: 20 };
  ctx.fillStyle = '#43a047';
  rr(ctx, sx + sw - 92, sellY - 2, 84, 20, 5);
  ctx.fill();
  text(ctx, 'SELL ALL', sx + sw - 50, sellY + 2, 11, '#ffffff', 'center', true);
  y += basketH + 8;
  // Shop
  panel(ctx, sx, y, sw, 74, '🛒 Shop — tools, hive, compost & kitchen');
  const shopLines = [
    [`${canName(state)} → ${CAN_LEVELS[state.canLevel + 1] ? CAN_LEVELS[state.canLevel + 1].name + ' ' + CAN_LEVELS[state.canLevel + 1].cost + '🪙' : 'MAX'}`, 'can'],
    [state.sprinkler ? 'Sprinkler ✓ owned' : `Sprinkler 60🪙`, 'sprinkler'],
    [state.scarecrow ? 'Scarecrow ✓ owned' : 'Scarecrow 40🪙', 'scarecrow'],
    [state.hive ? `Beehive ✓ (${state.honey}🍯)` : 'Beehive 80🪙', 'hive'],
    [`Compost ${state.compost} → fertiliser ${state.fertiliser} (press: 3→1)`, 'compost'],
    [`Kitchen: ${state.kitchen.map((k) => k.name).join(', ') || 'idle'} — cook 2 crops`, 'kitchen'],
  ];
  shopLines.forEach(([label, key], i) => {
    const px = sx + 10 + (i % 2) * 228;
    const py = y + 22 + Math.floor(i / 2) * 17;
    hits.buttons[key] = { x: px, y: py - 2, w: 218, h: 15 };
    text(ctx, label, px, py, 11, '#5d4037');
  });
  y += 82;
  // Trader
  panel(ctx, sx, y, sw, state.traderHere ? 66 : 34, '🧺 Mara the trader');
  if (state.traderHere) {
    state.traderOffers.forEach((o, i) => {
      text(ctx, `${o.taken ? '✓ ' : ''}${o.text}`, sx + 10, y + 22 + i * 14, 11, o.taken ? '#9e9e9e' : '#5d4037');
      hits.buttons[`offer${i}`] = { x: sx + sw - 60, y: y + 20 + i * 14, w: 52, h: 14 };
      if (!o.taken) text(ctx, 'TRADE', sx + sw - 34, y + 22 + i * 14, 10, '#1565c0', 'center', true);
    });
  } else {
    const next = TRADER_DAYS.find((d) => d > state.day);
    text(ctx, next ? `Next visit: day ${next} — she barters Moonmelon seed.` : 'Her season visits are done.', sx + 10, y + 22, 11, '#8d6e63');
  }
  y += state.traderHere ? 74 : 42;
  // Quests + goal
  const fg = festivalGoal(state);
  panel(ctx, sx, y, sw, fg ? 78 : 60, '📜 Quests & goals');
  state.quests.forEach((q, i) => {
    text(ctx, `${q.done ? '✓' : '•'} ${q.text} ${q.have}/${q.need} (+${q.reward}🪙)`, sx + 10, y + 22 + i * 14, 11, q.done ? '#2e7d32' : '#5d4037', 'left', q.done);
  });
  if (state.goal) {
    text(ctx, `${state.goal.done ? '✓' : '•'} ${state.goal.text} ${state.goal.have}/${state.goal.need} (+${state.goal.reward}🪙)`, sx + 10, y + 36, 11, state.goal.done ? '#2e7d32' : '#5d4037', 'left', state.goal.done);
  }
  if (fg) text(ctx, `${fg.text} ${fg.have}/${fg.need} (+${fg.reward}🪙 +${fg.xp} XP)`, sx + 10, y + 50, 11, '#c62828', 'left', true);
  y += fg ? 86 : 68;
  // Log
  panel(ctx, sx, y, sw, Math.max(40, 700 - y), '📋 Garden log');
  state.log.slice(0, 4).forEach((line, i) => {
    text(ctx, line.length > 72 ? line.slice(0, 72) + '…' : line, sx + 10, y + 22 + i * 13, 10, '#6d4c41');
  });
  // End day button + season-over overlay
  hits.buttons.endDay = { x: 14, y: 668, w: 160, h: 36 };
  ctx.fillStyle = state.over ? '#9e9e9e' : '#2e7d32';
  rr(ctx, 14, 668, 160, 36, 8);
  ctx.fill();
  text(ctx, state.over ? 'Season over!' : '🌙 End day →', 94, 678, 15, '#ffffff', 'center', true);
  if (state.over) {
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(0, 46, W, H - 46);
    ctx.fillStyle = '#fffde7';
    rr(ctx, 390, 240, 500, 150, 12);
    ctx.fill();
    text(ctx, '🏆 Season complete!', 640, 270, 24, '#2e7d32', 'center', true);
    text(ctx, `Harvested ${state.stats.harvested} crops · earned ${state.stats.earned} coins`, 640, 310, 15, '#5d4037', 'center');
    text(ctx, `Bred ${state.stats.bred} hybrids · cooked ${state.stats.cooked} preserves · ${state.stats.traded} trades`, 640, 335, 15, '#5d4037', 'center');
    text(ctx, `Level ${state.level} · best watering streak ${state.bestStreak} days`, 640, 360, 15, '#5d4037', 'center');
  }
}
