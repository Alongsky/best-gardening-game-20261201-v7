// Sunny Patch v7 — boot. Reads ?scene= from the URL for staged
// screenshots, otherwise starts a fresh season; wires the canvas click
// and keyboard handlers and repaints on every state change.
import { newGame } from './state.js';
import { startDay } from './actions.js';
import { render, W, H } from './render.js';
import { handleClick, handleKey } from './input.js';
import { applyScene } from './scenes.js';

const canvas = document.getElementById('game');
canvas.width = W;
canvas.height = H;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const scene = params.get('scene');
let state;
if (scene) {
  state = applyScene(scene);
} else {
  state = newGame();
  startDay(state);
}

function draw() {
  render(state, ctx);
}

canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * W;
  const y = ((e.clientY - rect.top) / rect.height) * H;
  handleClick(state, x, y);
  draw();
});

window.addEventListener('keydown', (e) => {
  handleKey(state, e.key);
  draw();
});

draw();
