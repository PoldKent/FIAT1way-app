// Simulaciones 3D de fallas comunes. Todos los modelos son genéricos y hechos
// con formas simples de three.js para esta app (no son modelos del fabricante).
import * as THREE from './vendor/three.module.min.js';
import { OrbitControls } from './vendor/OrbitControls.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';
import { mat, glass, steel, plastic, rbox, label, flowParticles } from './sim-helpers.js?v=202612240013';
import { carMapScene, wheelScene } from './scenes-car.js?v=202612240013';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ======================= 1. Sistema de gasolina =======================
function fuelScene(scene) {
  const g = new THREE.Group(); scene.add(g);
  // tanque
  const tank = rbox(2.4, 1.1, 1.4, 0.18, glass(0x8fb4d0, 0.18)); tank.position.set(-3, 0.55, 0); g.add(tank);
  const fuel = rbox(2.3, 0.5, 1.3, 0.12, new THREE.MeshPhysicalMaterial({ color: 0xf2b84b, transparent: true, opacity: 0.55, roughness: 0.05, transmission: 0.3 })); fuel.position.set(-3, 0.28, 0); g.add(fuel);
  const pump = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.8, 20), mat(0x4b8ad6)); pump.position.set(-3, 0.5, 0); g.add(pump);
  const imp = new THREE.Group(); for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.05, 0.06), mat(0xdddddd)); f.rotation.y = i * Math.PI / 4; imp.add(f); }
  imp.position.set(-3, 0.95, 0); g.add(imp);
  const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.22, 0.18, 16), mat(0xbbbbbb, { wireframe: true })); sock.position.set(-3, 0.08, 0); g.add(sock);
  // tubería
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-3, 0.1, 0), new THREE.Vector3(-3, 1.2, 0), new THREE.Vector3(-2.6, 1.5, 0), new THREE.Vector3(-1.2, 1.5, 0),
    new THREE.Vector3(-0.3, 1.5, 0), new THREE.Vector3(0.4, 1.5, 0), new THREE.Vector3(1.3, 1.9, 0), new THREE.Vector3(1.6, 2.4, 0),
    new THREE.Vector3(2.2, 2.6, 0), new THREE.Vector3(4.6, 2.6, 0),
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 200, 0.07, 10), glass(0xffffff, 0.2)));
  // filtro
  const uF = 0.38; const pF = curve.getPointAt(uF);
  const filterMat = mat(0xc9a15a);
  const filter = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.8, 24), filterMat); filter.rotation.z = Math.PI / 2; filter.position.copy(pF); g.add(filter);
  // motor e inyectores
  const block = rbox(3, 1.4, 1.4, 0.12, mat(0x8a939c, { transparent: true, opacity: 0.6, metalness: 0.7, roughness: 0.35 })); block.position.set(3.3, 0.7, 0); g.add(block);
  const rail = rbox(2.6, 0.16, 0.2, 0.05, steel()); rail.position.set(3.35, 2.6, 0); g.add(rail);
  const injX = [2.3, 3.0, 3.7, 4.4];
  const sprays = [];
  injX.forEach((x, i) => {
    const inj = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.05, 0.55, 14), mat(0x2d2d2d)); inj.position.set(x, 2.28, 0); g.add(inj);
    const port = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.6, 16), glass(0xffffff, 0.15)); port.position.set(x, 1.7, 0); g.add(port);
    const pts = new THREE.BufferGeometry(); const N = 70; pts.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    const pm = new THREE.Points(pts, new THREE.PointsMaterial({ color: 0xffd27a, size: 0.05, transparent: true, opacity: 0.9 }));
    pm.position.set(x, 2.0, 0); g.add(pm);
    sprays.push({ pm, N, seed: Array.from({ length: N }, () => [Math.random(), Math.random() * Math.PI * 2, Math.random()]) });
    const l = label(`Cil. ${i + 1}`, { size: 36 }); l.position.set(x, 0.95, 0.75); g.add(l);
  });
  const labels = [['Tanque y bomba', -3, -0.25], ['Filtro', pF.x, pF.y + 0.5], ['Riel de inyectores', 3.35, 3.0], ['Motor', 3.3, -0.25]];
  labels.forEach(([t, x, y]) => { const l = label(t); l.position.set(x, y, 0.8); g.add(l); });
  // tapón de suciedad en el filtro
  const clog = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), mat(0x3a2a14)); clog.position.copy(curve.getPointAt(uF - 0.03)); clog.visible = false; g.add(clog);
  const flow = flowParticles(curve, 90, 0.05, 0xffc34d); g.add(flow.mesh);

  const CASES = {
    normal: { n: 'Normal', cap: 'La bomba empuja la gasolina desde el tanque, pasa por el filtro, llena el riel y los 4 inyectores la pulverizan como una niebla fina dentro de cada cilindro.' },
    filtro: { n: 'Filtro tapado', cap: 'Con gomas y sedimento (como la gasolina de 2025–2026 en Bolivia), el filtro se tapa: la bomba suena, pero pasa poca gasolina. Al riel le falta presión, el motor pierde fuerza o gira y no arranca.' },
    bomba: { n: 'Bomba débil', cap: 'La bomba gira lento o está gastada: se escucha, pero no da la presión necesaria. El síntoma es igual al del filtro tapado; el taller lo separa midiendo la presión.' },
    inyectores: { n: 'Inyectores sucios', cap: 'Las gomas tapan los orificios: en vez de niebla sale un chorro o gotas, y un inyector casi no pasa nada. El motor tiembla, falla y gasta más.' },
    fusible: { n: 'Sin corriente (F21)', cap: 'Si el fusible F21 (15 A) o el relé fallan, la bomba no recibe corriente: no se escucha el zumbido al dar contacto y no llega gasolina.' },
  };
  let c = 'normal', spin = 0;
  const speeds = { normal: 0.22, filtro: 0.22, bomba: 0.07, inyectores: 0.22, fusible: 0 };
  return {
    cases: CASES,
    setCase(k) { c = k; clog.visible = k === 'filtro'; filterMat.color.set(k === 'filtro' ? 0x4a3416 : 0xc9a15a); },
    caption: () => CASES[c].cap,
    hud() {
      return [
        ['Bomba', c === 'fusible' ? 'Sin corriente' : c === 'bomba' ? 'Lenta' : 'Gira'],
        ['Presión', c === 'normal' || c === 'inyectores' ? 'Normal' : c === 'fusible' ? 'Cero' : 'Baja'],
        ['Motor', c === 'normal' ? 'Funciona' : c === 'inyectores' ? 'Falla y tiembla' : 'Sin fuerza / no arranca'],
      ];
    },
    update(dt, t) {
      const pumpOn = c !== 'fusible';
      spin += dt * (c === 'bomba' ? 4 : pumpOn ? 18 : 0); imp.rotation.y = spin;
      const base = speeds[c];
      flow.step(dt, (u) => {
        if (c === 'filtro') return u < uF - 0.04 ? base * (0.25 + 0.75 * Math.max(0, (uF - 0.04 - u) / (uF - 0.04))) : base * 0.12;
        return base;
      });
      sprays.forEach((s, i) => {
        const p = s.pm.geometry.attributes.position.array;
        const active = c === 'normal' || (c === 'inyectores' && i !== 2) || (c !== 'fusible' && c !== 'inyectores' && (Math.sin(t * 7 + i) > 0.6));
        const fine = c !== 'inyectores';
        const pulse = (Math.sin(t * 10 + i * 1.6) > 0) ? 1 : 0;
        for (let k = 0; k < s.N; k++) {
          const [r0, a, sp] = s.seed[k];
          const life = (t * (fine ? 1.6 : 0.8) + r0) % 1;
          let x = 0, y = 0, z = 0;
          if (active && pulse) {
            if (fine) { const rr = life * 0.28 * sp; x = Math.cos(a) * rr; z = Math.sin(a) * rr; y = -life * 0.6; }
            else { x = (sp - 0.5) * 0.03; z = 0; y = -life * 0.55; if (k % 6) y = 99; }
          } else y = 99;
          p[k * 3] = x; p[k * 3 + 1] = y; p[k * 3 + 2] = z;
        }
        s.pm.material.size = fine ? 0.05 : 0.1;
        s.pm.geometry.attributes.position.needsUpdate = true;
      });
    },
    camera: [1.5, 3.2, 7.5], target: [0.6, 1.2, 0],
  };
}

