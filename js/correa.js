// Correa dentada (distribución) del Fire Evo 1.4: dónde está, cuándo cambiarla y videos del cambio.
import { beltStates } from './figs.js?v=202612270805';
import { isFull, carName } from './modelo.js?v=202612270805';

const KEY = 'uno-correa-v1';
const enc = encodeURIComponent;
const yt = (q) => `https://www.youtube.com/results?search_query=${enc(q)}`;
const gi = (q) => `https://www.google.com/search?tbm=isch&q=${enc(q)}`;

// Dibujo propio: correa de accesorios (canales a lo largo) frente a la dentada (dientes a lo ancho).
function twoBelts() {
  const ribs = Array.from({ length: 5 }, (_, i) => `<line x1="20" y1="${30 + i * 5}" x2="170" y2="${30 + i * 5}" stroke="#555" stroke-width="2"/>`).join('');
  const teeth = Array.from({ length: 13 }, (_, i) => `<rect x="${212 + i * 12}" y="44" width="7" height="8" rx="1.5" fill="#1a1a1a"/>`).join('');
  return `<svg viewBox="0 0 380 120" width="100%" style="max-width:460px;display:block;margin:.4rem auto" role="img" aria-label="Correa de accesorios y correa dentada">
    <g font-size="11" fill="#e8edf2">
      <rect x="18" y="26" width="154" height="26" rx="4" fill="#2b2b2b"/>${ribs}
      <text x="18" y="16" font-weight="700">De accesorios (la que se ve)</text>
      <text x="18" y="72">Canales a lo largo. Mueve el</text><text x="18" y="86">alternador y el aire acondicionado.</text>
      <rect x="208" y="28" width="158" height="16" rx="3" fill="#2b2b2b"/>${teeth}
      <text x="208" y="16" font-weight="700" fill="#f2b84b">Dentada (la escondida)</text>
      <text x="208" y="72">Dientes de lado a lado. Gira el</text><text x="208" y="86">árbol de levas. Va tapada.</text>
    </g></svg>`;
}

