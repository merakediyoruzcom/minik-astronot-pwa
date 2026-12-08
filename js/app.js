import { state, saveState } from './state.js';
import { speak, repeatPrompt, playTap } from './audio.js';
import { initTouchProtections, bindHoldButton } from './touch.js';
import { mountRocketLaunch } from './games/rocket-launch.js';
import { mountFuelCount } from './games/fuel-count.js';
import { mountMatchShapes } from './games/match-shapes.js';
import { mountPaintRocket } from './games/paint-rocket.js';

const BREAK_DURATION_SEC = 15 * 60;
const RING_CIRCUMFERENCE = 276.46;

const screenRoot = document.getElementById('screen-root');
const btnHome = document.getElementById('btn-home');
const btnSpeak = document.getElementById('btn-speak');
const starCountEl = document.getElementById('star-count');
const btnParentHold = document.getElementById('btn-parent-hold');
const holdRingProgress = document.getElementById('hold-ring-progress');

const parentModal = document.getElementById('parent-modal');
const btnCloseParent = document.getElementById('btn-close-parent');
const optSound = document.getElementById('opt-sound');
const optVolume = document.getElementById('opt-volume');
const volLabel = document.getElementById('vol-label');
const optBreakTimer = document.getElementById('opt-break-timer');
const timerRemainingEl = document.getElementById('timer-remaining');
const btnResetTimer = document.getElementById('btn-reset-timer');
const diffButtons = Array.from(document.querySelectorAll('.seg-btn'));

const breakOverlay = document.getElementById('break-overlay');
const btnBreakContinue = document.getElementById('btn-break-continue');

let currentScreen = 'home';
let cleanupCurrent = null;
let breakSecondsLeft = BREAK_DURATION_SEC;

function buildStarfield() {
  const sf = document.getElementById('starfield');
  if (!sf) return;
  const frag = document.createDocumentFragment();
  for (let i = 0; i < 42; i++) {
    const s = document.createElement('span');
    s.className = 'bg-star';
    const size = 2 + Math.random() * 4;
    s.style.width = `${size}px`;
    s.style.height = `${size}px`;
    s.style.left = `${Math.random() * 100}%`;
    s.style.top = `${Math.random() * 100}%`;
    s.style.setProperty('--dur', `${2 + Math.random() * 3.5}s`);
    s.style.animationDelay = `${Math.random() * 3}s`;
    frag.appendChild(s);
  }
  sf.appendChild(frag);
}

function renderHome() {
  screenRoot.innerHTML = `
    <section class="home-grid" aria-label="Oyun Seçimi">
      <button class="menu-card c-launch" data-game="launch" type="button" aria-label="Roket Fırlat">
        <div class="card-icon" aria-hidden="true">
          <svg viewBox="0 0 120 120" width="112" height="112">
            <path d="M46 86 Q60 116 74 86 Z" fill="#ffe66d"/>
            <path d="M36 62 L18 90 L42 84 Z" fill="#ffd166"/>
            <path d="M84 62 L102 90 L78 84 Z" fill="#ffd166"/>
            <path d="M60 12 C80 34 86 58 84 86 L36 86 C34 58 40 34 60 12 Z" fill="#ffffff"/>
            <circle cx="60" cy="54" r="14" fill="#4cc9f0" stroke="#1b2858" stroke-width="5"/>
          </svg>
        </div>
        <span class="card-label">Roket Fırlat</span>
      </button>

      <button class="menu-card c-fuel" data-game="fuel" type="button" aria-label="Yakıt Sayma">
        <div class="card-icon" aria-hidden="true">
          <svg viewBox="0 0 120 120" width="112" height="112">
            <rect x="30" y="22" width="60" height="84" rx="16" fill="#ffffff" stroke="#10183a" stroke-width="5"/>
            <rect x="46" y="10" width="28" height="14" rx="5" fill="#ffd166" stroke="#10183a" stroke-width="4"/>
            <rect x="40" y="42" width="40" height="52" rx="8" fill="#06d6a0"/>
            <polygon points="64,46 48,70 60,70 56,90 74,64 62,64" fill="#ffe66d"/>
          </svg>
        </div>
        <span class="card-label">Yakıt Say</span>
      </button>

      <button class="menu-card c-match" data-game="match" type="button" aria-label="Renk ve Şekil Eşleştirme">
        <div class="card-icon" aria-hidden="true">
          <svg viewBox="0 0 120 120" width="112" height="112">
            <polygon points="60,12 74,42 108,46 82,68 90,102 60,84 30,102 38,68 12,46 46,42" fill="#ffd166" stroke="#10183a" stroke-width="5" stroke-linejoin="round"/>
          </svg>
        </div>
        <span class="card-label">Eşleştir</span>
      </button>

      <button class="menu-card c-paint" data-game="paint" type="button" aria-label="Roket Boyama">
        <div class="card-icon" aria-hidden="true">
          <svg viewBox="0 0 120 120" width="112" height="112">
            <path d="M60 16 C32 16 14 38 14 64 C14 88 34 104 58 104 C68 104 74 96 72 88 C70 80 76 74 84 74 H92 C104 74 110 64 108 52 C104 30 84 16 60 16 Z" fill="#fff4d6" stroke="#10183a" stroke-width="5"/>
            <circle cx="42" cy="46" r="10" fill="#ff595e"/>
            <circle cx="66" cy="38" r="10" fill="#ffd166"/>
            <circle cx="84" cy="54" r="10" fill="#4cc9f0"/>
            <circle cx="40" cy="74" r="10" fill="#06d6a0"/>
          </svg>
        </div>
        <span class="card-label">Boya</span>
      </button>
    </section>
  `;

  screenRoot.querySelector('.home-grid').addEventListener('click', (e) => {
    const card = e.target.closest('.menu-card');
    if (!card) return;
    playTap();
    navigate(card.dataset.game);
  });

  speak('Merhaba minik astronot! Oynamak istediğin oyuna dokun.', { remember: true });
}

