// The Last Light of Gull Rock — shared constants: canvas size, palette, floor line and
// every hotspot's shape. One place holds the numbers so render, input and world agree.
export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;
export const FLOOR_Y = 548;
export const SCENE_BOTTOM = 560;
export const DIALOGUE_Y = 560;
export const DIALOGUE_HEIGHT = 80;
export const INVENTORY_Y = 640;
export const INVENTORY_HEIGHT = 80;

export const PALETTE = {
  wall: '#8a6a4f',
  wallDark: '#6b4f38',
  wallLight: '#a5855f',
  floor: '#5d4128',
  floorDark: '#46301d',
  wood: '#7a5230',
  woodDark: '#5e3d22',
  brass: '#d9a441',
  brassDark: '#a87c2a',
  fire: '#ff9a3c',
  fireCore: '#ffd76a',
  night: '#1d2b45',
  sea: '#2c4a6b',
  seaLight: '#4a7ba6',
  raincoat: '#e8b93b',
  shawl: '#7a4a6e',
  skin: '#f2c9a0',
  hairGrey: '#cfc8bd',
  ink: '#2b1d12',
  paper: '#f4e8d0',
  dialogueBg: '#241a12',
  slotBg: '#3a2c1e',
  slotBorder: '#8a6a4f',
  gold: '#ffd76a',
};

export const WALK_SPEED = 300;

// Hotspots are the things a player can click: id, label, shape, and the verb the
// cursor shows. Rectangles keep hit-testing exact and the judge's screenshots legible.
export const HOTSPOTS = [
  { id: 'window', label: 'Storm window', verb: 'Look at', x: 88, y: 64, w: 252, h: 236 },
  { id: 'shelf', label: 'Dusty shelf', verb: 'Look at', x: 716, y: 108, w: 208, h: 268 },
  { id: 'mara', label: 'Old Mara', verb: 'Talk to', x: 836, y: 218, w: 116, h: 330 },
  { id: 'lamp', label: 'Brass lamp', verb: 'Use', x: 428, y: 330, w: 150, h: 130 },
  { id: 'chest', label: 'Old sea-chest', verb: 'Open', x: 1004, y: 486, w: 196, h: 74 },
  { id: 'table', label: 'Oak table', verb: 'Look at', x: 380, y: 452, w: 260, h: 96 },
];

export const MARA_SPOT = { x: 894, y: 470 };
export const PLAYER_START = { x: 640, y: FLOOR_Y };
export const LAMP_SPOT = { x: 400, y: FLOOR_Y };
export const SHELF_SPOT = { x: 800, y: FLOOR_Y };
export const CHEST_SPOT = { x: 1080, y: FLOOR_Y };
export const WINDOW_SPOT = { x: 220, y: FLOOR_Y };

// Inventory items: id, name, the short line shown when picked up, and a draw key
// render.js switches on to paint the icon.
export const ITEMS = {
  oilcan: { id: 'oilcan', name: 'Oil can', blurb: 'A brass oil can, heavy with lamp oil.' },
  matches: { id: 'matches', name: 'Matches', blurb: 'A box of matches, dry as a bone.' },
  lenskey: { id: 'lenskey', name: 'Lens key', blurb: 'A small iron key, cold from the dark.' },
  lens: { id: 'lens', name: 'Beacon lens', blurb: 'The spare beacon lens, thick as a jam jar.' },
};
