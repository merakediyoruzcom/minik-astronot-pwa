import { state } from './state.js';

let audioCtx = null;
let lastPromptText = 'Merhaba minik astronot! Oynamak istediğin oyuna dokun.';
let turkishVoice = null;

function getAudioCtx() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function pickTurkishVoice() {
  if (!('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  return (
    voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('tr')) ||
    voices.find((v) => v.name && v.name.toLowerCase().includes('turk')) ||
    null
  );
}

if ('speechSynthesis' in window) {
  turkishVoice = pickTurkishVoice();
  window.speechSynthesis.addEventListener?.('voiceschanged', () => {
    turkishVoice = pickTurkishVoice();
  });
}

export function setPromptText(text) {
  lastPromptText = text;
}

export function speak(text, { remember = false } = {}) {
  if (remember) lastPromptText = text;
  if (!state.soundEnabled || state.volume <= 0.01) return;
  if (!('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'tr-TR';
    utter.rate = 0.92;
    utter.pitch = 1.08;
    utter.volume = Math.max(0, Math.min(1, state.volume));
    if (!turkishVoice) turkishVoice = pickTurkishVoice();
    if (turkishVoice) utter.voice = turkishVoice;
    window.speechSynthesis.speak(utter);
  } catch {
    // Ignore speech synthesis errors on restricted platforms
  }
}

export function repeatPrompt() {
  speak(lastPromptText);
}

function playTone(freq, duration = 0.14, type = 'sine', gainScale = 0.22, delay = 0) {
  if (!state.soundEnabled || state.volume <= 0.01) return;
  const ctx = getAudioCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  const peak = Math.max(0.001, gainScale * state.volume);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peak, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playTap() {
  playTone(520, 0.09, 'sine', 0.18);
}

export function playPaintSplash() {
  playTone(440, 0.08, 'triangle', 0.18, 0);
  playTone(660, 0.11, 'sine', 0.16, 0.05);
}

// Gentle, warm, non-punitive feedback sound (never a harsh buzzer)
export function playGentleTryAgain() {
  playTone(330, 0.16, 'sine', 0.14, 0);
  playTone(294, 0.2, 'sine', 0.12, 0.12);
}

export function playSuccess() {
  playTone(523.25, 0.14, 'triangle', 0.2, 0);
  playTone(659.25, 0.14, 'triangle', 0.2, 0.1);
  playTone(783.99, 0.18, 'triangle', 0.22, 0.2);
  playTone(1046.5, 0.3, 'sine', 0.24, 0.3);
}

export function playCountdownTick(num) {
  const freq = num === 1 ? 740 : num === 2 ? 620 : 520;
  playTone(freq, 0.18, 'triangle', 0.22);
}

export function playRocketLaunch() {
  if (!state.soundEnabled || state.volume <= 0.01) return;
  const ctx = getAudioCtx();
  if (!ctx) return;
  const duration = 1.4;
  const bufferSize = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * 0.4;
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(220, ctx.currentTime);
  filter.frequency.exponentialRampToValueAtTime(1100, ctx.currentTime + 0.9);
  filter.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + duration);

  const gain = ctx.createGain();
  const peak = 0.22 * state.volume;
  gain.gain.setValueAtTime(0.001, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(peak, ctx.currentTime + 0.25);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start();
}
