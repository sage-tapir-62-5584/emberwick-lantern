// Emberwick Lantern — the screenshot scenes behind ?shot=start|play|puzzle|win.
// Each one plays the real rules forward from a fresh world, driving the same
// click handlers a player uses (walk, then use), so every frame is what a real
// game really looks like. No randomness is involved, so the frames are stable.
import { SCREEN_PLAY, SCREEN_WIN } from './config.js';
import { SCENES } from './story.js';

const MAX_STEPS = 900;

function findHotspot(scene, id) {
  return SCENES[scene].hotspots.find((hotspot) => hotspot.id === id);
}

function findExit(scene, id) {
  return SCENES[scene].exits.find((exit) => exit.id === id);
}

/** Step the world until Pip has arrived and the pending action has run. */
function settle(world) {
  for (let i = 0; i < MAX_STEPS; i += 1) {
    world.step(1 / 60);
    const player = world.state.player;
    if (player.targetX === null && world.state.pendingAction === null) return;
  }
}

function use(world, hotspot) {
  world.clickHotspot(hotspot);
  settle(world);
}

function useItemOn(world, itemId, hotspot) {
  world.state.selected = itemId;
  world.clickHotspot(hotspot);
  settle(world);
}

function goTo(world, scene, exitId) {
  const exit = findExit(world.state.scene, exitId);
  world.clickExit(exit);
  settle(world);
  if (world.state.scene !== scene) throw new Error(`did not reach ${scene}`);
}

/** Gather the cottage supplies: key, oil, then matches from the chest. */
function gatherCottage(world) {
  use(world, findHotspot('cottage', 'shelf'));
  use(world, findHotspot('cottage', 'workbench'));
  useItemOn(world, 'brass-key', findHotspot('cottage', 'chest'));
  use(world, findHotspot('cottage', 'chest'));
}

/** Reach the square, find Maren's bell, and trade it for the crank handle. */
function winCrank(world) {
  goTo(world, 'square', 'to-square');
  use(world, findHotspot('square', 'fountain'));
  use(world, findHotspot('square', 'maren'));
  useItemOn(world, 'brass-bell', findHotspot('square', 'maren'));
}

/** Open the lighthouse door and oil the great lantern. */
function openLantern(world) {
  goTo(world, 'lighthouse', 'to-lighthouse');
  useItemOn(world, 'crank-handle', findHotspot('lighthouse', 'door'));
  useItemOn(world, 'oil-can', findHotspot('lighthouse', 'lantern'));
}

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * start: the cottage, pack holding oil and matches, a line of dialogue showing.
 * play: the square, Maren thanking Pip for her bell, crank handle in the pack.
 * puzzle: the lighthouse, door open, lantern oiled and ready for a match.
 * win: the lantern lit, the end screen over the shining tower.
 */
export function stageShot(name, world) {
  world.reset();
  world.state.screen = SCREEN_PLAY;
  if (name === 'play') {
    gatherCottage(world);
    winCrank(world);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'puzzle') {
    gatherCottage(world);
    winCrank(world);
    openLantern(world);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'win') {
    gatherCottage(world);
    winCrank(world);
    openLantern(world);
    useItemOn(world, 'matches', findHotspot('lighthouse', 'lantern'));
    return { screen: SCREEN_WIN };
  }
  gatherCottage(world);
  return { screen: SCREEN_PLAY };
}
