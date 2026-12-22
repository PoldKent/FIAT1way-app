// Fotos reales de un Uno Way 2020 1.4 Evo con las piezas marcadas encima.
import { isFull } from './modelo.js?v=202612221355';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// x, y en % de la foto. hot = pieza del 3D, g = guía que conviene abrir.
export const PHOTOS = [
  {
    id: 'motor', src: 'img/fotos/motor.jpg', w: 1600, h: 1200,
    t: 'El motor visto desde adelante, con el capó abierto',
    sub: 'Abajo de la foto está el frente del auto; arriba, el parabrisas. El lado del conductor queda a la derecha de la foto.',
    spots: [
      { id: 'bateria', x: 78, y: 66, n: 'Batería', d: 'Arriba lleva la caja de fusibles. Si el arranque gira lento o hace clic, revisa que los bornes estén firmes y sin polvo blanco.', g: 'electrico', hot: 'bateria' },
      { id: 'fusibles', x: 79, y: 51, n: 'Caja de fusibles del motor', d: 'Tapa negra encima de la batería. Se abre con las trabas del costado; adentro de la tapa está el número de cada fusible.', g: 'noarranca', hot: 'fusibles', photo: 'fusibles' },
      { id: 'refrigerante', x: 69, y: 72, n: 'Depósito de refrigerante', d: 'La tapa azul con el aviso amarillo. Mira el nivel con el motor frío: entre MIN y MAX. Nunca la abras en caliente.', g: 'calor', hot: 'refrigerante' },
      { id: 'frenos', x: 68, y: 38, n: 'Líquido de frenos', d: 'Depósito junto al parabrisas, del lado del conductor. Si el nivel baja, revisa pastillas y fugas antes de rellenar.', g: 'frenos', hot: 'frenos' },
      { id: 'aceite', x: 33, y: 64, n: 'Aceite: varilla y tapa', d: 'Las dos piezas amarillas de este lado del motor son las del aceite. Mide con el auto en plano y 10 minutos después de apagarlo.', g: 'luz', hot: 'aceite', photo: 'varilla' },
      { id: 'filtroaire', x: 46, y: 71, n: 'Caja del filtro de aire', d: 'Se abre soltando las trabas de metal del frente. Un filtro muy sucio quita fuerza y sube el consumo.', g: 'seapaga', hot: 'filtroaire' },
      { id: 'bujias', x: 48, y: 44, n: 'Tapa del motor: debajo van bujías y bobina', d: 'Esta tapa plástica cubre la parte de arriba del motor. Debajo están las bujías y la bobina de chispa.', g: 'noarranca', hot: 'bujias' },
      { id: 'correa', x: 27, y: 47, n: 'Lado de la correa dentada', d: 'La correa dentada va en este costado del motor, tapada por una cubierta plástica: desde arriba no se ve. Si no sabes cuándo se cambió, pregúntalo en el taller antes de seguir dando arranque.', g: 'noarranca', hot: 'correa' },
      { id: 'limpia', x: 94, y: 23, n: 'Agua del limpiaparabrisas', d: 'Tapa azul con el dibujo del parabrisas. Solo agua con un poco de detergente para vidrios.' },
    ],
  },
  {
    id: 'fusibles', src: 'img/fotos/fusibles.jpg', w: 1200, h: 1600,
    t: 'La caja de fusibles del motor, abierta',
    sub: 'Así se ve sin la tapa. El número de cada fusible está dibujado en la tapa: compáralo antes de sacar uno.',
    spots: [
      { id: 'fmini', x: 60, y: 20, n: 'Fusibles chicos', d: 'El número del fusible indica amperios y el color lo repite: marrón 7,5 · rojo 10 · azul 15 · amarillo 20 · verde 30. Si el motor gira y no arranca, busca en la tapa F21 (azul, 15 A), F22 (amarillo, 20 A) y F18 (rojo, 10 A).', g: 'noarranca' },
      { id: 'fmaxi', x: 27, y: 54, n: 'Fusibles grandes', d: 'Protegen circuitos fuertes (ventilador, alimentación general). Se queman poco; si uno se quema seguido hay un corto que debe ver un electricista.', g: 'electrico' },
      { id: 'reles', x: 23, y: 37, n: 'Relés', d: 'Los cubos negros. Al dar contacto se escucha su clic. Para probar uno, cámbialo por otro igual de la misma caja (mismo número grabado).', g: 'noarranca' },
    ],
  },
  {
    id: 'varilla', src: 'img/fotos/varilla.jpg', w: 1600, h: 1200,
    t: 'La varilla del aceite',
    sub: 'Sácala, límpiala con un trapo, métela hasta el fondo y vuelve a sacarla para leer el nivel.',
    spots: [
      { id: 'varilla', x: 48, y: 62, n: 'Nivel y color del aceite', d: 'El aceite debe quedar entre las dos marcas de la punta. Color miel o café claro es normal. Negro y espeso, o con aspecto de leche con café, es para revisar en el taller.', g: 'luz' },
    ],
  },
];

