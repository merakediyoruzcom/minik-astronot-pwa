const STORAGE_KEY = 'minik-astronot-state-v1';

const DEFAULT_STATE = {
  stars: 0,
  soundEnabled: true,
  volume: 0.85,
  difficulty: 'normal', // 'easy' (1-5) | 'normal' (1-10)
  breakTimerEnabled: true,
  selectedRocket: 0,
  customRocket: {
    nose: '#ff595e',
    body: '#ffffff',
    stripe: '#ffd166',
    window: '#4cc9f0',
    fins: '#ff595e'
  }
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_STATE,
      ...parsed,
      customRocket: { ...DEFAULT_STATE.customRocket, ...(parsed.customRocket || {}) }
    };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

export const state = loadState();

export function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota/private-mode storage errors
  }
}

export function addStar(count = 1) {
  state.stars += count;
  saveState();
  const el = document.getElementById('star-count');
  if (el) {
    el.textContent = String(state.stars);
    const pill = el.closest('.star-pill');
    if (pill) {
      pill.classList.remove('pop');
      void pill.offsetWidth;
      pill.classList.add('pop');
    }
  }
}

export function burstConfetti(originEl = null) {
  const layer = document.getElementById('fx-layer');
  if (!layer) return;
  const rect = originEl
    ? originEl.getBoundingClientRect()
    : { left: window.innerWidth / 2, top: window.innerHeight / 2, width: 0, height: 0 };
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const icons = ['⭐', '✨', '🌟', '🪐', '🚀', '💫'];

  for (let i = 0; i < 16; i++) {
    const piece = document.createElement('span');
    piece.className = 'confetti-piece';
    piece.textContent = icons[i % icons.length];
    const angle = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.3;
    const dist = 110 + Math.random() * 170;
    piece.style.left = `${cx}px`;
    piece.style.top = `${cy}px`;
    piece.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
    piece.style.setProperty('--dy', `${Math.sin(angle) * dist}px`);
    piece.style.setProperty('--rot', `${(Math.random() - 0.5) * 320}deg`);
    layer.appendChild(piece);
    setTimeout(() => piece.remove(), 1350);
  }
}
