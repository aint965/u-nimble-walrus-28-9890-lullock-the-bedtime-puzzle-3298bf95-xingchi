// Lullock — the drawing: everything is painted in code on one canvas.
// A deep-indigo night, a soft amber moon, a wooden-dark dial ringed with
// crescent sockets, and glowing star pieces riding the wheel. The dimming is
// a slow veil drawn over the scene, never a cut. Text lives in the page
// (DOM) so it stays readable even as the scene darkens.
import { PALETTE, STAR_NAMES } from './config.js';
import { starWorldAngle } from './puzzle.js';
import { breathWords } from './breath.js';

const W = 1280;
const H = 720;
const CX = 640;
const CY = 310;
const WHEEL_R = 235;
const SOCKET_R = 250;

// Tiny background stars, fixed so the sky never shimmers or moves.
const SKY_STARS = [];
for (let i = 0; i < 90; i++) {
  SKY_STARS.push({
    x: (i * 137.5 + 53) % W,
    y: ((i * 89.3 + 31) % 300) + 20,
    r: 0.6 + ((i * 7) % 10) / 12,
    a: 0.25 + ((i * 13) % 10) / 22,
  });
}

export function createRenderer(canvas) {
  return { canvas, ctx: canvas.getContext('2d') };
}

function drawStarShape(ctx, x, y, r, points = 5) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const radius = i % 2 === 0 ? r : r * 0.45;
    const angle = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const px = x + Math.cos(angle) * radius;
    const py = y + Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawCrescent(ctx, x, y, r, rotation) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.beginPath();
  ctx.arc(0, 0, r, -Math.PI * 0.62, Math.PI * 0.62);
  ctx.arc(r * 0.45, 0, r * 0.82, Math.PI * 0.55, -Math.PI * 0.55, true);
  ctx.closePath();
  ctx.restore();
}

export function render(renderer, puzzle, dim, breath, time) {
  const { ctx } = renderer;
  ctx.clearRect(0, 0, W, H);

  // --- night sky ---
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(1, PALETTE.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  for (const s of SKY_STARS) {
    ctx.globalAlpha = s.a * (1 - dim.level * 0.4);
    ctx.fillStyle = '#dfe6ff';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // --- the moon, soft and low, upper left, clear of the title ---
  const moonPulse = 1 + Math.sin(time * 0.25) * 0.02;
  const moon = ctx.createRadialGradient(215, 165, 10, 215, 165, 130 * moonPulse);
  moon.addColorStop(0, PALETTE.moonGlow);
  moon.addColorStop(1, 'rgba(246, 217, 160, 0)');
  ctx.fillStyle = moon;
  ctx.beginPath();
  ctx.arc(215, 165, 130 * moonPulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(215, 165, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(214, 178, 120, 0.5)';
  ctx.beginPath();
  ctx.arc(203, 155, 9, 0, Math.PI * 2);
  ctx.arc(229, 177, 6, 0, Math.PI * 2);
  ctx.arc(223, 147, 4, 0, Math.PI * 2);
  ctx.fill();

  // --- the dial: a dark wooden ring, slowly turning with the wheel ---
  ctx.save();
  ctx.translate(CX, CY);
  ctx.fillStyle = PALETTE.wheel;
  ctx.beginPath();
  ctx.arc(0, 0, WHEEL_R, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.wheelRim;
  ctx.lineWidth = 3;
  ctx.stroke();
  // Soft inner glow ring.
  ctx.strokeStyle = 'rgba(120, 135, 200, 0.25)';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(0, 0, WHEEL_R - 14, 0, Math.PI * 2);
  ctx.stroke();
  // Spokes turn with the wheel — the eye follows them around.
  ctx.save();
  ctx.rotate(puzzle.wheelAngle);
  ctx.strokeStyle = 'rgba(150, 165, 220, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 40, Math.sin(a) * 40);
    ctx.lineTo(Math.cos(a) * (WHEEL_R - 22), Math.sin(a) * (WHEEL_R - 22));
    ctx.stroke();
  }
  // Centre hub: a small sleeping crescent that never moves fast.
  drawCrescent(ctx, 0, 0, 26, -Math.PI / 2);
  ctx.fillStyle = PALETTE.moon;
  ctx.fill();
  ctx.restore();
  ctx.restore();

  // --- sockets: pale crescents fixed on the outer ring ---
  for (const socket of puzzle.sockets) {
    const x = CX + Math.cos(socket.angle) * SOCKET_R;
    const y = CY + Math.sin(socket.angle) * SOCKET_R;
    ctx.save();
    ctx.globalAlpha = socket.filled ? 0.95 : 0.55;
    drawCrescent(ctx, x, y, 24, socket.angle + Math.PI / 2);
    ctx.fillStyle = socket.filled ? PALETTE.star : PALETTE.socket;
    ctx.fill();
    ctx.restore();
  }

  // --- star pieces riding the wheel ---
  for (const star of puzzle.stars) {
    const angle = starWorldAngle(puzzle, star);
    // A gliding star drifts outward from the wheel to its socket.
    const radius = star.gliding || star.settled
      ? WHEEL_R + (SOCKET_R - WHEEL_R) * easeOut(star.glideProgress)
      : WHEEL_R - 6;
    const x = CX + Math.cos(angle) * radius;
    const y = CY + Math.sin(angle) * radius;
    const twinkle = 0.75 + Math.sin(time * 0.8 + star.index * 1.7) * 0.2;
    const size = star.settled ? 22 : 20;
    ctx.save();
    ctx.globalAlpha = star.settled ? 1 : 0.9 * twinkle;
    const glow = ctx.createRadialGradient(x, y, 2, x, y, 46);
    glow.addColorStop(0, PALETTE.starGlow);
    glow.addColorStop(1, 'rgba(255, 217, 138, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, 46, 0, Math.PI * 2);
    ctx.fill();
    // Stars keep their points upright to the tangent of the wheel's path.
    ctx.translate(x, y);
    ctx.rotate(angle + Math.PI / 2);
    drawStarShape(ctx, 0, 0, size);
    ctx.fillStyle = PALETTE.star;
    ctx.fill();
    ctx.restore();
    // A settled star keeps its name above it, softly — never below,
    // so the lowest star's name can never reach the page's text lines.
    if (star.settled) {
      ctx.save();
      ctx.globalAlpha = 0.8;
      ctx.fillStyle = PALETTE.textDim;
      ctx.font = '15px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(STAR_NAMES[star.index], x, y - 44);
      ctx.restore();
    }
  }

  // --- the dimming veil: a slow, continuous darkening ---
  if (dim.level > 0) {
    ctx.fillStyle = `rgba(5, 6, 18, ${dim.level * 0.55})`;
    ctx.fillRect(0, 0, W, H);
  }

  // --- the breathing cue: one soft circle, expanding and contracting ---
  if (breath.active) {
    const cx = CX;
    const cy = CY;
    const base = 70;
    const r = base + breath.fullness * 85;
    ctx.save();
    ctx.globalAlpha = 0.9;
    const halo = ctx.createRadialGradient(cx, cy, 10, cx, cy, r + 40);
    halo.addColorStop(0, 'rgba(246, 217, 160, 0.28)');
    halo.addColorStop(1, 'rgba(246, 217, 160, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 40, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(246, 217, 160, 0.9)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = PALETTE.text;
    ctx.font = '28px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(breathWords(breath), cx, cy + 9);
    ctx.restore();
  }
}

function easeOut(t) {
  return 1 - Math.pow(1 - t, 3);
}

export { W, H };
