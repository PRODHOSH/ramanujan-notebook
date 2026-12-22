import * as THREE from 'three';

export const W = 2; // page width
export const H = 2.6; // page height
const T = 0.24; // thickness of the whole text block
const SEG = 44;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (v) => v * v * (3 - 2 * v);

// Height of an open page above its block's base: it dips into the gutter.
const profile = (s, thick) => thick * (1 - 0.72 * Math.exp(-s * 5.2)) + 0.018 * Math.sin((s / W) * Math.PI);

function sheetGeometry(flip) {
  const g = new THREE.PlaneGeometry(W, H, SEG, 1);
  // PlaneGeometry lies in xy; positions are rewritten each frame, uv kept
  if (flip) {
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i));
    const idx = g.index.array;
    for (let i = 0; i < idx.length; i += 3) [idx[i], idx[i + 1]] = [idx[i + 1], idx[i]];
  }
  g.attributes.position.setUsage(THREE.DynamicDrawUsage);
  return g;
}

function edgeTexture() {
  const c = Object.assign(document.createElement('canvas'), { width: 16, height: 256 });
  const x = c.getContext('2d');
  for (let y = 0; y < 256; y++) {
    const v = 150 + Math.random() * 62;
    x.fillStyle = `rgb(${v},${v * 0.86},${v * 0.64})`;
    x.fillRect(0, y, 16, 1);
  }
  const tx = new THREE.CanvasTexture(c);
  tx.colorSpace = THREE.SRGBColorSpace;
  return tx;
}

// One half of the text block: a slab whose top follows the page profile.
class Block {
  constructor(side, mat) {
    this.side = side;
    const g = new THREE.BufferGeometry();
    const n = SEG + 1;
    this.pos = new Float32Array(n * 2 * 2 * 3 + 4 * 3);
    const uv = new Float32Array(n * 2 * 2 * 2 + 4 * 2);
    const idx = [];
    // front (z+) and back (z-) faces
    for (let f = 0; f < 2; f++) {
      const o = f * n * 2;
      for (let i = 0; i < n; i++) {
        uv.set([i / SEG, 0, i / SEG, 1], (o + i * 2) * 2);
        if (i < SEG) {
          const a = o + i * 2;
          idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
        }
      }
    }
    const e = n * 4;
    uv.set([0, 0, 1, 0, 0, 1, 1, 1], e * 2);
    idx.push(e, e + 1, e + 2, e + 1, e + 3, e + 2);
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, mat);
    this.mesh.castShadow = this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;
  }
  update(thick, base) {
    const n = SEG + 1;
    const p = this.pos;
    for (let f = 0; f < 2; f++) {
      const z = f ? -H / 2 : H / 2;
      for (let i = 0; i < n; i++) {
        const s = (i / SEG) * W;
        const o = (f * n * 2 + i * 2) * 3;
        p.set([this.side * s, base, z, this.side * s, base + profile(s, thick), z], o);
      }
    }
    const top = base + profile(W, thick);
    p.set([this.side * W, base, H / 2, this.side * W, base, -H / 2, this.side * W, top, H / 2, this.side * W, top, -H / 2], n * 4 * 3);
    this.mesh.geometry.attributes.position.needsUpdate = true;
    this.mesh.geometry.computeVertexNormals();
    this.mesh.visible = thick > 0.012;
  }
}

