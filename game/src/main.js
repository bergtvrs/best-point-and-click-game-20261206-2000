// Boot and the one loop: the world advances in fixed 1/60 s steps while Raka walks, and the
// renderer paints what is there. Clicks answer at once (dialogue, inventory, puzzles); the
// walk is the journey, not the wait.
//
// ?seed=N fixes the decorative randomness. ?shot=cover|dapur|gudang|ending (with &seed=N)
// stages that story beat instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld } from './world.js';
import { createInput } from './input.js';
import { createRenderer, SCREEN_ENDING, SCREEN_PLAY } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
// Read-only handle for testing and screenshots (the game itself never reads it).
window.__kampungSenja = { state: world.state };
const renderer = createRenderer(canvas);

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, 0);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, world);
  let screen = SCREEN_PLAY;
  let accumulator = 0;
  let last = performance.now();
  // When the ending first appeared: the click that chooses it must not restart at once.
  let endingSince = 0;

  // Screen readers (and anyone watching the page's text) hear the dialogue line change.
  let lastAnnounced = '';
  function announce(message) {
    if (message === lastAnnounced) return;
    lastAnnounced = message;
    status.textContent = message;
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    while (accumulator >= STEP) {
      world.step(STEP);
      accumulator -= STEP;
    }
    // A click on the ending panel starts a new story.
    if (world.state.flags.ending) {
      screen = SCREEN_ENDING;
      if (!endingSince) endingSince = now;
    } else endingSince = 0;
    renderer.draw(world.state, screen, now / 1000);
    const d = world.state.dialogue;
    announce(`${d.speaker}: ${d.text}`);
    input.takeActions();
  }

  // Clicking anywhere on the ending screen restarts the story — but not the click that
  // chose the ending (it lands before the first frame that shows it).
  canvas.addEventListener('pointerdown', () => {
    if (world.state.flags.ending && endingSince && performance.now() - endingSince > 500) {
      world.reset();
      screen = SCREEN_PLAY;
      announce('Kampung Senja. Cerita baru dimulai.');
    }
  });

  announce('Kampung Senja. Klik Mbah Sari untuk mendengar ceritanya.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
