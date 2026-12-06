// The painter: every pixel of Gull Rock is drawn here on one canvas — the cottage
// interior, the storm window, Mara, Pip, the dialogue bar and the inventory strip.
// No image files: gradients, arcs and polygons only, so the game stays offline and
// the same seed always paints the same frame.
import {
  DIALOGUE_HEIGHT, DIALOGUE_Y, FLOOR_Y, HOTSPOTS, INVENTORY_HEIGHT, INVENTORY_Y,
  ITEMS, PALETTE, SCENE_BOTTOM, VIEW_HEIGHT, VIEW_WIDTH,
} from './config.js';
import { seededValues } from './random.js';
import { WIN_LINE, WIN_SUB } from './dialogue.js';
import { progressSteps } from './world.js';

const DUST = seededValues(7, 40);
const RAIN = seededValues(21, 36);
const GRAIN = seededValues(99, 300);

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

export function drawScene(ctx, world, timeMs) {
  const f = world.flags;
  const lit = f.lampLit;
  const t = timeMs / 1000;

  // --- walls and floor ---
  const wallGrad = ctx.createLinearGradient(0, 0, 0, SCENE_BOTTOM);
  wallGrad.addColorStop(0, lit ? '#9a7a58' : PALETTE.wall);
  wallGrad.addColorStop(1, lit ? '#7d5f43' : PALETTE.wallDark);
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, VIEW_WIDTH, SCENE_BOTTOM);
  ctx.fillStyle = lit ? 'rgba(255,190,90,0.10)' : 'rgba(20,30,60,0.25)';
  ctx.fillRect(0, 0, VIEW_WIDTH, SCENE_BOTTOM);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(0, 500, VIEW_WIDTH, 12);
  const floorGrad = ctx.createLinearGradient(0, 512, 0, SCENE_BOTTOM);
  floorGrad.addColorStop(0, PALETTE.floor);
  floorGrad.addColorStop(1, PALETTE.floorDark);
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, 512, VIEW_WIDTH, SCENE_BOTTOM - 512);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let x = 40; x < VIEW_WIDTH; x += 90) {
    ctx.beginPath(); ctx.moveTo(x, 512); ctx.lineTo(x - 14, SCENE_BOTTOM); ctx.stroke();
  }
  // framed chart on the wall
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(560, 70, 120, 90);
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(568, 78, 104, 74);
  ctx.strokeStyle = '#5e7a8a';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(580, 140); ctx.quadraticCurveTo(620, 100, 660, 132); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(580, 118); ctx.quadraticCurveTo(625, 128, 662, 100); ctx.stroke();
  ctx.fillStyle = '#a33';
  ctx.beginPath(); ctx.arc(620, 116, 4, 0, Math.PI * 2); ctx.fill();

  drawWindow(ctx, world, t);
  drawShelf(ctx, world, t);
  drawFireplace(ctx, world, t);
  drawTableAndLamp(ctx, world, t);
  drawChest(ctx, world, t);
  drawMara(ctx, world, t);
  drawPip(ctx, world, t);
  drawDust(ctx, world, t);
  drawHotspotHints(ctx, world);

  // vignette
  const vig = ctx.createRadialGradient(640, 300, 240, 640, 300, 820);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(10,6,2,0.45)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, VIEW_WIDTH, SCENE_BOTTOM);

  drawDialogueBar(ctx, world);
  drawInventoryStrip(ctx, world);
  drawVerbTag(ctx, world);
  if (world.screen === 'title') drawTitleScreen(ctx, world, t);
  if (world.screen === 'win') drawWinScreen(ctx, world, t);
}

