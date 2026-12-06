// Pointer and keyboard input: hover tracking for the cursor tag, clicks that walk
// Pip and use things, inventory slot clicks, and Esc to put an item away. All
// coordinates are scaled from the canvas's displayed size to its 1280x720 space.
import { INVENTORY_Y, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { clickFloor, clickHotspot, hotspotAt, startGame, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN, resetWorld } from './world.js';
import { inventoryToggleSelect } from './inventory.js';
import { playBlip, playChime, playSuccess } from './audio.js';

export function attachInput(canvas, world) {
  function toGameCoords(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW_WIDTH,
      y: ((event.clientY - rect.top) / rect.height) * VIEW_HEIGHT,
    };
  }

  canvas.addEventListener('pointermove', (event) => {
    const pos = toGameCoords(event);
    world.mouse = pos;
    if (world.screen !== SCREEN_PLAY) {
      world.hover = null;
      return;
    }
    if (pos.y >= INVENTORY_Y) {
      world.hover = null;
      return;
    }
    const hot = hotspotAt(world, pos.x, pos.y);
    world.hover = hot ? hot.id : null;
  });

  canvas.addEventListener('pointerleave', () => {
    world.mouse = null;
    world.hover = null;
  });

  canvas.addEventListener('pointerdown', (event) => {
    const pos = toGameCoords(event);
    if (world.screen === SCREEN_TITLE) {
      playBlip();
      startGame(world);
      return;
    }
    if (world.screen === SCREEN_WIN) {
      playChime();
      resetWorld(world);
      startGame(world);
      return;
    }
    if (pos.y >= INVENTORY_Y) {
      clickInventorySlot(world, pos.x, pos.y);
      return;
    }
    const hot = hotspotAt(world, pos.x, pos.y);
    const held = world.inventory.selected;
    if (hot) {
      playBlip();
      clickHotspot(world, hot, held);
    } else if (pos.y < 560) {
      playBlip();
      clickFloor(world, pos.x);
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      world.inventory.selected = null;
    }
    if (event.key >= '1' && event.key <= '4') {
      const itemId = world.inventory.items[Number(event.key) - 1];
      if (itemId) inventoryToggleSelect(world.inventory, itemId);
    }
  });
}

/** Clicking an inventory slot selects the item in it (or clears the selection). */
function clickInventorySlot(world, x, y) {
  if (y < INVENTORY_Y + 10 || y > INVENTORY_Y + 70) return;
  const index = Math.floor((x - 190) / 92);
  if (index < 0 || index > 3) return;
  const itemId = world.inventory.items[index];
  if (!itemId) return;
  playChime();
  inventoryToggleSelect(world.inventory, itemId);
}

/** Exposed for the playtest: does this click land on the win screen's replay area? */
export function isWinClick(world) {
  return world.screen === SCREEN_WIN;
}

export function playUseSound(kind) {
  if (kind === 'success') playSuccess();
  else if (kind === 'pickup') playChime();
  else playBlip();
}
