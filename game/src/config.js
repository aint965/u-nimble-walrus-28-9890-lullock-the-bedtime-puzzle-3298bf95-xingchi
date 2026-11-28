// Lullock — configuration: one calm session, one slow moon-dial.
// Every number here is chosen for slowness: gentle turn speed, long glides,
// slow breaths. Nothing in this file hurries the player.
export const CONFIG = {
  starCount: 6,
  // The wheel may never spin faster than this (radians per second).
  maxTurnSpeed: 0.55,
  // How quickly the wheel eases toward where the player points it.
  turnEase: 2.2,
  // A star settles when it drifts within this angle of its socket.
  settleWindow: 0.15,
  // Seconds a settling star takes to glide into its socket.
  settleGlideSeconds: 1.4,
  // Seconds of stillness after the last star before the breathing cue.
  stillnessBeforeBreath: 1.6,
  // Breathing cue: seconds in, seconds out, how many slow breaths.
  breathInSeconds: 4,
  breathOutSeconds: 6,
  breathCycles: 3,
  // Dimming: 0 is the brighter opening, 1 is the near-sleep end.
  dimPerStar: 1 / 6,
  // Volume: full at the start, a whisper by the last star.
  volumeStart: 0.16,
  volumeEnd: 0.03,
};

export const PALETTE = {
  skyTop: '#1b2140',
  skyBottom: '#0b0e22',
  moon: '#f6d9a0',
  moonGlow: 'rgba(246, 217, 160, 0.35)',
  star: '#ffd98a',
  starGlow: 'rgba(255, 217, 138, 0.55)',
  socket: 'rgba(190, 205, 255, 0.55)',
  wheel: '#2a3358',
  wheelRim: '#4a5588',
  text: '#e8e4d8',
  textDim: '#b9b6c9',
};

export const STAR_NAMES = ['Vega', 'Lyra', 'Orion', 'Cygnus', 'Pegasus', 'Aquila'];
