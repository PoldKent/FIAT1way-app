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
export const paint = (c = OLIVE) => new THREE.MeshPhysicalMaterial({ color: c, metalness: 0.4, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.08 });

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

// Rueda con neumático, llanta y tornillos.
export function wheel({ r = 0.29, w = 0.18, bolts = 4 } = {}) {
  const g = new THREE.Group();
  const tire = new THREE.Mesh(new THREE.TorusGeometry(r - 0.06, 0.07, 14, 40), rubber());
  tire.scale.z = w / 0.14;
  g.add(tire);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(r - 0.1, r - 0.1, w * 0.8, 32).rotateX(Math.PI / 2), alu());
  g.add(rim);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, w * 0.9, 16).rotateX(Math.PI / 2), steel());
  g.add(hub);
  for (let i = 0; i < 6; i++) {
    const sp = new THREE.Mesh(new THREE.BoxGeometry(0.035, r - 0.12, 0.02), alu());
    sp.position.set(Math.cos(i / 6 * Math.PI * 2) * (r - 0.16) / 2, Math.sin(i / 6 * Math.PI * 2) * (r - 0.16) / 2, w * 0.42);
    sp.rotation.z = i / 6 * Math.PI * 2 - Math.PI / 2; g.add(sp);
  }
  const boltMeshes = [];
  for (let i = 0; i < bolts; i++) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.05, 6).rotateX(Math.PI / 2), steel());
    const a = i / bolts * Math.PI * 2 + Math.PI / 4;
    b.position.set(Math.cos(a) * 0.075, Math.sin(a) * 0.075, w * 0.45);
    b.userData.base = b.position.clone(); g.add(b); boltMeshes.push(b);
  }
  g.userData.bolts = boltMeshes;
  return g;
}

// Carrocería genérica de un hatchback pequeño (dibujo propio, sin logos).
// El frente mira a +X; Z positivo es el lado del pasajero.
export function buildCar({ color = OLIVE } = {}) {
  const car = new THREE.Group();
  const L = 3.8, W = 1.62;
  const lower = new THREE.Shape();
  const P = [[-1.9, 0.28], [-1.93, 0.62], [-1.88, 0.94], [-1.6, 1.0], [1.3, 0.99], [1.8, 0.9], [1.93, 0.72], [1.94, 0.36], [1.85, 0.26]];
  lower.moveTo(...P[0]); P.slice(1).forEach((p) => lower.lineTo(...p)); lower.closePath();
  const ext = { depth: W - 0.12, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 4, steps: 1 };
  const bodyMat = paint(color);
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(lower, ext), bodyMat);
  body.position.z = -(W - 0.12) / 2; car.add(body);
  // cabina (vidrios) y techo
  const cab = new THREE.Shape();
  [[-1.74, 0.99], [-1.66, 1.47], [-1.52, 1.53], [0.2, 1.53], [1.05, 1.0]].forEach((p, i) => (i ? cab.lineTo(...p) : cab.moveTo(...p))); cab.closePath();
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x1a2630, metalness: 0.2, roughness: 0.05, transparent: true, opacity: 0.75, clearcoat: 1 });
  const cabin = new THREE.Mesh(new THREE.ExtrudeGeometry(cab, { depth: W - 0.3, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 3 }), glassMat);
  cabin.position.z = -(W - 0.3) / 2; car.add(cabin);
  const roof = rbox(1.78, 0.05, W - 0.22, 0.02, bodyMat); roof.position.set(-0.66, 1.56, 0); car.add(roof);
  const rails = [-1, 1].map((s) => { const r = rbox(1.6, 0.04, 0.05, 0.015, plastic(0x2a2e33)); r.position.set(-0.68, 1.62, s * (W / 2 - 0.18)); car.add(r); [-1.4, 0.05].forEach((x) => { const f = rbox(0.06, 0.05, 0.05, 0.01, plastic(0x2a2e33)); f.position.set(x, 1.6, s * (W / 2 - 0.18)); car.add(f); }); return r; });
  // pilares
  const pillar = (a, b, s, wdt) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
    const p = new THREE.Mesh(new THREE.BoxGeometry(wdt, len, 0.04), bodyMat);
    p.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, s * (W / 2 - 0.13)); p.rotation.z = Math.atan2(-dx, dy); car.add(p);
  };
  [-1, 1].forEach((s) => { pillar([1.05, 1.0], [0.2, 1.53], s, 0.07); pillar([-0.45, 0.99], [-0.45, 1.53], s, 0.08); pillar([-1.74, 0.99], [-1.64, 1.5], s, 0.14); });
  // paragolpes, luces, manijas, espejos, protecciones plásticas (estilo aventura)
  const bumperF = rbox(0.18, 0.26, W + 0.04, 0.06, plastic()); bumperF.position.set(1.88, 0.4, 0); car.add(bumperF);
  const bumperR = rbox(0.16, 0.26, W + 0.04, 0.06, plastic()); bumperR.position.set(-1.92, 0.4, 0); car.add(bumperR);
  [-1, 1].forEach((s) => {
    const hl = rbox(0.06, 0.12, 0.34, 0.03, mat(0xfff6d8, { emissive: 0xfff2c0, emissiveIntensity: 0.6, metalness: 0.1 })); hl.position.set(1.9, 0.74, s * 0.52); car.add(hl);
    const tl = rbox(0.05, 0.22, 0.14, 0.02, mat(0xb3120c, { emissive: 0x9a0a05, emissiveIntensity: 0.6 })); tl.position.set(-1.93, 0.8, s * 0.7); car.add(tl);
    const mir = rbox(0.12, 0.09, 0.14, 0.03, plastic(0x1d2024)); mir.position.set(0.95, 1.07, s * (W / 2 + 0.05)); car.add(mir);
    const sill = rbox(2.3, 0.1, 0.04, 0.02, plastic()); sill.position.set(-0.05, 0.3, s * (W / 2 + 0.01)); car.add(sill);
    [-0.25, -1.1].forEach((x) => { const h = rbox(0.14, 0.03, 0.03, 0.01, plastic(0x333333)); h.position.set(x, 0.92, s * (W / 2 + 0.02)); car.add(h); });
    [1.18, -1.18].forEach((x) => { const arch = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.035, 8, 24, Math.PI), plastic()); arch.position.set(x, 0.3, s * (W / 2 + 0.005)); car.add(arch); });
  });
  const grille = rbox(0.03, 0.1, 0.6, 0.02, plastic(0x0d0f11)); grille.position.set(1.93, 0.62, 0); car.add(grille);
  [-1, 1].forEach((s) => { const fog = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 16).rotateZ(Math.PI / 2), mat(0xfffbe6, { emissive: 0xfff0b0, emissiveIntensity: 0.4 })); fog.position.set(1.98, 0.38, s * 0.6); car.add(fog); });
  const skid = rbox(0.05, 0.06, 0.8, 0.02, mat(0x9aa2aa, { metalness: 0.7, roughness: 0.4 })); skid.position.set(1.97, 0.3, 0); car.add(skid);
  // ruedas
  const wheels = [];
  [[1.18, 1], [1.18, -1], [-1.18, 1], [-1.18, -1]].forEach(([x, s]) => {
    const wh = wheel(); wh.position.set(x, 0.29, s * (W / 2 - 0.04)); if (s < 0) wh.rotation.y = Math.PI; car.add(wh); wheels.push(wh);
  });
  car.userData = { body, cabin, roof, bodyMat, glassMat, wheels, rails, W, L };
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