export const SPOT_INDEX = Object.fromEntries(PHOTOS.flatMap((p) => p.spots.map((s) => [s.id, p.id])));

export function mount(el) {
  const params = new URLSearchParams(location.hash.split('?')[1] || '');
  const want = params.get('m');
  el.innerHTML = `
    <h1>Tu motor en fotos reales</h1>
    <p class="muted">Toca un número para ver qué es y cómo revisarlo.</p>
    ${isFull() ? '' : '<div class="card alert small">Estas fotos son de un Uno Way 2020 1.4 Evo. En otro Fiat las piezas pueden estar en otro lugar.</div>'}
    ${PHOTOS.map((p) => `
      <section class="card ph" id="ph-${p.id}">
        <h2 style="margin-top:0">${esc(p.t)}</h2>
        <p class="small muted">${esc(p.sub)}</p>
        <div class="ph-wrap" style="aspect-ratio:${p.w}/${p.h}">
          <img src="${p.src}" alt="${esc(p.t)}" loading="lazy" width="${p.w}" height="${p.h}">
          ${p.spots.map((s, i) => `<button class="ph-pin" data-s="${s.id}" style="left:${s.x}%;top:${s.y}%" aria-label="${esc(s.n)}">${i + 1}</button>`).join('')}
        </div>
        <ol class="ph-list">${p.spots.map((s) => `<li><button class="linkish" data-s="${s.id}">${esc(s.n)}</button></li>`).join('')}</ol>
        <div class="ph-info" id="info-${p.id}"></div>
      </section>`).join('')}
    <p class="small muted">Fotos de un Uno Way 2020 real, con buena luz y sin datos personales. Las marcas son aproximadas.</p>`;

  const GT = { noarranca: 'No arranca', seapaga: 'Se apaga', luz: 'Luz encendida', calor: 'Se calienta', ruidos: 'Ruidos', frenos: 'Frenos', electrico: 'Eléctrico', humo: 'Humo' };
  const show = (sid, scroll) => {
    const p = PHOTOS.find((x) => x.spots.some((s) => s.id === sid)); if (!p) return;
    const s = p.spots.find((x) => x.id === sid);
    el.querySelectorAll(`#ph-${p.id} [data-s]`).forEach((b) => b.classList.toggle('on', b.dataset.s === sid));
    el.querySelector(`#info-${p.id}`).innerHTML = `<h3>${esc(s.n)}</h3><p>${esc(s.d)}</p><div class="row">
      ${s.photo ? `<a class="btn small" href="#fotos?m=${s.photo === 'fusibles' ? 'fmini' : 'varilla'}">📷 Verla de cerca</a>` : ''}
      ${s.hot ? `<a class="btn small" href="#sim3d?s=auto&h=${s.hot}">🧊 Verla en 3D</a>` : ''}
      ${s.g ? `<a class="btn small" href="#falla?s=${s.g}">Guía: ${GT[s.g]}</a>` : ''}</div>`;
    if (scroll) el.querySelector(`#ph-${p.id}`).scrollIntoView({ block: 'start' });
  };
  el.querySelectorAll('[data-s]').forEach((b) => b.onclick = () => show(b.dataset.s));
  if (want && SPOT_INDEX[want]) setTimeout(() => show(want, true), 50);
}