function navigate(screen) {
  if (cleanupCurrent) {
    cleanupCurrent();
    cleanupCurrent = null;
  }
  currentScreen = screen;
  btnHome.classList.toggle('hidden', screen === 'home');

  if (screen === 'home') {
    renderHome();
  } else if (screen === 'launch') {
    cleanupCurrent = mountRocketLaunch(screenRoot);
  } else if (screen === 'fuel') {
    cleanupCurrent = mountFuelCount(screenRoot);
  } else if (screen === 'match') {
    cleanupCurrent = mountMatchShapes(screenRoot);
  } else if (screen === 'paint') {
    cleanupCurrent = mountPaintRocket(screenRoot, {
      onGoLaunch: () => navigate('launch')
    });
  }
}

function formatTimer(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function syncParentUI() {
  optSound.checked = state.soundEnabled;
  const pct = Math.round(state.volume * 100);
  optVolume.value = String(pct);
  volLabel.textContent = `%${pct}`;
  optBreakTimer.checked = state.breakTimerEnabled;
  timerRemainingEl.textContent = state.breakTimerEnabled
    ? `Kalan süre: ${formatTimer(breakSecondsLeft)}`
    : 'Hatırlatıcı kapalı';
  diffButtons.forEach((b) => {
    b.classList.toggle('active', b.dataset.difficulty === state.difficulty);
  });
}

function openParentModal() {
  syncParentUI();
  parentModal.classList.remove('hidden');
}

function closeParentModal() {
  parentModal.classList.add('hidden');
}

function initParentCorner() {
  bindHoldButton(btnParentHold, {
    durationMs: 3000,
    onProgress: (ratio) => {
      holdRingProgress.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - ratio));
    },
    onComplete: () => {
      playTap();
      openParentModal();
    }
  });

  btnCloseParent.addEventListener('click', closeParentModal);
  parentModal.addEventListener('click', (e) => {
    if (e.target === parentModal) closeParentModal();
  });

  optSound.addEventListener('change', () => {
    state.soundEnabled = optSound.checked;
    saveState();
  });

  optVolume.addEventListener('input', () => {
    const val = Number(optVolume.value);
    state.volume = val / 100;
    volLabel.textContent = `%${val}`;
    saveState();
  });

  diffButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.difficulty = btn.dataset.difficulty;
      saveState();
      syncParentUI();
      if (currentScreen === 'fuel' || currentScreen === 'match') {
        navigate(currentScreen);
      }
    });
  });

  optBreakTimer.addEventListener('change', () => {
    state.breakTimerEnabled = optBreakTimer.checked;
    saveState();
    syncParentUI();
  });

  btnResetTimer.addEventListener('click', () => {
    breakSecondsLeft = BREAK_DURATION_SEC;
    syncParentUI();
  });

  btnBreakContinue.addEventListener('click', () => {
    breakSecondsLeft = BREAK_DURATION_SEC;
    breakOverlay.classList.add('hidden');
    syncParentUI();
  });

  setInterval(() => {
    if (!state.breakTimerEnabled) return;
    if (!breakOverlay.classList.contains('hidden')) return;
    if (!parentModal.classList.contains('hidden')) return;
    if (breakSecondsLeft > 0) {
      breakSecondsLeft -= 1;
      if (!parentModal.classList.contains('hidden')) {
        timerRemainingEl.textContent = `Kalan süre: ${formatTimer(breakSecondsLeft)}`;
      }
    }
    if (breakSecondsLeft === 0) {
      breakOverlay.classList.remove('hidden');
      speak('Oyun süremiz doldu, şimdi biraz dinlenme zamanı!');
    }
  }, 1000);
}

function registerServiceWorker() {
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

function boot() {
  initTouchProtections();
  buildStarfield();
  starCountEl.textContent = String(state.stars);

  btnHome.addEventListener('click', () => {
    playTap();
    navigate('home');
  });

  btnSpeak.addEventListener('click', () => {
    playTap();
    repeatPrompt();
  });

  initParentCorner();
  registerServiceWorker();
  navigate('home');
}

boot();
