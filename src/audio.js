/**
 * Cozy Ambient Danish Music + Crisp Game Show / Harbor SFX
 * Combines V1's studio synth effects + bespoke V2 chimes, brass lock clicks, ambush stings, and gentle looping .m4a tracks.
 */
import { sound as baseSound, volume as setBaseVolume, ambient as setBaseAmbient, silence as baseSilence } from './models/sound.js';

const TRACKS = [
  { src: './assets/music/0.m4a?v=safri', name: 'Nyhavn Bongo' },
  { src: './assets/music/1.m4a?v=safri', name: 'Julefærge Pulse' },
  { src: './assets/music/2.m4a?v=safri', name: 'Midnight Bongo' },
];

let fxCtx = null;
let musicEl = null;
let musicOn = false;
let muted = false;
let trackIdx = 0;
let ducked = false;

function getFxCtx() {
  if (muted) return null;
  if (!fxCtx) {
    const AudioCtx = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AudioCtx) return null;
    fxCtx = new AudioCtx();
  }
  if (fxCtx.state === 'suspended') fxCtx.resume().catch(() => {});
  return fxCtx;
}

function synthTone(freq, dur, vol = 0.14, type = 'sine', delay = 0, endFreq = freq) {
  const c = getFxCtx();
  if (!c) return;
  const t = c.currentTime + delay;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g);
  g.connect(c.destination);
  osc.start(t);
  osc.stop(t + dur + 0.03);
}

export function playSfx(name) {
  if (muted) return;
  switch (name) {
    case 'dial':
      synthTone(820, 0.045, 0.09, 'triangle', 0, 610);
      synthTone(1640, 0.03, 0.04, 'sine', 0.005);
      break;
    case 'unlock':
      synthTone(260, 0.14, 0.16, 'triangle', 0, 180);
      synthTone(523.25, 0.55, 0.14, 'sine', 0.09);
      synthTone(659.25, 0.65, 0.13, 'sine', 0.18);
      synthTone(783.99, 0.8, 0.14, 'sine', 0.27);
      synthTone(1046.5, 1.1, 0.15, 'sine', 0.36);
      break;
    case 'tada':
      synthTone(392.0, 0.35, 0.12, 'triangle', 0);
      synthTone(493.88, 0.35, 0.12, 'triangle', 0.11);
      synthTone(587.33, 0.45, 0.14, 'triangle', 0.22);
      synthTone(783.99, 0.9, 0.16, 'sine', 0.34);
      break;
    case 'ambush':
      synthTone(220, 0.18, 0.16, 'sawtooth', 0, 330);
      synthTone(440, 0.24, 0.15, 'triangle', 0.12, 587.33);
      synthTone(880, 0.48, 0.14, 'sine', 0.24);
      break;
    case 'readyBeep':
      synthTone(587.33, 0.14, 0.12, 'sine', 0);
      break;
    case 'goBeep':
      synthTone(880, 0.28, 0.16, 'triangle', 0);
      synthTone(1174.66, 0.32, 0.12, 'sine', 0.06);
      break;
    case 'countdownTick':
      synthTone(980, 0.05, 0.11, 'triangle', 0, 740);
      break;
    case 'verified':
      synthTone(523.25, 0.28, 0.14, 'triangle', 0);
      synthTone(659.25, 0.32, 0.14, 'triangle', 0.08);
      synthTone(783.99, 0.42, 0.14, 'sine', 0.16);
      synthTone(1046.5, 0.85, 0.16, 'sine', 0.24);
      break;
    case 'poof':
      synthTone(420, 0.28, 0.16, 'sawtooth', 0, 145);
      synthTone(260, 0.42, 0.14, 'triangle', 0.18, 92);
      break;
    case 'customs':
      synthTone(146.83, 1.25, 0.16, 'sawtooth', 0, 138.59);
      synthTone(110, 1.35, 0.14, 'triangle', 0.06, 103.8);
      synthTone(740, 0.3, 0.1, 'sine', 0.45);
      synthTone(740, 0.35, 0.1, 'sine', 0.72);
      break;
    case 'stamp':
      synthTone(150, 0.14, 0.22, 'square', 0, 58);
      synthTone(240, 0.25, 0.14, 'sawtooth', 0.08, 110);
      break;
    default:
      baseSound(name);
  }
}

export function setAmbientBed(mode) {
  if (muted) return;
  setBaseVolume(0.42);
  setBaseAmbient(mode);
}

function ensureMusicEl() {
  if (!musicEl) {
    musicEl = new Audio();
    musicEl.preload = 'auto';
    musicEl.volume = 0.30;
    musicEl.addEventListener('ended', () => {
      if (!musicOn) return;
      trackIdx = (trackIdx + 1) % TRACKS.length;
      musicEl.src = TRACKS[trackIdx].src;
      musicEl.play().catch(() => {});
    });
  }
  return musicEl;
}

export function setMusicEnabled(enabled) {
  musicOn = !!enabled;
  const el = ensureMusicEl();
  if (!musicOn || muted) {
    el.pause();
    return musicOn;
  }
  if (!el.src) el.src = TRACKS[trackIdx].src;
  el.volume = ducked ? 0.07 : 0.30;
  el.play().catch(() => {});
  return musicOn;
}

export function nextTrack() {
  const el = ensureMusicEl();
  trackIdx = (trackIdx + 1) % TRACKS.length;
  el.src = TRACKS[trackIdx].src;
  musicOn = true;
  if (!muted) {
    el.volume = ducked ? 0.07 : 0.30;
    el.play().catch(() => {});
  }
  return TRACKS[trackIdx].name;
}

export function currentTrackName() {
  return TRACKS[trackIdx].name;
}

export function isMusicEnabled() {
  return musicOn;
}

export function duckMusic(isDucked) {
  ducked = !!isDucked;
  if (musicEl && musicOn && !muted) {
    musicEl.volume = ducked ? 0.07 : 0.30;
  }
}

export function setMuted(isMuted) {
  muted = !!isMuted;
  if (muted) {
    baseSilence();
    musicEl?.pause();
  } else {
    setBaseVolume(0.5);
    if (musicOn) setMusicEnabled(true);
  }
  return muted;
}

export function isMuted() {
  return muted;
}
