// Lullock — the sound: a soft ambient pad made with WebAudio oscillators.
// No audio files, no network. Two slow detuned tones and a breathing low
// filter, so the sound feels like a held chord, never a melody that demands
// attention. Volume follows the dimming; it starts only after the player's
// first interaction (the browser's autoplay rule) and a mute toggle quiets it.
import { CONFIG } from './config.js';

export function createAmbient() {
  return {
    context: null,
    master: null,
    muted: false,
    started: false,
    targetVolume: CONFIG.volumeStart,
  };
}

export function startAmbient(ambient) {
  if (ambient.started) return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    // A warm low chord: root, fifth and a soft octave, each slightly detuned.
    const notes = [110.0, 164.81, 220.0, 277.18];
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    filter.connect(master);
    for (const freq of notes) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      osc.detune.value = (Math.random() - 0.5) * 6;
      const voice = ctx.createGain();
      voice.gain.value = 0.25;
      osc.connect(voice);
      voice.connect(filter);
      osc.start();
    }
    // A very slow swell, one breath of the filter every ~24 seconds.
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 1 / 24;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 120;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();

    ambient.context = ctx;
    ambient.master = master;
    ambient.started = true;
  } catch (err) {
    // Sound is a kindness, not a requirement: silence never breaks the game.
    ambient.started = false;
  }
}

export function updateAmbient(ambient, volume, dt) {
  if (!ambient.started || !ambient.master || !ambient.context) return;
  ambient.targetVolume = ambient.muted ? 0 : volume;
  // One smooth glide straight to the target: setTargetAtTime with a
  // half-second time constant is the whole ramp. (The old code first crept
  // a per-frame target toward the volume and then smoothed toward that
  // creeping target — the two smoothers multiplied, so the pad rose at only
  // ~0.0025/s and was still nearly silent a minute into the session.)
  ambient.master.gain.setTargetAtTime(
    ambient.targetVolume, ambient.context.currentTime, 0.5);
}

export function toggleMute(ambient) {
  ambient.muted = !ambient.muted;
  return ambient.muted;
}