function drawWindow(ctx, world, t) {
  const f = world.flags;
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(80, 56, 268, 252);
  const sky = ctx.createLinearGradient(0, 64, 0, 300);
  sky.addColorStop(0, '#16233d');
  sky.addColorStop(1, '#2c4a6b');
  ctx.fillStyle = sky;
  ctx.fillRect(88, 64, 252, 236);
  // moon
  ctx.fillStyle = '#e8e0c0';
  ctx.beginPath(); ctx.arc(300, 96, 16, 0, Math.PI * 2); ctx.fill();
  // sea
  ctx.fillStyle = PALETTE.sea;
  ctx.fillRect(88, 220, 252, 80);
  ctx.strokeStyle = PALETTE.seaLight;
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i += 1) {
    const y = 236 + i * 15;
    ctx.beginPath();
    ctx.moveTo(96, y);
    ctx.quadraticCurveTo(160, y - 5 + Math.sin(t * 1.4 + i) * 3, 230, y);
    ctx.quadraticCurveTo(290, y + 5, 332, y - 2);
    ctx.stroke();
  }
  // lighthouse tower outside, dark until the beacon is lit
  ctx.fillStyle = '#20242e';
  ctx.beginPath();
  ctx.moveTo(150, 220); ctx.lineTo(158, 130); ctx.lineTo(178, 130); ctx.lineTo(186, 220); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#20242e';
  ctx.fillRect(152, 118, 32, 14);
  if (f.beaconLit) {
    const beam = ctx.createLinearGradient(168, 124, 420, 90);
    beam.addColorStop(0, 'rgba(255,230,130,0.95)');
    beam.addColorStop(1, 'rgba(255,230,130,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(168, 118); ctx.lineTo(430, 66); ctx.lineTo(430, 150); ctx.lineTo(168, 132); ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffe98a';
    ctx.beginPath(); ctx.arc(168, 125, 9, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#3a4152';
    ctx.fillRect(158, 120, 20, 10);
  }
  // rain streaks
  ctx.strokeStyle = 'rgba(200,220,255,0.35)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < RAIN.length; i += 3) {
    const rx = 92 + RAIN[i] * 240;
    const ry = 68 + ((RAIN[i + 1] * 220 + t * 90) % 220);
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 14); ctx.stroke();
  }
  // window crossbars
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(210, 64, 8, 236);
  ctx.fillRect(88, 176, 252, 8);
}

