// KAMPUNG SENJA — The Missing Heirloom: every tuning number and colour in one place.
// The playfield is a fixed 1280x800 logical area; the renderer scales it to the window,
// so no rule below depends on the screen size. All art is painted on canvas: no assets.
export const FIELD = { width: 1280, height: 800 };

/** Layout bands inside the 1280x800 field. */
export const LAYOUT = {
  topBar: { y: 0, height: 52 },
  scene: { y: 52, height: 508 },
  dialogue: { y: 560, height: 88 },
  inventory: { y: 648, height: 80 },
  footer: { y: 728, height: 72 },
};

/** The ground line the two characters stand on inside the scene band. */
export const GROUND_Y = 512;

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display rate. */
export const STEP = 1 / 60;

/** How fast Raka walks toward a clicked hotspot, in pixels per second. */
export const WALK_SPEED = 420;

export const PLAYER = { width: 46, height: 118 };

/** The nine story puzzles, in the order the story chains them. */
export const PUZZLE_COUNT = 9;

/** Palette: a Javanese dusk — orange senja sky, teak wood, batik maroon, moonlight. */
export const PALETTE = {
  backdrop: '#1c1420',
  skyTop: '#3b2a5e',
  skyMid: '#c65d3a',
  skyLow: '#f2a65e',
  sun: '#ffd98a',
  moon: '#f4ead2',
  ground: '#5a3d28',
  groundDark: '#3e2a1c',
  wood: '#7a4a26',
  woodDark: '#5d3719',
  woodLight: '#9c6a38',
  bamboo: '#8a7a3a',
  roof: '#a83c2a',
  roofDark: '#7e2c1e',
  leaf: '#3f6b34',
  leafDark: '#2c4d26',
  kebaya: '#8e2f4a',
  sarong: '#4a3a6e',
  skinOld: '#c98f66',
  skinYoung: '#d9a06f',
  shirt: '#2f6b7a',
  pants: '#33302e',
  panel: '#241a20',
  panelEdge: '#6b4a2f',
  paper: '#f2e3c2',
  ink: '#2b1d12',
  text: '#f6ead2',
  muted: '#c9a98a',
  gold: '#f2c94c',
  glow: '#ffd98a',
  hotspot: '#ffe9a8',
  danger: '#e5534b',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the ending choice is kept between visits (this browser only). */
export const BEST_KEY = 'kampung-senja.best-ending';