// ======================= 2. Motor de 4 tiempos =======================
function engineScene(scene) {
  const g = new THREE.Group(); scene.add(g);
  const R = 0.35, L = 1.05, X = [-1.35, -0.45, 0.45, 1.35];
  const offs = [0, Math.PI, Math.PI, 0]; // cilindros 1-4 y 2-3 en pareja
  const fireAt = [0, 540, 180, 360]; // grados de cigüeñal en que explota cada cilindro (orden 1-3-4-2)
  const block = rbox(3.8, 2.2, 1.3, 0.15, glass(0x8aa0b5, 0.12)); block.position.y = 1.0; g.add(block);
  const crank = new THREE.Group(); g.add(crank);
  crank.add(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 4, 16).rotateZ(Math.PI / 2), steel()));
  const pistons = [], rods = [], glows = [], sparks = [], valves = [];
  X.forEach((x, i) => {
    const web = new THREE.Mesh(new THREE.BoxGeometry(0.12, R + 0.2, 0.3), mat(0x7d8790)); web.position.set(x, R / 2, 0);
    const wg = new THREE.Group(); wg.add(web); wg.rotation.x = offs[i]; crank.add(wg);
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 1.25, 24, 1, true), glass(0xcfd8e0, 0.18)); sleeve.position.set(x, 1.55, 0); g.add(sleeve);
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.32, 32), mat(0xd0d5da, { metalness: 0.85, roughness: 0.25 })); g.add(p); pistons.push(p);
    const rod = new THREE.Mesh(new THREE.BoxGeometry(0.08, L, 0.12), mat(0x6f7a84)); g.add(rod); rods.push(rod);
    const glow = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), new THREE.MeshBasicMaterial({ color: 0xff7a1a, transparent: true, opacity: 0 })); glow.position.set(x, 2.0, 0); g.add(glow); glows.push(glow);
    const spark = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshBasicMaterial({ color: 0x9fd0ff })); spark.position.set(x, 2.22, 0); g.add(spark); sparks.push(spark);
    const plug = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.35, 10), mat(0xeeeeee)); plug.position.set(x, 2.4, 0); g.add(plug);
    const vi = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.4, 8), mat(0x3fbf7f)); vi.position.set(x, 2.35, -0.17);
    const ve = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.4, 8), mat(0xe8483f)); ve.position.set(x, 2.35, 0.17);
    g.add(vi, ve); valves.push([vi, ve]);
    const l = label(`${i + 1}`, { size: 40 }); l.position.set(x, 3.1, 0); g.add(l);
  });
  // árbol de levas y correa
  const cam = new THREE.Group(); cam.position.set(0, 2.75, 0); g.add(cam);
  cam.add(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 4, 12).rotateZ(Math.PI / 2), mat(0x9aa4ad, { metalness: 0.7 })));
  X.forEach((x, i) => { const lobe = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.26, 0.12), mat(0xb7a26a)); lobe.position.set(x, 0.08, 0); const lg = new THREE.Group(); lg.add(lobe); lg.rotation.x = -fireAt[i] / 2 * Math.PI / 180; cam.add(lg); });
  const pulleyC = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 32).rotateZ(Math.PI / 2), mat(0x333a40)); pulleyC.position.set(-2.15, 2.75, 0); g.add(pulleyC);
  const pulleyK = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.12, 24).rotateZ(Math.PI / 2), mat(0x333a40)); pulleyK.position.set(-2.15, 0, 0); g.add(pulleyK);
  const markC = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.08), mat(0xffd000)); markC.position.set(-2.22, 0.34, 0); const mcg = new THREE.Group(); mcg.position.copy(pulleyC.position); mcg.add(markC); markC.position.set(-0.07, 0.34, 0); g.add(mcg);
  const markK = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.06), mat(0xffd000)); const mkg = new THREE.Group(); mkg.position.copy(pulleyK.position); markK.position.set(-0.07, 0.17, 0); mkg.add(markK); g.add(mkg);
  const beltPath = new THREE.CurvePath();
  const pts = [[-2.15, 3.2, 0], [-2.15, 3.2, -0.45], [-2.15, 2.75, -0.47], [-2.15, 0, -0.27], [-2.15, -0.25, 0], [-2.15, 0, 0.27], [-2.15, 2.75, 0.47], [-2.15, 3.2, 0.45], [-2.15, 3.2, 0]];
  const beltCurve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), true);
  const belt = new THREE.Mesh(new THREE.TubeGeometry(beltCurve, 120, 0.035, 8, true), mat(0x111111)); g.add(belt);
  const brokenBelt = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-2.15, 0.1, -0.27), new THREE.Vector3(-2.2, -0.5, -0.4), new THREE.Vector3(-2.25, -0.8, 0.1), new THREE.Vector3(-2.15, -0.25, 0.25)]), 40, 0.035, 8), mat(0x111111)); brokenBelt.visible = false; g.add(brokenBelt);
  const beltDots = flowParticles(beltCurve, 18, 0.05, 0xffffff); g.add(beltDots.mesh);
  const lb = label('Correa dentada'); lb.position.set(-2.15, 1.4, 0.8); g.add(lb);
  const la = label('Árbol de levas'); la.position.set(0, 3.45, 0); g.add(la);
  const lk = label('Cigüeñal'); lk.position.set(0.9, -0.55, 0.6); g.add(lk);

  const CASES = {
    normal: { n: 'Normal', cap: 'Orden de encendido 1-3-4-2. Cada cilindro hace 4 tiempos: admisión (válvula verde), compresión, explosión (chispa y fuego) y escape (válvula roja). La correa dentada mantiene sincronizados cigüeñal y árbol de levas (2 vueltas de cigüeñal = 1 de levas).' },
    falla: { n: 'Falla de un cilindro', cap: 'El cilindro 2 no explota (bujía, cable, inyector o la mitad de la bobina). El motor tiembla en ralentí, pierde fuerza y la luz de falla puede parpadear. Como la bobina es de chispa perdida, si falla una mitad pueden fallar 2 y 3 juntos.' },
    correa: { n: 'Correa dentada cortada', cap: 'La correa se cortó: el cigüeñal gira con el arranque, pero el árbol de levas queda quieto. Las válvulas no abren a tiempo, no hay compresión útil y el motor no arranca. Es típico que se apague andando. En algunos motores los pistones golpean las válvulas; no sigas dando arranque y que el taller lo revise.' },
  };
  let c = 'normal', theta = 0, camAng = 0;
  const v = new THREE.Vector3();
  return {
    cases: CASES,
    setCase(k) { c = k; belt.visible = k !== 'correa'; brokenBelt.visible = k === 'correa'; beltDots.mesh.visible = k !== 'correa'; },
    caption: () => CASES[c].cap,
    hud() {
      return [['Giro', c === 'correa' ? 'Arranque (sin arrancar)' : 'Ralentí en cámara lenta'], ['Levas', c === 'correa' ? 'Quietas' : 'Giran a media velocidad'], ['Explosiones', c === 'normal' ? '4 de 4' : c === 'falla' ? '3 de 4' : '0']];
    },
    update(dt) {
      const speed = c === 'correa' ? 2.2 : 1.4; // rad/s (cámara lenta)
      theta += dt * speed; const deg = (theta * 180 / Math.PI) % 720;
      if (c !== 'correa') camAng = theta / 2;
      crank.rotation.x = theta; cam.rotation.x = camAng; mcg.rotation.x = camAng; mkg.rotation.x = theta;
      beltDots.step(dt, () => (c === 'correa' ? 0 : speed * 0.05));
      X.forEach((x, i) => {
        const a = theta + offs[i];
        const yPin = R * Math.cos(a), zPin = R * Math.sin(a);
        const y = yPin + Math.sqrt(L * L - zPin * zPin);
        pistons[i].position.set(x, y + 0.25, 0);
        v.set(x, (y + yPin) / 2, zPin / 2); rods[i].position.copy(v);
        rods[i].rotation.x = -Math.atan2(zPin, y - yPin);
        // fase del ciclo de este cilindro
        const phase = (((deg - fireAt[i]) % 720) + 720) % 720;
        const camPhase = c === 'correa' ? 999 : phase;
        const exhOpen = camPhase > 170 && camPhase < 370, inOpen = camPhase > 350 && camPhase < 550;
        valves[i][0].position.y = 2.35 - (inOpen ? 0.12 : 0); valves[i][1].position.y = 2.35 - (exhOpen ? 0.12 : 0);
        const fires = c === 'normal' || (c === 'falla' && i !== 1);
        const sparkOn = phase < 25;
        sparks[i].visible = sparkOn && (c !== 'falla' || i !== 1);
        const burn = fires && phase < 140 ? 1 - phase / 140 : 0;
        glows[i].material.opacity = burn * 0.8; glows[i].position.y = y + 0.55 + 0.1; glows[i].scale.setScalar(0.6 + burn * 0.6);
      });
    },
    camera: [3.2, 3.2, 5.2], target: [0, 1.3, 0],
  };
}

