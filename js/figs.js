// Dibujos propios (SVG) para el asistente: dónde está cada cosa, fusibles y correa dentada.

const C = { fuse15: '#3b7fd9', fuse20: '#f2c21b', fuse10: '#d93b3b', fuse7: '#8a5a3b', fuse30: '#3fae5a', fuse5: '#c9b28a', fuse25: '#e8e8e8' };

// Mini fusible plano: sano o quemado.
function miniFuse(x, y, color, amp, blown = false, w = 34, h = 52) {
  const strip = blown
    ? `<path d="M${x + w * 0.3} ${y + h * 0.62} L${x + w * 0.3} ${y + h * 0.42} L${x + w * 0.44} ${y + h * 0.36}" stroke="#666" stroke-width="2.5" fill="none"/><path d="M${x + w * 0.56} ${y + h * 0.3} L${x + w * 0.7} ${y + h * 0.24} L${x + w * 0.7} ${y + h * 0.62}" stroke="#666" stroke-width="2.5" fill="none"/><ellipse cx="${x + w / 2}" cy="${y + h * 0.33}" rx="${w * 0.16}" ry="${h * 0.07}" fill="#2a1c10" opacity=".8"/>`
    : `<path d="M${x + w * 0.3} ${y + h * 0.62} L${x + w * 0.3} ${y + h * 0.3} L${x + w * 0.7} ${y + h * 0.3} L${x + w * 0.7} ${y + h * 0.62}" stroke="#c9ced4" stroke-width="2.5" fill="none"/>`;
  return `<g>
    <rect x="${x + w * 0.18}" y="${y + h * 0.62}" width="${w * 0.2}" height="${h * 0.38}" fill="#c9ced4"/>
    <rect x="${x + w * 0.62}" y="${y + h * 0.62}" width="${w * 0.2}" height="${h * 0.38}" fill="#c9ced4"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h * 0.66}" rx="5" fill="${color}" opacity=".88"/>
    <rect x="${x + 3}" y="${y + 3}" width="${w - 6}" height="${h * 0.66 - 6}" rx="3" fill="#ffffff" opacity=".18"/>
    ${strip}
    <text x="${x + w / 2}" y="${y + h * 0.18}" font-size="9" font-weight="700" fill="#111" text-anchor="middle">${amp}</text>
  </g>`;
}

export function fuseGoodBad() {
  return `<svg viewBox="0 0 320 150" width="100%" style="max-width:420px;display:block;margin:.4rem auto" role="img" aria-label="Fusible sano y fusible quemado">
    <g font-size="11" fill="#e8edf2" text-anchor="middle">
      ${miniFuse(40, 20, C.fuse15, '15', false, 50, 80)}<text x="65" y="118">Sano</text><text x="65" y="132" font-size="9" fill="#9aa">hilo entero de lado a lado</text>
      ${miniFuse(190, 20, C.fuse15, '15', true, 50, 80)}<text x="215" y="118">Quemado</text><text x="215" y="132" font-size="9" fill="#9aa">hilo cortado, mancha oscura</text>
      <path d="M110 55 L170 55" stroke="#888" stroke-width="1.5" marker-end="url(#ar)"/>
      <defs><marker id="ar" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill="#888"/></marker></defs>
    </g></svg>`;
}

export function fuseColors() {
  const list = [['5', C.fuse5], ['7,5', C.fuse7], ['10', C.fuse10], ['15', C.fuse15], ['20', C.fuse20], ['25', C.fuse25], ['30', C.fuse30]];
  return `<svg viewBox="0 0 330 92" width="100%" style="max-width:440px;display:block;margin:.4rem auto" role="img" aria-label="Colores de los fusibles según amperaje">
    ${list.map(([a, c], i) => `${miniFuse(10 + i * 45, 8, c, a, false, 32, 50)}<text x="${26 + i * 45}" y="78" font-size="10" fill="#e8edf2" text-anchor="middle">${a} A</text>`).join('')}
  </svg>`;
}

