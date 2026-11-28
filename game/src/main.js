// Lullock — the session: one slow rotating puzzle that dims and quiets,
// then closes on a breathing cue. Wires the puzzle, the dimming, the
// ambient sound, the breathing cue and the drawing together, and keeps the
// page's words in step with the night.
import { CONFIG } from './config.js';
import { createPuzzle, updatePuzzle, resetPuzzle } from './puzzle.js';
import { createDim, updateDim, dimmedVolume, dimWords } from './dim.js';
import { createAmbient, updateAmbient, toggleMute } from './audio.js';
import { createBreath, updateBreath, startBreath } from './breath.js';
import { createRenderer, render, W, H } from './render.js';
import { attachInput } from './input.js';
import { shotFromUrl, applyShot } from './shots.js';

const canvas = document.getElementById('game');
const statusLine = document.getElementById('status-line');
const hintLine = document.getElementById('hint');
const muteButton = document.getElementById('mute');
const againButton = document.getElementById('again');
const breathLine = document.getElementById('breath-line');

const puzzle = createPuzzle();
const dim = createDim();
const ambient = createAmbient();
const breath = createBreath();
const renderer = createRenderer(canvas);

function fitCanvas() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();
canvas.width = W;
canvas.height = H;

attachInput(canvas, puzzle, ambient, () => {
  hintLine.textContent = 'Sound on — a soft hum, growing quieter as the night deepens.';
});

muteButton.addEventListener('click', () => {
  const muted = toggleMute(ambient);
  muteButton.textContent = muted ? 'sound: off' : 'sound: on';
  muteButton.setAttribute('aria-pressed', String(muted));
});

againButton.addEventListener('click', () => {
  resetPuzzle(puzzle);
  dim.level = 0;
  dim.target = 0;
  breath.active = false;
  breath.phase = 'in';
  breath.phaseTime = 0;
  breath.cyclesDone = 0;
  breath.fullness = 0;
  againButton.hidden = true;
  breathLine.textContent = '';
  statusLine.textContent = dimWords(0, CONFIG.starCount);
});

// A small handle for automated checks (headless testing, nothing more):
// the live session state, readable from the page.
window.__lullock = { puzzle, dim, breath, ambient };
const shot = shotFromUrl();
if (shot) applyShot(shot, puzzle, dim, breath);

let lastTime = performance.now();
let lastWords = '';

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  const time = now / 1000;

  if (!breath.active) {
    updatePuzzle(puzzle, dt);
    if (puzzle.allSettled && puzzle.stillness > CONFIG.stillnessBeforeBreath) {
      startBreath(breath);
    }
  }
  // The night keeps deepening (and the pad keeps quieting) through the
  // breathing cue — dimming must not freeze at whatever level it reached
  // when the last star settled, or the final volume never reaches its whisper.
  updateDim(dim, puzzle.settledCount, dt);
  updateBreath(breath, dt);
  updateAmbient(ambient, dimmedVolume(dim), dt);
  render(renderer, puzzle, dim, breath, time);

  // The page's words follow the night, gently.
  let words;
  if (breath.active) {
    words = breath.phase === 'done'
      ? 'good night — sleep well.'
      : dimWords(CONFIG.starCount, CONFIG.starCount);
    // The words live inside the breathing circle on the canvas; the page
    // line stays quiet so the cue is never said twice.
    breathLine.textContent = '';
    hintLine.textContent = '';
    if (breath.phase === 'done') againButton.hidden = false;
  } else {
    words = dimWords(puzzle.settledCount, CONFIG.starCount);
    breathLine.textContent = '';
    hintLine.textContent = 'Drag the dial, or use the arrow keys. No score, no timer — just the night, getting quieter.';
  }
  if (words !== lastWords) {
    statusLine.textContent = words;
    lastWords = words;
  }

  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
