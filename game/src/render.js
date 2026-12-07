// Emberwick Lantern — everything the player sees, painted in Canvas 2D.
// Three painted scenes (cottage, square, lighthouse), Pip the apprentice keeper,
// glowing hotspots, a dialogue box, and the inventory strip. No images, no fonts
// loaded from anywhere: shapes and the system font only.
import {
  DIALOGUE_HEIGHT, DIALOGUE_Y, FLOOR_Y, INVENTORY_HEIGHT, INVENTORY_Y,
  SCENE_COTTAGE, SCENE_LIGHTHOUSE, SCENE_SQUARE,
  SCREEN_LOSE, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN,
  STAGE_HEIGHT, STAGE_WIDTH,
} from './config.js';
import { ITEMS, SCENES } from './story.js';

export const SCREEN_TITLE_CONST = SCREEN_TITLE;
export const SCREEN_PLAY_CONST = SCREEN_PLAY;
export const SCREEN_PAUSED_CONST = SCREEN_PAUSED;
export const SCREEN_WIN_CONST = SCREEN_WIN;
export const SCREEN_LOSE_CONST = SCREEN_LOSE;

const NIGHT_TOP = '#1b2a4a';
const NIGHT_MID = '#2c4a6e';
const NIGHT_LOW = '#3d5a73';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function star(ctx, x, y, r, points = 4) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i += 1) {
    const radius = i % 2 === 0 ? r : r * 0.4;
    const angle = (i * Math.PI) / points - Math.PI / 2;
    const px = x + Math.cos(angle) * radius;
    const py = y + Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

function drawSky(ctx, time) {
  const gradient = ctx.createLinearGradient(0, 0, 0, STAGE_HEIGHT);
  gradient.addColorStop(0, NIGHT_TOP);
  gradient.addColorStop(0.55, NIGHT_MID);
  gradient.addColorStop(1, NIGHT_LOW);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
  ctx.fillStyle = '#f4f1de';
  const stars = [
    [80, 60], [200, 40], [340, 90], [480, 50], [620, 80], [760, 45], [900, 70],
    [1040, 50], [1180, 90], [140, 150], [420, 130], [880, 140], [1120, 160],
  ];
  for (const [x, y] of stars) {
    ctx.globalAlpha = 0.5 + 0.4 * Math.sin(time * 0.001 + x);
    star(ctx, x, y, 3.5);
  }
  ctx.globalAlpha = 1;
  // The moon.
  ctx.fillStyle = '#f7e8b8';
  ctx.beginPath();
  ctx.arc(1130, 95, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8d49a';
  ctx.beginPath();
  ctx.arc(1118, 84, 8, 0, Math.PI * 2);
  ctx.arc(1142, 108, 6, 0, Math.PI * 2);
  ctx.fill();
}

function drawPip(ctx, player, time) {
  const bob = player.walking ? Math.abs(Math.sin(player.bob)) * 5 : Math.sin(time * 0.002) * 1.5;
  const x = player.x;
  const y = player.y - bob;
  const dir = player.facing;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(x, FLOOR_Y + 8, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Cloak: a teal bell shape, readable by silhouette.
  ctx.fillStyle = '#2a9d8f';
  ctx.beginPath();
  ctx.moveTo(x - 20, y);
  ctx.quadraticCurveTo(x - 24, y - 46, x - 8, y - 52);
  ctx.lineTo(x + 8, y - 52);
  ctx.quadraticCurveTo(x + 24, y - 46, x + 20, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#21867a';
  ctx.fillRect(x - 20, y - 6, 40, 6);
  // Hood and face.
  ctx.fillStyle = '#2a9d8f';
  ctx.beginPath();
  ctx.arc(x, y - 58, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f4d1a8';
  ctx.beginPath();
  ctx.arc(x + dir * 3, y - 57, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d3557';
  ctx.beginPath();
  ctx.arc(x + dir * 6, y - 59, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // Little hand lantern, swinging as Pip walks.
  const swing = player.walking ? Math.sin(player.bob) * 0.35 : Math.sin(time * 0.0015) * 0.08;
  const lx = x + dir * 22;
  const ly = y - 22;
  ctx.strokeStyle = '#8d6b3d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + dir * 12, y - 34);
  ctx.lineTo(lx, ly - 8);
  ctx.stroke();
  ctx.save();
  ctx.translate(lx, ly);
  ctx.rotate(swing);
  ctx.fillStyle = 'rgba(255, 209, 102, 0.25)';
  ctx.beginPath();
  ctx.arc(0, 0, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3d2c1e';
  ctx.fillRect(-6, -12, 12, 16);
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(-4, -9, 8, 10);
  ctx.restore();
  // Feet stepping.
  ctx.fillStyle = '#5a3d2b';
  const step = player.walking ? Math.sin(player.bob) * 6 : 0;
  ctx.beginPath();
  ctx.ellipse(x - 8 + step, y + 1, 7, 4, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 8 - step, y + 1, 7, 4, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawHotspotGlow(ctx, hotspot, time, active) {
  const pulse = 0.55 + 0.35 * Math.sin(time * 0.003 + hotspot.x);
  ctx.save();
  ctx.globalAlpha = active ? 0.95 : pulse * 0.75;
  ctx.strokeStyle = hotspot.glow ?? '#ffd166';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 7]);
  ctx.lineDashOffset = -time * 0.02;
  roundRect(ctx, hotspot.x - 6, hotspot.y - 6, hotspot.w + 12, hotspot.h + 12, 12);
  ctx.stroke();
  ctx.setLineDash([]);
  // A small sparkle marker so each hotspot reads as usable at a glance.
  ctx.fillStyle = hotspot.glow ?? '#ffd166';
  star(ctx, hotspot.x + hotspot.w / 2, hotspot.y - 14, 8);
  ctx.restore();
}

function drawItemIcon(ctx, id, x, y, size) {
  const item = ITEMS[id];
  if (!item) return;
  const cx = x + size / 2;
  const cy = y + size / 2;
  ctx.save();
  ctx.translate(cx, cy);
  if (id === 'brass-key') {
    ctx.strokeStyle = item.colour;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-6, -6, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-1, -1);
    ctx.lineTo(12, 12);
    ctx.moveTo(7, 7);
    ctx.lineTo(12, 2);
    ctx.moveTo(10, 10);
    ctx.lineTo(15, 5);
    ctx.stroke();
  } else if (id === 'oil-can') {
    ctx.fillStyle = item.colour;
    roundRect(ctx, -12, -4, 22, 16, 4);
    ctx.fill();
    ctx.fillStyle = '#5a7d4a';
    ctx.fillRect(-14, -10, 8, 8);
    ctx.strokeStyle = item.colour;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(10, -4);
    ctx.lineTo(16, -14);
    ctx.stroke();
  } else if (id === 'matches') {
    ctx.fillStyle = '#8d6b3d';
    ctx.fillRect(-12, -8, 24, 16);
    ctx.fillStyle = '#f4f1de';
    for (let i = 0; i < 3; i += 1) {
      const mx = -9 + i * 8;
      ctx.fillRect(mx, -6, 3, 12);
      ctx.fillStyle = '#d95f4b';
      ctx.beginPath();
      ctx.arc(mx + 1.5, -7, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f4f1de';
    }
  } else if (id === 'brass-bell') {
    ctx.fillStyle = item.colour;
    ctx.beginPath();
    ctx.moveTo(-11, 8);
    ctx.quadraticCurveTo(-11, -10, 0, -10);
    ctx.quadraticCurveTo(11, -10, 11, 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c98f2e';
    ctx.fillRect(-13, 8, 26, 3);
    ctx.beginPath();
    ctx.arc(0, 14, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'crank-handle') {
    ctx.strokeStyle = item.colour;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-12, -8);
    ctx.lineTo(4, -8);
    ctx.lineTo(4, 8);
    ctx.lineTo(14, 8);
    ctx.stroke();
    ctx.fillStyle = item.colour;
    ctx.beginPath();
    ctx.arc(-12, -8, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCottage(ctx, state, time) {
  // Warm interior: wooden walls, floor, rug.
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(0, 0, STAGE_WIDTH, 400);
  ctx.fillStyle = '#7d5a3a';
  for (let x = 0; x < STAGE_WIDTH; x += 90) ctx.fillRect(x, 0, 4, 400);
  ctx.fillStyle = '#8a6a45';
  ctx.fillRect(0, 400, STAGE_WIDTH, 70);
  ctx.fillStyle = '#7d5a3a';
  for (let y = 412; y < 470; y += 22) ctx.fillRect(0, y, STAGE_WIDTH, 3);
  ctx.fillStyle = '#a4133c';
  ctx.beginPath();
  ctx.ellipse(640, 452, 260, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(640, 452, 230, 18, 0, 0, Math.PI * 2);
  ctx.stroke();
  // Window with night sky.
  ctx.fillStyle = '#1b2a4a';
  roundRect(ctx, 620, 140, 130, 140, 8);
  ctx.fill();
  ctx.fillStyle = '#f7e8b8';
  ctx.beginPath();
  ctx.arc(700, 180, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f4f1de';
  star(ctx, 650, 220, 3);
  star(ctx, 720, 240, 3);
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 5;
  ctx.strokeRect(620, 140, 130, 140);
  ctx.beginPath();
  ctx.moveTo(685, 140);
  ctx.lineTo(685, 280);
  ctx.moveTo(620, 210);
  ctx.lineTo(750, 210);
  ctx.stroke();
  // Shelf with the brass key.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(150, 240, 150, 10);
  ctx.fillStyle = '#8d6b3d';
  ctx.fillRect(160, 190, 40, 50);
  ctx.fillRect(210, 200, 34, 40);
  if (!state.flags.keyTaken) drawItemIcon(ctx, 'brass-key', 250, 195, 40);
  // Workbench with the oil can.
  ctx.fillStyle = '#5a3d2b';
  ctx.fillRect(420, 360, 220, 18);
  ctx.fillRect(435, 378, 14, 92);
  ctx.fillRect(611, 378, 14, 92);
  ctx.fillStyle = '#8d6b3d';
  ctx.fillRect(450, 330, 60, 30);
  if (!state.flags.oilTaken) drawItemIcon(ctx, 'oil-can', 540, 322, 40);
  // Chest by the fire.
  ctx.fillStyle = '#5a3d2b';
  roundRect(ctx, 760, 390, 150, 80, 8);
  ctx.fill();
  ctx.fillStyle = '#8d6b3d';
  ctx.fillRect(760, 382, 150, 22);
  ctx.fillStyle = '#e8b64c';
  ctx.fillRect(828, 412, 14, 20);
  if (state.flags.chestOpen) {
    ctx.fillStyle = '#3d2c1e';
    ctx.fillRect(768, 392, 134, 14);
  }
  // Fireplace, always lit and warm.
  ctx.fillStyle = '#7a4a3a';
  ctx.fillRect(950, 250, 130, 180);
  ctx.fillStyle = '#2b1d16';
  ctx.beginPath();
  ctx.arc(1015, 395, 42, Math.PI, 0);
  ctx.fill();
  const flame = 26 + Math.sin(time * 0.006) * 6;
  ctx.fillStyle = 'rgba(255, 140, 50, 0.85)';
  ctx.beginPath();
  ctx.moveTo(1015, 395 - flame);
  ctx.quadraticCurveTo(1032, 380, 1026, 395);
  ctx.quadraticCurveTo(1015, 403, 1004, 395);
  ctx.quadraticCurveTo(998, 380, 1015, 395 - flame);
  ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(1015, 387, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 180, 80, 0.12)';
  ctx.beginPath();
  ctx.arc(1015, 350, 130, 0, Math.PI * 2);
  ctx.fill();
  // Door to the square.
  ctx.fillStyle = '#4a3220';
  roundRect(ctx, 1120, 280, 110, 190, 10);
  ctx.fill();
  ctx.fillStyle = '#2b1d16';
  ctx.beginPath();
  ctx.arc(1212, 375, 6, 0, Math.PI * 2);
  ctx.fill();
}

function drawMaren(ctx, time) {
  const x = 365;
  const y = FLOOR_Y;
  const bob = Math.sin(time * 0.002) * 1.5;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(x, y + 8, 30, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Apron dress, warm orange — a silhouette distinct from Pip's teal.
  ctx.fillStyle = '#e76f51';
  ctx.beginPath();
  ctx.moveTo(x - 26, y);
  ctx.quadraticCurveTo(x - 30, y - 70, x - 10, y - 78);
  ctx.lineTo(x + 10, y - 78);
  ctx.quadraticCurveTo(x + 30, y - 70, x + 26, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f4f1de';
  ctx.beginPath();
  ctx.moveTo(x - 18, y - 70);
  ctx.lineTo(x + 18, y - 70);
  ctx.lineTo(x + 14, y - 10);
  ctx.lineTo(x - 14, y - 10);
  ctx.closePath();
  ctx.fill();
  // Head with grey bun and shawl.
  ctx.fillStyle = '#f4d1a8';
  ctx.beginPath();
  ctx.arc(x, y - 88, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#cfcfcf';
  ctx.beginPath();
  ctx.arc(x, y - 94, 13, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y - 106, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#264653';
  ctx.beginPath();
  ctx.arc(x - 5, y - 89, 1.8, 0, Math.PI * 2);
  ctx.arc(x + 5, y - 89, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // Basket of bread at her feet.
  ctx.fillStyle = '#8d6b3d';
  roundRect(ctx, x + 26, y - 18, 34, 20, 4);
  ctx.fill();
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.arc(x + 34, y - 20, 6, 0, Math.PI * 2);
  ctx.arc(x + 46, y - 20, 6, 0, Math.PI * 2);
  ctx.fill();
  void bob;
}

function drawSquare(ctx, state, time) {
  drawSky(ctx, time);
  // Distant rooftops.
  ctx.fillStyle = '#24344f';
  for (let i = 0; i < 6; i += 1) {
    const x = 40 + i * 210;
    ctx.fillRect(x, 300, 150, 100);
    ctx.beginPath();
    ctx.moveTo(x - 10, 300);
    ctx.lineTo(x + 75, 250);
    ctx.lineTo(x + 160, 300);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(x + 30, 330, 18, 24);
    ctx.fillRect(x + 100, 330, 18, 24);
    ctx.fillStyle = '#24344f';
  }
  // Cobblestone ground.
  ctx.fillStyle = '#5a5a6e';
  ctx.fillRect(0, 400, STAGE_WIDTH, 70);
  ctx.strokeStyle = '#4a4a5e';
  ctx.lineWidth = 2;
  for (let row = 0; row < 2; row += 1) {
    for (let col = 0; col < 16; col += 1) {
      ctx.strokeRect(8 + col * 80 + (row % 2) * 40 - 40, 410 + row * 30, 76, 26);
    }
  }
  // Notice board.
  ctx.fillStyle = '#5a3d2b';
  ctx.fillRect(150, 250, 100, 120);
  ctx.fillStyle = '#f4f1de';
  ctx.fillRect(160, 260, 80, 100);
  ctx.fillStyle = '#1d3557';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FESTIVAL', 200, 285);
  ctx.fillText('TONIGHT', 200, 305);
  ctx.fillStyle = '#d95f4b';
  ctx.fillText('★ ★ ★', 200, 330);
  // Maren and her stall.
  drawMaren(ctx, time);
  ctx.fillStyle = '#7d5a3a';
  ctx.fillRect(830, 400, 190, 16);
  ctx.fillRect(845, 416, 12, 54);
  ctx.fillRect(993, 416, 12, 54);
  ctx.fillStyle = '#e76f51';
  ctx.beginPath();
  ctx.moveTo(820, 400);
  ctx.lineTo(1030, 400);
  ctx.lineTo(1000, 330);
  ctx.lineTo(850, 330);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f4f1de';
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(840 + i * 48, 400);
    ctx.lineTo(860 + i * 48, 400);
    ctx.lineTo(852 + i * 48, 330);
    ctx.lineTo(838 + i * 48, 330);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#e8b64c';
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.arc(855 + i * 32, 392, 9, 0, Math.PI * 2);
    ctx.fill();
  }
  // Fountain.
  ctx.fillStyle = '#8a8a9e';
  ctx.beginPath();
  ctx.ellipse(650, 458, 95, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#457b9d';
  ctx.beginPath();
  ctx.ellipse(650, 454, 78, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8ecae6';
  ctx.beginPath();
  ctx.ellipse(650, 452, 60, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a8a9e';
  ctx.fillRect(642, 400, 16, 55);
  ctx.beginPath();
  ctx.arc(650, 398, 14, 0, Math.PI * 2);
  ctx.fill();
  if (!state.flags.bellFound) {
    ctx.fillStyle = '#e8b64c';
    star(ctx, 700, 448, 7);
  }
  // Paths out: cottage door left, cliff path right.
  ctx.fillStyle = '#4a3220';
  roundRect(ctx, 20, 280, 100, 190, 10);
  ctx.fill();
  ctx.fillStyle = '#2b1d16';
  ctx.beginPath();
  ctx.arc(108, 375, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6b4a2f';
  ctx.beginPath();
  ctx.moveTo(1150, 470);
  ctx.lineTo(1280, 470);
  ctx.lineTo(1280, 400);
  ctx.lineTo(1150, 400);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 3;
  ctx.setLineDash([12, 10]);
  ctx.beginPath();
  ctx.moveTo(1170, 440);
  ctx.lineTo(1260, 440);
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawLighthouse(ctx, state, time) {
  drawSky(ctx, time);
  // Sea horizon.
  ctx.fillStyle = '#1d3557';
  ctx.fillRect(0, 400, STAGE_WIDTH, 70);
  ctx.strokeStyle = '#457b9d';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i += 1) {
    const y = 415 + i * 20;
    ctx.beginPath();
    for (let x = 0; x <= STAGE_WIDTH; x += 40) {
      ctx.lineTo(x, y + Math.sin(time * 0.001 + x * 0.02 + i) * 3);
    }
    ctx.stroke();
  }
  // Cliff and tower.
  ctx.fillStyle = '#4a4a5e';
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.lineTo(0, 440);
  ctx.lineTo(500, 420);
  ctx.lineTo(820, 420);
  ctx.lineTo(1280, 445);
  ctx.lineTo(1280, 470);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a8a9e';
  ctx.beginPath();
  ctx.moveTo(560, 420);
  ctx.lineTo(600, 90);
  ctx.lineTo(700, 90);
  ctx.lineTo(740, 420);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e76f51';
  ctx.beginPath();
  ctx.moveTo(580, 340);
  ctx.lineTo(720, 340);
  ctx.lineTo(712, 270);
  ctx.lineTo(588, 270);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e76f51';
  ctx.beginPath();
  ctx.moveTo(595, 180);
  ctx.lineTo(705, 180);
  ctx.lineTo(700, 130);
  ctx.lineTo(600, 130);
  ctx.closePath();
  ctx.fill();
  // The great lantern room.
  const lit = state.screen === SCREEN_WIN || state.flags.lanternOiled;
  ctx.fillStyle = '#2b2b3a';
  ctx.fillRect(600, 60, 100, 70);
  ctx.fillStyle = lit ? '#ffd166' : '#3d5a73';
  ctx.fillRect(610, 68, 80, 54);
  ctx.strokeStyle = '#2b2b3a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(650, 68);
  ctx.lineTo(650, 122);
  ctx.moveTo(610, 95);
  ctx.lineTo(690, 95);
  ctx.stroke();
  ctx.fillStyle = '#2b2b3a';
  ctx.beginPath();
  ctx.moveTo(595, 60);
  ctx.lineTo(705, 60);
  ctx.lineTo(680, 40);
  ctx.lineTo(620, 40);
  ctx.closePath();
  ctx.fill();
  if (state.screen === SCREEN_WIN) {
    ctx.save();
    ctx.globalAlpha = 0.5 + 0.2 * Math.sin(time * 0.004);
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.moveTo(650, 95);
    ctx.lineTo(1280, 20);
    ctx.lineTo(1280, 200);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(650, 95);
    ctx.lineTo(0, 40);
    ctx.lineTo(0, 180);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else if (lit) {
    ctx.save();
    ctx.globalAlpha = 0.25;
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(650, 95, 70, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Great iron door.
  ctx.fillStyle = state.flags.doorOpen ? '#1d1d28' : '#3d3d4d';
  roundRect(ctx, 560, 240, 170, 230, 12);
  ctx.fill();
  if (!state.flags.doorOpen) {
    ctx.strokeStyle = '#9aa5b1';
    ctx.lineWidth = 4;
    ctx.strokeRect(575, 260, 140, 190);
    ctx.beginPath();
    ctx.arc(645, 355, 18, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#9aa5b1';
    ctx.beginPath();
    ctx.arc(700, 355, 6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(600, 290, 90, 160);
    ctx.fillStyle = '#2b1d16';
    for (let i = 0; i < 5; i += 1) ctx.fillRect(615, 305 + i * 28, 60, 8);
  }
  // The patient gull and the cliff edge.
  ctx.fillStyle = '#f1faee';
  ctx.beginPath();
  ctx.ellipse(1005, 458, 26, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(1026, 441, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e76f51';
  ctx.beginPath();
  ctx.moveTo(1036, 441);
  ctx.lineTo(1046, 444);
  ctx.lineTo(1036, 447);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1d3557';
  ctx.beginPath();
  ctx.arc(1028, 439, 2, 0, Math.PI * 2);
  ctx.fill();
  // Cliff rocks at the right edge.
  ctx.fillStyle = '#3a3a4e';
  ctx.beginPath();
  ctx.moveTo(1080, 470);
  ctx.lineTo(1100, 430);
  ctx.lineTo(1160, 418);
  ctx.lineTo(1220, 436);
  ctx.lineTo(1280, 428);
  ctx.lineTo(1280, 470);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#457b9d';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(1060, 455);
  ctx.lineTo(1280, 455);
  ctx.stroke();
  // Cliff path back down, at the left edge.
  ctx.fillStyle = '#6b4a2f';
  ctx.beginPath();
  ctx.moveTo(20, 470);
  ctx.lineTo(20, 400);
  ctx.lineTo(120, 400);
  ctx.lineTo(120, 470);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 3;
  ctx.setLineDash([12, 10]);
  ctx.beginPath();
  ctx.moveTo(35, 440);
  ctx.lineTo(105, 440);
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawScene(ctx, state, time) {
  if (state.scene === SCENE_COTTAGE) drawCottage(ctx, state, time);
  else if (state.scene === SCENE_SQUARE) drawSquare(ctx, state, time);
  else drawLighthouse(ctx, state, time);
  // Hotspot glows, then Pip on top.
  const data = SCENES[state.scene];
  for (const hotspot of data.hotspots) {
    const active = state.hover !== null && state.hover.id === hotspot.id;
    drawHotspotGlow(ctx, hotspot, time, active);
  }
  for (const exit of data.exits) {
    const active = state.hover !== null && state.hover.id === exit.id;
    drawHotspotGlow(ctx, { ...exit, glow: '#8ecae6' }, time, active);
  }
  drawPip(ctx, state.player, time);
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    const test = current === '' ? word : `${current} ${word}`;
    if (ctx.measureText(test).width > maxWidth && current !== '') {
      lines.push(current);
      current = word;
    } else current = test;
  }
  if (current !== '') lines.push(current);
  return lines;
}

function drawDialogue(ctx, world, time) {
  const line = world.currentLine();
  if (line === null) return;
  ctx.save();
  ctx.fillStyle = 'rgba(20, 24, 40, 0.92)';
  roundRect(ctx, 90, DIALOGUE_Y, 1100, DIALOGUE_HEIGHT, 14);
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2;
  roundRect(ctx, 90, DIALOGUE_Y, 1100, DIALOGUE_HEIGHT, 14);
  ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(line.who, 120, DIALOGUE_Y + 34);
  ctx.fillStyle = '#f4f1de';
  ctx.font = '19px sans-serif';
  const lines = wrapText(ctx, line.text, 1020);
  lines.forEach((text, i) => ctx.fillText(text, 120, DIALOGUE_Y + 66 + i * 26));
  ctx.fillStyle = '#8ecae6';
  ctx.font = '14px sans-serif';
  ctx.textAlign = 'right';
  const blink = Math.sin(time * 0.005) > 0 ? '▼ click to continue' : '';
  ctx.fillText(blink, 1160, DIALOGUE_Y + DIALOGUE_HEIGHT - 14);
  ctx.restore();
}

function drawInventory(ctx, world) {
  const state = world.state;
  ctx.save();
  ctx.fillStyle = 'rgba(20, 24, 40, 0.94)';
  ctx.fillRect(0, INVENTORY_Y, STAGE_WIDTH, INVENTORY_HEIGHT);
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(0, INVENTORY_Y, STAGE_WIDTH, 3);
  ctx.fillStyle = '#f4f1de';
  ctx.font = 'bold 17px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Pack', 24, INVENTORY_Y + 26);
  ctx.font = '13px sans-serif';
  ctx.fillStyle = '#8ecae6';
  ctx.textAlign = 'right';
  ctx.fillText('click an item, then click where to use it', STAGE_WIDTH - 24, INVENTORY_Y + 48);
  ctx.textAlign = 'left';
  state.inventory.forEach((id, index) => {
    const x = 150 + index * 100;
    const y = INVENTORY_Y + 10;
    const selected = state.selected === id;
    ctx.fillStyle = selected ? '#ffd166' : 'rgba(244, 241, 222, 0.14)';
    roundRect(ctx, x, y, 88, 68, 10);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 3;
      roundRect(ctx, x, y, 88, 68, 10);
      ctx.stroke();
    }
    drawItemIcon(ctx, id, x + 10, y + 4, 44);
    ctx.fillStyle = selected ? '#1d3557' : '#f4f1de';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(world.itemName(id), x + 44, y + 60);
    if (id === 'matches') {
      ctx.fillStyle = '#ffd166';
      ctx.font = 'bold 13px sans-serif';
      ctx.fillText(`×${state.flags.matchesLeft}`, x + 74, y + 18);
    }
  });
  if (state.inventory.length === 0) {
    ctx.fillStyle = '#8a8a9e';
    ctx.font = 'italic 15px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Empty — click things in the scene to pick them up.', 150, INVENTORY_Y + 48);
  }
  ctx.restore();
}

function drawHud(ctx, world) {
  const state = world.state;
  // Scene name and dawn timer.
  ctx.save();
  ctx.fillStyle = 'rgba(20, 24, 40, 0.75)';
  roundRect(ctx, 16, 14, 300, 44, 10);
  ctx.fill();
  ctx.fillStyle = '#f4f1de';
  ctx.font = 'bold 18px sans-serif';
  ctx.textAlign = 'left';
  const names = { cottage: 'Keeper\'s Cottage', square: 'Village Square', lighthouse: 'The Lighthouse' };
  ctx.fillText(names[state.scene] ?? state.scene, 30, 42);
  const minutes = Math.floor(state.timeLeft / 60);
  const seconds = Math.floor(state.timeLeft % 60);
  const dawn = `Dawn in ${minutes}:${String(seconds).padStart(2, '0')}`;
  ctx.font = '16px sans-serif';
  ctx.fillStyle = state.timeLeft < 60 ? '#ff8fa3' : '#ffd166';
  ctx.textAlign = 'right';
  ctx.fillText(dawn, STAGE_WIDTH - 60, 42);
  // Mute state, under the scene name so it never sits on the moon.
  ctx.fillStyle = '#8ecae6';
  ctx.font = '14px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('M: sound on/off · Esc: pause', 30, 84);
  ctx.restore();
}

function drawHoverLabel(ctx, world) {
  const hover = world.state.hover;
  if (hover === null || hover.label === undefined) return;
  ctx.save();
  ctx.font = 'bold 15px sans-serif';
  const width = ctx.measureText(hover.label).width + 24;
  const x = Math.max(8, Math.min(STAGE_WIDTH - width - 8, hover.x + 16));
  const y = Math.max(8, hover.y - 40);
  ctx.fillStyle = 'rgba(20, 24, 40, 0.92)';
  roundRect(ctx, x, y, width, 30, 8);
  ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.textAlign = 'left';
  ctx.fillText(hover.label, x + 12, y + 20);
  ctx.restore();
}

function drawTitle(ctx, time) {
  drawSky(ctx, time);
  // The lighthouse silhouette on the title.
  ctx.fillStyle = '#24344f';
  ctx.beginPath();
  ctx.moveTo(880, 560);
  ctx.lineTo(920, 200);
  ctx.lineTo(1010, 200);
  ctx.lineTo(1050, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(930, 210, 70, 50);
  ctx.save();
  ctx.globalAlpha = 0.35 + 0.15 * Math.sin(time * 0.003);
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.moveTo(965, 235);
  ctx.lineTo(1280, 120);
  ctx.lineTo(1280, 340);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#1d3557';
  ctx.fillRect(0, 560, STAGE_WIDTH, 160);
  ctx.fillStyle = '#457b9d';
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    for (let x = 0; x <= STAGE_WIDTH; x += 40) ctx.lineTo(x, 600 + i * 26 + Math.sin(time * 0.001 + x * 0.02 + i) * 3);
    ctx.stroke();
  }
  ctx.fillStyle = '#f4f1de';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Emberwick Lantern', 640, 220);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'italic 26px Georgia, serif';
  ctx.fillText('A point-and-click adventure in one dark night', 640, 268);
  ctx.fillStyle = '#f4f1de';
  ctx.font = '19px sans-serif';
  ctx.fillText('The lighthouse is dark. The festival boats come at dawn.', 640, 330);
  ctx.fillText('Find oil and matches, win the crank from Maren, and light the lamp.', 640, 360);
  const pulse = 0.6 + 0.4 * Math.sin(time * 0.004);
  ctx.fillStyle = `rgba(255, 209, 102, ${pulse})`;
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('— Click to begin —', 640, 440);
  ctx.fillStyle = '#8ecae6';
  ctx.font = '15px sans-serif';
  ctx.fillText('Click to walk · Click glowing things to use them · Click an item, then a hotspot, to use it there', 640, 500);
}

function drawEndScreen(ctx, world, win) {
  const state = world.state;
  ctx.save();
  ctx.fillStyle = win ? 'rgba(20, 40, 60, 0.55)' : 'rgba(20, 16, 30, 0.72)';
  ctx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
  ctx.fillStyle = '#f4f1de';
  ctx.font = 'bold 56px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(win ? 'The Light Is Lit!' : 'The Dark Wins Tonight', 640, 250);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'italic 24px Georgia, serif';
  if (win) {
    ctx.fillText('The beam sweeps the sea, and the festival boats answer with their lights.', 640, 300);
    ctx.fillText('Emberwick shines again — thanks to Pip, the keeper.', 640, 336);
  } else {
    const outOfMatches = state.flags.matchesLeft <= 0;
    ctx.fillText(outOfMatches
      ? 'The last match is gone, and the lantern stays dark.'
      : 'Dawn came, and the boats found no light to follow.', 640, 300);
    ctx.fillText('The keeper\'s work is never done — try again, and mind the matches.', 640, 336);
  }
  ctx.fillStyle = '#f4f1de';
  ctx.font = '19px sans-serif';
  ctx.fillText(`Moves made: ${state.moves} · Items used: ${state.itemsUsed} · Matches left: ${state.flags.matchesLeft}`, 640, 400);
  const pulse = 0.6 + 0.4 * Math.sin(performance.now() * 0.004);
  ctx.fillStyle = `rgba(255, 209, 102, ${pulse})`;
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('— Click here to play again —', 640, 470);
  ctx.restore();
}

function drawPaused(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(20, 24, 40, 0.7)';
  ctx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
  ctx.fillStyle = '#f4f1de';
  ctx.font = 'bold 48px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Paused', 640, 330);
  ctx.font = '20px sans-serif';
  ctx.fillText('Press Esc to keep playing', 640, 380);
  ctx.restore();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = STAGE_WIDTH;
  canvas.height = STAGE_HEIGHT;

  function draw(world, screen, time) {
    const state = world.state;
    ctx.clearRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
    if (screen === SCREEN_TITLE) {
      drawTitle(ctx, time);
      return;
    }
    drawScene(ctx, state, time);
    if (screen === SCREEN_PLAY) {
      drawHud(ctx, world);
      drawDialogue(ctx, world, time);
      drawInventory(ctx, world);
      drawHoverLabel(ctx, world);
    }
    if (screen === SCREEN_PAUSED) {
      drawHud(ctx, world);
      drawInventory(ctx, world);
      drawPaused(ctx);
    }
    if (screen === SCREEN_WIN) {
      drawInventory(ctx, world);
      drawEndScreen(ctx, world, true);
    }
    if (screen === SCREEN_LOSE) {
      drawInventory(ctx, world);
      drawEndScreen(ctx, world, false);
    }
  }

  return { draw, drawItemIcon };
}
