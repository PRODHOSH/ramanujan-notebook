import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const rnd = ((s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646)(90210);
const smooth = (v) => v * v * (3 - 2 * v);
const clamp = (v) => Math.min(1, Math.max(0, v));
const o = new THREE.Object3D();
const E = new THREE.Euler();

// ---- 6,165 slips of paper, one for each result in Carr's Synopsis ----------
export class Storm extends THREE.InstancedMesh {
  constructor(texture) {
    const N = 6165;
    const g = new THREE.PlaneGeometry(0.125, 0.125, 2, 1);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.abs(p.getX(i)) * 0.22); // a slight fold
    g.computeVertexNormals();
    const cell = new Float32Array(N * 2);
    for (let i = 0; i < N; i++) cell.set([Math.floor(rnd() * 4) / 4, Math.floor(rnd() * 4) / 4], i * 2);
    g.setAttribute('cell', new THREE.InstancedBufferAttribute(cell, 2));
    const m = new THREE.MeshStandardMaterial({ map: texture, side: THREE.DoubleSide, roughness: 0.95, emissive: '#e0c4a0', emissiveMap: texture, emissiveIntensity: 0.24, envMapIntensity: 0.9 });
    m.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec2 cell;')
        .replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv = uv * .25 + cell;');
    };
    super(g, m, N);
    this.frustumCulled = false;
    this.seeds = Array.from({ length: N }, (_, i) => {
      const h = Math.pow(rnd(), 0.8);
      return { delay: (i / N) * 0.62 + rnd() * 0.06, a: rnd() * 6.283, r: 0.5 + h * 3.6 + rnd() * 1.6, h: 0.6 + h * 6.4, v: 0.12 + rnd() * 0.22, rx: rnd() * 6, ry: rnd() * 6, w: 0.4 + rnd() * 1.4 };
    });
    this.visible = false;
  }
  update(k, time) {
    this.visible = k > 0.001;
    if (!this.visible) return;
    this.seeds.forEach((s, i) => {
      const t = smooth(clamp((k - s.delay) / 0.32));
      if (t <= 0) o.scale.setScalar(0);
      else {
        const a = s.a + time * s.v + t * 3.4;
        const r = s.r * t;
        o.position.set(0.55 + Math.cos(a) * r, 0.34 + s.h * t * t + Math.sin(time * s.w + s.a) * 0.05, -0.25 + Math.sin(a) * r * 0.85);
        E.set(-1.57 + t * (s.rx + time * s.w * 0.5), t * s.ry, t * (s.a + time * s.w * 0.3));
        o.quaternion.setFromEuler(E);
        o.scale.setScalar(Math.min(1, t * 5));
      }
      o.updateMatrix();
      this.setMatrixAt(i, o.matrix);
    });
    this.instanceMatrix.needsUpdate = true;
  }
}