export function mount(el) {
  let st; try { st = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { st = {}; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* sin almacenamiento */ } };
  const full = isFull();
  el.innerHTML = `
    <h1>Correa dentada</h1>
    ${full ? '' : `<div class="card alert small">Estos datos son del motor 1.4 Evo del Uno Way. Tu ${carName()} puede tener otro plazo, o cadena en vez de correa: confírmalo en su manual.</div>`}
    <div class="card alert"><b>⛔ Si tu auto se apagó andando y no arranca:</b> no le des más arranque ni lo remolques en marcha para hacerlo arrancar. Si la correa saltó o se cortó, cada vuelta del motor puede doblar válvulas. Llévalo en grúa o remolcado en punto muerto.</div>
    <div class="card">
      <p style="margin-top:0">Es la correa que sincroniza el motor por dentro. <b>Casi nunca avisa antes de cortarse</b>: el auto se apaga de golpe y después gira pero no arranca. Por eso se cambia por kilómetros o por años, aunque se vea bien.</p>
      ${twoBelts()}
      <p class="small">Las correas finas que se ven adelante del motor son las de accesorios. Que estén nuevas no dice nada de la dentada. <a href="#correas">Ver las 3 correas</a></p>
    </div>

    <h2>Dónde está</h2>
    <div class="card">
      <p style="margin-top:0">En el costado del motor del lado del pasajero (a tu izquierda si estás parado frente al auto), detrás de una tapa de plástico negro. Desde arriba no se ve: para mirarla hay que sacar esa tapa, y eso lo hace el mecánico.</p>
      <div class="row"><a class="btn small" href="#sim3d?s=auto&h=correa">🧊 Verla en el auto 3D</a><a class="btn small" href="#sim3d?s=motor">🧊 Qué pasa si se corta</a></div>
    </div>

    <h2>¿Te toca cambiarla?</h2>
    <div class="card">
      <p style="margin-top:0">El plazo es cerca de <b>60.000 km o 5 años</b>, lo que llegue primero (con uso duro, 3 años).</p>
      <div class="row"><button class="btn small" id="never">Nunca se cambió</button><button class="btn small" id="clear">Borrar datos</button></div>
      <div class="grid" style="grid-template-columns:1fr 1fr;gap:.5rem;margin-top:.4rem">
        <label class="small">Año del último cambio (o del auto)<input id="cYear" type="number" inputmode="numeric" min="2005" max="2035" value="${st.year || ''}" style="width:100%"></label>
        <label class="small">Km desde ese cambio (o totales)<input id="cKm" type="number" inputmode="numeric" min="0" step="1000" value="${st.km || ''}" style="width:100%"></label>
      </div>
      <div id="cOut" style="margin-top:.6rem"></div>
    </div>

    <h2>Cómo revisarla paso a paso</h2>
    <div class="card">
      <p style="margin-top:0" class="small">Siempre <b>con el motor quieto y sin dar arranque</b>. La pill dice quién hace cada paso.</p>
      <ol class="small csteps">
        <li><span class="pill ok">Tú</span> Auto en plano, freno de mano puesto, llave afuera y motor frío.</li>
        <li><span class="pill ok">Tú</span> Abre el capó. Parado frente al auto, la correa está <b>a tu izquierda</b>: el costado del motor del lado del pasajero, pegado a la carrocería. Ahí verás una tapa de plástico negro alta y angosta.</li>
        <li><span class="pill">Mecánico</span> Quita esa tapa plástica de la distribución: va sujeta con tornillos o trabas. <span class="pill warn">a confirmar</span> En el 1.4 Evo puede ser necesario soltar antes alguna manguera o el depósito de al lado, y a veces solo se ve la parte de arriba de la correa sin desarmar más.</li>
        <li><span class="pill">Mecánico</span> Con una linterna, mira la correa por fuera y por los dientes. Abajo tienes qué significa cada cosa.</li>
        <li><span class="pill">Mecánico</span> <b>Aunque la correa se vea sana</b>, comprueba el punto del motor con las trabas y revisa el engranaje del cigüeñal: su dientecito de traba se rompe seguido en los motores Fire y deja el motor fuera de punto con la correa entera. En el 1.4 Evo (con variador de fase) el motor se traba con herramientas y se gira a mano con una llave, nunca con el arranque.</li>
        <li><span class="pill">Mecánico</span> Vuelve a poner la tapa antes de mover el auto.</li>
      </ol>
      ${beltStates()}
      <h3>Qué significa lo que se ve</h3>
      <ul class="small">
        <li><b>No hay correa, o hay pedazos:</b> se cortó. No se gira más el motor; se cambia el kit y se mide la compresión.</li>
        <li><b>Floja o fuera de los engranajes:</b> saltó o se soltó. No se gira; se revisa el tensor y la puesta a punto.</li>
        <li><b>Le faltan dientes o están rotos:</b> está por cortarse. Se cambia antes de volver a arrancar.</li>
        <li><b>Grietas, bordes deshilachados o superficie brillante y dura:</b> está gastada. Se cambia pronto.</li>
        <li><b>Aceite o refrigerante encima:</b> hay una fuga. Se arregla la fuga y se cambia la correa.</li>
        <li><b>Tensor que suena o tiene juego:</b> se cambia junto con la correa.</li>
        <li><b>Entera, tensa y con los dientes parejos:</b> no está cortada, pero eso no descarta que el motor esté fuera de punto. Primero el punto y el engranaje del cigüeñal; si están bien, la falla es otra (sigue la guía “No arranca” con la gasolina y la chispa). Si nunca se cambió, igual conviene cambiarla.</li>
      </ul>
      <p class="small muted">La prueba casera por la tapa del aceite pide dar arranque: úsala solo si la correa está dentro del plazo.</p>
      <a class="btn small" href="#falla?s=noarranca&p=correa">🔑 Seguir con la guía “No arranca”</a>
    </div>

    <h2>El cambio</h2>
    <div class="card">
      <ul class="small" style="margin-top:0">
        <li>Pide el <b>kit completo</b>: correa y tensor. Pregunta si conviene cambiar también la bomba de agua.</li>
        <li>En el 1.4 Evo hay que trabar el motor con herramientas especiales (tiene variador de fase). Mejor en un taller que conozca el motor Fire Evo.</li>
        <li><b>¿Dobló válvulas?</b> Puede doblar válvulas, pero no está confirmado para el 1.4 Fire Evo: las fuentes se contradicen y no hay dato de Fiat. Antes de abrir el motor o aceptar un precio de culata: con el motor ya a punto, que mire los pistones con una camarita por los agujeros de las bujías y haga una prueba de fugas en cada cilindro. Si el aire no se escapa, basta el kit de correa. <a href="#valvulas">Qué puede decir el sonido</a></li>
        <li><b>Referencia de Brasil (2026):</b> kit R$ 200–350 más R$ 150–300 de mano de obra. No hay precios bolivianos publicados.</li>
      </ul>
      <p class="small"><b>Videos del cambio</b> (se abren en YouTube; hay más en portugués de Brasil):</p>
      <div class="row">
        <a class="btn small" target="_blank" rel="noopener" href="${yt('troca correia dentada Fiat Uno 1.4 Evo')}">▶️ Cambio en Uno 1.4 Evo</a>
        <a class="btn small" target="_blank" rel="noopener" href="${yt('troca correia dentada motor Fire Evo 1.4 variador de fase sincronismo')}">▶️ Puesta a punto Fire Evo</a>
        <a class="btn small" target="_blank" rel="noopener" href="${yt('cambio correa de distribución Fiat Uno Way 1.4')}">▶️ En español</a>
        <a class="btn small" target="_blank" rel="noopener" href="${gi('correia dentada motor Fire Evo 1.4 Fiat Uno')}">🔎 Fotos de la correa</a>
      </div>
      <p class="small muted">Fíjate que el video sea de un motor <b>Fire Evo 1.4</b> (2010 en adelante). Los Fire 1.0 y 1.3 viejos y los Firefly son distintos. La app no puede comprobar sola que el video coincida.</p>
      <a class="btn small" href="#bitacora">📓 Anotar el cambio en la bitácora</a>
    </div>`;

  const $ = (s) => el.querySelector(s);
  function out() {
    const yr = +$('#cYear').value || 0, km = +$('#cKm').value || 0;
    st.year = $('#cYear').value; st.km = $('#cKm').value; save();
    if (yr && (yr < 1980 || yr > new Date().getFullYear()) || km < 0) { $('#cOut').innerHTML = '<p class="small muted">Revisa los datos: el año va con 4 cifras y no puede ser futuro, y los kilómetros no pueden ser negativos.</p>'; return; }
    if (!yr && !km) { $('#cOut').innerHTML = '<p class="small muted">Escribe el año o los kilómetros, o toca “Nunca se cambió”.</p>'; return; }
    const d = new Date(), now = d.getFullYear() + d.getMonth() / 12;
    const years = yr ? now - yr : 0, py = years / 5, pk = km / 60000, p = Math.max(py, pk);
    const cls = p >= 1 ? 'bad' : p >= 0.8 ? 'warn' : 'ok';
    const col = { bad: '#e8483f', warn: '#f2b84b', ok: '#3fbf7f' }[cls];
    const parts = [yr ? `unos ${years.toFixed(1).replace('.', ',')} años` : '', km ? `${km.toLocaleString('es-BO')} km` : ''].filter(Boolean).join(' y ');
    const why = `Tiene ${parts}; el plazo es 5 años o 60.000 km`;
    const msg = p >= 1 ? 'Ya pasó el plazo: conviene cambiarla. Si el auto no arranca, no le des más arranque: que el mecánico quite la tapa plástica, la mire con el motor quieto y la cambie.'
      : p >= 0.8 ? 'Está cerca del plazo: agenda el cambio.' : 'Todavía está dentro del plazo.';
    $('#cOut').innerHTML = `<div style="height:14px;background:#0c0f12;border-radius:7px;overflow:hidden"><div style="height:100%;width:${Math.min(100, p * 100).toFixed(0)}%;background:${col}"></div></div>
      <p class="small"><span class="pill ${cls}">${p >= 1 ? 'Toca cambiarla' : p >= 0.8 ? 'Cerca del cambio' : 'En plazo'}</span> ${why}. ${msg}</p>`;
  }
  $('#cYear').oninput = out; $('#cKm').oninput = out;
  $('#never').onclick = () => { if (!$('#cYear').value) $('#cYear').value = full ? 2020 : ''; out(); $('#cYear').focus(); };
  $('#clear').onclick = () => { $('#cYear').value = ''; $('#cKm').value = ''; out(); };
  out();
}