function drawShelf(ctx, world, t) {
  const f = world.flags;
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(716, 108, 208, 268);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(724, 116, 192, 252);
  const bookColors = ['#a34a3a', '#3a6a4a', '#4a5a8a', '#8a6a3a', '#6a4a7a', '#3a7a7a'];
  for (let shelf = 0; shelf < 3; shelf += 1) {
    const y = 132 + shelf * 82;
    for (let i = 0; i < 6; i += 1) {
      ctx.fillStyle = bookColors[(shelf * 6 + i) % bookColors.length];
      const bx = 734 + i * 30;
      const bh = 52 + ((shelf * 7 + i * 13) % 18);
      ctx.fillRect(bx, y + 62 - bh, 24, bh);
    }
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(724, y + 62, 192, 8);
  }
  // the glinting key, visible only once the lamp is lit
  if (f.lampLit && !f.keyTaken) {
    const gx = 830;
    const gy = 176;
    const tw = 0.6 + 0.4 * Math.sin(t * 4);
    ctx.save();
    ctx.translate(gx, gy);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = `rgba(255,230,130,${0.5 + 0.5 * tw})`;
    ctx.fillRect(-14, -2, 28, 4);
    ctx.fillRect(-2, -14, 4, 28);
    ctx.restore();
    ctx.fillStyle = '#d9a441';
    ctx.beginPath(); ctx.arc(gx + 8, gy + 10, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(gx + 8, gy + 8, 16, 4);
  }
}

function drawFireplace(ctx, world, t) {
  ctx.fillStyle = '#4a3a30';
  ctx.fillRect(1000, 200, 220, 300);
  ctx.fillStyle = '#2b2018';
  ctx.fillRect(1024, 300, 172, 200);
  const flick = 0.75 + 0.25 * Math.sin(t * 7) * Math.sin(t * 3.1);
  const fire = ctx.createRadialGradient(1110, 420, 8, 1110, 420, 110 * flick);
  fire.addColorStop(0, 'rgba(255,215,106,0.95)');
  fire.addColorStop(0.5, 'rgba(255,154,60,0.55)');
  fire.addColorStop(1, 'rgba(255,120,40,0)');
  ctx.fillStyle = fire;
  ctx.beginPath(); ctx.arc(1110, 420, 110 * flick, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.fireCore;
  ctx.beginPath();
  ctx.moveTo(1082, 470);
  ctx.quadraticCurveTo(1096, 400 - 18 * flick, 1110, 396);
  ctx.quadraticCurveTo(1124, 400 - 18 * flick, 1138, 470);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1d1410';
  ctx.fillRect(1060, 462, 100, 14);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(992, 186, 236, 16);
  ctx.fillStyle = '#c9b48a';
  ctx.fillRect(1030, 150, 40, 36);
  ctx.fillStyle = '#c9b48a';
  ctx.fillRect(1150, 150, 40, 36);
}

function drawTableAndLamp(ctx, world, t) {
  const f = world.flags;
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(392, 448, 240, 14);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(380, 452, 264, 18);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(400, 470, 16, 42);
  ctx.fillRect(608, 470, 16, 42);
  // brass lamp
  const lx = 500;
  const ly = 448;
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(lx - 34, ly - 6, 68, 10);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath(); ctx.ellipse(lx, ly - 22, 26, 30, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(lx - 6, ly - 62, 12, 34);
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath(); ctx.ellipse(lx, ly - 68, 9, 14, 0, 0, Math.PI * 2); ctx.fill();
  if (f.lampLit) {
    const flick = 0.8 + 0.2 * Math.sin(t * 6) * Math.sin(t * 2.3);
    const glow = ctx.createRadialGradient(lx, ly - 68, 4, lx, ly - 68, 150 * flick);
    glow.addColorStop(0, 'rgba(255,220,120,0.85)');
    glow.addColorStop(1, 'rgba(255,180,60,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(lx, ly - 68, 150 * flick, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff3c0';
    ctx.beginPath(); ctx.ellipse(lx, ly - 68, 12, 20, 0, 0, Math.PI * 2); ctx.fill();
  } else if (f.lampFilled) {
    ctx.fillStyle = '#8a6a3a';
    ctx.beginPath(); ctx.ellipse(lx, ly - 68, 7, 11, 0, 0, Math.PI * 2); ctx.fill();
  }
  // teacup
  ctx.fillStyle = '#e8ddc4';
  ctx.fillRect(566, 424, 26, 20);
  ctx.strokeStyle = '#e8ddc4';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(596, 434, 7, -Math.PI / 2, Math.PI / 2); ctx.stroke();
}

function drawChest(ctx, world, t) {
  const f = world.flags;
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(1004, 486, 196, 74);
  ctx.fillStyle = '#5e3d22';
  ctx.fillRect(1004, 486, 196, 26);
  ctx.strokeStyle = '#2b1d12';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(1069, 486); ctx.lineTo(1069, 560); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1135, 486); ctx.lineTo(1135, 560); ctx.stroke();
  if (f.chestOpen) {
    ctx.fillStyle = '#6b4a2c';
    ctx.save();
    ctx.translate(1004, 486);
    ctx.rotate(-1.15);
    ctx.fillRect(0, -52, 196, 52);
    ctx.restore();
    ctx.fillStyle = 'rgba(255,220,130,0.5)';
    ctx.fillRect(1012, 492, 180, 60);
    if (!f.lensTaken) {
      ctx.fillStyle = '#bcd8e8';
      ctx.beginPath(); ctx.arc(1102, 522, 22, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.beginPath(); ctx.arc(1094, 514, 6, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(1088, 500, 28, 34);
    ctx.fillStyle = '#3a2c1e';
    ctx.beginPath(); ctx.arc(1102, 512, 6, 0, Math.PI * 2); ctx.fill();
  }
}

function drawMara(ctx, world, t) {
  const bob = Math.sin(t * 1.2) * 1.5;
  const x = 894;
  const baseY = 548;
  // shawl body
  ctx.fillStyle = PALETTE.shawl;
  ctx.beginPath();
  ctx.moveTo(x - 34, baseY);
  ctx.quadraticCurveTo(x - 40, baseY - 150, x - 12, baseY - 168);
  ctx.lineTo(x + 12, baseY - 168);
  ctx.quadraticCurveTo(x + 40, baseY - 150, x + 34, baseY);
  ctx.closePath();
  ctx.fill();
  // head + grey bun
  ctx.fillStyle = PALETTE.skin;
  ctx.beginPath(); ctx.arc(x, baseY - 186 + bob, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.hairGrey;
  ctx.beginPath(); ctx.arc(x, baseY - 200 + bob, 18, Math.PI, 0); ctx.fill();
  ctx.beginPath(); ctx.arc(x, baseY - 204 + bob, 8, 0, Math.PI * 2); ctx.fill();
  // eyes
  ctx.fillStyle = '#2b1d12';
  ctx.beginPath(); ctx.arc(x - 7, baseY - 186 + bob, 2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 7, baseY - 186 + bob, 2, 0, Math.PI * 2); ctx.fill();
  // shawl fringe
  ctx.strokeStyle = '#e8d8b8';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x - 30, baseY - 96); ctx.lineTo(x + 30, baseY - 96); ctx.stroke();
  // walking stick
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x + 44, baseY - 160); ctx.lineTo(x + 48, baseY); ctx.stroke();
}

function drawPip(ctx, world, t) {
  const p = world.player;
  const bob = p.walking ? Math.abs(Math.sin(t * 10)) * 4 : Math.sin(t * 1.6) * 1;
  const x = p.x;
  const baseY = FLOOR_Y + 2;
  // legs + red boots
  ctx.fillStyle = '#3a2c22';
  ctx.fillRect(x - 12, baseY - 34, 9, 26);
  ctx.fillRect(x + 3, baseY - 34, 9, 26);
  ctx.fillStyle = '#a33';
  ctx.fillRect(x - 14, baseY - 10, 13, 10);
  ctx.fillRect(x + 1, baseY - 10, 13, 10);
  // yellow raincoat
  ctx.fillStyle = PALETTE.raincoat;
  ctx.beginPath();
  ctx.moveTo(x - 20, baseY - 30);
  ctx.quadraticCurveTo(x - 24, baseY - 84, x - 8, baseY - 92);
  ctx.lineTo(x + 8, baseY - 92);
  ctx.quadraticCurveTo(x + 24, baseY - 84, x + 20, baseY - 30);
  ctx.closePath();
  ctx.fill();
  // hood + face
  ctx.fillStyle = '#d9a41f';
  ctx.beginPath(); ctx.arc(x, baseY - 100 - bob, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.skin;
  ctx.beginPath(); ctx.arc(x + p.facing * 4, baseY - 100 - bob, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2b1d12';
  ctx.beginPath(); ctx.arc(x + p.facing * 8, baseY - 102 - bob, 2, 0, Math.PI * 2); ctx.fill();
  // walk shadow
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(x, baseY + 2, 26, 5, 0, 0, Math.PI * 2); ctx.fill();
}

function drawDust(ctx, world, t) {
  if (!world.flags.lampLit) return;
  ctx.fillStyle = 'rgba(255,230,160,0.5)';
  for (let i = 0; i < DUST.length; i += 2) {
    const dx = 420 + DUST[i] * 420;
    const dy = 300 + ((DUST[i + 1] * 200 + t * 12) % 200);
    ctx.beginPath(); ctx.arc(dx, dy, 1.6, 0, Math.PI * 2); ctx.fill();
  }
}

function drawHotspotHints(ctx, world) {
  const hover = world.hover;
  if (!hover || world.screen !== 'play') return;
  const h = HOTSPOTS.find((item) => item.id === hover);
  if (!h) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,215,106,0.95)';
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 6]);
  rr(ctx, h.x - 6, h.y - 6, h.w + 12, h.h + 12, 10);
  ctx.stroke();
  ctx.restore();
}

function drawDialogueBar(ctx, world) {
  ctx.fillStyle = PALETTE.dialogueBg;
  ctx.fillRect(0, DIALOGUE_Y, VIEW_WIDTH, DIALOGUE_HEIGHT);
  ctx.fillStyle = '#8a6a4f';
  ctx.fillRect(0, DIALOGUE_Y, VIEW_WIDTH, 3);
  const d = world.dialogue;
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(`${d.speaker}:`, 28, DIALOGUE_Y + 12);
  ctx.fillStyle = '#f4e8d0';
  ctx.font = '21px Georgia, serif';
  const lines = wrapText(ctx, d.text, 1224);
  lines.slice(0, 2).forEach((line, i) => {
    ctx.fillText(line, 28, DIALOGUE_Y + 38 + i * 26);
  });
  // progress dots
  const done = progressSteps(world);
  for (let i = 0; i < 7; i += 1) {
    ctx.fillStyle = i < done ? PALETTE.gold : '#5a4632';
    ctx.beginPath(); ctx.arc(1236 - i * 24, DIALOGUE_Y + 22, 6, 0, Math.PI * 2); ctx.fill();
  }
  if (world.toast) {
    ctx.fillStyle = 'rgba(20,14,8,0.9)';
    rr(ctx, 440, DIALOGUE_Y - 44, 400, 34, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 18px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(world.toast, 640, DIALOGUE_Y - 35);
    ctx.textAlign = 'left';
  }
}

function drawInventoryStrip(ctx, world) {
  ctx.fillStyle = '#1d150e';
  ctx.fillRect(0, INVENTORY_Y, VIEW_WIDTH, INVENTORY_HEIGHT);
  ctx.fillStyle = '#8a6a4f';
  ctx.fillRect(0, INVENTORY_Y, VIEW_WIDTH, 3);
  ctx.fillStyle = '#c9b48a';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('INVENTORY', 28, INVENTORY_Y + 30);
  const inv = world.inventory;
  const slots = 4;
  for (let i = 0; i < slots; i += 1) {
    const x = 190 + i * 92;
    const y = INVENTORY_Y + 10;
    ctx.fillStyle = PALETTE.slotBg;
    rr(ctx, x, y, 76, 60, 8);
    ctx.fill();
    ctx.strokeStyle = inv.selected === inv.items[i] ? PALETTE.gold : PALETTE.slotBorder;
    ctx.lineWidth = inv.selected === inv.items[i] ? 3 : 2;
    rr(ctx, x, y, 76, 60, 8);
    ctx.stroke();
    const itemId = inv.items[i];
    if (itemId) {
      drawItemIcon(ctx, itemId, x + 38, y + 24);
      ctx.fillStyle = '#f4e8d0';
      ctx.font = '12px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[itemId].name, x + 38, y + 46);
      ctx.textAlign = 'left';
    }
  }
  ctx.fillStyle = '#8a7a62';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Click an item to hold it, then click the room to use it. Esc puts it away.', 580, INVENTORY_Y + 32);
  ctx.fillText('Click the floor to walk. Hover the room — the gold frame shows what answers.', 580, INVENTORY_Y + 54);
}

/** The small painted icon for one inventory item, drawn at (cx, cy). */
export function drawItemIcon(ctx, itemId, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  if (itemId === 'oilcan') {
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath(); ctx.ellipse(0, 2, 14, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(-4, -16, 8, 8);
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(12, -4); ctx.quadraticCurveTo(24, -10, 20, 4); ctx.stroke();
  } else if (itemId === 'matches') {
    ctx.fillStyle = '#a34a3a';
    ctx.fillRect(-14, -10, 28, 20);
    ctx.fillStyle = '#f4e8d0';
    ctx.fillRect(-11, -7, 22, 14);
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-6, -2); ctx.lineTo(6, -2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-6, 3); ctx.lineTo(6, 3); ctx.stroke();
  } else if (itemId === 'lenskey') {
    ctx.fillStyle = '#9aa2ad';
    ctx.beginPath(); ctx.arc(-6, 0, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#9aa2ad';
    ctx.fillRect(0, -3, 20, 6);
    ctx.fillRect(14, -3, 4, 10);
    ctx.fillRect(8, -3, 4, 8);
  } else if (itemId === 'lens') {
    ctx.fillStyle = '#bcd8e8';
    ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.beginPath(); ctx.arc(-4, -5, 4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7a94a8';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}

function drawVerbTag(ctx, world) {
  const mouse = world.mouse;
  if (!mouse || world.screen !== 'play') return;
  const hover = world.hover;
  let label = 'Walk to';
  if (hover) {
    const h = HOTSPOTS.find((item) => item.id === hover);
    const held = world.inventory.selected;
    label = held ? `Use ${ITEMS[held].name} on ${h.label}` : `${h.verb} ${h.label}`;
  }
  ctx.font = 'bold 17px Georgia, serif';
  const w = ctx.measureText(label).width + 20;
  const x = Math.max(8, Math.min(VIEW_WIDTH - w - 8, mouse.x + 16));
  const y = Math.max(8, mouse.y - 34);
  ctx.fillStyle = 'rgba(20,14,8,0.92)';
  rr(ctx, x, y, w, 28, 7);
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(label, x + 10, y + 5);
  // cursor arrow
  ctx.fillStyle = '#fff3c0';
  ctx.beginPath();
  ctx.moveTo(mouse.x, mouse.y);
  ctx.lineTo(mouse.x + 13, mouse.y + 4);
  ctx.lineTo(mouse.x + 5, mouse.y + 6);
  ctx.lineTo(mouse.x + 9, mouse.y + 14);
  ctx.lineTo(mouse.x + 5, mouse.y + 15);
  ctx.lineTo(mouse.x + 1, mouse.y + 7);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2b1d12';
  ctx.lineWidth = 1;
  ctx.stroke();
}

function drawTitleScreen(ctx, world, t) {
  ctx.fillStyle = 'rgba(12,10,18,0.82)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 54px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE LAST LIGHT', 640, 190);
  ctx.fillText('OF GULL ROCK', 640, 252);
  ctx.fillStyle = '#f4e8d0';
  ctx.font = '24px Georgia, serif';
  ctx.fillText('A point-and-click tale in one stormy room', 640, 310);
  ctx.font = '20px Georgia, serif';
  ctx.fillText('Old Mara needs the beacon lit before the storm hits.', 640, 348);
  ctx.fillText('Talk, look, pick things up — and mind the lens.', 640, 378);
  const pulse = 0.7 + 0.3 * Math.sin(t * 3);
  ctx.fillStyle = `rgba(255,215,106,${pulse})`;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('— Click anywhere to begin —', 640, 470);
  ctx.fillStyle = '#8a7a62';
  ctx.font = '17px Georgia, serif';
  ctx.fillText('Mouse to walk and use · Click an inventory item to hold it · Esc puts it away', 640, 520);
  ctx.textAlign = 'left';
}

function drawWinScreen(ctx, world, t) {
  ctx.fillStyle = 'rgba(10,14,26,0.55)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  const beamW = 260 + 40 * Math.sin(t * 1.5);
  const beam = ctx.createLinearGradient(168, 125, 168 + beamW, 90);
  beam.addColorStop(0, 'rgba(255,230,130,0.9)');
  beam.addColorStop(1, 'rgba(255,230,130,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(168, 118); ctx.lineTo(168 + beamW, 60); ctx.lineTo(168 + beamW, 170); ctx.lineTo(168, 132);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(12,10,18,0.88)';
  rr(ctx, 240, 190, 800, 300, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  rr(ctx, 240, 190, 800, 300, 16);
  ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 33px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(WIN_LINE, 640, 236);
  ctx.fillStyle = '#f4e8d0';
  ctx.font = '22px Georgia, serif';
  ctx.fillText(WIN_SUB, 640, 300);
  const seconds = world.wonAt && world.startedAt ? Math.max(1, Math.round((world.wonAt - world.startedAt) / 1000)) : 0;
  ctx.font = '20px Georgia, serif';
  ctx.fillText(`Solved in ${world.clicks} clicks and ${seconds} seconds — ${progressSteps(world)} of 7 steps.`, 640, 348);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('— Click to play again —', 640, 420);
  ctx.textAlign = 'left';
}

// Touch the unused import so the module's shape stays honest in the outline.
export const VIEW = { width: VIEW_WIDTH, height: VIEW_HEIGHT, grain: GRAIN.length };
