// Símbolos de tablero dibujados a mano en SVG (versiones simplificadas de los
// pictogramas estándar). No son imágenes del fabricante.
const w = (inner) => `<svg viewBox="0 0 64 64" width="56" height="56" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;

export const ICONS = {
  motor: w(`<path d="M12 26h6v-6h14v4h8l6 6h4v-4h4v18h-4v-4h-4l-6 6H22l-4-6h-6z"/><path d="M6 28v12"/><path d="M6 34h6"/>`),
  aceite: w(`<path d="M8 36l10-4h20l6-4 12 6-14 10H18l-10-4z"/><path d="M44 28l8-4"/><path d="M54 40c0 3-2 5-2 5s-2-2-2-5 2-5 2-5 2 2 2 5z" fill="currentColor"/><path d="M24 32v-6h8v6"/>`),
  temp: w(`<path d="M32 8v28"/><circle cx="32" cy="42" r="6"/><path d="M32 16h8M32 22h8M32 28h8"/><path d="M10 54c4-3 8-3 12 0s8 3 12 0 8-3 12 0 8 3 8 0"/>`),
  bateria: w(`<rect x="8" y="20" width="48" height="30" rx="2"/><path d="M16 20v-6h8v6M40 20v-6h8v6"/><path d="M16 34h8M20 30v8M40 34h8"/>`),
  freno: w(`<circle cx="32" cy="32" r="14"/><path d="M14 18a24 24 0 0 0 0 28M50 18a24 24 0 0 1 0 28"/><path d="M32 24v10"/><circle cx="32" cy="40" r="1.5" fill="currentColor"/>`),
  abs: w(`<circle cx="32" cy="32" r="18"/><path d="M10 16a28 28 0 0 0 0 32M54 16a28 28 0 0 1 0 32"/><text x="32" y="37" text-anchor="middle" font-size="13" font-family="sans-serif" font-weight="700" fill="currentColor" stroke="none">ABS</text>`),
  airbag: w(`<circle cx="24" cy="14" r="5"/><path d="M24 20l-4 14h10l6 14"/><path d="M20 34l-6 14"/><circle cx="46" cy="26" r="10"/>`),
  gasolina: w(`<rect x="12" y="12" width="24" height="40" rx="2"/><path d="M12 24h24"/><path d="M36 30h6l4 4v14a3 3 0 0 0 6 0V24l-6-6"/>`),
  llave: w(`<circle cx="20" cy="32" r="9"/><path d="M29 32h26M47 32v8M53 32v6"/><path d="M8 50c8-4 14-4 22 0"/>`),
  puerta: w(`<path d="M16 50V14h22l10 12v24z"/><path d="M30 34h6"/><path d="M48 26l8-4"/>`),
  cinturon: w(`<circle cx="30" cy="12" r="5"/><path d="M30 18v20l8 12M22 24l18 18"/><rect x="36" y="38" width="10" height="6" rx="1"/>`),
  alta: w(`<path d="M30 14c12 0 18 8 18 18s-6 18-18 18z"/><path d="M8 20h16M8 28h16M8 36h16M8 44h16"/>`),
  antiniebla: w(`<path d="M28 14c12 0 18 8 18 18s-6 18-18 18z"/><path d="M8 22l14 4M8 32h14M8 42l14-4"/><path d="M14 18c4 8 4 20 0 28"/>`),
  giro: w(`<path d="M28 32l14-14v8h14v12H42v8z"/><path d="M8 32l10-10v6h4v8h-4v6z" opacity=".5"/>`),
};

export const COLOR_LABEL = { rojo: 'Roja: detente', ambar: 'Ámbar: atención', verde: 'Verde: informa', azul: 'Azul: informa' };

// Silueta genérica de un hatchback pequeño (dibujo propio).
export const CAR_SVG = `<svg viewBox="0 0 400 170" class="car-svg" role="img" aria-label="Dibujo de un auto hatchback">
  <defs><linearGradient id="body" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#7d8c55"/><stop offset="1" stop-color="#4a5630"/></linearGradient></defs>
  <ellipse cx="200" cy="150" rx="185" ry="10" fill="#000" opacity=".35"/>
  <path d="M30 118 L34 92 Q40 80 70 76 L120 72 L160 38 Q170 30 190 30 L300 30 Q318 30 326 44 L352 86 Q372 92 374 108 L372 124 Q370 130 362 130 L44 130 Q30 130 30 118 Z" fill="url(#body)"/>
  <path d="M168 42 L136 74 L222 74 L222 40 L184 40 Q174 40 168 42 Z" fill="#1d2b38" stroke="#0b1218" stroke-width="2"/>
  <path d="M230 40 L230 74 L332 78 L314 46 Q310 40 298 40 Z" fill="#1d2b38" stroke="#0b1218" stroke-width="2"/>
  <line x1="226" y1="40" x2="226" y2="126" stroke="#3a4426" stroke-width="2"/>
  <line x1="134" y1="76" x2="132" y2="126" stroke="#3a4426" stroke-width="2"/>
  <rect x="196" y="86" width="16" height="4" rx="2" fill="#ffd9d6"/>
  <rect x="290" y="88" width="16" height="4" rx="2" fill="#ffd9d6"/>
  <path d="M34 96 L58 92 L60 102 L36 104 Z" fill="#fff6c9"/>
  <path d="M360 88 L372 98 L370 108 L358 104 Z" fill="#ff6b5e"/>
  <rect x="26" y="112" width="40" height="10" rx="3" fill="#2a2a2a"/>
  <rect x="340" y="112" width="34" height="10" rx="3" fill="#2a2a2a"/>
  <g><circle cx="96" cy="130" r="27" fill="#161616"/><circle cx="96" cy="130" r="15" fill="#9aa4ad"/><circle cx="96" cy="130" r="4" fill="#333"/></g>
  <g><circle cx="304" cy="130" r="27" fill="#161616"/><circle cx="304" cy="130" r="15" fill="#9aa4ad"/><circle cx="304" cy="130" r="4" fill="#333"/></g>
  <rect x="150" y="22" width="160" height="6" rx="3" fill="#2a2e33"/>
  <path d="M58 130 a38 38 0 0 1 76 0" fill="none" stroke="#1d2024" stroke-width="9"/><path d="M266 130 a38 38 0 0 1 76 0" fill="none" stroke="#1d2024" stroke-width="9"/>
  <rect x="128" y="118" width="140" height="9" rx="4" fill="#1d2024"/>
  <circle cx="42" cy="118" r="4.5" fill="#fff6c9"/>
