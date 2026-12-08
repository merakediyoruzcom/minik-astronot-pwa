import { state } from './state.js';

export const ROCKET_PRESETS = [
  { id: 'custom', name: 'Benim Roketim', isCustom: true },
  {
    id: 'kirmizi',
    name: 'Kırmızı Roket',
    colors: { nose: '#ff595e', body: '#ffffff', stripe: '#ffd166', window: '#4cc9f0', fins: '#ff595e' }
  },
  {
    id: 'mavi',
    name: 'Mavi Roket',
    colors: { nose: '#3a86ff', body: '#e0fbfc', stripe: '#06d6a0', window: '#ffd166', fins: '#3a86ff' }
  },
  {
    id: 'yesil',
    name: 'Yeşil Roket',
    colors: { nose: '#06d6a0', body: '#f1faee', stripe: '#ff9f1c', window: '#4cc9f0', fins: '#118ab2' }
  },
  {
    id: 'mor',
    name: 'Mor Roket',
    colors: { nose: '#9b5de5', body: '#fff0f6', stripe: '#f15bb5', window: '#fee440', fins: '#9b5de5' }
  },
  {
    id: 'sari',
    name: 'Altın Roket',
    colors: { nose: '#ff9f1c', body: '#fff8d6', stripe: '#ff595e', window: '#4cc9f0', fins: '#ff9f1c' }
  }
];

export function getRocketColors(index) {
  const preset = ROCKET_PRESETS[index] || ROCKET_PRESETS[0];
  return preset.isCustom ? state.customRocket : preset.colors;
}

export function renderRocketSVG(colors, { interactive = false, showFlame = false, className = '' } = {}) {
  const zoneAttr = (part) => (interactive ? `class="paint-zone" data-part="${part}"` : '');
  return `
    <svg viewBox="0 0 220 300" class="${className}" aria-hidden="true">
      ${
        showFlame
          ? `<g class="rocket-flame">
               <path d="M84 224 Q110 295 136 224 Z" fill="#ff9f1c"/>
               <path d="M95 224 Q110 272 125 224 Z" fill="#ffe66d"/>
             </g>`
          : `<path d="M92 224 Q110 250 128 224 Z" fill="#ff9f1c" opacity="0.55"/>`
      }
      <!-- Fins -->
      <path d="M62 162 L24 226 L72 214 Z" fill="${colors.fins}" stroke="#141e46" stroke-width="5" stroke-linejoin="round" ${zoneAttr('fins')}/>
      <path d="M158 162 L196 226 L148 214 Z" fill="${colors.fins}" stroke="#141e46" stroke-width="5" stroke-linejoin="round" ${zoneAttr('fins')}/>
      <!-- Thruster nozzle -->
      <rect x="86" y="212" width="48" height="16" rx="6" fill="#5c677d" stroke="#141e46" stroke-width="4"/>
      <!-- Body -->
      <path d="M110 24 C150 68 160 128 156 214 L64 214 C60 128 70 68 110 24 Z" fill="${colors.body}" stroke="#141e46" stroke-width="5" stroke-linejoin="round" ${zoneAttr('body')}/>
      <!-- Stripe -->
      <path d="M65 170 H155 L156 196 H64 Z" fill="${colors.stripe}" stroke="#141e46" stroke-width="4" ${zoneAttr('stripe')}/>
      <!-- Nose -->
      <path d="M110 24 C132 48 145 72 151 98 L69 98 C75 72 88 48 110 24 Z" fill="${colors.nose}" stroke="#141e46" stroke-width="5" stroke-linejoin="round" ${zoneAttr('nose')}/>
      <!-- Window -->
      <circle cx="110" cy="134" r="24" fill="${colors.window}" stroke="#141e46" stroke-width="6" ${zoneAttr('window')}/>
      <circle cx="102" cy="126" r="6" fill="#ffffff" opacity="0.8" pointer-events="none"/>
    </svg>
  `;
}
