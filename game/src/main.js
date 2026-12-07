// Emberwick Lantern — boot and the one loop: input is read every frame, the world
// advances in fixed 1/60 s steps, and the renderer paints what is there. The game
// moves between five screens: title, play, paused, win and lose.
//
// ?shot=start|play|puzzle|win stages that scene instead of running the loop,
// paints it twice and sets window.__shotReady for a screenshot.
import { STEP } from './config.js';
import { createWorld } from './world.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { createRenderer, SCREEN_LOSE_CONST, SCREEN_PAUSED_CONST, SCREEN_PLAY_CONST, SCREEN_TITLE_CONST, SCREEN_WIN_CONST } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld();
const audio = createAudio();
const renderer = createRenderer(canvas);

// The world's state.screen is the single source of truth; `screen` mirrors it
// for the renderer. The title starts here, not in play.
world.state.screen = SCREEN_TITLE_CONST;

let screen = SCREEN_TITLE_CONST;
let best = readBest();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem('emberwick-lantern-best') ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem('emberwick-lantern-best', String(value));
  } catch {
    // Storage can be off (private windows): the best then lasts this visit only.
  }
}

function announce(text) {
  status.textContent = text;
}

function startGame() {
  audio.unlock();
  audio.click();
  world.reset();
  world.state.screen = SCREEN_PLAY_CONST;
  world.say('intro');
  screen = SCREEN_PLAY_CONST;
  announce('Emberwick Lantern: the lighthouse is dark. Find oil and matches.');
}

function restartGame() {
  audio.unlock();
  audio.click();
  world.reset();
  world.state.screen = SCREEN_PLAY_CONST;
  world.say('intro');
  screen = SCREEN_PLAY_CONST;
  announce('A new night begins. Light the lantern before dawn.');
}

function togglePause() {
  if (world.state.screen === SCREEN_PLAY_CONST) {
    world.state.screen = SCREEN_PAUSED_CONST;
    screen = SCREEN_PAUSED_CONST;
    announce('Paused.');
  } else if (world.state.screen === SCREEN_PAUSED_CONST) {
    world.state.screen = SCREEN_PLAY_CONST;
    screen = SCREEN_PLAY_CONST;
    announce('Playing.');
  }
}

function toggleMute() {
  const muted = audio.toggleMute();
  announce(muted ? 'Sound off.' : 'Sound on.');
}

function runShot(name) {
  const staged = stageShot(name, world);
  screen = staged.screen;
  let painted = 0;
  function paint() {
    renderer.draw(world, screen, performance.now());
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, world, audio, {
    onStart: startGame,
    onPause: togglePause,
    onMute: toggleMute,
    onRestartButton: () => {
      restartGame();
      return true;
    },
  });
  void input;
  let accumulator = 0;
  let last = performance.now();

  function frame(now) {
    const elapsed = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    screen = world.state.screen;
    if (screen === SCREEN_PLAY_CONST) {
      accumulator += elapsed;
      while (accumulator >= STEP) {
        world.step(STEP);
        accumulator -= STEP;
      }
      if (world.state.screen === SCREEN_WIN_CONST) {
        screen = SCREEN_WIN_CONST;
        // The end screen carries the win text itself; clear the queue so a
        // click on it means "play again", not "advance a hidden line".
        world.state.dialogue = [];
        world.state.dialogueIndex = 0;
        audio.win();
        best = Math.max(best, world.state.moves);
        saveBest(best);
        announce('The light is lit! Emberwick shines again.');
      } else if (world.state.screen === SCREEN_LOSE_CONST) {
        screen = SCREEN_LOSE_CONST;
        world.state.dialogue = [];
        world.state.dialogueIndex = 0;
        audio.lose();
        announce('The dark wins tonight. Click to try again.');
      }
    }
    renderer.draw(world, screen, now);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// A handle for the playtest driver: the live state, the screen, and the world.
window.__emberwick = {
  get state() { return world.state; },
  get screen() { return screen; },
  startGame,
  restartGame,
  world,
};

if (shot !== null) runShot(shot);
else runGame();
