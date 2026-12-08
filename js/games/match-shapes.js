import { state, addStar, burstConfetti } from '../state.js';
import { speak, playGentleTryAgain, playSuccess } from '../audio.js';

const COLORS = [
  { id: 'kirmizi', name: 'Kırmızı', hex: '#ff595e' },
  { id: 'mavi', name: 'Mavi', hex: '#3a86ff' },
  { id: 'sari', name: 'Sarı', hex: '#ffd166' },
  { id: 'yesil', name: 'Yeşil', hex: '#06d6a0' },
  { id: 'mor', name: 'Mor', hex: '#9b5de5' },
  { id: 'turuncu', name: 'Turuncu', hex: '#ff9f1c' }
];

const SHAPES = [
  { id: 'yildiz', name: 'yıldızı', svg: (c) => `<polygon points="60,8 75,42 112,46 84,70 92,107 60,88 28,107 36,70 8,46 45,42" fill="${c}" stroke="#10183a" stroke-width="5" stroke-linejoin="round"/>` },
  { id: 'daire', name: 'daireyi', svg: (c) => `<circle cx="60" cy="60" r="46" fill="${c}" stroke="#10183a" stroke-width="5"/>` },
  { id: 'kare', name: 'kareyi', svg: (c) => `<rect x="16" y="16" width="88" height="88" rx="16" fill="${c}" stroke="#10183a" stroke-width="5"/>` },
  { id: 'ucgen', name: 'üçgeni', svg: (c) => `<polygon points="60,12 108,102 12,102" fill="${c}" stroke="#10183a" stroke-width="5" stroke-linejoin="round"/>` },
  { id: 'kalp', name: 'kalbi', svg: (c) => `<path d="M60 104 C20 76 10 48 24 28 C36 12 54 18 60 32 C66 18 84 12 96 28 C110 48 100 76 60 104 Z" fill="${c}" stroke="#10183a" stroke-width="5" stroke-linejoin="round"/>` }
];

function renderShapeSVG(item, size = 112) {
  return `<svg viewBox="0 0 120 120" width="${size}" height="${size}" aria-hidden="true">${item.shape.svg(item.color.hex)}</svg>`;
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function mountMatchShapes(container) {
  let wrongTries = 0;
  let locked = false;
  let nextTimer = null;

  function renderRound() {
    clearTimeout(nextTimer);
    locked = false;
    wrongTries = 0;

    const optionCount = state.difficulty === 'easy' ? 3 : 4;
    const pickedColors = shuffle(COLORS).slice(0, optionCount);
    const pickedShapes = shuffle(SHAPES).slice(0, optionCount);
    const options = pickedColors.map((color, i) => ({
      id: `${color.id}-${pickedShapes[i].id}`,
      color,
      shape: pickedShapes[i]
    }));
    const target = options[Math.floor(Math.random() * options.length)];
    const shuffledOptions = shuffle(options);

    container.innerHTML = `
      <section class="match-layout" aria-label="Renk ve Şekil Eşleştirme">
        <div class="match-prompt-card">
          <span class="alien-mascot" aria-hidden="true">👾</span>
          <div class="target-shape-preview">${renderShapeSVG(target, 126)}</div>
        </div>
        <div class="match-options" id="match-options">
          ${shuffledOptions
            .map(
              (opt) => `
              <button class="toy-btn match-option-btn" data-id="${opt.id}" type="button" aria-label="${opt.color.name} ${opt.shape.name}">
                ${renderShapeSVG(opt, 118)}
              </button>
            `
            )
            .join('')}
        </div>
      </section>
    `;

    const optionsEl = container.querySelector('#match-options');
    optionsEl.addEventListener('click', (e) => {
      if (locked) return;
      const btn = e.target.closest('.match-option-btn');
      if (!btn) return;

      if (btn.dataset.id === target.id) {
        locked = true;
        playSuccess();
        addStar(1);
        burstConfetti(btn);
        speak('Aferin! Doğru buldun!');
        nextTimer = setTimeout(renderRound, 1800);
      } else {
        wrongTries += 1;
        playGentleTryAgain();
        btn.classList.remove('gentle-wiggle');
        void btn.offsetWidth;
        btn.classList.add('gentle-wiggle');

        if (wrongTries >= 2) {
          const rightBtn = optionsEl.querySelector(`[data-id="${target.id}"]`);
          if (rightBtn) rightBtn.classList.add('hint-glow');
          speak('Bak, parlayan şekle dokunabilirsin!');
        } else {
          speak('Hadi tekrar deneyelim!');
        }
      }
    });

    speak(`${target.color.name} ${target.shape.name} bulalım!`, { remember: true });
  }

  renderRound();

  return () => {
    clearTimeout(nextTimer);
  };
}
