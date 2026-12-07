// Emberwick Lantern — the story's data: scenes, hotspots, items and dialogue.
// The world logic lives in world.js; this file only describes what is where and
// what everyone says. All names, places and lines are original.
import {
  ITEM_BELL, ITEM_CRANK, ITEM_KEY, ITEM_MATCHES, ITEM_OIL,
  SCENE_COTTAGE, SCENE_LIGHTHOUSE, SCENE_SQUARE,
} from './config.js';

/** Item definitions: id, name, short label, and the colour the icon is drawn in. */
export const ITEMS = {
  [ITEM_KEY]: { id: ITEM_KEY, name: 'Brass Key', blurb: 'Small, warm brass. Fits the old chest.', colour: '#e8b64c' },
  [ITEM_OIL]: { id: ITEM_OIL, name: 'Oil Can', blurb: 'Lamp oil, nearly full. Smells of pine.', colour: '#7fb069' },
  [ITEM_MATCHES]: { id: ITEM_MATCHES, name: 'Matches', blurb: 'Three long matches in a waxed box.', colour: '#d95f4b' },
  [ITEM_BELL]: { id: ITEM_BELL, name: 'Brass Bell', blurb: 'Maren\'s bell — engraved with a wheat stalk.', colour: '#e8b64c' },
  [ITEM_CRANK]: { id: ITEM_CRANK, name: 'Crank Handle', blurb: 'Heavy iron. It turns the lighthouse door.', colour: '#9aa5b1' },
};

/** Hotspot shapes. x/y/w/h are stage pixels; standX is where Pip stops to use it. */
export const SCENES = {
  [SCENE_COTTAGE]: {
    name: 'Keeper\'s Cottage',
    hint: 'The lantern is dark. Gather what you need, then head for the lighthouse.',
    exits: [{ id: 'to-square', label: 'To the village square', x: 1120, y: 280, w: 110, h: 190, standX: 1080, target: SCENE_SQUARE }],
    hotspots: [
      { id: 'shelf', label: 'Dusty shelf', verb: 'Look', x: 150, y: 150, w: 150, h: 90, standX: 230, glow: '#e8b64c' },
      { id: 'workbench', label: 'Workbench', verb: 'Take', x: 420, y: 330, w: 220, h: 140, standX: 530, glow: '#7fb069' },
      { id: 'chest', label: 'Old chest', verb: 'Open', x: 760, y: 390, w: 150, h: 80, standX: 835, glow: '#e8b64c' },
      { id: 'fireplace', label: 'Fireplace', verb: 'Look', x: 950, y: 250, w: 130, h: 180, standX: 1015, glow: '#d95f4b' },
      { id: 'window', label: 'Window', verb: 'Look', x: 620, y: 140, w: 130, h: 140, standX: 685, glow: '#8ecae6' },
    ],
  },
  [SCENE_SQUARE]: {
    name: 'Village Square',
    hint: 'The festival boats come at dawn. Someone here may know the way in.',
    exits: [
      { id: 'to-cottage', label: 'Back to the cottage', x: 20, y: 280, w: 100, h: 190, standX: 160, target: SCENE_COTTAGE },
      { id: 'to-lighthouse', label: 'Cliff path to the lighthouse', x: 1150, y: 280, w: 110, h: 190, standX: 1100, target: SCENE_LIGHTHOUSE },
    ],
    hotspots: [
      { id: 'maren', label: 'Maren the baker', verb: 'Talk', x: 300, y: 300, w: 130, h: 170, standX: 430, glow: '#f4a261' },
      { id: 'fountain', label: 'Old fountain', verb: 'Search', x: 560, y: 360, w: 180, h: 110, standX: 650, glow: '#8ecae6' },
      { id: 'stall', label: 'Festival stall', verb: 'Look', x: 830, y: 290, w: 190, h: 180, standX: 925, glow: '#e76f51' },
      { id: 'notice', label: 'Notice board', verb: 'Read', x: 150, y: 250, w: 120, h: 160, standX: 210, glow: '#e8b64c' },
    ],
  },
  [SCENE_LIGHTHOUSE]: {
    name: 'The Lighthouse',
    hint: 'The great door is shut fast. The lantern room waits above.',
    exits: [{ id: 'to-square', label: 'Back down the cliff path', x: 20, y: 280, w: 100, h: 190, standX: 160, target: SCENE_SQUARE }],
    hotspots: [
      { id: 'door', label: 'Great iron door', verb: 'Open', x: 560, y: 240, w: 170, h: 230, standX: 645, glow: '#9aa5b1' },
      { id: 'lantern', label: 'The great lantern', verb: 'Light', x: 600, y: 60, w: 130, h: 130, standX: 665, glow: '#ffd166' },
      { id: 'gull', label: 'A patient gull', verb: 'Talk', x: 950, y: 400, w: 110, h: 70, standX: 1000, glow: '#f1faee' },
      { id: 'cliff', label: 'Cliff edge', verb: 'Look', x: 1060, y: 420, w: 180, h: 50, standX: 1120, glow: '#8ecae6' },
    ],
  },
};

