// Lullock — shot mode: a deterministic render for each screenshot.
// ?shot=start renders the bright opening, ?shot=dimmed renders several stars
// settled with the scene dimmed, and ?shot=breath renders the closing
// breathing cue. No animation is needed to reach these states — the shot
// sets them directly, so every screenshot is a reproducible render of the
// same code the player runs.
import { CONFIG } from './config.js';
import { startBreath } from './breath.js';

export function shotFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot === 'start' || shot === 'dimmed' || shot === 'breath') return shot;
  return null;
}

export function applyShot(shot, puzzle, dim, breath) {
  if (shot === 'start') {
    return; // The fresh puzzle is already the opening state.
  }
  if (shot === 'dimmed') {
    settleStars(puzzle, 4);
    dim.level = 4 * CONFIG.dimPerStar;
    dim.target = dim.level;
    return;
  }
  if (shot === 'breath') {
    settleStars(puzzle, CONFIG.starCount);
    dim.level = 1;
    dim.target = 1;
    startBreath(breath);
    breath.phase = 'in';
    breath.phaseTime = 1.6;
    breath.fullness = 0.5;
    return;
  }
}

function settleStars(puzzle, count) {
  for (let i = 0; i < count && i < puzzle.stars.length; i++) {
    const star = puzzle.stars[i];
    star.settled = true;
    star.gliding = false;
    star.glideProgress = 1;
    puzzle.sockets[i].filled = true;
  }
  puzzle.settledCount = count;
  puzzle.allSettled = count === CONFIG.starCount;
}