// Esquema de la caja de fusibles (dibujo propio, inspirado en la foto de tu auto). Las posiciones exactas se leen en la tapa.
export function fuseBoxMap() {
  let minis = '';
  const top = [C.fuse15, C.fuse7, C.fuse10, C.fuse7, null, C.fuse15, C.fuse15, C.fuse15, C.fuse30, null, C.fuse15, C.fuse20, C.fuse15];
  top.forEach((c, i) => { if (c) minis += `<rect x="${18 + i * 22}" y="28" width="15" height="24" rx="3" fill="${c}"/>`; });
  [C.fuse20, C.fuse10, C.fuse15].forEach((c, i) => { minis += `<rect x="${206 + i * 22}" y="62" width="15" height="24" rx="3" fill="${c}"/>`; });
  return `<svg viewBox="0 0 320 250" width="100%" style="max-width:420px;display:block;margin:.4rem auto" role="img" aria-label="Esquema de la caja de fusibles">
    <rect x="6" y="14" width="308" height="226" rx="10" fill="#cfd3d6" stroke="#9aa"/>
    <text x="160" y="10" font-size="10" fill="#e8edf2" text-anchor="middle">Caja de fusibles sobre la batería, sin la tapa (esquema)</text>
    <rect x="12" y="22" width="296" height="36" rx="5" fill="none" stroke="#ff4d3d" stroke-width="3" stroke-dasharray="6 4"/>
    ${minis}
    <rect x="200" y="56" width="74" height="36" rx="5" fill="none" stroke="#ff4d3d" stroke-width="3" stroke-dasharray="6 4"/>
    <rect x="20" y="70" width="80" height="66" rx="6" fill="#2a2d31"/><text x="60" y="106" font-size="9" fill="#bbb" text-anchor="middle">relé</text>
    <rect x="112" y="70" width="80" height="66" rx="6" fill="#2a2d31"/><text x="152" y="106" font-size="9" fill="#bbb" text-anchor="middle">relé</text>
    ${[['#c8603c', '40'], ['#e8b81b', '20'], ['#c8603c', '40']].map(([c, a], i) => `<rect x="20" y="${144 + i * 30}" width="80" height="24" rx="5" fill="${c}"/><text x="60" y="${160 + i * 30}" font-size="10" fill="#fff" text-anchor="middle">${a}</text>`).join('')}
    ${[['#c8603c', '40'], ['#c8603c', '40'], ['#3fae5a', '30']].map(([c, a], i) => `<rect x="112" y="${144 + i * 30}" width="80" height="24" rx="5" fill="${c}"/><text x="152" y="${160 + i * 30}" font-size="10" fill="#fff" text-anchor="middle">${a}</text>`).join('')}
    ${[0, 1, 2].map((i) => `<rect x="280" y="${30 + i * 40}" width="30" height="34" rx="4" fill="#c42b2b"/>`).join('')}
    <rect x="206" y="104" width="68" height="40" rx="6" fill="#2a2d31"/><rect x="206" y="150" width="68" height="40" rx="6" fill="#2a2d31"/>
    <g font-size="10" fill="#111"><text x="160" y="214" text-anchor="middle">Arriba, en rojo punteado: fusibles chicos (mini).</text><text x="160" y="228" text-anchor="middle">Ahí están F21 (azul, 15 A), F22 (amarillo, 20 A) y F18 (rojo, 10 A).</text></g>
  </svg>`;
}