// ---- 1,729 wooden cubes: 1 + 12^3 becomes 9^3 + 10^3 ------------------------
export class Taxicab extends THREE.InstancedMesh {
  constructor() {
    const s = 0.0885;
    super(new RoundedBoxGeometry(s, s, s, 1, 0.009), new THREE.MeshStandardMaterial({ roughness: 0.58, envMapIntensity: 0.8 }), 1729);
    const P = 0.0905;
    const block = (n, cx, cz, base) => {
      const out = [];
      for (let y = 0; y < n; y++) for (let z = 0; z < n; z++) for (let x = 0; x < n; x++) out.push([cx + (x - (n - 1) / 2) * P, base + (y + 0.5) * P, cz + (z - (n - 1) / 2) * P]);
      return out;
    };
    // taken from the top of the big cube, laid from the bottom of the small ones
    const from = [...block(12, -1.05, -0.3, 0.212).reverse(), ...block(1, -0.45, 0.62, 0.2)];
    const to = [...block(9, 1.5, -0.1, 0.156), ...block(10, 0.6, -0.3, 0.15)];
    const pale = new THREE.Color('#c79a5e');
    const dark = new THREE.Color('#6e2a1c');
    const c = new THREE.Color();
    this.path = from.map((a, i) => {
      c.copy(i < 729 ? dark : pale).multiplyScalar(0.82 + rnd() * 0.34);
      this.setColorAt(i, c);
      return { a, b: to[i], d: (i / 1729) * 0.7 + rnd() * 0.02, h: 0.7 + rnd() * 0.9, s: rnd() * 6 - 3, z: rnd() - 0.5 };
    });
    this.castShadow = this.receiveShadow = true;
    this.frustumCulled = false;
    this.visible = false;
  }
  update(show, k) {
    this.visible = show > 0.001;
    const key = show.toFixed(4) + k.toFixed(4);
    if (!this.visible || key === this.key) return;
    this.key = key;
    this.path.forEach(({ a, b, d, h, s, z }, i) => {
      const t = smooth(clamp((k - d) / 0.28));
      const arc = Math.sin(t * Math.PI);
      const drop = smooth(clamp(show * 1.6 - ((a[1] - 0.2) / 1.1) * 0.6)); // the cube assembles from the desk up
      o.position.set(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + arc * h + (1 - drop) * 1.4, a[2] + (b[2] - a[2]) * t + arc * z);
      o.rotation.set(arc * s, arc * s * 0.7, 0);
      o.scale.setScalar(drop);
      o.updateMatrix();
      this.setMatrixAt(i, o.matrix);
    });
    this.instanceMatrix.needsUpdate = true;
  }
}

// ---- Partitions, laid out in brass beads -------------------------------------
export function partitions(n, max = n) {
  if (n === 0) return [[]];
  const out = [];
  for (let k = Math.min(n, max); k > 0; k--) for (const p of partitions(n - k, k)) out.push([k, ...p]);
  return out;
}
export class Beads extends THREE.InstancedMesh {
  constructor() {
    super(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshStandardMaterial({ color: '#c8923f', metalness: 1, roughness: 0.27, envMapIntensity: 1.6 }), 176);
    this.castShadow = true;
    this.frustumCulled = false;
    this.now = Array.from({ length: 176 }, () => ({ x: 1, z: 0, r: 0 }));
    this.goal = this.now.map((v) => ({ ...v }));
    this.visible = false;
    this.layout(5);
  }
  layout(n) {
    const ps = partitions(n);
    const cols = Math.ceil(Math.sqrt(ps.length * 0.92));
    const rows = Math.ceil(ps.length / cols);
    const cw = 1.72 / cols;
    const ch = 1.62 / rows;
    const pitch = Math.min(cw, ch, 0.95) / (n + 0.9);
    let i = 0;
    ps.forEach((p, k) => {
      const x0 = 0.16 + (k % cols) * cw;
      const z0 = -0.5 + Math.floor(k / cols) * ch;
      p.forEach((len, r) => {
        for (let q = 0; q < len; q++) this.goal[i++] = { x: x0 + (q + 0.6) * pitch, z: z0 + (r + 0.6) * pitch, r: Math.min(pitch * 0.43, 0.052) };
      });
    });
    for (; i < 176; i++) this.goal[i] = { ...this.goal[i % 7], r: 0 };
  }
  update(show, dt, floor) {
    this.visible = show > 0.001;
    if (!this.visible) return;
    this.now.forEach((c, i) => {
      const g = this.goal[i];
      const f = 1 - Math.exp(-dt * (5 + (i % 7)));
      c.x += (g.x - c.x) * f;
      c.z += (g.z - c.z) * f;
      c.r += (g.r - c.r) * f;
      const s = clamp(show * 1.7 - (i / 176) * 0.7);
      o.position.set(c.x, floor + c.r + (1 - s) * 0.9, c.z);
      o.rotation.set(0, 0, 0);
      o.scale.setScalar(Math.max(c.r * s, 1e-5));
      o.updateMatrix();
      this.setMatrixAt(i, o.matrix);
    });
    this.instanceMatrix.needsUpdate = true;
  }
}
