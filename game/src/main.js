// Boot and game loop for The Last Light of Gull Rock. Live play runs on
// requestAnimationFrame; a ?shot=start|play|puzzle|end URL stages one fixed scene
// and renders a single deterministic frame for screenshots.
import { VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { attachInput } from './input.js';
import { drawScene } from './render.js';
import { stageShot } from './shots.js';
import { createWorld, stepWorld } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '1');
const shotName = params.get('shot');
const world = createWorld(seed);
attachInput(canvas, world);
window.__world = world;

// A screenshot scene is one fixed frame: the staged world drawn at a fixed time,
// with fixed solve times so the win screen reads the same on every machine.
if (shotName) {
  const hint = document.getElementById('hint');
  if (hint) hint.style.display = 'none';
  stageShot(shotName, world);
  if (world.screen === 'win') {
    world.startedAt = 1000000;
    world.wonAt = 1000000 + 47000;
  }
  drawScene(ctx, world, 1200);
  window.__ready = true;
} else {
  let last = performance.now();
  let toastShownAt = null;
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (world.screen === 'play') stepWorld(world, dt);
    if (world.toast && toastShownAt === null) toastShownAt = now;
    if (world.toast && toastShownAt !== null && now - toastShownAt > 3500) {
      world.toast = null;
      toastShownAt = null;
    }
    drawScene(ctx, world, now);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  window.__ready = true;
}

export const GAME_VIEW = { width: VIEW_WIDTH, height: VIEW_HEIGHT };
