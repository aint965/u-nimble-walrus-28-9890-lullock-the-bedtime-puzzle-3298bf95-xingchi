// Lullock — input: drag the dial with the mouse, or nudge it with the
// arrow keys. Dragging follows the pointer's angle around the dial, so the
// wheel always turns along its own path, never jumps, and the player sets
// the pace. Every interaction also wakes the ambient sound (once).
import { startAmbient } from './audio.js';

const CX = 640;
const CY = 310;

export function attachInput(canvas, puzzle, ambient, onFirstTouch) {
  let dragging = false;
  let lastAngle = 0;
  let touched = false;

  function wakeSound() {
    if (!touched) {
      touched = true;
      startAmbient(ambient);
      if (onFirstTouch) onFirstTouch();
    }
  }

  function pointerAngle(event) {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 1280;
    const y = ((event.clientY - rect.top) / rect.height) * 720;
    return Math.atan2(y - CY, x - CX);
  }

  function angleStep(a, b) {
    let d = a - b;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  canvas.addEventListener('pointerdown', (event) => {
    wakeSound();
    dragging = true;
    lastAngle = pointerAngle(event);
    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const angle = pointerAngle(event);
    // Turn the target by exactly the pointer's sweep — no snapping.
    puzzle.wheelTarget += angleStep(angle, lastAngle);
    lastAngle = angle;
  });

  function endDrag() {
    dragging = false;
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  window.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      wakeSound();
      // One gentle nudge per press: about 14 degrees, eased by the puzzle.
      const step = event.key === 'ArrowRight' ? 0.24 : -0.24;
      puzzle.wheelTarget += step;
    }
  });

  return { isDragging: () => dragging };
}