// ======================= 3. Arranque eléctrico =======================
function starterScene(scene) {
  const g = new THREE.Group(); scene.add(g);
  const bat = rbox(1.6, 1.1, 0.9, 0.08, plastic(0x2b2f33)); bat.position.set(-2.6, 0.55, 0); g.add(bat);
  const pos = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.2, 12), mat(0xc0392b)); pos.position.set(-3.0, 1.2, 0); g.add(pos);
  const neg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.2, 12), mat(0x222222)); neg.position.set(-2.2, 1.2, 0); g.add(neg);
  const crust = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), mat(0x9fe0b0, { roughness: 1 })); crust.position.copy(pos.position); crust.visible = false; g.add(crust);
  const cable = new THREE.CatmullRomCurve3([new THREE.Vector3(-3.0, 1.3, 0), new THREE.Vector3(-2.5, 2.0, 0), new THREE.Vector3(0, 1.9, 0), new THREE.Vector3(0.9, 1.1, 0), new THREE.Vector3(1.0, 0.75, 0)]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(cable, 80, 0.05, 8), mat(0xc0392b)));
  const starter = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 1.3, 32).rotateZ(Math.PI / 2), mat(0x8a939c, { metalness: 0.75, roughness: 0.35 })); starter.position.set(0.6, 0.5, 0); g.add(starter);
  const pinion = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.25, 12).rotateZ(Math.PI / 2), mat(0xb7a26a)); pinion.position.set(1.4, 0.5, 0); g.add(pinion);
  const fly = new THREE.Group(); fly.position.set(1.65, 1.75, 0); g.add(fly);
  fly.add(new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.2, 48).rotateZ(Math.PI / 2), mat(0x7d8790, { metalness: 0.6 })));
  for (let i = 0; i < 36; i++) { const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 0.08), mat(0x9aa4ad)); const a = i / 36 * Math.PI * 2; tooth.position.set(0, Math.cos(a) * 1.15, Math.sin(a) * 1.15); tooth.rotation.x = -a; fly.add(tooth); }
  const mark = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.5, 0.1), mat(0xffd000)); mark.position.set(0.05, 0.6, 0); fly.add(mark);
  const elec = flowParticles(cable, 26, 0.05, 0x7fd0ff); g.add(elec.mesh);
  [['Batería', -2.6, -0.2], ['Motor de arranque', 0.6, -0.2], ['Volante del motor', 1.65, 3.15]].forEach(([t, x, y]) => { const l = label(t); l.position.set(x, y, 0.7); g.add(l); });
  const CASES = {
    normal: { n: 'Normal', cap: 'La batería manda mucha corriente al motor de arranque, el piñón engrana en el volante y hace girar el motor rápido y parejo.' },
    debil: { n: 'Batería débil', cap: 'La batería no tiene carga suficiente: el motor gira lento y cada vez más lento. Si el voltaje baja de unos 10 V al dar arranque, el módulo del motor puede fallar (S3).' },
    borne: { n: 'Borne sulfatado / clic', cap: 'Un borne flojo o con polvo blanco-verde no deja pasar la corriente: se escucha un clic, el piñón entra y sale, pero el motor no gira. Limpia y ajusta los bornes.' },
  };
  let c = 'normal', ang = 0, tc = 0;
  return {
    cases: CASES,
    setCase(k) { c = k; tc = 0; crust.visible = k === 'borne'; },
    caption: () => CASES[c].cap,
    hud: () => [['Batería', c === 'normal' ? 'Buena' : c === 'debil' ? 'Débil' : 'Sin buen contacto'], ['Giro', c === 'normal' ? 'Rápido' : c === 'debil' ? 'Lento' : 'Nada (clic)']],
    update(dt, t) {
      tc += dt;
      const w = c === 'normal' ? 4 : c === 'debil' ? Math.max(0.3, 1.6 - tc * 0.12) : 0;
      ang += dt * w; fly.rotation.x = ang; pinion.rotation.x = -ang * 7;
      pinion.position.x = c === 'borne' ? 1.3 + 0.12 * Math.max(0, Math.sin(t * 3)) : 1.42;
      elec.step(dt, () => (c === 'normal' ? 0.8 : c === 'debil' ? 0.25 : 0.02));
      if (c === 'debil' && tc > 12) tc = 0;
    },
    camera: [0, 2.2, 7], target: [-0.3, 1, 0],
  };
}