// Vista del vano del motor desde el frente (dibujo propio basado en la foto de tu auto).
export function engineBay(highlight = 'aceite') {
  const hi = (k) => (k === highlight ? '#ff4d3d' : 'none');
  const lab = (k, x, y, t, anchor = 'middle') => `<text x="${x}" y="${y}" font-size="10" fill="${k === highlight ? '#ffb3aa' : '#cfd6dc'}" font-weight="${k === highlight ? 700 : 400}" text-anchor="${anchor}">${t}</text>`;
  return `<svg viewBox="0 0 370 230" width="100%" style="max-width:480px;display:block;margin:.4rem auto" role="img" aria-label="Vano del motor visto desde adelante">
    <rect x="0" y="0" width="370" height="230" rx="10" fill="#15181b"/>
    <rect x="10" y="8" width="320" height="30" rx="6" fill="#26292d"/><text x="170" y="27" font-size="9" fill="#888" text-anchor="middle">parabrisas y limpiaparabrisas (atrás)</text>
    <!-- refrigerante: atrás a la izquierda de la foto -->
    <rect x="34" y="52" width="40" height="46" rx="8" fill="#e8dcc0"/><circle cx="54" cy="56" r="11" fill="#f2c21b"/>
    <rect x="30" y="48" width="48" height="54" rx="10" fill="none" stroke="${hi('refrigerante')}" stroke-width="3"/>
    ${lab('refrigerante', 54, 116, 'Refrigerante')}
    <!-- tapa grande del motor (filtro de aire) -->
    <path d="M100 70 Q100 52 120 52 L230 52 Q248 52 248 70 L248 150 L104 150 Z" fill="#3a3e43"/>
    <rect x="140" y="66" width="96" height="40" rx="10" fill="#45494e"/><circle cx="170" cy="118" r="14" fill="#2d3135"/>
    <rect x="112" y="150" width="128" height="22" fill="#2a2d31"/>${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="${118 + i * 15}" y="152" width="8" height="18" fill="#1a1c1f"/>`).join('')}
    ${lab('filtro', 176, 92, 'Tapa del motor')}${lab('filtro', 176, 104, '(filtro de aire adentro)')}
    <!-- tapa de aceite: naranja, a la izquierda, adelante de la tapa grande -->
    <circle cx="104" cy="160" r="9" fill="#e89a2b"/><circle cx="104" cy="160" r="15" fill="none" stroke="${hi('aceite')}" stroke-width="3"/>
    ${lab('aceite', 70, 186, 'Tapa del aceite')}
    <!-- varilla -->
    <rect x="80" y="128" width="6" height="18" rx="2" fill="#f2c21b"/>${lab('varilla', 60, 140, 'Varilla', 'end')}
    <!-- batería y caja de fusibles: derecha -->
    <rect x="262" y="104" width="62" height="58" rx="4" fill="#2a2d31"/><text x="293" y="150" font-size="8" fill="#888" text-anchor="middle">batería</text>
    <path d="M258 82 L322 82 L322 108 L258 108 Z" fill="#3a3e43"/><text x="290" y="93" font-size="8" fill="#ddd" text-anchor="middle">Caja de</text><text x="290" y="103" font-size="8" fill="#ddd" text-anchor="middle">fusibles</text>
    <rect x="254" y="78" width="72" height="34" rx="5" fill="none" stroke="${hi('fusibles')}" stroke-width="3"/>
    ${lab('bateria', 293, 176, 'Batería')}
    <!-- frenos: atrás derecha -->
    <circle cx="262" cy="58" r="9" fill="#e8dcc0"/><circle cx="262" cy="58" r="5" fill="#f2c21b"/>${lab('frenos', 276, 56, 'Líquido', 'start')}${lab('frenos', 276, 67, 'de frenos', 'start')}
    <!-- agua del limpiaparabrisas -->
    <circle cx="232" cy="190" r="10" fill="#3b8fd9"/>${lab('lavador', 232, 214, 'Agua del limpiaparabrisas')}
    <rect x="10" y="200" width="150" height="20" rx="4" fill="#26292d"/><text x="85" y="214" font-size="9" fill="#888" text-anchor="middle">frente del auto (tú estás acá)</text>
  </svg>`;
}

// Correa dentada: sana, gastada, cortada.
export function beltStates() {
  const teeth = (x0, y, n, missing = []) => Array.from({ length: n }, (_, i) => (missing.includes(i) ? '' : `<rect x="${x0 + i * 12}" y="${y}" width="7" height="8" rx="1.5" fill="#1a1a1a"/>`)).join('');
  return `<svg viewBox="0 0 380 210" width="100%" style="max-width:460px;display:block;margin:.4rem auto" role="img" aria-label="Correa dentada sana, gastada y cortada">
    <g font-size="11" fill="#e8edf2">
      <rect x="20" y="20" width="175" height="16" rx="3" fill="#2b2b2b"/>${teeth(24, 36, 14)}
      <text x="208" y="34">Sana</text><text x="208" y="48" font-size="9" fill="#9aa">negra, lisa, dientes parejos</text>
      <rect x="20" y="84" width="175" height="16" rx="3" fill="#333"/>${teeth(24, 100, 14, [5, 11])}
      ${[40, 70, 100, 130, 160].map((x) => `<path d="M${x} 84 l3 8 l-2 8" stroke="#888" stroke-width="1" fill="none"/>`).join('')}
      <path d="M20 86 l175 0" stroke="#666" stroke-width="1" stroke-dasharray="2 3"/>
      <text x="208" y="96">Gastada</text><text x="208" y="110" font-size="9" fill="#9aa">grietas, bordes con hilachas,</text><text x="208" y="122" font-size="9" fill="#9aa">dientes que faltan: cambiarla</text>
      <path d="M20 148 L102 148 L108 156 L102 164 L20 164 Z" fill="#2b2b2b"/>${teeth(24, 164, 6)}
      <path d="M140 150 L134 158 L140 164 L195 164 L195 148 Z" fill="#2b2b2b"/>${teeth(146, 164, 6)}
      ${[0, 1, 2, 3].map((i) => `<path d="M${106 + i * 2} ${150 + i * 4} l6 2" stroke="#999" stroke-width="1"/>`).join('')}
      <text x="208" y="158">Cortada</text><text x="208" y="172" font-size="9" fill="#9aa">el motor gira pero no arranca;</text><text x="208" y="184" font-size="9" fill="#9aa">no dar más arranques</text>
    </g></svg>`;
}

// Lo que se ve por el agujero de la tapa del aceite: levas que giran (animado) o quietas.
export function camView() {
  const cam = (cx, cy, delay) => `<g transform="translate(${cx} ${cy})"><g><path d="M0 -26 C16 -26 18 -6 14 6 C10 18 -10 18 -14 6 C-18 -6 -16 -26 0 -26 Z" fill="#9aa2aa" stroke="#6d747b"/><circle r="7" fill="#6d747b"/><animateTransform attributeName="transform" type="rotate" from="${delay} 0 0" to="${360 + delay} 0 0" dur="1.6s" repeatCount="indefinite"/></g></g>`;
  return `<svg viewBox="0 0 330 150" width="100%" style="max-width:440px;display:block;margin:.4rem auto" role="img" aria-label="Vista por el agujero de la tapa del aceite">
    <defs><clipPath id="hole1"><circle cx="85" cy="70" r="55"/></clipPath><clipPath id="hole2"><circle cx="245" cy="70" r="55"/></clipPath></defs>
    <circle cx="85" cy="70" r="58" fill="#e89a2b"/><circle cx="85" cy="70" r="55" fill="#2a2418"/>
    <g clip-path="url(#hole1)">${cam(70, 72, 0)}${cam(118, 72, 90)}<rect x="30" y="98" width="110" height="10" fill="#7a5a20" opacity=".7"/></g>
    <circle cx="245" cy="70" r="58" fill="#e89a2b"/><circle cx="245" cy="70" r="55" fill="#2a2418"/>
    <g clip-path="url(#hole2)"><g transform="translate(230 72)"><path d="M0 -26 C16 -26 18 -6 14 6 C10 18 -10 18 -14 6 C-18 -6 -16 -26 0 -26 Z" fill="#9aa2aa" stroke="#6d747b"/><circle r="7" fill="#6d747b"/></g><g transform="translate(278 72) rotate(90)"><path d="M0 -26 C16 -26 18 -6 14 6 C10 18 -10 18 -14 6 C-18 -6 -16 -26 0 -26 Z" fill="#9aa2aa" stroke="#6d747b"/><circle r="7" fill="#6d747b"/></g></g>
    <g font-size="11" fill="#e8edf2" text-anchor="middle"><text x="85" y="144">Se mueve: correa bien</text><text x="245" y="144">Quieto: correa cortada</text></g>
  </svg>`;
}
