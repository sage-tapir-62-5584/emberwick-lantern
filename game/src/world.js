// Emberwick Lantern — the world: state, walking, inventory, dialogue and puzzles.
// Pip walks to a clicked point; clicking a hotspot walks Pip to its stand point
// first and only then runs the action, so walking and using answer at once.
import {
  DAWN_SECONDS, FLOOR_Y, ITEM_BELL, ITEM_CRANK, ITEM_KEY, ITEM_MATCHES, ITEM_OIL,
  SCENE_COTTAGE, SCENE_LIGHTHOUSE, SCENE_SQUARE,
  SCREEN_LOSE, SCREEN_PLAY, SCREEN_WIN, STEP, WALK_SPEED,
} from './config.js';
import { ITEMS, LINES, SCENES } from './story.js';

export const EVENT_NONE = 0;
export const EVENT_WIN = 1;
export const EVENT_LOSE = 2;

export function createWorld(random) {
  const state = freshState();

  function freshState() {
    return {
      scene: SCENE_COTTAGE,
      screen: SCREEN_PLAY,
      player: { x: 640, y: FLOOR_Y, targetX: null, facing: 1, walking: false, bob: 0 },
      inventory: [],
      selected: null,
      flags: {
        keyTaken: false, oilTaken: false, chestOpen: false, bellFound: false,
        bellGiven: false, crankTaken: false, doorOpen: false, lanternOiled: false,
        matchesLeft: 3, metMaren: false, introShown: false, squareArrived: false,
        lighthouseArrived: false,
      },
      dialogue: [],
      dialogueIndex: 0,
      hover: null,
      pendingAction: null,
      timeLeft: DAWN_SECONDS,
      moves: 0,
      itemsUsed: 0,
      best: 0,
    };
  }

  function reset() {
    const next = freshState();
    for (const key of Object.keys(state)) delete state[key];
    Object.assign(state, next);
  }

  function startDialogue(lines) {
    state.dialogue = lines.map((line) => ({ ...line }));
    state.dialogueIndex = 0;
  }

  function say(key, replacements = {}) {
    const lines = LINES[key] ?? [];
    const filled = lines.map((line) => {
      let text = line.text;
      for (const [name, value] of Object.entries(replacements)) text = text.replaceAll(`{${name}}`, String(value));
      return { who: line.who, text };
    });
    startDialogue(filled);
  }

  function currentLine() {
    if (state.dialogueIndex >= state.dialogue.length) return null;
    return state.dialogue[state.dialogueIndex];
  }

  function advanceDialogue() {
    if (currentLine() === null) return false;
    state.dialogueIndex += 1;
    return true;
  }

  function hasItem(id) {
    return state.inventory.includes(id);
  }

  function takeItem(id) {
    if (!hasItem(id)) state.inventory.push(id);
  }

  function removeItem(id) {
    state.inventory = state.inventory.filter((item) => item !== id);
  }

  function walkTo(x) {
    state.player.targetX = Math.max(60, Math.min(1220, x));
  }

  function walkToHotspot(hotspot, action) {
    state.pendingAction = action;
    walkTo(hotspot.standX);
  }

  function changeScene(scene) {
    state.scene = scene;
    state.selected = null;
    state.pendingAction = null;
    state.player.x = scene === SCENE_SQUARE ? 120 : scene === SCENE_LIGHTHOUSE ? 120 : 1080;
    state.player.targetX = null;
    if (scene === SCENE_SQUARE && !state.flags.squareArrived) {
      state.flags.squareArrived = true;
      say('squareArrive');
    }
    if (scene === SCENE_LIGHTHOUSE && !state.flags.lighthouseArrived) {
      state.flags.lighthouseArrived = true;
      say('lighthouseArrive');
    }
  }

  function useSelectedOn(hotspot) {
    const item = state.selected;
    if (item === null) return false;
    state.itemsUsed += 1;
    const id = hotspot.id;
    if (id === 'chest' && item === ITEM_KEY && !state.flags.chestOpen) {
      state.flags.chestOpen = true;
      removeItem(ITEM_KEY);
      state.selected = null;
      say('keyOnChest');
      return true;
    }
    if (id === 'maren' && item === ITEM_BELL && !state.flags.bellGiven) {
      state.flags.bellGiven = true;
      removeItem(ITEM_BELL);
      takeItem(ITEM_CRANK);
      state.flags.crankTaken = true;
      state.selected = null;
      say('bellToMaren');
      state.dialogue.push(...LINES.marenThanks);
      return true;
    }
    if (id === 'door' && item === ITEM_CRANK && !state.flags.doorOpen) {
      state.flags.doorOpen = true;
      removeItem(ITEM_CRANK);
      state.selected = null;
      say('crankOnDoor');
      state.dialogue.push(...LINES.doorOpen);
      return true;
    }
    if (id === 'lantern' && item === ITEM_OIL && !state.flags.lanternOiled) {
      state.flags.lanternOiled = true;
      removeItem(ITEM_OIL);
      state.selected = null;
      say('oilOnLantern');
      state.dialogue.push(...LINES.lanternOiled);
      return true;
    }
    if (id === 'lantern' && item === ITEM_MATCHES) return lightLanternWithMatch();
    say('wrongItem');
    state.selected = null;
    return true;
  }

  function lightLanternWithMatch() {
    state.selected = null;
    if (!state.flags.doorOpen) {
      say('doorLocked');
      return true;
    }
    if (!state.flags.lanternOiled) {
      state.flags.matchesLeft -= 1;
      if (state.flags.matchesLeft <= 0) {
        say('matchWastedLast');
        state.screen = SCREEN_LOSE;
        return true;
      }
      say('matchWasted', { left: state.flags.matchesLeft });
      return true;
    }
    state.flags.matchesLeft -= 1;
    say('lanternLit');
    state.dialogue.push(...LINES.win);
    state.screen = SCREEN_WIN;
    return true;
  }

  function useHotspot(hotspot) {
    state.moves += 1;
    if (state.selected !== null) return useSelectedOn(hotspot);
    const id = hotspot.id;
    const flags = state.flags;
    switch (id) {
      case 'shelf':
        if (!flags.keyTaken) {
          flags.keyTaken = true;
          takeItem(ITEM_KEY);
          say('shelfFirst');
        } else say('shelfEmpty');
        return true;
      case 'workbench':
        if (!flags.oilTaken) {
          flags.oilTaken = true;
          takeItem(ITEM_OIL);
          say('workbench');
        } else say('workbenchEmpty');
        return true;
      case 'chest':
        if (!flags.chestOpen) say('chestLocked');
        else if (!hasItem(ITEM_MATCHES) && flags.matchesLeft > 0) {
          takeItem(ITEM_MATCHES);
          say('chestOpen');
        } else say('chestEmpty');
        return true;
      case 'fireplace': say('fireplace'); return true;
      case 'window': say('window'); return true;
      case 'maren': {
        if (!flags.metMaren) {
          flags.metMaren = true;
          say('marenFirst');
        } else if (flags.bellGiven) say('marenAfter');
        else say('marenWaiting');
        return true;
      }
      case 'fountain':
        if (!flags.bellFound) {
          flags.bellFound = true;
          takeItem(ITEM_BELL);
          say('fountainBell');
        } else say('fountainEmpty');
        return true;
      case 'stall': say('stall'); return true;
      case 'notice': say('notice'); return true;
      case 'door':
        if (!flags.doorOpen) say('doorLocked');
        else say('doorOpen');
        return true;
      case 'lantern':
        if (!flags.doorOpen) say('doorLocked');
        else if (!flags.lanternOiled) say('lanternNoOil');
        else say('lanternOiled');
        return true;
      case 'gull': say('gull'); return true;
      case 'cliff': say('cliff'); return true;
      default: return false;
    }
  }

  function clickHotspot(hotspot) {
    walkToHotspot(hotspot, () => useHotspot(hotspot));
  }

  function clickExit(exit) {
    walkToHotspot({ standX: exit.standX }, () => changeScene(exit.target));
  }

  function clickFloor(x) {
    state.selected = null;
    walkTo(x);
  }

  /** One fixed step: walk, run a pending action on arrival, count down to dawn. */
  function step(dt) {
    if (state.screen !== SCREEN_PLAY) return EVENT_NONE;
    if (state.timeLeft > 0) {
      state.timeLeft -= dt;
      if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        state.screen = SCREEN_LOSE;
        return EVENT_LOSE;
      }
    }
    const player = state.player;
    if (player.targetX !== null) {
      const dx = player.targetX - player.x;
      const stepSize = WALK_SPEED * dt;
      if (Math.abs(dx) <= stepSize) {
        player.x = player.targetX;
        player.targetX = null;
        player.walking = false;
        if (state.pendingAction !== null) {
          const action = state.pendingAction;
          state.pendingAction = null;
          action();
        }
      } else {
        player.x += Math.sign(dx) * stepSize;
        player.facing = dx > 0 ? 1 : -1;
        player.walking = true;
        player.bob += dt * 11;
      }
    } else {
      player.walking = false;
    }
    return EVENT_NONE;
  }

  return {
    state,
    reset,
    step,
    STEP,
    say,
    currentLine,
    advanceDialogue,
    clickHotspot,
    clickExit,
    clickFloor,
    walkTo,
    hasItem,
    takeItem,
    changeScene,
    sceneData() { return SCENES[state.scene]; },
    itemName(id) { return ITEMS[id]?.name ?? id; },
    itemBlurb(id) { return ITEMS[id]?.blurb ?? ''; },
    matchesLeft() { return state.flags.matchesLeft; },
  };
}
