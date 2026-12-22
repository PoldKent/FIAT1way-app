// Utilidades compartidas por las escenas 3D (formas y materiales propios).
import * as THREE from './vendor/three.module.min.js';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';

export const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.3, ...o });
export const glass = (color, opacity = 0.25) => new THREE.MeshStandardMaterial({ color, transparent: true, opacity, roughness: 0.1, metalness: 0, depthWrite: false });
export const steel = () => mat(0xb8c0c8, { metalness: 0.9, roughness: 0.28 });
export const alu = () => mat(0xd4d8dc, { metalness: 0.85, roughness: 0.35 });
export const rubber = () => mat(0x161616, { metalness: 0, roughness: 0.9 });
export const plastic = (c = 0x1e2226) => mat(c, { metalness: 0.05, roughness: 0.6 });
export const OLIVE = 0x5d6b3c;

// ---- texturas procedurales pequeñas (se crean una vez y se reutilizan) ----
const TEX = {};
function canvasTex(key, size, draw, repeat = 1) {
  if (TEX[key]) return TEX[key];
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas'); c.width = c.height = size;
  const x = c.getContext('2d'); if (!x || !x.createImageData) return null;
  draw(x, size);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat);
  TEX[key] = t; return t;
}
// microgranulado metálico de la pintura (mapa de normales con ruido fino)
const flakeTex = () => canvasTex('flake', 128, (x, n) => { const d = x.createImageData(n, n); for (let i = 0; i < n * n; i++) { d.data[i * 4] = 128 + (Math.random() - 0.5) * 60; d.data[i * 4 + 1] = 128 + (Math.random() - 0.5) * 60; d.data[i * 4 + 2] = 255; d.data[i * 4 + 3] = 255; } x.putImageData(d, 0, 0); }, 12);
// plástico texturizado de paragolpes y guardabarros
const grainTex = () => canvasTex('grain', 128, (x, n) => { const d = x.createImageData(n, n); for (let i = 0; i < n * n; i++) { const v = 110 + Math.random() * 70; d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v; d.data[i * 4 + 3] = 255; } x.putImageData(d, 0, 0); }, 6);
// tacos del neumático sobre el toroide (u: vuelta, v: ancho)
const treadTex = () => canvasTex('tread', 256, (x, n) => { x.fillStyle = '#777'; x.fillRect(0, 0, n, n); x.fillStyle = '#111'; for (let i = 0; i < 40; i++) { const u = i / 40 * n; x.fillRect(u, n * 0.32, n / 80, n * 0.36); x.fillRect(u + n / 160, n * 0.42, n / 55, n * 0.06); } for (let i = 0; i < 6; i++) x.fillRect(0, n * (0.36 + i * 0.05), n, 2); });
// tela de asientos en dos tonos con ondas
const fabricTex = () => canvasTex('fabric', 256, (x, n) => { x.fillStyle = '#4a4e53'; x.fillRect(0, 0, n, n); x.strokeStyle = '#8f949a'; x.lineWidth = 10; for (let k = 0; k < 4; k++) { x.beginPath(); for (let y = 0; y <= n; y += 8) { const xx = n * 0.25 + k * n * 0.18 + Math.sin(y / n * Math.PI * 2 + k) * 14; y ? x.lineTo(xx, y) : x.moveTo(xx, y); } x.stroke(); } const d = x.getImageData(0, 0, n, n); for (let i = 0; i < n * n; i++) { const r = (Math.random() - 0.5) * 18; d.data[i * 4] += r; d.data[i * 4 + 1] += r; d.data[i * 4 + 2] += r; } x.putImageData(d, 0, 0); }, 1);
// sombra de contacto bajo el auto (degradado radial)
export const contactShadowTex = () => canvasTex('cshadow', 256, (x, n) => { const g = x.createRadialGradient(n / 2, n / 2, n * 0.05, n / 2, n / 2, n / 2); g.addColorStop(0, 'rgba(0,0,0,0.85)'); g.addColorStop(0.55, 'rgba(0,0,0,0.45)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, n, n); });

export const paint = (c = OLIVE) => {
  const m = new THREE.MeshPhysicalMaterial({ color: c, metalness: 0.55, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.035, envMapIntensity: 1.25 });
  const f = flakeTex(); if (f) { m.normalMap = f; m.normalScale = new THREE.Vector2(0.12, 0.12); }
  return m;
};
export const texturedPlastic = (c = 0x1f2225) => { const m = mat(c, { metalness: 0.02, roughness: 0.78 }); const g = grainTex(); if (g) { m.bumpMap = g; m.bumpScale = 0.6; } return m; };
export const fabric = () => { const m = mat(0xffffff, { metalness: 0, roughness: 0.95 }); const f = fabricTex(); if (f) m.map = f; else m.color.set(0x4a4e53); return m; };

export function rbox(w, h, d, r, material) {
  return new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2)), material);
}

