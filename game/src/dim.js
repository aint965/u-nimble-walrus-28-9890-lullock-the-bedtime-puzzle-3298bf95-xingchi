// Lullock — the dimming: as stars settle, the night deepens smoothly.
// The level only ever moves toward its target, a little at a time, so the
// scene never jumps in brightness. Volume follows the same curve.
import { CONFIG } from './config.js';

export function createDim() {
  return { level: 0, target: 0 };
}

export function updateDim(dim, settledCount, dt) {
  dim.target = settledCount * CONFIG.dimPerStar;
  // Ease toward the target slowly — about a tenth of the way per second.
  const rate = 0.35;
  dim.level += (dim.target - dim.level) * Math.min(1, rate * dt);
  if (Math.abs(dim.target - dim.level) < 0.001) dim.level = dim.target;
}

export function dimmedVolume(dim) {
  const t = dim.level;
  return CONFIG.volumeStart + (CONFIG.volumeEnd - CONFIG.volumeStart) * t;
}

export function dimWords(settledCount, total) {
  if (settledCount === 0) return 'Turn the dial slowly. Let each star find its home.';
  if (settledCount < total) return `${settledCount} of ${total} stars resting · the night grows quieter`;
  return 'Every star is home. The night is quiet now.';
}
