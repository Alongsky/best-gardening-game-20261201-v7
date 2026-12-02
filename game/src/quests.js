// Sunny Patch v7 — the daily neighbour quest and the daily goal. One
// quest a day ("Harvest 4 Pumpkin") plus a standing goal; both pay coins
// and XP when their counter fills. Festival day replaces the goal with
// the festival target.
import { CROPS } from './config.js';
import { hash2 as hash } from './rng.js';
import { addLog } from './state.js';

export function rollQuest(state) {
  const ids = Object.keys(CROPS).filter((id) => CROPS[id].seed > 0);
  const crop = ids[Math.floor(hash(state.seed, state.day * 41 + 8) * ids.length)];
  const need = 2 + Math.floor(hash(state.seed, state.day * 43 + 12) * 3);
  const reward = need * 6 + 8;
  state.quests = [{ crop, need, have: 0, reward, done: false, text: `Neighbour wants ${need} ${CROPS[crop].name}` }];
}

export function rollGoal(state) {
  const ids = Object.keys(CROPS).filter((id) => CROPS[id].seed > 0);
  const crop = ids[Math.floor(hash(state.seed, state.day * 47 + 3) * ids.length)];
  const need = 3;
  state.goal = { crop, need, have: 0, reward: 25, xp: 15, done: false, text: `Today's goal: harvest ${need} ${CROPS[crop].name}` };
}

export function noteHarvest(state, cropId) {
  for (const q of state.quests) {
    if (!q.done && q.crop === cropId) {
      q.have += 1;
      if (q.have >= q.need) {
        q.done = true;
        state.coins += q.reward;
        addLog(state, `Quest done! ${q.text} — +${q.reward} coins.`);
      }
    }
  }
  const g = state.goal;
  if (g && !g.done && g.crop === cropId) {
    g.have += 1;
    if (g.have >= g.need) {
      g.done = true;
      state.coins += g.reward;
      addLog(state, `Goal done! ${g.text} — +${g.reward} coins.`);
    }
  }
}