/** Every line of dialogue, keyed so the world can pick the right one. */
export const LINES = {
  intro: [
    { who: 'Pip', text: 'The lighthouse lantern is dark, and the festival boats come at dawn. I have to light it — tonight.' },
    { who: 'Pip', text: 'First: oil for the lamp, and matches. Grandad kept everything in this cottage.' },
  ],
  shelfFirst: [
    { who: 'Pip', text: 'There — the brass key, right where Grandad left it. It fits the old chest by the fire.' },
  ],
  shelfEmpty: [{ who: 'Pip', text: 'Empty shelf now, just dust and a cobweb with opinions.' }],
  workbench: [
    { who: 'Pip', text: 'The oil can — nearly full. Pine oil burns clean and bright. This goes in the pack.' },
  ],
  workbenchEmpty: [{ who: 'Pip', text: 'The workbench is bare. Tools, rags, and one very smug mouse.' }],
  chestLocked: [
    { who: 'Pip', text: 'Locked tight. The key must be somewhere in this room...' },
  ],
  chestOpen: [
    { who: 'Pip', text: 'The chest opens with a sigh. Matches — three long ones, waxed against the damp. Careful with these.' },
  ],
  chestEmpty: [{ who: 'Pip', text: 'Only sawdust and a folded map of somewhere I have never been.' }],
  fireplace: [
    { who: 'Pip', text: 'The fire is banked low. Grandad always said: a keeper never lets the home fire die.' },
  ],
  window: [
    { who: 'Pip', text: 'Through the window the square glows with festival lanterns. The boats will follow our light home.' },
  ],
  squareArrive: [
    { who: 'Pip', text: 'The square smells of fresh bread. Maren is still at her stall — she knows everything in Emberwick.' },
  ],
  marenFirst: [
    { who: 'Maren', text: 'Pip! Your grandad would be proud — the lighthouse is yours tonight, then?' },
    { who: 'Pip', text: 'It is. But the great door is shut fast, and I have no crank handle.' },
    { who: 'Maren', text: 'A crank handle I have — but first, a favour. I lost my little brass bell by the fountain this morning. Find it, and the handle is yours.' },
  ],
  marenWaiting: [
    { who: 'Maren', text: 'My bell, Pip — it fell somewhere by the old fountain. Brass, with a wheat stalk on it.' },
  ],
  marenThanks: [
    { who: 'Maren', text: 'My bell! Oh, you clever thing. Here — the crank handle, oiled and ready. Mind the wind up there.' },
    { who: 'Pip', text: 'Thank you, Maren. The boats will see our light tonight.' },
  ],
  marenAfter: [
    { who: 'Maren', text: 'Off you go — the lighthouse door takes the crank, and the lantern takes oil and a steady hand.' },
  ],
  fountainEmpty: [
    { who: 'Pip', text: 'Cold water, three copper coins, and a frog who refuses to be interviewed.' },
  ],
  fountainBell: [
    { who: 'Pip', text: 'Something glints under the rim — Maren\'s brass bell! Back to the stall with it.' },
  ],
  stall: [
    { who: 'Pip', text: 'Honey cakes, star buns, and a sign: "Festival tonight — all bread half price at dawn." No time to shop.' },
  ],
  notice: [
    { who: 'Pip', text: '"WINTER FESTIVAL — boats arrive at dawn. The lighthouse light guides them home." That is my job tonight.' },
  ],
  lighthouseArrive: [
    { who: 'Pip', text: 'There she stands — our lighthouse, dark for the first time in forty years. The great door is shut fast.' },
  ],
  doorLocked: [
    { who: 'Pip', text: 'Locked, and the crank socket is empty. Maren has the crank handle — if she will part with it.' },
  ],
  doorOpen: [
    { who: 'Pip', text: 'The crank turns, the door groans open, and the stairs wind up into the dark. Up we go.' },
  ],
  lanternNoOil: [
    { who: 'Pip', text: 'The great lantern is dry as bone. Oil first, then a match — or the flame will starve.' },
  ],
  lanternOiled: [
    { who: 'Pip', text: 'Oil glugs into the reservoir. The wick drinks it up. Now — one steady match.' },
  ],
  lanternLit: [
    { who: 'Pip', text: 'The flame catches! Light pours out over the sea — Emberwick is lit again.' },
  ],
  matchWasted: [
    { who: 'Pip', text: 'The match flares and dies — no oil in the lamp to catch. I must be more careful. Matches left: {left}.' },
  ],
  matchWastedLast: [
    { who: 'Pip', text: 'The last match gutters out in the wind. The dark closes in...' },
  ],
  gull: [
    { who: 'Gull', text: 'Kreh! (It eyes your pack, unimpressed. It has seen a hundred keepers come and go.)' },
  ],
  cliff: [
    { who: 'Pip', text: 'Far below, the sea breathes against the rocks. Somewhere out there, the festival boats are waiting for our light.' },
  ],
  wrongItem: [
    { who: 'Pip', text: 'That does not belong here. Think, Pip — what does this actually need?' },
  ],
  keyOnChest: [
    { who: 'Pip', text: 'The brass key turns with a click. The chest is open.' },
  ],
  bellToMaren: [
    { who: 'Pip', text: 'Maren — I found your bell, by the fountain.' },
  ],
  crankOnDoor: [
    { who: 'Pip', text: 'The crank handle slots into the socket. Now — turn it, slowly...' },
  ],
  oilOnLantern: [
    { who: 'Pip', text: 'Oil into the reservoir. The wick is ready.' },
  ],
  win: [
    { who: 'Pip', text: 'It is lit! The beam sweeps the sea, and far away the festival boats answer with their own lights.' },
    { who: 'Maren', text: '(from below) That is my Pip! Emberwick shines tonight!' },
  ],
};