// ======================= 4. Enfriamiento =======================
function coolingScene(scene) {
  const g = new THREE.Group(); scene.add(g);
  const block = rbox(2.4, 1.6, 1.4, 0.12, mat(0x8a939c, { transparent: true, opacity: 0.65, metalness: 0.7, roughness: 0.35 })); block.position.set(1.6, 0.9, 0); g.add(block);
  const rad = new THREE.Group(); rad.position.set(-2.4, 1.1, 0); g.add(rad);
  rad.add(rbox(0.25, 2, 1.8, 0.04, mat(0x9aa2aa, { transparent: true, opacity: 0.75, metalness: 0.8, roughness: 0.3 })));
  for (let i = 0; i < 18; i++) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.9, 0.02), mat(0xb0bac4)); f.position.z = -0.85 + i * 0.1; rad.add(f); }
  const fan = new THREE.Group(); fan.position.set(-2.95, 1.1, 0); g.add(fan);
  for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.65, 0.18), mat(0x222222)); b.position.y = 0.33; const bg = new THREE.Group(); bg.add(b); bg.rotation.x = i / 5 * Math.PI * 2; fan.add(bg); }
  const thermo = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.3, 16), mat(0xb7a26a)); thermo.position.set(0.25, 1.9, 0); g.add(thermo);
  const pumpW = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.3, 20).rotateZ(Math.PI / 2), mat(0x4b8ad6)); pumpW.position.set(0.25, 0.3, 0); g.add(pumpW);
  const loop = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.6, 0.3, 0), new THREE.Vector3(1.6, 0.4, 0.3), new THREE.Vector3(2.6, 0.9, 0), new THREE.Vector3(1.6, 1.5, -0.3), new THREE.Vector3(0.6, 1.9, 0),
    new THREE.Vector3(0.25, 1.9, 0), new THREE.Vector3(-1.0, 2.0, 0), new THREE.Vector3(-2.3, 1.9, 0), new THREE.Vector3(-2.4, 1.1, 0.4), new THREE.Vector3(-2.3, 0.3, 0),
    new THREE.Vector3(-1.0, 0.25, 0), new THREE.Vector3(0.0, 0.3, 0),
  ], true);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(loop, 200, 0.07, 8, true), glass(0xffffff, 0.15)));
  const flow = flowParticles(loop, 70, 0.06, 0xffffff); g.add(flow.mesh);
  [['Radiador', -2.4, -0.15], ['Electroventilador', -3.0, 2.4], ['Termostato', 0.25, 2.35], ['Bomba de agua', 0.25, -0.2], ['Motor', 1.6, -0.15]].forEach(([t, x, y]) => { const l = label(t); l.position.set(x, y, 0.8); g.add(l); });
  const uThermo = 0.42;
  const CASES = {
    normal: { n: 'Normal', cap: 'La bomba de agua mueve el refrigerante por el motor. Al calentarse, el termostato abre y el líquido se enfría en el radiador; el electroventilador prende cuando hace falta (fusibles F06 y F07).' },
    termostato: { n: 'Termostato trabado', cap: 'El termostato no abre: el líquido no llega al radiador y el motor se recalienta aunque el radiador esté frío. Detente apenas veas la aguja alta.' },
    ventilador: { n: 'Electroventilador no prende', cap: 'En ruta el aire enfría el radiador, pero en tráfico la temperatura sube porque el ventilador no gira. Revisa F06 y F07, el relé y el sensor.' },
    bomba: { n: 'Falta líquido / bomba de agua', cap: 'Con poco refrigerante o la bomba de agua dañada, el líquido casi no circula y la temperatura sube rápido. No abras el depósito en caliente.' },
  };
  let c = 'normal', temp = 30, fanOn = false;
  const col = new THREE.Color(), cold = new THREE.Color(0x4b9dff), hot = new THREE.Color(0xff4a3d);
  return {
    cases: CASES,
    setCase(k) { c = k; temp = 30; },
    caption: () => CASES[c].cap,
    hud: () => [['Temperatura (ejemplo)', `${Math.round(temp)} °C`], ['Termostato', c === 'termostato' || temp < 85 ? 'Cerrado' : 'Abierto'], ['Ventilador', fanOn ? 'Prendido' : 'Apagado']],
    update(dt) {
      const open = c !== 'termostato' && temp >= 85;
      fanOn = c !== 'ventilador' && temp > 95 ? true : (fanOn && temp > 90 && c !== 'ventilador');
      const heat = 14, flowF = c === 'bomba' ? 0.15 : 1;
      temp += dt * (heat - (open ? (0.17 + (fanOn ? 0.1 : 0)) * flowF * (temp - 25) : 0));
      temp = Math.min(temp, 125);
      fan.rotation.x += dt * (fanOn ? 20 : 0);
      const base = c === 'bomba' ? 0.03 : 0.12;
      flow.step(dt, (u) => (!open && u > uThermo - 0.02 && u < 0.98) ? 0 : base, (u) => {
        const k = Math.min(1, Math.max(0, (temp - 40) / 70)) * (u > 0.45 && u < 0.85 && open ? 0.45 : 1);
        return col.copy(cold).lerp(hot, k);
      });
      block.material.color.copy(new THREE.Color(0x8a939c).lerp(hot, Math.max(0, (temp - 95) / 30)));
    },
    camera: [0, 2.6, 7], target: [-0.3, 1, 0],
  };
}

