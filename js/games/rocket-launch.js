import { state, saveState, addStar, burstConfetti } from '../state.js';
import { speak, playTap, playCountdownTick, playRocketLaunch, playSuccess } from '../audio.js';
import { ROCKET_PRESETS, getRocketColors, renderRocketSVG } from '../rockets.js';

const PLANETS = [
  { id: 'moon', icon: '🌕', name: 'Ay' },
  { id: 'saturn', icon: '🪐', name: 'Satürn' },
  { id: 'mars', icon: '🔴', name: 'Mars' },
  { id: 'stars', icon: '🌟', name: 'Yıldızlar' }
];

export function mountRocketLaunch(container) {
  let selectedPlanet = 0;
  let launching = false;
  const timers = [];

  const later = (fn, ms) => {
    const id = setTimeout(fn, ms);
    timers.push(id);
    return id;
  };

  container.innerHTML = `
    <section class="launch-layout" aria-label="Roket Seçme ve Fırlatma">
      <div class="rocket-picker" id="rocket-picker"></div>
      <div class="launch-stage" id="launch-stage">
        <div class="planet-target" id="planet-target">${PLANETS[selectedPlanet].icon}</div>
        <div class="countdown-badge hidden" id="countdown-badge"></div>
        <div class="rocket-pad" id="rocket-pad"></div>
        <div class="launch-pad-base"></div>
      </div>
      <div class="launch-controls">
        <div class="planet-picker" id="planet-picker"></div>
        <button id="btn-launch" class="toy-btn big-launch-btn" type="button" aria-label="Roketi Fırlat">🚀</button>
      </div>
    </section>
  `;

  const pickerEl = container.querySelector('#rocket-picker');
  const planetPickerEl = container.querySelector('#planet-picker');
  const planetTargetEl = container.querySelector('#planet-target');
  const padEl = container.querySelector('#rocket-pad');
  const badgeEl = container.querySelector('#countdown-badge');
  const launchBtn = container.querySelector('#btn-launch');

  function renderSelectedRocket(showFlame = false) {
    const colors = getRocketColors(state.selectedRocket);
    padEl.innerHTML = renderRocketSVG(colors, { showFlame });
  }

  function renderRocketPicker() {
    pickerEl.innerHTML = ROCKET_PRESETS.map((preset, idx) => {
      const colors = getRocketColors(idx);
      const selected = idx === state.selectedRocket ? 'selected' : '';
      return `
        <button class="rocket-pick-btn ${selected}" data-idx="${idx}" type="button" aria-label="${preset.name}">
          ${renderRocketSVG(colors)}
        </button>
      `;
    }).join('');
  }

  function renderPlanetPicker() {
    planetPickerEl.innerHTML = PLANETS.map((p, idx) => `
      <button class="toy-btn planet-btn ${idx === selectedPlanet ? 'selected' : ''}" data-pidx="${idx}" type="button" aria-label="${p.name}">
        ${p.icon}
      </button>
    `).join('');
  }

  pickerEl.addEventListener('click', (e) => {
    if (launching) return;
    const btn = e.target.closest('.rocket-pick-btn');
    if (!btn) return;
    state.selectedRocket = Number(btn.dataset.idx);
    saveState();
    playTap();
    renderRocketPicker();
    renderSelectedRocket(false);
    speak(ROCKET_PRESETS[state.selectedRocket].name);
  });

  planetPickerEl.addEventListener('click', (e) => {
    if (launching) return;
    const btn = e.target.closest('.planet-btn');
    if (!btn) return;
    selectedPlanet = Number(btn.dataset.pidx);
    playTap();
    renderPlanetPicker();
    planetTargetEl.textContent = PLANETS[selectedPlanet].icon;
    speak(`${PLANETS[selectedPlanet].name} hedefi seçildi!`);
  });

  launchBtn.addEventListener('click', () => {
    if (launching) return;
    launching = true;
    launchBtn.disabled = true;
    padEl.classList.add('shaking');
    badgeEl.classList.remove('hidden');

    const steps = [
      { label: '3', text: 'Üç', delay: 0 },
      { label: '2', text: 'İki', delay: 850 },
      { label: '1', text: 'Bir', delay: 1700 }
    ];

    steps.forEach((step, i) => {
      later(() => {
        badgeEl.textContent = step.label;
        playCountdownTick(3 - i);
        speak(step.text);
      }, step.delay);
    });

    later(() => {
      badgeEl.textContent = '🚀';
      padEl.classList.remove('shaking');
      renderSelectedRocket(true);
      padEl.classList.add('flying');
      playRocketLaunch();
      speak(`Fırlatıldı! ${PLANETS[selectedPlanet].name} yolculuğu başladı!`);
    }, 2550);

    later(() => {
      badgeEl.classList.add('hidden');
      planetTargetEl.classList.add('arrived');
      playSuccess();
      addStar(1);
      burstConfetti(planetTargetEl);
      speak('Harika! Uzaya ulaştın!');
    }, 4100);

    later(() => {
      planetTargetEl.classList.remove('arrived');
      padEl.classList.remove('flying');
      renderSelectedRocket(false);
      launching = false;
      launchBtn.disabled = false;
    }, 5600);
  });

  renderRocketPicker();
  renderPlanetPicker();
  renderSelectedRocket(false);
  speak('Roketini seç ve büyük kırmızı düğmeye basarak fırlat!', { remember: true });

  return () => {
    timers.forEach(clearTimeout);
  };
}
