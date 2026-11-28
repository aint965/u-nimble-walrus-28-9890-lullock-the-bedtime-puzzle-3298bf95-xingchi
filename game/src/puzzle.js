// Lullock — the puzzle: a slow moon-dial wheel carrying glowing star pieces.
// The player turns the wheel gently; when a star drifts close to its matching
// socket and the wheel is nearly still, the star glides softly into place.
// There is no score, no timer and no fail state — only settling.
import { CONFIG } from './config.js';

function angleDifference(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

export function createPuzzle() {
  const sockets = [];
  const stars = [];
  for (let i = 0; i < CONFIG.starCount; i++) {
    // Sockets sit evenly around the dial; each star starts offset from its own.
    const socketAngle = (i / CONFIG.starCount) * Math.PI * 2 - Math.PI / 2;
    sockets.push({ angle: socketAngle, filled: false });
    stars.push({
      index: i,
      // Stars ride the wheel at fixed offsets, deliberately out of alignment.
      wheelAngle: socketAngle + 0.9 + i * 0.13,
      settled: false,
      gliding: false,
      glideProgress: 0,
      glow: 0.6 + Math.random() * 0.3,
    });
  }
  return {
    wheelAngle: 0,
    wheelTarget: 0,
    wheelSpeed: 0,
    stars,
    sockets,
    settledCount: 0,
    allSettled: false,
    // Seconds since the last star settled; the breathing cue waits for stillness.
    stillness: 0,
  };
}

export function starWorldAngle(puzzle, star) {
  // A gliding or settled star has left the wheel: it rests at its socket.
  if (star.gliding || star.settled) return puzzle.sockets[star.index].angle;
  return puzzle.wheelAngle + star.wheelAngle;
}

export function updatePuzzle(puzzle, dt) {
  // Ease the wheel toward its target, capped at a gentle maximum speed.
  // The target is deliberately NOT wrapped to [-pi, pi]: repeated nudges in
  // one direction must keep turning the wheel around, not stall it at the
  // equivalent angle a short turn away.
  const diff = puzzle.wheelTarget - puzzle.wheelAngle;
  const desired = diff * CONFIG.turnEase;
  const capped = Math.max(-CONFIG.maxTurnSpeed, Math.min(CONFIG.maxTurnSpeed, desired));
  puzzle.wheelSpeed = capped;
  puzzle.wheelAngle += capped * dt;

  let anyGliding = false;
  for (const star of puzzle.stars) {
    if (star.settled) continue;
    if (star.gliding) {
      anyGliding = true;
      star.glideProgress += dt / CONFIG.settleGlideSeconds;
      if (star.glideProgress >= 1) {
        star.glideProgress = 1;
        star.gliding = false;
        star.settled = true;
        puzzle.settledCount += 1;
        puzzle.sockets[star.index].filled = true;
        puzzle.stillness = 0;
        if (puzzle.settledCount === CONFIG.starCount) puzzle.allSettled = true;
      }
      continue;
    }
    // A star begins its glide the moment it drifts close to its socket,
    // at any gentle pace — the wheel's own speed cap is the pace limit, so
    // a pass at that cap still counts. Once gliding it leaves the wheel,
    // so it can never be carried past its home by a wheel still turning.
    const gap = Math.abs(angleDifference(starWorldAngle(puzzle, star), puzzle.sockets[star.index].angle));
    if (gap < CONFIG.settleWindow && Math.abs(puzzle.wheelSpeed) <= CONFIG.maxTurnSpeed) {
      star.gliding = true;
      star.glideProgress = 0;
    }
  }
  if (!anyGliding && puzzle.settledCount > 0) puzzle.stillness += dt;
}

export function resetPuzzle(puzzle) {
  const fresh = createPuzzle();
  Object.assign(puzzle, fresh);
}
