import { state, addStar, burstConfetti } from '../state.js';
import { speak, playTap, playSuccess } from '../audio.js';
import { getRocketColors, renderRocketSVG } from '../rockets.js';

const TR_NUMBERS = [
  '',
  'Bir',
  'İki',
  'Üç',
  'Dört',
  'Beş',
  'Altı',
  'Yedi',
  'Sekiz',
  'Dokuz',
  'On'
];

export function mountFuelCount(container) {
  let target = 3;
  let loaded = 0;
  let locked = false;
  let lastTarget = 0;
  let idleHintTimer = null;
  let nextRoundTimer = null;

  function maxFuel() {
    return state.difficulty === 'easy' ? 5 : 10;
  }

  function pickTarget() {
    const max = maxFuel();
    let n = 1 + Math.floor(Math.random() * max);
    if (n === lastTarget) n = (n % max) + 1;
    lastTarget = n;
    return n;
  }

  function renderRound() {
    clearTimeout(idleHintTimer);
    clearTimeout(nextRoundTimer);
    locked = false;
    loaded = 0;
    target = pickTarget();
    const trayCount = Math.min(10, Math.max(target, maxFuel() <= 5 ? 6 : 10));

    container.innerHTML = `
      <section class="fuel-layout" aria-label="Yakıt Sayma">
        <div class="fuel-tank-panel">
          <div class="fuel-target-header">
            <div style="width:86px;height:110px;">${renderRocketSVG(getRocketColors(state.selectedRocket))}</div>
            <div class="fuel-big-number" id="fuel-target-num">${target}</div>
          </div>
          <div class="fuel-slots" id="fuel-slots">
            ${Array.from({ length: target }, (_, i) => `<div class="fuel-slot" data-slot="${i}">⚡</div>`).join('')}
          </div>
        </div>
        <div class="fuel-cells-tray" id="fuel-tray">
          ${Array.from({ length: trayCount }, (_, i) => `
            <button class="toy-btn fuel-cell-btn" data-cell="${i}" type="button" aria-label="Yakıt Pili">🔋</button>
          `).join('')}
        </div>
      </section>
    `;

    const trayEl = container.querySelector('#fuel-tray');
    const slotsEl = container.querySelector('#fuel-slots');

    const scheduleHint = () => {
      clearTimeout(idleHintTimer);
      idleHintTimer = setTimeout(() => {
        const nextBtn = trayEl.querySelector('.fuel-cell-btn:not(.used)');
        if (nextBtn && !locked) nextBtn.classList.add('hint-glow');
      }, 6000);
    };

    trayEl.addEventListener('click', (e) => {
      if (locked) return;
      const btn = e.target.closest('.fuel-cell-btn');
      if (!btn || btn.classList.contains('used')) return;

      btn.classList.remove('hint-glow');
      btn.classList.add('used');
      const slot = slotsEl.querySelector(`[data-slot="${loaded}"]`);
      if (slot) slot.classList.add('filled');

      loaded += 1;
      playTap();
      speak(TR_NUMBERS[loaded]);

      if (loaded >= target) {
        locked = true;
        clearTimeout(idleHintTimer);
        nextRoundTimer = setTimeout(() => {
          playSuccess();
          addStar(1);
          burstConfetti(slotsEl);
          speak(`Harika! Tam ${TR_NUMBERS[target]} yakıt yüklendi!`, { remember: false });
          nextRoundTimer = setTimeout(renderRound, 2100);
        }, 450);
      } else {
        scheduleHint();
      }
    });

    speak(`Rokete ${TR_NUMBERS[target]} tane yakıt pili yükleyelim!`, { remember: true });
    scheduleHint();
  }

  renderRound();

  return () => {
    clearTimeout(idleHintTimer);
    clearTimeout(nextRoundTimer);
  };
}
