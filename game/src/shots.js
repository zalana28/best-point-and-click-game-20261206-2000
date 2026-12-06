// The screenshot scenes behind ?shot=start|play|puzzle|end. Each one plays the real
// rules forward from a fresh world by making the same clicks a player would — walk
// to a hotspot, then use the held item — stepped at a fixed 60 Hz, so the same seed
// always gives the same frame. No state is faked: the frame is what a short game
// really looks like.
import { HOTSPOTS } from './config.js';
import { clickHotspot, startGame, stepWorld, SCREEN_PLAY } from './world.js';

const STEP = 1 / 60;
const MAX_STEPS = 60 * 30;

function hotspot(id) {
  return HOTSPOTS.find((h) => h.id === id);
}

/** Walk Pip to a hotspot and let the queued use fire, stepping until he stops. */
function doClick(world, hotspotId, heldItemId) {
  clickHotspot(world, hotspotId, heldItemId ?? null);
  let guard = 0;
  while (world.player.walking && guard < MAX_STEPS) {
    stepWorld(world, STEP);
    guard += 1;
  }
}

/** Hold an inventory item, as if the player clicked its slot. */
function holdItem(world, itemId) {
  world.inventory.selected = itemId;
}

/** Talk to Mara: the opening exchange that hands Pip the oil can and the matches. */
function stageStart(world) {
  startGame(world);
  doClick(world, hotspot('mara'), null);
  world.mouse = { x: 500, y: 400 };
  world.hover = 'lamp';
}

/** Fill the lamp and light it: warm lamplight, and the key glinting on the shelf. */
function stagePlay(world) {
  stageStart(world);
  holdItem(world, 'oilcan');
  doClick(world, hotspot('lamp'), 'oilcan');
  holdItem(world, 'matches');
  doClick(world, hotspot('lamp'), 'matches');
  world.toast = null;
  world.mouse = { x: 740, y: 360 };
  world.hover = 'shelf';
}

/** Take the key, open the sea-chest, lift out the spare beacon lens. */
function stagePuzzle(world) {
  stagePlay(world);
  doClick(world, hotspot('shelf'), null);
  holdItem(world, 'lenskey');
  doClick(world, hotspot('chest'), 'lenskey');
  doClick(world, hotspot('chest'), null);
  world.mouse = { x: 1102, y: 520 };
  world.hover = 'chest';
}

/** Fit the lens to the beacon housing: the light is lit, the win screen shows. */
function stageEnd(world) {
  stagePuzzle(world);
  holdItem(world, 'lens');
  doClick(world, hotspot('window'), 'lens');
  world.toast = null;
  world.mouse = null;
  world.hover = null;
}

/**
 * Set `world` to the named scene (start, play, puzzle or end; any other name is
 * start) and return the screen to draw over it.
 */
export function stageShot(name, world) {
  world.screen = SCREEN_PLAY;
  if (name === 'play') stagePlay(world);
  else if (name === 'puzzle') stagePuzzle(world);
  else if (name === 'end') stageEnd(world);
  else stageStart(world);
  return { screen: world.screen };
}
