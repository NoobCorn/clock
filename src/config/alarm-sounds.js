import { playTone } from '../utils/audio.js';

// `period` is how often, in milliseconds, the sound repeats while the alarm is ringing.
export const ALARM_SOUNDS = [
  {
    name: 'Classic Beep',
    period: 700,
    play(ctx, t) {
      playTone(ctx, 880, t, 0.18, 'sine', 0.35);
    },
  },
  {
    name: 'Digital Alarm',
    period: 650,
    play(ctx, t) {
      playTone(ctx, 1000, t, 0.12, 'square', 0.22);
      playTone(ctx, 1000, t + 0.18, 0.12, 'square', 0.22);
    },
  },
  {
    name: 'Gentle Chime',
    period: 1900,
    play(ctx, t) {
      playTone(ctx, 659.25, t, 0.45, 'sine', 0.25);
      playTone(ctx, 987.77, t + 0.18, 0.55, 'sine', 0.2);
    },
  },
  {
    name: 'Bell',
    period: 1600,
    play(ctx, t) {
      playTone(ctx, 1046.5, t, 0.7, 'triangle', 0.3);
      playTone(ctx, 1568, t + 0.04, 0.5, 'triangle', 0.14);
    },
  },
  {
    name: 'Siren',
    period: 800,
    play(ctx, t) {
      playTone(ctx, 620, t, 0.35, 'sawtooth', 0.18);
      playTone(ctx, 920, t + 0.35, 0.35, 'sawtooth', 0.18);
    },
  },
  {
    name: 'Rooster',
    period: 2200,
    play(ctx, t) {
      playTone(ctx, 523.25, t, 0.12, 'square', 0.22);
      playTone(ctx, 783.99, t + 0.13, 0.35, 'square', 0.22);
    },
  },
];
