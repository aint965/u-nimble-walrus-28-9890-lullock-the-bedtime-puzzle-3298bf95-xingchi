// Lullock — the closing breathing cue. After the last star settles and a
// short stillness, a soft circle slowly expands and contracts with the words
// "breathe in…" and "breathe out…", paced to slow breaths. After a few
// breaths it rests on a quiet good-night line. No score, no restart shout.
import { CONFIG } from './config.js';

export function createBreath() {
  return {
    active: false,
    phase: 'in', // 'in' | 'out' | 'done'
    phaseTime: 0,
    cyclesDone: 0,
    // 0 = smallest circle, 1 = fullest; eased every frame.
    fullness: 0,
  };
}

export function startBreath(breath) {
  breath.active = true;
  breath.phase = 'in';
  breath.phaseTime = 0;
  breath.cyclesDone = 0;
  breath.fullness = 0;
}

export function updateBreath(breath, dt) {
  if (!breath.active || breath.phase === 'done') return;
  breath.phaseTime += dt;
  const inSeconds = CONFIG.breathInSeconds;
  const outSeconds = CONFIG.breathOutSeconds;
  if (breath.phase === 'in') {
    const t = Math.min(1, breath.phaseTime / inSeconds);
    breath.fullness = easeInOut(t);
    if (breath.phaseTime >= inSeconds) {
      breath.phase = 'out';
      breath.phaseTime = 0;
    }
  } else {
    const t = Math.min(1, breath.phaseTime / outSeconds);
    breath.fullness = 1 - easeInOut(t);
    if (breath.phaseTime >= outSeconds) {
      breath.cyclesDone += 1;
      if (breath.cyclesDone >= CONFIG.breathCycles) {
        breath.phase = 'done';
        breath.fullness = 0.35;
      } else {
        breath.phase = 'in';
        breath.phaseTime = 0;
      }
    }
  }
}

export function breathWords(breath) {
  if (!breath.active) return '';
  if (breath.phase === 'in') return 'breathe in…';
  if (breath.phase === 'out') return 'breathe out…';
  return 'good night — sleep well.';
}

export function easeInOut(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}