</svg>`;

// Esquema del sistema de combustible (dibujo propio).
export const FUEL_SVG = `<svg viewBox="0 0 640 220" class="diagram" role="img" aria-label="Esquema del sistema de gasolina: tanque, bomba, filtro, riel e inyectores">
  <style>.lb{font:600 13px system-ui,sans-serif;fill:var(--text)} .sm{font:12px system-ui,sans-serif;fill:var(--muted)} .pipe{stroke:#f2b84b;stroke-width:5;fill:none;stroke-dasharray:10 8;animation:flow 1s linear infinite}@keyframes flow{to{stroke-dashoffset:-18}}</style>
  <rect x="20" y="100" width="150" height="90" rx="14" fill="#25313c" stroke="#5c7080" stroke-width="2"/>
  <rect x="24" y="150" width="142" height="36" rx="10" fill="#f2b84b" opacity=".55"/>
  <rect x="70" y="118" width="30" height="58" rx="6" fill="#4b8ad6"/>
  <text x="95" y="210" class="lb" text-anchor="middle">Tanque 48 L</text>
  <text x="85" y="112" class="sm" text-anchor="middle">bomba + malla</text>
  <path d="M85 118 V70 H250" class="pipe"/>
  <rect x="250" y="52" width="80" height="36" rx="10" fill="#6b5a3a" stroke="#c9a15a" stroke-width="2"/>
  <text x="290" y="106" class="lb" text-anchor="middle">Filtro</text>
  <path d="M330 70 H430" class="pipe"/>
  <rect x="430" y="56" width="190" height="28" rx="8" fill="#5c6670"/>
  <text x="525" y="46" class="lb" text-anchor="middle">Riel de inyectores</text>
  <g fill="#9fb3c4">
    <rect x="450" y="84" width="14" height="40" rx="3"/><rect x="492" y="84" width="14" height="40" rx="3"/>
    <rect x="534" y="84" width="14" height="40" rx="3"/><rect x="576" y="84" width="14" height="40" rx="3"/>
  </g>
  <g fill="#f2b84b" opacity=".8">
    <path d="M457 126 l-8 26 h16z"/><path d="M499 126 l-8 26 h16z"/><path d="M541 126 l-8 26 h16z"/><path d="M583 126 l-8 26 h16z"/>
  </g>
  <text x="525" y="176" class="lb" text-anchor="middle">4 inyectores → cilindros</text>
  <text x="525" y="196" class="sm" text-anchor="middle">fusibles F21 (bomba) y F22 (inyectores y bobina)</text>
</svg>`;
