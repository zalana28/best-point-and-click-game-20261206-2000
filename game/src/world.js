// The world: Pip's position, the puzzle flags, the dialogue line on screen, and
// the rules that turn a click on a hotspot (with or without a held item) into a
// walk, an action, and a new line of dialogue. Walking and using answer at once:
// clicking a hotspot sends Pip walking there, and the use fires when he arrives.
import {
  CHEST_SPOT, FLOOR_Y, HOTSPOTS, LAMP_SPOT, MARA_SPOT, PLAYER_START,
  SHELF_SPOT, WALK_SPEED, WINDOW_SPOT, ITEMS,
} from './config.js';
import { maraGreeting, maraWrongUse, pipLook, pipUse } from './dialogue.js';
import {
  createInventory, inventoryAdd, inventoryClearSelection, inventoryHas,
  inventoryRemove,
} from './inventory.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';

export function createWorld(seed) {
  return {
    seed,
    screen: SCREEN_TITLE,
    player: { x: PLAYER_START.x, y: PLAYER_START.y, facing: -1, walking: false, targetX: null },
    walkQueue: [],
    pendingAction: null,
    flags: {
      metMara: false, lampFilled: false, lampLit: false,
      keyTaken: false, chestOpen: false, lensTaken: false, beaconLit: false,
    },
    inventory: createInventory(),
    dialogue: { speaker: 'Pip', text: 'Click Old Mara to begin — the storm is coming, and the beacon lamp is dry.' },
    clicks: 0,
    startedAt: null,
    wonAt: null,
    toast: null,
    hover: null,
  };
}

export function resetWorld(world) {
  const fresh = createWorld(world.seed);
  Object.keys(fresh).forEach((key) => { world[key] = fresh[key]; });
}

export function startGame(world) {
  world.screen = SCREEN_PLAY;
  world.startedAt = Date.now();
  world.dialogue = { speaker: 'Pip', text: 'Click Old Mara to begin — the storm is coming, and the beacon lamp is dry.' };
}

