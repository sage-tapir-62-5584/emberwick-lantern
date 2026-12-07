// Emberwick Lantern — mouse and keyboard input.
// Hovering a hotspot shows the pointer cursor and a label; clicking one walks Pip
// there and then uses it. Clicking an inventory item selects it for use.
import { INVENTORY_HEIGHT, INVENTORY_Y, STAGE_HEIGHT, STAGE_WIDTH } from './config.js';

export const ACTION_CONFIRM = 'confirm';
export const ACTION_PAUSE = 'pause';
export const ACTION_MUTE = 'mute';

export function createInput(canvas, world, audio, callbacks) {
  let mouse = { x: 0, y: 0, inside: false };
  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;

  function toStage(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    scale = Math.min(rect.width / STAGE_WIDTH, rect.height / STAGE_HEIGHT);
    offsetX = (rect.width - STAGE_WIDTH * scale) / 2;
    offsetY = (rect.height - STAGE_HEIGHT * scale) / 2;
    return {
      x: (clientX - rect.left - offsetX) / scale,
      y: (clientY - rect.top - offsetY) / scale,
    };
  }

  function hotspotAt(x, y) {
    const scene = world.sceneData();
    for (const hotspot of scene.hotspots) {
      if (x >= hotspot.x && x <= hotspot.x + hotspot.w && y >= hotspot.y && y <= hotspot.y + hotspot.h) return hotspot;
    }
    for (const exit of scene.exits) {
      if (x >= exit.x && x <= exit.x + exit.w && y >= exit.y && y <= exit.y + exit.h) return { ...exit, isExit: true };
    }
    return null;
  }

  function inventoryIndexAt(x, y) {
    if (y < INVENTORY_Y || y > INVENTORY_Y + INVENTORY_HEIGHT) return -1;
    const slot = 100;
    const startX = 150;
    const index = Math.floor((x - startX) / slot);
    if (index < 0 || index >= world.state.inventory.length) return -1;
    if (x - startX - index * slot > 88) return -1;
    return index;
  }

  function onMove(event) {
    const point = toStage(event.clientX, event.clientY);
    mouse = { x: point.x, y: point.y, inside: true };
    const state = world.state;
    if (state.screen !== 'play') {
      state.hover = null;
      canvas.style.cursor = 'default';
      return;
    }
    if (world.currentLine() !== null) {
      canvas.style.cursor = 'pointer';
      state.hover = null;
      return;
    }
    const index = inventoryIndexAt(point.x, point.y);
    if (index >= 0) {
      const id = state.inventory[index];
      state.hover = { kind: 'item', id, label: world.itemName(id), x: point.x, y: point.y };
      canvas.style.cursor = 'pointer';
      return;
    }
    const hotspot = hotspotAt(point.x, point.y);
    if (hotspot !== null) {
      state.hover = {
        kind: hotspot.isExit ? 'exit' : 'hotspot',
        id: hotspot.id,
        label: `${hotspot.verb ?? 'Go'}: ${hotspot.label}`,
        x: point.x, y: point.y,
      };
      canvas.style.cursor = 'pointer';
      return;
    }
    state.hover = null;
    canvas.style.cursor = 'default';
  }

  function onClick(event) {
    audio.unlock();
    const point = toStage(event.clientX, event.clientY);
    const state = world.state;
    if (state.screen === 'title') {
      callbacks.onStart();
      return;
    }
    if (state.screen === 'win' || state.screen === 'lose') {
      if (callbacks.onRestartButton(point.x, point.y)) return;
      return;
    }
    if (state.screen === 'paused') return;
    if (world.currentLine() !== null) {
      audio.click();
      world.advanceDialogue();
      return;
    }
    const index = inventoryIndexAt(point.x, point.y);
    if (index >= 0) {
      const id = state.inventory[index];
      state.selected = state.selected === id ? null : id;
      audio.click();
      return;
    }
    const hotspot = hotspotAt(point.x, point.y);
    if (hotspot !== null) {
      audio.click();
      if (hotspot.isExit) world.clickExit(hotspot);
      else world.clickHotspot(hotspot);
      return;
    }
    world.clickFloor(point.x);
  }

  function onKey(event) {
    if (event.key === 'Escape') callbacks.onPause();
    else if (event.key === 'm' || event.key === 'M') callbacks.onMute();
    else if (event.key === ' ' || event.key === 'Enter') {
      if (world.state.screen === 'title') callbacks.onStart();
      else if (world.currentLine() !== null) world.advanceDialogue();
    }
  }

  canvas.addEventListener('mousemove', onMove);
  canvas.addEventListener('click', onClick);
  window.addEventListener('keydown', onKey);

  return {
    get mouse() { return mouse; },
    hotspotAt,
    inventoryIndexAt,
  };
}