export function label(text, { size = 48, color = '#fff', bg = 'rgba(0,0,0,.65)', scale = 0.32 } = {}) {
  const c = document.createElement('canvas'), x = c.getContext('2d');
  x.font = `600 ${size}px system-ui, sans-serif`;
  const w = Math.ceil(x.measureText(text).width) + size, h = size * 1.6;
  c.width = w; c.height = h;
  x.font = `600 ${size}px system-ui, sans-serif`;
  x.fillStyle = bg; x.beginPath(); x.roundRect(0, 0, w, h, h / 3); x.fill();
  x.fillStyle = color; x.textBaseline = 'middle'; x.fillText(text, size / 2, h / 2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true }));
  s.scale.set(w / h * scale, scale, 1); s.renderOrder = 10;
  return s;
}

// Marcador numerado que se puede tocar.
export function marker(n, color = '#e8483f') {
  const c = document.createElement('canvas'), x = c.getContext('2d');
  c.width = c.height = 96;
  x.fillStyle = color; x.beginPath(); x.arc(48, 48, 40, 0, Math.PI * 2); x.fill();
  x.lineWidth = 7; x.strokeStyle = '#fff'; x.stroke();
  x.fillStyle = '#fff'; x.font = '700 44px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(n), 48, 51);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true }));
  s.scale.set(0.16, 0.16, 1); s.renderOrder = 20;
  return s;
}

// Partículas que viajan por una curva.
export function flowParticles(curve, n, radius, color) {
  const m = new THREE.InstancedMesh(new THREE.SphereGeometry(radius, 8, 6), mat(color, { emissive: color, emissiveIntensity: 0.35 }), n);
  const u = Float32Array.from({ length: n }, (_, i) => i / n);
  const tmp = new THREE.Object3D();
  return {
    mesh: m, u,
    step(dt, speedAt, colorAt) {
      for (let i = 0; i < n; i++) {
        u[i] = (u[i] + dt * speedAt(u[i], i)) % 1;
        tmp.position.copy(curve.getPointAt(u[i]));
        tmp.scale.setScalar(1); tmp.updateMatrix(); m.setMatrixAt(i, tmp.matrix);
        if (colorAt) m.setColorAt(i, colorAt(u[i], i));
      }
      m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
    },
  };
}