export function hotspotAt(world, x, y) {
  for (let i = HOTSPOTS.length - 1; i >= 0; i -= 1) {
    const h = HOTSPOTS[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

function spotFor(hotspotId) {
  if (hotspotId === 'mara') return MARA_SPOT;
  if (hotspotId === 'lamp' || hotspotId === 'table') return LAMP_SPOT;
  if (hotspotId === 'shelf') return SHELF_SPOT;
  if (hotspotId === 'chest') return CHEST_SPOT;
  if (hotspotId === 'window') return WINDOW_SPOT;
  return { x: 640, y: FLOOR_Y };
}

/** Send Pip walking to a floor x, then run `action` when he arrives. */
export function walkTo(world, x, action) {
  const clamped = Math.max(70, Math.min(1210, x));
  world.player.targetX = clamped;
  world.player.walking = true;
  world.pendingAction = action ?? null;
}

/** One simulation step: move Pip, fire the queued action on arrival. */
export function stepWorld(world, dt) {
  const p = world.player;
  if (!p.walking || p.targetX === null) return;
  const dx = p.targetX - p.x;
  const step = WALK_SPEED * dt;
  if (Math.abs(dx) <= step) {
    p.x = p.targetX;
    p.walking = false;
    p.targetX = null;
    const action = world.pendingAction;
    world.pendingAction = null;
    if (action) action();
  } else {
    p.x += Math.sign(dx) * step;
    p.facing = Math.sign(dx);
  }
}

/** The click handler: a hotspot click walks Pip there, then the hotspot answers. */
export function clickHotspot(world, hotspot, heldItemId) {
  world.clicks += 1;
  const spot = spotFor(hotspot.id);
  walkTo(world, spot.x, () => resolveHotspot(world, hotspot, heldItemId));
}

/** A bare floor click: Pip just walks there. */
export function clickFloor(world, x) {
  world.clicks += 1;
  inventoryClearSelection(world.inventory);
  walkTo(world, x, null);
}

function say(world, speaker, text) {
  world.dialogue = { speaker, text };
}

function resolveHotspot(world, hotspot, heldItemId) {
  const f = world.flags;
  const inv = world.inventory;

  if (hotspot.id === 'mara') {
    if (!f.metMara) {
      f.metMara = true;
      inventoryAdd(inv, 'oilcan');
      inventoryAdd(inv, 'matches');
      say(world, 'Mara', 'Pip! The beacon lamp is dry and the storm is coming. Take my oil can and my matches — fill the lamp, light it, and mind the lens.');
      world.toast = 'Picked up: Oil can, Matches';
    } else {
      say(world, 'Mara', maraGreeting(f));
    }
    return;
  }

  if (heldItemId) {
    const line = pipUse(heldItemId, hotspot.id, f);
    if (line) {
      applyUse(world, heldItemId, hotspot.id);
      say(world, 'Pip', line);
      return;
    }
    say(world, 'Mara', maraWrongUse(heldItemId, f));
    return;
  }

  if (hotspot.id === 'lamp' && !f.metMara) {
    say(world, 'Pip', 'The brass lamp is dry. Mara would know where the oil is — I should talk to her first.');
    return;
  }
  if (hotspot.id === 'lamp' && !f.lampFilled) {
    say(world, 'Pip', 'The lamp is dry. I need oil — and I have the oil can now. Select it below, then click the lamp.');
    return;
  }
  if (hotspot.id === 'lamp' && f.lampFilled && !f.lampLit) {
    say(world, 'Pip', 'The lamp is full of oil. One match will light it — select the matches, then click the lamp.');
    return;
  }
  if (hotspot.id === 'shelf' && f.lampLit && !f.keyTaken) {
    applyUse(world, null, 'shelf');
    say(world, 'Pip', 'Got it — a small iron key, cold from the dark.');
    world.toast = 'Picked up: Lens key';
    return;
  }
  if (hotspot.id === 'chest' && f.chestOpen && !f.lensTaken) {
    applyUse(world, null, 'chest');
    say(world, 'Pip', 'I lift the spare beacon lens out of the oilcloth. Heavy. Perfect.');
    world.toast = 'Picked up: Beacon lens';
    return;
  }
  say(world, 'Pip', pipLook(hotspot.id, f));
}

/** Apply the state change of a successful use. Called only after pipUse approved it. */
function applyUse(world, itemId, hotspotId) {
  const f = world.flags;
  const inv = world.inventory;
  if (hotspotId === 'lamp' && itemId === 'oilcan') {
    f.lampFilled = true;
    inventoryRemove(inv, 'oilcan');
  } else if (hotspotId === 'lamp' && itemId === 'matches') {
    f.lampLit = true;
    inventoryRemove(inv, 'matches');
  } else if (hotspotId === 'shelf' && f.lampLit) {
    f.keyTaken = true;
    inventoryAdd(inv, 'lenskey');
  } else if (hotspotId === 'chest' && itemId === 'lenskey') {
    f.chestOpen = true;
    inventoryRemove(inv, 'lenskey');
  } else if (hotspotId === 'chest' && f.chestOpen) {
    f.lensTaken = true;
    inventoryAdd(inv, 'lens');
  } else if (hotspotId === 'window' && itemId === 'lens') {
    f.beaconLit = true;
    inventoryRemove(inv, 'lens');
    world.screen = SCREEN_WIN;
    world.wonAt = Date.now();
  }
}

/** How many puzzle steps are done, for the win screen and the progress dots. */
export function progressSteps(world) {
  const f = world.flags;
  return [f.metMara, f.lampFilled, f.lampLit, f.keyTaken, f.chestOpen, f.lensTaken, f.beaconLit]
    .filter(Boolean).length;
}

export function inventoryItemName(itemId) {
  return ITEMS[itemId] ? ITEMS[itemId].name : itemId;
}

export function playerHas(world, itemId) {
  return inventoryHas(world.inventory, itemId);
}