export const SCENES = {
  auto: { n: '🚗 Tu auto en 3D: dónde está cada pieza', make: carMapScene },
  rueda: { n: '🛞 Cambiar una rueda, paso a paso', make: wheelScene },
  combustible: { n: '⛽ Gasolina: bomba, filtro e inyectores', make: fuelScene },
  motor: { n: '⚙️ Motor 4 tiempos y correa dentada', make: engineScene },
  arranque: { n: '🔋 Arranque: batería y motor de arranque', make: starterScene },
  enfriamiento: { n: '🌡️ Enfriamiento: termostato y ventilador', make: coolingScene },
};

// Fondo de estudio (degradado) y piso con luz al centro, hechos en un canvas chico.
let _bg = null, _floor = null;
function studioBg() {
  if (_bg) return _bg;
  const c = document.createElement('canvas'); c.width = 2; c.height = 256; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#1a1f24'); g.addColorStop(0.55, '#3a4249'); g.addColorStop(1, '#22282d');
  x.fillStyle = g; x.fillRect(0, 0, 2, 256);
  _bg = new THREE.CanvasTexture(c); _bg.colorSpace = THREE.SRGBColorSpace; return _bg;
}
function floorTex() {
  if (_floor) return _floor;
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
  const g = x.createRadialGradient(256, 256, 20, 256, 256, 256); g.addColorStop(0, '#5a636b'); g.addColorStop(0.45, '#3a4148'); g.addColorStop(1, '#1d2226');
  x.fillStyle = g; x.fillRect(0, 0, 512, 512);
  _floor = new THREE.CanvasTexture(c); _floor.colorSpace = THREE.SRGBColorSpace; return _floor;
}