export class Book extends THREE.Group {
  constructor({ spreads, label, leather, maxAniso }) {
    super();
    const tex = (c) => {
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = maxAniso;
      c.texture = t;
      return t;
    };
    const paperMat = (c) => new THREE.MeshStandardMaterial({ map: tex(c), color: '#dcd6cc', roughness: 0.93, metalness: 0, envMapIntensity: 0.55 });

    const N = spreads.length - 1;
    this.N = N;
    this.leaves = [];
    for (let i = 0; i < N; i++) {
      const front = new THREE.Mesh(sheetGeometry(false), paperMat(spreads[i][1]));
      const back = new THREE.Mesh(sheetGeometry(true), paperMat(spreads[i + 1][0]));
      for (const m of [front, back]) {
        m.castShadow = m.receiveShadow = true;
        m.frustumCulled = false;
        this.add(m);
      }
      this.leaves.push({ front, back });
    }
    // the resting right-hand page under the last leaf
    this.last = new THREE.Mesh(sheetGeometry(false), paperMat(spreads[N][1]));
    this.last.receiveShadow = true;
    this.last.frustumCulled = false;
    this.first = new THREE.Mesh(sheetGeometry(true), paperMat(spreads[0][0]));
    this.first.receiveShadow = true;
    this.first.frustumCulled = false;
    this.add(this.last, this.first);

    const edge = new THREE.MeshStandardMaterial({ map: edgeTexture(), roughness: 1, side: THREE.DoubleSide, envMapIntensity: 0.4 });
    this.right = new Block(1, edge);
    this.left = new Block(-1, edge);
    this.add(this.right.mesh, this.left.mesh);

    const hide = new THREE.MeshPhysicalMaterial({
      map: leather.diff, normalMap: leather.nor, roughnessMap: leather.rough,
      color: '#8a5a44', roughness: 0.82, normalScale: new THREE.Vector2(1.1, 1.1), clearcoat: 0.12, clearcoatRoughness: 0.55,
    });
    const board = new THREE.BoxGeometry(W + 0.09, 0.045, H + 0.14, 1, 1, 1);
    const mk = () => {
      const m = new THREE.Mesh(board, hide);
      m.castShadow = m.receiveShadow = true;
      return m;
    };
    this.backBoard = mk();
    this.backBoard.position.set((W + 0.09) / 2, 0.0225, 0);
    this.cover = new THREE.Group();
    const lid = mk();
    lid.position.set((W + 0.09) / 2, 0.0225, 0);
    const lab = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 0.77), paperMat(label));
    lab.rotation.x = -Math.PI / 2;
    lab.position.set(1.06, 0.047, -0.42);
    lab.receiveShadow = true;
    this.cover.add(lid, lab);
    const spineGeo = new THREE.BoxGeometry(0.05, 1, H + 0.14);
    this.spine = new THREE.Mesh(spineGeo, hide);
    this.spine.castShadow = true;
    this.add(this.backBoard, this.cover, this.spine);
    this.key = '';
    this.setState(0, 0);
  }

  // Lay one leaf. t = 0 flat on the right, 1 flat on the left.
  bend(meshes, t, order) {
    const p = this.page;
    const thickR = this.thickR;
    const thickL = this.thickL;
    const k = 0.62; // how far the free edge trails the spine
    const lift = 0.0016 * order + 0.002;
    const xs = [];
    const ys = [];
    let ax = 0;
    let ay = 0;
    const ds = W / SEG;
    const flat = t <= 0 ? 0 : t >= 1 ? 1 : null;
    const e = smooth(t);
    for (let i = 0; i <= SEG; i++) {
      const s = i * ds;
      if (flat !== null) {
        const th = flat ? thickL : thickR;
        xs.push((flat ? -1 : 1) * s);
        ys.push(profile(s, th) + lift);
        continue;
      }
      if (i) {
        const phi = Math.PI * smooth(clamp(e * (1 + k) - (k * s) / W));
        ax += Math.cos(phi) * ds;
        ay += Math.sin(phi) * ds;
      }
      // keep the curl from cutting through the resting pages
      const floor = ax >= 0 ? profile(ax, thickR) : profile(-ax, thickL);
      const gutter = THREE.MathUtils.lerp(profile(0, thickR), profile(0, thickL), e);
      xs.push(ax);
      ys.push(Math.max(gutter + ay, floor + lift));
    }
    for (const m of meshes) {
      const a = m.geometry.attributes.position;
      for (let i = 0; i <= SEG; i++) {
        a.setXYZ(i, xs[i], ys[i], -H / 2);
        a.setXYZ(i + SEG + 1, xs[i], ys[i], H / 2);
      }
      a.needsUpdate = true;
      m.geometry.computeVertexNormals();
    }
    void p;
  }

  setState(open, page) {
    const key = `${open.toFixed(4)}|${page.toFixed(4)}`;
    if (key === this.key) return false;
    this.key = key;
    const { N } = this;
    this.page = page;
    const f = clamp(page / N);
    const b = 0.045;
    const share = 0.1 + f * 0.62;
    const o = smooth(clamp(open));
    this.thickL = o * T * share + 0.004;
    this.thickR = T - this.thickL;

    // cover: a rigid board swinging about the spine
    const ang = o * Math.PI;
    const hinge = THREE.MathUtils.lerp(b + T + 0.012, 0.047, o);
    this.cover.rotation.z = ang;
    this.cover.position.set(0, hinge, 0);
    this.spine.scale.y = Math.max(0.05, hinge);
    this.spine.position.set(-0.025 - 0.0 * o, hinge / 2, 0);
    this.spine.visible = o < 0.6;

    this.position.y = 0;
    const inner = [this.right.mesh, this.left.mesh, this.first, this.last, ...this.leaves.flatMap((l) => [l.front, l.back])];
    for (const m of inner) m.position.y = b;

    this.right.update(this.thickR, 0);
    this.left.update(this.thickL, 0);
    this.left.mesh.visible &&= o > 0.97;
    this.first.visible = o > 0.97;
    this.bend([this.last], 0, 0);
    this.bend([this.first], 1, 0);

    const cur = Math.floor(page);
    this.leaves.forEach((l, i) => {
      const t = clamp(page - i);
      const near = i >= cur - 1 && i <= cur + 1;
      l.front.visible = near && t < 1;
      l.back.visible = near && t > 0;
      if (near) this.bend([l.front, l.back], t, t < 0.5 ? cur + 2 - i : i - cur + 3);
    });
    return true;
  }
  get topY() {
    return 0.045 + 0.24;
  }
}
