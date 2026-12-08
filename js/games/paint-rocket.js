import { state, saveState, addStar, burstConfetti } from '../state.js';
import { speak, playTap, playPaintSplash } from '../audio.js';
import { renderRocketSVG } from '../rockets.js';

const PALETTE = [
  { name: 'Kırmızı', hex: '#ff595e' },
  { name: 'Turuncu', hex: '#ff9f1c' },
  { name: 'Sarı', hex: '#ffd166' },
  { name: 'Yeşil', hex: '#06d6a0' },
  { name: 'Turkuaz', hex: '#4cc9f0' },
  { name: 'Mavi', hex: '#3a86ff' },
  { name: 'Mor', hex: '#9b5de5' },
  { name: 'Pembe', hex: '#ff5d8f' },
  { name: 'Beyaz', hex: '#ffffff' }
];

export function mountPaintRocket(container, { onGoLaunch }) {
  let activeColor = PALETTE[0];
  let paintedCount = 0;

  container.innerHTML = `
    <section class="paint-layout" aria-label="Roket Boyama Atölyesi">
      <div class="paint-canvas-box" id="paint-canvas"></div>
      <div class="paint-tools">
        <div class="palette-grid" id="palette-grid"></div>
        <div class="paint-actions">
          <button id="btn-random-paint" class="toy-btn paint-action-btn random-btn" type="button" aria-label="Sürpriz Renkler">🎲</button>
          <button id="btn-paint-launch" class="toy-btn paint-action-btn launch-link-btn" type="button" aria-label="Boyadığım Roketi Fırlat">🚀</button>
        </div>
      </div>
    </section>
  `;

  const canvasEl = container.querySelector('#paint-canvas');
  const paletteEl = container.querySelector('#palette-grid');
  const randomBtn = container.querySelector('#btn-random-paint');
  const goLaunchBtn = container.querySelector('#btn-paint-launch');

  function renderRocket() {
    canvasEl.innerHTML = renderRocketSVG(state.customRocket, {
      interactive: true,
      className: 'paint-rocket-svg'
    });
  }

  function renderPalette() {
    paletteEl.innerHTML = PALETTE.map(
      (c, i) => `
      <button
        class="swatch-btn ${c.hex === activeColor.hex ? 'selected' : ''}"
        data-idx="${i}"
        type="button"
        style="background:${c.hex}"
        aria-label="${c.name}"
      ></button>
    `
    ).join('');
  }

  paletteEl.addEventListener('click', (e) => {
    const btn = e.target.closest('.swatch-btn');
    if (!btn) return;
    activeColor = PALETTE[Number(btn.dataset.idx)];
    playTap();
    renderPalette();
    speak(activeColor.name);
  });

  canvasEl.addEventListener('click', (e) => {
    const zone = e.target.closest('.paint-zone');
    if (!zone) return;
    const part = zone.dataset.part;
    if (!part) return;
    state.customRocket[part] = activeColor.hex;
    state.selectedRocket = 0;
    saveState();
    playPaintSplash();
    renderRocket();
    paintedCount += 1;
    if (paintedCount === 3) {
      addStar(1);
      burstConfetti(canvasEl);
      speak('Çok güzel boyadın!');
    }
  });

  randomBtn.addEventListener('click', () => {
    const pick = () => PALETTE[Math.floor(Math.random() * PALETTE.length)].hex;
    state.customRocket = {
      nose: pick(),
      body: pick(),
      stripe: pick(),
      window: pick(),
      fins: pick()
    };
    state.selectedRocket = 0;
    saveState();
    playPaintSplash();
    renderRocket();
    burstConfetti(canvasEl);
    speak('Sürpriz roket hazır!');
  });

  goLaunchBtn.addEventListener('click', () => {
    state.selectedRocket = 0;
    saveState();
    playTap();
    onGoLaunch?.();
  });

  renderRocket();
  renderPalette();
  speak('Bir renk seç ve roketin istediğin yerine dokunarak boya!', { remember: true });

  return () => {};
}