// Rueda con neumático todo terreno, llanta de aleación de 5 rayos dobles y 4 tornillos.
export function wheel({ r = 0.29, w = 0.18, bolts = 4 } = {}) {
  const g = new THREE.Group();
  const tireMat = mat(0x1b1b1c, { metalness: 0, roughness: 0.88 }); const tt = treadTex(); if (tt) { tireMat.bumpMap = tt; tireMat.bumpScale = 1.2; }
  const tire = new THREE.Mesh(new THREE.TorusGeometry(r - 0.065, 0.07, 18, 64), tireMat);
  tire.scale.z = w / 0.14;
  g.add(tire);
  // tacos del neumático (relieve todo terreno)
  const lugGeo = new THREE.BoxGeometry(0.03, 0.022, w * 0.9);
  const lugs = new THREE.InstancedMesh(lugGeo, rubber(), 36);
  const tmp = new THREE.Object3D();
  for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2; tmp.position.set(Math.cos(a) * (r - 0.002), Math.sin(a) * (r - 0.002), (i % 2 ? 0.012 : -0.012)); tmp.rotation.set(0, 0, a); tmp.updateMatrix(); lugs.setMatrixAt(i, tmp.matrix); }
  g.add(lugs);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(r - 0.1, r - 0.1, w * 0.8, 40, 1, true).rotateX(Math.PI / 2), mat(0x8d949b, { metalness: 0.8, roughness: 0.4, side: THREE.DoubleSide }));
  g.add(barrel);
  const back = new THREE.Mesh(new THREE.CircleGeometry(r - 0.1, 32), mat(0x1a1c1f, { roughness: 0.8 })); back.position.z = -w * 0.1; g.add(back);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.018, 32).rotateX(Math.PI / 2), mat(0x8a8f94, { metalness: 0.85, roughness: 0.45 })); disc.position.z = w * 0.12; g.add(disc);
  const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.1, 0.05), mat(0x2b2d30, { roughness: 0.6 })); caliper.position.set(0.11, 0.04, w * 0.14); caliper.rotation.z = 0.4; g.add(caliper);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(r - 0.1, 0.012, 8, 40), alu()); lip.position.z = w * 0.4; g.add(lip);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.04, 20).rotateX(Math.PI / 2), alu()); hub.position.z = w * 0.4; g.add(hub);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.01, 20).rotateX(Math.PI / 2), mat(0x2a2d31)); cap.position.z = w * 0.43; g.add(cap);
  for (let i = 0; i < 5; i++) for (const off of [-0.11, 0.11]) {
    const a = i / 5 * Math.PI * 2 + off;
    const len = r - 0.15;
    const sp = new THREE.Mesh(new THREE.BoxGeometry(0.026, len, 0.022), alu());
    sp.position.set(Math.cos(a) * (0.05 + len / 2), Math.sin(a) * (0.05 + len / 2), w * 0.4);
    sp.rotation.z = a - Math.PI / 2; g.add(sp);
  }
  const boltMeshes = [];
  for (let i = 0; i < bolts; i++) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.045, 6).rotateX(Math.PI / 2), steel());
    const a = i / bolts * Math.PI * 2 + Math.PI / 4;
    b.position.set(Math.cos(a) * 0.075, Math.sin(a) * 0.075, w * 0.45);
    b.userData.base = b.position.clone(); g.add(b); boltMeshes.push(b);
  }
  g.userData.bolts = boltMeshes;
  return g;
}