export function mount(el, opts = {}) {
  const params = new URLSearchParams(opts.embed ? '' : (location.hash.split('?')[1] || ''));
  const initial = opts.scene || params.get('s'), initialHot = opts.hot || params.get('h');
  const embed = !!opts.embed;
  el.innerHTML = embed ? `
    <select id="sc" hidden>${Object.entries(SCENES).map(([k, s]) => `<option value="${k}">${s.n}</option>`).join('')}</select>
    <div class="row" id="cases" style="margin:0 0 .5rem"></div>
    <div id="filters" hidden></div>
    <div class="sim-wrap embed" id="wrap"><div class="hud" id="hud"></div><div class="caption" id="cap"></div><button class="fs-btn" id="fs" aria-label="Pantalla completa">⛶</button></div>
    <div id="info"></div>
    <div hidden><button id="pause"></button><button id="tour"></button><button id="rec"></button><span id="recInfo"></span></div>
    <p class="small muted" style="margin:.4rem 0 0">Arrastra para girar y pellizca para acercar. Modelo aproximado.</p>` : `
    <h1>Simulaciones 3D</h1>
    <p class="small muted">Arrastra para girar y pellizca para acercar. Elige un caso para ver la falla.</p>
    <select id="sc">${Object.entries(SCENES).map(([k, s]) => `<option value="${k}">${s.n}</option>`).join('')}</select>
    <div class="row" id="cases" style="margin:.6rem 0"></div>
    <div class="row" id="filters" style="margin:-.2rem 0 .6rem"></div>
    <div class="sim-wrap" id="wrap"><div class="hud" id="hud"></div><div class="caption" id="cap"></div></div>
    <div id="info"></div>
    <div class="row" style="margin-top:.6rem">
      <button class="btn" id="pause">⏸️ Pausa</button>
      <button class="btn" id="tour">🎞️ Recorrido de todos los casos</button>
      <button class="btn primary" id="rec">🎬 Grabar video</button>
      <span id="recInfo" class="small"></span>
    </div>
    <p class="small muted">“Grabar video” guarda en tu celular un video (.webm) con la animación y el texto, para mostrárselo al mecánico o compartirlo.</p>`;

  const $ = (s) => el.querySelector(s);
  const wrap = $('#wrap');
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  } catch (e) {
    wrap.innerHTML = '<div class="card alert">Tu navegador no pudo iniciar los gráficos 3D (WebGL). Prueba con Chrome actualizado y revisa que la “aceleración por hardware” esté activada.</div>';
    return () => {};
  }
  const mobile = Math.min(window.innerWidth, window.innerHeight) < 700;
  renderer.setPixelRatio(Math.min(mobile ? 1.75 : 2, window.devicePixelRatio));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  wrap.prepend(renderer.domElement);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(45, 1, 0.05, 100);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.maxPolarAngle = Math.PI * 0.52;

  let scene, sim, caseKeys = [], cur = '', paused = false, tour = null, raf = 0, last = performance.now(), t = 0, camGoal = null;

  function build(key, hot) {
    if (scene) scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach((m) => { if (m.map) m.map.dispose(); m.dispose(); }); });
    scene = new THREE.Scene();
    const studio = key === 'auto' || key === 'rueda';
    scene.background = studioBg();
    scene.environment = envTex;
    scene.fog = new THREE.Fog(0x2a3036, 14, 30);
    scene.add(new THREE.HemisphereLight(0xeaf2fa, 0x2a2f34, 0.55));
    // luz principal cálida, relleno frío y contraluz, como en un estudio de fotos
    const d = new THREE.DirectionalLight(0xfff4e6, 2.4); d.position.set(4, 8, 5);
    d.castShadow = true; d.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048);
    Object.assign(d.shadow.camera, { left: -4.5, right: 4.5, top: 4.5, bottom: -4.5, near: 1, far: 22 }); d.shadow.bias = -0.0004; d.shadow.normalBias = 0.02;
    scene.add(d);
    const fill = new THREE.DirectionalLight(0xcfe0ff, 0.7); fill.position.set(-6, 3, -2); scene.add(fill);
    const rim = new THREE.DirectionalLight(0xffffff, 0.9); rim.position.set(-2, 4, -7); scene.add(rim);
    const ground = new THREE.Mesh(new THREE.CircleGeometry(16, 64), new THREE.MeshStandardMaterial({ color: 0xffffff, map: floorTex(), roughness: 0.55, metalness: 0.15, envMapIntensity: 0.6 }));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.9; ground.receiveShadow = true; scene.add(ground);
    if (!studio) { const grid = new THREE.GridHelper(14, 28, 0x3a4652, 0x2a333d); grid.position.y = -0.895; grid.material.transparent = true; grid.material.opacity = 0.25; scene.add(grid); }
    sim = SCENES[key].make(scene);
    // el auto se apoya en el suelo de la escena
    if (key === 'auto') scene.children.forEach((o) => { if (o.isGroup) o.position.y = -0.9; });
    scene.traverse((o) => { if (o.isMesh && !o.material.transparent) { o.castShadow = true; o.receiveShadow = true; } });
    camera.position.set(...sim.camera); controls.target.set(...sim.target); controls.update(); camGoal = null;
    caseKeys = Object.keys(sim.cases);
    $('#cases').innerHTML = caseKeys.map((k) => `<button class="btn small" data-c="${k}">${esc(sim.cases[k].n)}</button>`).join('');
    el.querySelectorAll('[data-c]').forEach((b) => b.onclick = () => { stopTour(); setCase(b.dataset.c); });
    $('#info').innerHTML = '';
    $('#filters').innerHTML = sim.extra && sim.extra.cats
      ? ['todo', ...Object.keys(sim.extra.cats)].map((c) => `<button class="btn small${c === 'todo' ? ' on' : ''}" data-f="${c}">${{ todo: 'Todas', motor: '🟡 Motor', combustible: '🟠 Gasolina', electrico: '🔵 Eléctrico', emergencia: '🟢 Emergencia' }[c]}</button>`).join('')
      : '';
    el.querySelectorAll('[data-f]').forEach((b) => b.onclick = () => { el.querySelectorAll('[data-f]').forEach((x) => x.classList.toggle('on', x === b)); sim.setFilter(b.dataset.f); });
    setCase(caseKeys[0]);
    if (hot && sim.pick) showHot(hot);
  }
  function setCase(k) {
    cur = k; sim.setCase(k);
    el.querySelectorAll('[data-c]').forEach((b) => b.classList.toggle('on', b.dataset.c === k));
    $('#cap').textContent = sim.caption();
  }
  function showHot(id) {
    const h = sim.pick(id); if (!h) return;
    cur = sim.currentCase ? sim.currentCase() : cur;
    el.querySelectorAll('[data-c]').forEach((b) => b.classList.toggle('on', b.dataset.c === cur));
    $('#cap').textContent = sim.caption();
    const p = new THREE.Vector3(...h.p).add(new THREE.Vector3(0, -0.9, 0));
    const v = (sim.view && sim.view(id)) || [1.4, 0.9, h.p[2] >= 0 ? 1.5 : -1.5];
    const pos = p.clone().add(new THREE.Vector3(...v));
    pos.y = Math.max(pos.y, -0.75); // nunca bajo el piso
    camGoal = { target: p, pos };
    $('#info').innerHTML = embed
      ? `<p class="small" style="margin:.5rem 0 0"><b>${esc(h.n)}.</b> ${esc(h.d)} <button class="btn small" id="resetCam">↺ Ver todo el auto</button></p>`
      : `<div class="card"><h3 style="margin-top:0">${esc(h.n)}</h3><p>${esc(h.d)}</p><a class="btn small" href="${h.link[0]}">${esc(h.link[1])}</a> <button class="btn small" id="resetCam">↺ Ver todo el auto</button><p class="small muted">Ubicación aproximada en un modelo genérico; puede variar en tu 2020.</p></div>`;
    $('#resetCam').onclick = () => { if (sim.clearFocus) sim.clearFocus(); camGoal = { target: new THREE.Vector3(...sim.target), pos: new THREE.Vector3(...sim.camera) }; };
  }
  function resize() {
    const w = wrap.clientWidth, h = wrap.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize); ro.observe(wrap);

  // tocar un marcador (sin arrastrar)
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(); let down = null;
  renderer.domElement.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (!down || !sim.pickables) return;
    if (Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8) return;
    const r = renderer.domElement.getBoundingClientRect();
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, camera);
    const hit = ray.intersectObjects(sim.pickables.filter((m) => m.visible), false)[0];
    if (hit) { stopTour(); showHot(hit.object.userData.hot); }
  });

  let hudTick = 0;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!paused) { t += dt; sim.update(dt, t); }
    if (camGoal) {
      controls.target.lerp(camGoal.target, 0.08); camera.position.lerp(camGoal.pos, 0.08);
      if (camera.position.distanceTo(camGoal.pos) < 0.02) camGoal = null;
    }
    controls.update();
    renderer.render(scene, camera);
    if ((hudTick += dt) > 0.2) { hudTick = 0; $('#hud').innerHTML = sim.hud().map(([k, v]) => `<span class="chip"><b>${esc(k)}:</b> ${esc(v)}</span>`).join(''); }
    if (rec) drawRecFrame();
  }

  function stopTour() { if (tour) { clearInterval(tour); tour = null; $('#tour').textContent = '🎞️ Recorrido de todos los casos'; } }
  function startTour(onDone) {
    stopTour(); let i = 0; setCase(caseKeys[0]);
    $('#tour').textContent = '⏹️ Detener recorrido';
    tour = setInterval(() => {
      i++;
      if (i >= caseKeys.length) { stopTour(); if (onDone) onDone(); return; }
      setCase(caseKeys[i]);
    }, sim.tourMs || 9000);
  }

  // ---- Grabación de video: se compone la imagen 3D con el texto en un canvas 2D ----
  let rec = null, rc = null, rx = null, chunks = [];
  function wrapText(ctx, text, maxW) {
    const words = text.split(' '), lines = []; let line = '';
    for (const w of words) { const test = line ? line + ' ' + w : w; if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test; }
    if (line) lines.push(line); return lines;
  }
  function drawRecFrame() {
    const src = renderer.domElement; rc.width = src.width; rc.height = src.height;
    rx.drawImage(src, 0, 0);
    const s = rc.width / 720;
    rx.font = `600 ${Math.round(18 * s)}px system-ui,sans-serif`;
    const hud = sim.hud().map(([k, v]) => `${k}: ${v}`).join('   ·   ');
    rx.fillStyle = 'rgba(0,0,0,.6)'; rx.fillRect(0, 0, rc.width, 34 * s);
    rx.fillStyle = '#fff'; rx.fillText(`${sim.cases[cur] ? sim.cases[cur].n : ''} — ${hud}`, 12 * s, 23 * s);
    rx.font = `${Math.round(17 * s)}px system-ui,sans-serif`;
    const lines = wrapText(rx, sim.caption(), rc.width - 24 * s);
    const h = (lines.length * 22 + 14) * s;
    rx.fillStyle = 'rgba(0,0,0,.7)'; rx.fillRect(0, rc.height - h, rc.width, h);
    rx.fillStyle = '#fff'; lines.forEach((l, i) => rx.fillText(l, 12 * s, rc.height - h + (22 * i + 24) * s));
    rx.fillStyle = 'rgba(255,255,255,.6)'; rx.font = `${Math.round(13 * s)}px system-ui,sans-serif`;
    rx.fillText('Simulación ilustrativa · Mi Uno Way 1.4 Evo', rc.width - 300 * s, 52 * s);
  }
  function startRec() {
    if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) { $('#recInfo').textContent = 'Tu navegador no permite grabar video aquí.'; return; }
    rc = document.createElement('canvas'); rx = rc.getContext('2d'); drawRecFrame();
    const stream = rc.captureStream(30);
    const type = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm', 'video/mp4'].find((m) => MediaRecorder.isTypeSupported(m)) || '';
    chunks = [];
    const name = $('#sc').value;
    rec = new MediaRecorder(stream, type ? { mimeType: type, videoBitsPerSecond: 4e6 } : undefined);
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    rec.onstop = () => {
      const blob = new Blob(chunks, { type: rec.mimeType || 'video/webm' });
      const ext = (rec.mimeType || '').includes('mp4') ? 'mp4' : 'webm';
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `uno-simulacion-${name}.${ext}`; a.click();
      rec = null; $('#rec').textContent = '🎬 Grabar video'; $('#recInfo').textContent = 'Video guardado en Descargas.';
    };
    rec.start(500);
    $('#rec').textContent = '⏹️ Terminar video'; $('#recInfo').innerHTML = '<span class="rec-dot"></span> Grabando el recorrido de todos los casos…';
    startTour(() => rec && rec.stop());
  }
  $('#rec').onclick = () => (rec ? (stopTour(), rec.stop()) : startRec());
  $('#tour').onclick = () => (tour ? stopTour() : startTour());
  $('#pause').onclick = () => { paused = !paused; $('#pause').textContent = paused ? '▶️ Seguir' : '⏸️ Pausa'; };
  $('#sc').onchange = () => { stopTour(); build($('#sc').value); };

  const fsBtn = $('#fs');
  if (fsBtn) fsBtn.onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else if (wrap.requestFullscreen) wrap.requestFullscreen().catch(() => {}); };
  if (initial && SCENES[initial]) $('#sc').value = initial;
  build($('#sc').value, initialHot); resize(); raf = requestAnimationFrame(frame);

  return () => {
    cancelAnimationFrame(raf); stopTour(); ro.disconnect();
    if (rec && rec.state !== 'inactive') rec.stop();
    controls.dispose(); envTex.dispose(); pmrem.dispose(); renderer.dispose();
  };
}