// Carrocería propia con las proporciones de un hatchback aventurero pequeño (sin logos ni emblemas).
// El frente mira a +X; Z positivo es el lado del pasajero; el suelo está en y = 0.
export function buildCar({ color = OLIVE } = {}) {
  const car = new THREE.Group();
  const L = 3.82, W = 1.64, AX = 1.18, AR = 0.4;
  const bodyMat = paint(color);
  const blackMat = texturedPlastic(0x1f2225);
  const trim = mat(0x2a2d31, { metalness: 0.1, roughness: 0.75 });
  const chrome = mat(0xd9dee3, { metalness: 0.95, roughness: 0.18 });
  const shell = [bodyMat, blackMat, trim];
  const add = (m, x, y, z) => { m.position.set(x, y, z); car.add(m); return m; };

  // ---- carrocería baja: perfil lateral con los pasos de rueda recortados
  const prof = new THREE.Shape();
  prof.moveTo(-1.9, 0.34);
  prof.lineTo(-AX - AR, 0.34);
  prof.absarc(-AX, 0.31, AR, Math.PI, 0, true);
  prof.lineTo(AX - AR, 0.34);
  prof.absarc(AX, 0.31, AR, Math.PI, 0, true);
  prof.lineTo(1.89, 0.34); prof.lineTo(1.935, 0.5);
  prof.quadraticCurveTo(1.965, 0.8, 1.9, 0.96);      // nariz redondeada
  prof.quadraticCurveTo(1.84, 1.045, 1.62, 1.07);    // borde del capó
  prof.quadraticCurveTo(1.25, 1.1, 1.0, 1.1);        // capó hacia el parabrisas
  prof.lineTo(-1.6, 1.1);
  prof.quadraticCurveTo(-1.83, 1.1, -1.875, 0.98);   // cola alta y redondeada
  prof.quadraticCurveTo(-1.925, 0.8, -1.905, 0.6);
  prof.closePath();
  const depth = W - 0.14;
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(prof, { depth, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.03, bevelSegments: 8, steps: 1, curveSegments: 28 }), bodyMat);
  body.position.z = -depth / 2; body.castShadow = true; car.add(body);
  // pasos de rueda interiores (negros) para que no se vea a través del auto
  [AX, -AX].forEach((x) => { const well = new THREE.Mesh(new THREE.CylinderGeometry(AR - 0.006, AR - 0.006, W - 0.02, 28, 1, true, Math.PI / 2, Math.PI).rotateX(Math.PI / 2), mat(0x0c0d0e, { side: THREE.DoubleSide, roughness: 1 })); add(well, x, 0.31, 0); });

  // ---- cabina de vidrio: parabrisas inclinado, techo largo y vidrio trasero casi vertical
  const cab = new THREE.Shape();
  cab.moveTo(1.04, 1.08); cab.quadraticCurveTo(0.58, 1.34, 0.2, 1.5); cab.lineTo(-1.64, 1.51); cab.quadraticCurveTo(-1.79, 1.51, -1.805, 1.42); cab.lineTo(-1.84, 1.08); cab.closePath();
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x0c1318, metalness: 0, roughness: 0.02, transparent: true, opacity: 0.62, clearcoat: 1, clearcoatRoughness: 0, envMapIntensity: 2.2 });
  const cabin = new THREE.Mesh(new THREE.ExtrudeGeometry(cab, { depth: W - 0.32, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 5, curveSegments: 16 }), glassMat);
  cabin.position.z = -(W - 0.32) / 2; car.add(cabin);
  const roof = add(rbox(1.9, 0.05, W - 0.24, 0.025, bodyMat), -0.74, 1.54, 0);
  const spoiler = add(rbox(0.16, 0.04, W - 0.34, 0.02, blackMat), -1.73, 1.52, 0); spoiler.rotation.z = -0.15;
  const stop3 = add(rbox(0.02, 0.025, 0.36, 0.01, mat(0x8a0a06, { emissive: 0x6a0503, emissiveIntensity: 0.5 })), -1.835, 1.47, 0);
  // barras de techo negras con sus patas
  const rails = [-1, 1].map((s) => {
    const z = s * (W / 2 - 0.16);
    const r = add(rbox(1.7, 0.035, 0.05, 0.015, blackMat), -0.75, 1.62, z);
    [-1.55, 0.05].forEach((x) => add(rbox(0.12, 0.07, 0.06, 0.02, blackMat), x, 1.59, z));
    return r;
  });
  const antenna = add(new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.006, 0.45, 6), blackMat), 0.0, 1.75, 0); antenna.rotation.z = 0.55;

  // ---- pilares y marcos: A del color del auto, B negro, C ancho del color del auto
  const pillar = (a, b, s, wdt, m) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
    const p = new THREE.Mesh(new THREE.BoxGeometry(wdt, len, 0.03), m);
    p.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, s * (W / 2 - 0.1)); p.rotation.z = Math.atan2(-dx, dy); car.add(p);
  };
  [-1, 1].forEach((s) => {
    pillar([1.04, 1.08], [0.2, 1.5], s, 0.07, bodyMat);
    pillar([-0.37, 1.1], [-0.37, 1.5], s, 0.1, blackMat);
    pillar([0.55, 1.1], [0.55, 1.42], s, 0.03, blackMat); // marco del vidrio delantero
    // pilar C: placa trapezoidal del color del auto
    const c = new THREE.Shape(); c.moveTo(-1.36, 1.1); c.lineTo(-1.36, 1.5); c.lineTo(-1.7, 1.5); c.lineTo(-1.74, 1.1); c.closePath();
    const cm = new THREE.Mesh(new THREE.ExtrudeGeometry(c, { depth: 0.02, bevelEnabled: false }), bodyMat);
    cm.position.z = s * (W / 2 - 0.1) - 0.01; car.add(cm);
    // marco negro de las ventanas
    add(rbox(1.56, 0.025, 0.02, 0.01, blackMat), -0.6, 1.1, s * (W / 2 - 0.1));
  });

  // ---- frente: faros grandes, parrilla fina, nariz alta y paragolpes negro con neblineros
  [-1, 1].forEach((s) => {
    const hl = add(rbox(0.3, 0.16, 0.3, 0.05, chrome), 1.82, 0.92, s * 0.6);
    hl.rotation.y = s * 0.45; hl.rotation.z = -0.25;
    const lensMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0, transparent: true, opacity: 0.25, clearcoat: 1, envMapIntensity: 2 });
    const hlLens = add(rbox(0.32, 0.17, 0.32, 0.06, lensMat), 1.825, 0.92, s * 0.6); hlLens.rotation.copy(hl.rotation); hlLens.castShadow = false;
    const lens = add(new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 10), mat(0xfff8e0, { emissive: 0xfff2c0, emissiveIntensity: 0.7 })), 1.915, 0.92, s * 0.55);
    lens.scale.set(0.5, 1, 1);
    const fogPod = add(rbox(0.06, 0.16, 0.26, 0.04, blackMat), 1.98, 0.5, s * 0.58);
    const fog = add(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.03, 18).rotateZ(Math.PI / 2), mat(0xfffbe6, { emissive: 0xfff0b0, emissiveIntensity: 0.35 })), 2.02, 0.5, s * 0.63);
    void fogPod; void fog; void lens;
  });
  add(rbox(0.03, 0.025, 0.66, 0.01, chrome), 1.87, 1.0, 0);          // barra cromada
  add(rbox(0.03, 0.06, 0.62, 0.01, mat(0x0c0e10)), 1.91, 0.95, 0);    // parrilla superior
  [-0.22, 0, 0.22].forEach((z) => add(rbox(0.02, 0.06, 0.18, 0.01, mat(0x0c0e10)), 1.965, 0.72, z)); // tomas de aire
  add(rbox(0.12, 0.3, W - 0.06, 0.06, blackMat), 1.95, 0.48, 0);    // paragolpes inferior negro
  add(rbox(0.01, 0.1, 0.34, 0.01, mat(0xe6e9ec, { roughness: 0.5 })), 2.015, 0.56, 0); // patente lisa (sin texto)
  add(rbox(0.02, 0.06, 0.7, 0.01, mat(0x0c0e10)), 2.015, 0.42, 0);  // rejilla inferior
  add(rbox(0.06, 0.05, 0.9, 0.02, mat(0xa9b0b7, { metalness: 0.7, roughness: 0.35 })), 1.99, 0.33, 0); // cubrecárter plateado

  // ---- atrás: vidrio grande, faros altos verticales, paragolpes negro con reflectores
  [-1, 1].forEach((s) => {
    const tl = add(rbox(0.1, 0.4, 0.13, 0.04, mat(0xc0201a, { emissive: 0x8a0a05, emissiveIntensity: 0.55, roughness: 0.15 })), -1.83, 1.27, s * (W / 2 - 0.12));
    const tlc = add(rbox(0.105, 0.12, 0.135, 0.03, mat(0xe8e8e8, { roughness: 0.1, metalness: 0.4 })), -1.83, 1.14, s * (W / 2 - 0.12));
    const refl = add(rbox(0.01, 0.04, 0.12, 0.01, mat(0xa00d08, { emissive: 0x500404 })), -2.015, 0.47, s * 0.6);
    void tl; void tlc; void refl;
  });
  add(rbox(0.12, 0.3, W - 0.06, 0.06, blackMat), -1.95, 0.48, 0);
  add(rbox(0.01, 0.12, 0.36, 0.01, mat(0xb9bfc5, { metalness: 0.6, roughness: 0.3 })), -2.015, 0.55, 0);
  add(rbox(0.06, 0.04, 0.8, 0.02, mat(0xa9b0b7, { metalness: 0.7, roughness: 0.35 })), -1.99, 0.35, 0);
  const wiper = add(rbox(0.015, 0.015, 0.4, 0.005, blackMat), -1.885, 1.15, 0.05); wiper.rotation.x = 0.4;

  // ---- costados: guardabarros negros anchos, molduras de puerta, zócalo, manijas, espejos y juntas
  const archShape = new THREE.Shape();
  archShape.absarc(0, 0, AR + 0.1, 0, Math.PI, false);
  archShape.lineTo(-AR - 0.01, 0); archShape.absarc(0, 0, AR + 0.01, Math.PI, 0, true); archShape.closePath();
  const archGeo = new THREE.ExtrudeGeometry(archShape, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2, curveSegments: 24 });
  [-1, 1].forEach((s) => {
    const zs = s * (W / 2 - 0.02);
    [AX, -AX].forEach((x) => { const a = new THREE.Mesh(archGeo, blackMat); a.position.set(x, 0.31, zs - 0.025); car.add(a); });
    add(rbox(2.6 - 2 * AR - 0.12, 0.1, 0.06, 0.02, blackMat), 0, 0.39, zs);              // zócalo negro
    add(rbox(1.45, 0.17, 0.05, 0.04, blackMat), -0.12, 0.56, zs + s * 0.01);             // moldura de puertas
    add(rbox(1.3, 0.012, 0.02, 0.004, trim), -0.12, 0.57, zs + s * 0.04);                  // línea en la moldura
    [0.22, -0.98].forEach((x) => add(rbox(0.16, 0.035, 0.03, 0.012, trim), x, 0.93, s * (W / 2 + 0.02))); // manijas
    [0.86, -0.37, -1.32].forEach((x) => add(rbox(0.008, 0.72, 0.01, 0.003, mat(0x0d0f10)), x, 0.75, s * (W / 2 + 0.005))); // juntas de puertas
    const mb = add(rbox(0.12, 0.07, 0.08, 0.02, blackMat), 0.6, 1.13, s * (W / 2 + 0.02));
    const mc = add(rbox(0.13, 0.12, 0.17, 0.05, bodyMat), 0.6, 1.17, s * (W / 2 + 0.12));
    void mb; void mc;
    const lid = s > 0 ? add(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.01, 20).rotateX(Math.PI / 2), bodyMat), -1.5, 0.9, W / 2 + 0.005) : null; // tapa de gasolina
    void lid;
  });

  // ---- interior que se ve por los vidrios (tablero, volante a la izquierda, asientos en dos tonos)
  const interior = new THREE.Group(); car.add(interior);
  const darkP = mat(0x26292d, { roughness: 0.85, metalness: 0 });
  const seatDark = fabric();
  const seatLight = mat(0x8c9095, { roughness: 0.95, metalness: 0 });
  const iadd = (m, x, y, z) => { m.position.set(x, y, z); interior.add(m); return m; };
  iadd(rbox(0.38, 0.22, W - 0.3, 0.06, darkP), 0.8, 1.04, 0);                       // tablero
  iadd(rbox(0.06, 0.2, 0.34, 0.03, mat(0x0b0c0d, { metalness: 0.5, roughness: 0.15 })), 0.61, 1.05, 0); // consola central brillante
  iadd(rbox(0.01, 0.07, 0.13, 0.01, mat(0x2b4d6b, { emissive: 0x2b6fa8, emissiveIntensity: 0.5 })), 0.575, 1.08, 0); // pantalla
  [-1, 1].forEach((s) => iadd(new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 8, 20).rotateY(Math.PI / 2), chrome), 0.6, 1.07, s * 0.6)); // salidas de aire redondas
  iadd(rbox(0.12, 0.1, 0.22, 0.03, darkP), 0.72, 1.13, -0.37);                        // visera del tablero
  const sw = new THREE.Group();
  sw.add(new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.022, 10, 32), mat(0x1b1d20, { roughness: 0.7 })));
  sw.add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 20).rotateX(Math.PI / 2), mat(0x1b1d20)));
  [0, Math.PI, -Math.PI / 2].forEach((a, i) => { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.03, 0.02), i === 2 ? alu() : mat(0x1b1d20)); sp.position.set(Math.cos(a) * 0.1, Math.sin(a) * 0.1, 0); sp.rotation.z = a; sw.add(sp); });
  sw.rotation.y = Math.PI / 2; sw.rotation.x = 0; sw.rotateX(-0.45);
  iadd(sw, 0.5, 1.04, -0.37);
  iadd(rbox(0.05, 0.12, 0.05, 0.02, mat(0x1b1d20)), 0.32, 0.66, 0.0);                   // palanca
  iadd(new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), mat(0x1b1d20)), 0.32, 0.74, 0.0);
  const seat = (x, z, wdt) => {
    iadd(rbox(0.48, 0.12, wdt, 0.05, seatDark), x, 0.58, z);                          // cojín
    const back = iadd(rbox(0.12, 0.55, wdt, 0.05, seatDark), x - 0.24, 0.9, z); back.rotation.z = 0.18;
    const panel = iadd(rbox(0.02, 0.36, wdt * 0.6, 0.02, seatLight), x - 0.17, 0.92, z); panel.rotation.z = 0.18;
    void panel;
  };
  seat(0.08, -0.36, 0.48); seat(0.08, 0.36, 0.48); seat(-0.9, 0, 1.28);
  [[-0.24, -0.36], [-0.24, 0.36], [-1.22, -0.45], [-1.22, 0], [-1.22, 0.45]].forEach(([x, z]) => iadd(rbox(0.1, 0.16, 0.24, 0.05, seatDark), x, 1.27, z)); // apoyacabezas

  // ---- ruedas
  const wheels = [];
  [[AX, 1], [AX, -1], [-AX, 1], [-AX, -1]].forEach(([x, s]) => {
    const wh = wheel(); wh.position.set(x, 0.29, s * (W / 2 - 0.08)); if (s < 0) wh.rotation.y = Math.PI; car.add(wh); wheels.push(wh);
  });
  const cst = contactShadowTex();
  if (cst) { const sh = new THREE.Mesh(new THREE.PlaneGeometry(L + 0.9, W + 0.7), new THREE.MeshBasicMaterial({ map: cst, transparent: true, depthWrite: false, opacity: 0.9 })); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.004; sh.renderOrder = -1; car.add(sh); }
  car.traverse((o) => { if (o.isMesh && !(o.material && o.material.transparent)) { o.castShadow = true; } });
  car.userData = { body, cabin, roof, bodyMat, glassMat, wheels, rails, W, L, shell, interior };
  return car;
}

// Gato de tijera genérico. setHeight(h) abre las tijeras.
export function scissorJack() {
  const g = new THREE.Group();
  const base = rbox(0.28, 0.03, 0.1, 0.01, mat(0x2b5fa8)); base.position.y = 0.015; g.add(base);
  const top = rbox(0.12, 0.03, 0.08, 0.01, mat(0x2b5fa8)); g.add(top);
  const arms = [0, 1, 2, 3].map(() => { const a = rbox(0.16, 0.022, 0.06, 0.008, mat(0x3b74c4)); g.add(a); return a; });
  const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.36, 8).rotateZ(Math.PI / 2), steel()); g.add(screw);
  g.userData.setHeight = (h) => {
    const armL = 0.16, half = Math.max(0.02, (h - 0.06) / 2);
    const ang = Math.asin(Math.min(0.98, half / armL)), dx = Math.cos(ang) * armL;
    const midY = 0.03 + half;
    top.position.y = 0.045 + 2 * half;
    const pos = [[-dx / 2, 0.03 + half / 2, ang], [dx / 2, 0.03 + half / 2, -ang], [-dx / 2, midY + half / 2, -ang], [dx / 2, midY + half / 2, ang]];
    arms.forEach((a, i) => { a.position.set(pos[i][0], pos[i][1], 0); a.rotation.z = pos[i][2]; });
    screw.position.y = midY; screw.scale.x = Math.max(0.5, dx * 2 / 0.36 + 0.3);
  };
  g.userData.setHeight(0.14);
  return g;
}
