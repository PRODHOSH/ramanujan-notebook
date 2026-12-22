import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import { EffectComposer, RenderPass, EffectPass, BloomEffect, DepthOfFieldEffect, VignetteEffect, NoiseEffect, ToneMappingEffect, ToneMappingMode, SMAAEffect, BlendFunction } from 'postprocessing';
import { N8AOPostPass } from 'n8ao';
import { tall, lite } from './device.js';
import { Book } from './book.js';
import { Portal } from './portal.js';
import { Storm, Taxicab, Beads } from './pieces.js';
import { buildPages, labelTexture, slipTexture, PLATE } from './pages.js';

const B = import.meta.env.BASE_URL;
export const LAMP = new THREE.Vector3(3.15, 2.62, -2.3);

export async function createWorld(canvas, onProgress) {
  const mgr = new THREE.LoadingManager();
  mgr.onProgress = (_, a, b) => onProgress(a / b);
  // pictures are decoded off the main thread, so arriving images never hold up a frame
  const bitmap = (u, flip, m) => new THREE.ImageBitmapLoader(m).setOptions({ imageOrientation: flip ? 'flipY' : 'from-image', premultiplyAlpha: 'none' }).loadAsync(B + u);
  const texture = (image, srgb) => {
    const t = new THREE.Texture(image);
    t.flipY = false;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    t.needsUpdate = true;
    return t;
  };
  const tex = async (u, srgb, rep) => {
    const t = texture(await bitmap(u, true, mgr), srgb);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...rep);
    return t;
  };
  const pbr = async (n, rep) => {
    const [diff, nor, rough] = await Promise.all([tex(`tex/${n}_diff.webp`, true, rep), tex(`tex/${n}_nor.webp`, false, rep), tex(`tex/${n}_rough.webp`, false, rep)]);
    return { diff, nor, rough };
  };
  const svg = (u) => new Promise((ok, no) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = no;
    i.src = B + u;
  });
  const gl = new GLTFLoader(mgr).setMeshoptDecoder(MeshoptDecoder);
  const model = (n) => gl.loadAsync(`${B}models/${n}.glb`).then((g) => g.scene);

  // Only what the opening shot shows. Everything else comes through `fetchPicture`, later.
  const fonts = ['60px "Cedarville Cursive"', '60px "Old Standard TT"', 'italic 60px "Old Standard TT"'].map((f) => document.fonts.load(f, 'Aaπ√'));
  const [desk, leather, slateT, frameT, lamp, pot, watch, hdr, signature] = await Promise.all([
    pbr('wood_table_worn', [2.6, 2.6]), pbr('brown_leather', [1.5, 1.5]), bitmap('tex/slate_floor_02_diff.webp', false, mgr), pbr('dark_wood', [1, 0.12]),
    model('vintage_oil_lamp'), model('brass_pot_01'), model('vintage_pocket_watch'),
    new HDRLoader(mgr).loadAsync(`${B}hdri/fireplace.hdr`),
    svg('photos/signature.svg'),
    ...fonts,
  ]);
  const scenes = {
    street: { flame: 1, center: [0.62, 0.42] },
    slate: { flame: 0, center: [0.55, 0.45] },
    port: { flame: 0, center: [0.6, 0.55] },
    ship: { flame: 0.35, sea: 1, center: [0.72, 0.5] },
    trinity: { flame: 0.8, center: [0.4, 0.45] },
    room: { flame: 0, center: [0.6, 0.5] },
  };
  const img = { signature };
  const asked = {};
  const fetchPicture = (n) => (asked[n] ??= (async () => {
    const s = scenes[n];
    if (!s) return void (img[n] = await bitmap(`photos/${n}.webp`));
    const [pic, depth] = await Promise.all([bitmap(`img/scene-${n}.webp`), bitmap(`img/scene-${n}-depth.webp`)]);
    s.depth = texture(depth);
    s.map = texture(pic, true);
    renderer.initTexture(s.depth);
    renderer.initTexture(s.map);
    img[n] = pic;
  })().catch(() => setTimeout(() => delete asked[n], 3000))); // dropped connection: allow another try

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NoToneMapping;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#070504');
  scene.fog = new THREE.Fog('#070504', tall ? 14 : 9, tall ? 30 : 21);
  hdr.mapping = THREE.EquirectangularReflectionMapping;
  scene.environment = hdr;
  scene.environmentIntensity = 0.3;
  scene.environmentRotation.y = 2.2;
  const camera = new THREE.PerspectiveCamera(tall ? 46 : 35, 1, 0.1, 60);

  // --- desk and everything on it
  const table = new THREE.Mesh(
    new THREE.PlaneGeometry(26, 26),
    new THREE.MeshStandardMaterial({ map: desk.diff, normalMap: desk.nor, roughnessMap: desk.rough, color: '#d8c4b0', roughness: 0.78, normalScale: new THREE.Vector2(1.2, 1.2) }),
  );
  table.rotation.x = -Math.PI / 2;
  table.rotation.z = 0.06;
  table.receiveShadow = true;
  scene.add(table);

  const place = (m, s, x, z, ry = 0) => {
    m.scale.setScalar(s);
    m.position.set(x, 0, z);
    m.rotation.y = ry;
    m.traverse((c) => {
      if (c.isMesh) c.castShadow = c.receiveShadow = true;
    });
    scene.add(m);
    return m;
  };
  place(lamp, 5.2, LAMP.x, LAMP.z, 0.7);
  let flame;
  lamp.traverse((c) => {
    if (!c.isMesh) return;
    c.castShadow = false;
    if (/flame/.test(c.name)) flame = c;
    if (/glass/.test(c.name)) {
      c.material.opacity = 0.28;
      c.material.depthWrite = false;
    }
  });
  flame.visible = false;
  // flame drawn as a camera-facing sprite so it can move
  const flameMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uT: { value: 0 }, uI: { value: 1 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; vec4 p = modelViewMatrix * vec4(0.,0.,0.,1.); p.xy += position.xy * vec2(.3,.62); gl_Position = projectionMatrix * p; }`,
    fragmentShader: `varying vec2 vUv; uniform float uT, uI;
      void main(){ vec2 p = vUv - vec2(.5,.16); p.x += sin(p.y*7. - uT*5.) * .035 * p.y * 2.; 
        float h = clamp(p.y / .72, 0., 1.);
        float w = .19 * sqrt(max(h + .06, 0.)) * pow(1. - h, .72) * 1.7;
        float b = smoothstep(w, w * .25, abs(p.x)) * step(-.05, p.y) * smoothstep(1., .8, h);
        vec3 c = mix(vec3(1.,.42,.09), vec3(1.,.86,.52), smoothstep(.0,1.,b) * (1. - h * .5));
        c = mix(vec3(.12,.22,.8), c, smoothstep(-.03,.14,p.y));
        gl_FragColor = vec4(c * b * 5. * uI, b * uI); }`,
  });
  const fire = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), flameMat);
  fire.position.set(LAMP.x, LAMP.y + 0.16, LAMP.z);
  fire.frustumCulled = false;
  scene.add(fire);

  place(pot, 5.4, 5.3, -4.4, 1);
  watch.rotation.order = 'YXZ';
  place(watch, 11, -2.5, -4.3, 0.5);
  watch.rotation.x = -Math.PI / 2;
  watch.position.y = 0.09;

  // writing slate
  const slate = new THREE.Group();
  const chalk = Object.assign(document.createElement('canvas'), { width: 1024, height: 768 });
  {
    const x = chalk.getContext('2d');
    x.drawImage(slateT, 0, 0, 1024, 768);
    x.fillStyle = 'rgba(16,18,20,.72)';
    x.fillRect(0, 0, 1024, 768);
    for (let i = 0; i < 60; i++) {
      x.strokeStyle = `rgba(220,220,210,${0.012 + Math.random() * 0.03})`;
      x.lineWidth = 30 + Math.random() * 70;
      x.beginPath();
      x.arc(Math.random() * 1024, 300 + Math.random() * 900, 300 + Math.random() * 300, 4, 5.4);
      x.stroke();
    }
    x.fillStyle = 'rgba(236,234,222,.82)';
    x.font = '118px "Cedarville Cursive"';
    x.fillText('1 + 2 + 3 + 4 + …', 90, 300);
    x.fillText('= – 1/12', 380, 520);
  }
  const chalkTex = new THREE.CanvasTexture(chalk);
  chalkTex.colorSpace = THREE.SRGBColorSpace;
  chalkTex.anisotropy = 8;
  const face = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.05, 1.7), new THREE.MeshStandardMaterial({ map: chalkTex, roughness: 0.86 }));
  face.position.y = 0.05;
  slate.add(face);
  const wood = new THREE.MeshStandardMaterial({ map: frameT.diff, normalMap: frameT.nor, roughnessMap: frameT.rough, color: '#b98f66' });
  for (const [w, d, x, z] of [[2.6, 0.17, 0, -0.9], [2.6, 0.17, 0, 0.9], [0.17, 1.64, -1.215, 0], [0.17, 1.64, 1.215, 0]]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.11, d), wood);
    m.position.set(x, 0.055, z);
    slate.add(m);
  }
  slate.traverse((c) => (c.castShadow = c.receiveShadow = true));
  slate.position.set(-0.35, 0, -3.1);
  slate.rotation.y = 0.13;
  scene.add(slate);
  const chalkMat = new THREE.MeshStandardMaterial({ color: '#d9d4c6', roughness: 1 });
  for (const [x, z, r, l] of [[1.25, -2.55, 0.7, 0.34], [1.5, -2.75, 2.3, 0.16]]) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, l, 14), chalkMat);
    m.rotation.set(Math.PI / 2, 0, r);
    m.position.set(x, 0.05, z);
    m.castShadow = m.receiveShadow = true;
    scene.add(m);
  }

  // inkwell and dip pen
  const V = (a) => a.map(([x, y]) => new THREE.Vector2(x, y));
  const ink = new THREE.Mesh(
    new THREE.LatheGeometry(V([[0, 0], [0.3, 0], [0.34, 0.03], [0.35, 0.1], [0.33, 0.3], [0.26, 0.4], [0.15, 0.44], [0.14, 0.52], [0.19, 0.55], [0.19, 0.6], [0.13, 0.61], [0.11, 0.55], [0.1, 0.46], [0, 0.44]]), 40),
    new THREE.MeshPhysicalMaterial({ color: '#0b1220', roughness: 0.07, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 3 }),
  );
  ink.position.set(2.02, 0, -2.25);
  ink.castShadow = ink.receiveShadow = true;
  scene.add(ink);
  const pen = new THREE.Group();
  const holder = new THREE.Mesh(new THREE.LatheGeometry(V([[0, 0], [0.028, 0.02], [0.034, 0.3], [0.05, 1.5], [0.056, 1.72], [0.045, 1.8], [0, 1.8]]), 18), new THREE.MeshPhysicalMaterial({ color: '#3a1510', roughness: 0.35, clearcoat: 0.7 }));
  const steel = new THREE.MeshStandardMaterial({ color: '#b9a684', metalness: 1, roughness: 0.3 });
  const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.047, 0.05, 0.2, 18), steel);
  ferrule.position.y = 1.86;
  const nib = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.3, 12, 1, true, 0, 4), steel);
  nib.position.y = 2.1;
  pen.add(holder, ferrule, nib);
  pen.traverse((c) => (c.castShadow = true));
  pen.position.set(1.75, 0.055, 1.78);
  pen.rotation.set(-Math.PI / 2, 0, 1.42);
  scene.add(pen);

  const props = scene.children.filter((o) => o !== fire);

  // --- the book
  const { S, live } = buildPages(img);
  const book = new Book({ spreads: S, label: labelTexture(img), leather, maxAniso: renderer.capabilities.getMaxAnisotropy() });
  scene.add(book);
  const portal = new Portal(scenes);
  scene.add(portal);
  const slipT = new THREE.CanvasTexture(slipTexture());
  slipT.colorSpace = THREE.SRGBColorSpace;
  const storm = new Storm(slipT);
  const cab = new Taxicab();
  const beads = new Beads();
  scene.add(storm, cab, beads);

  // --- light: one lamp, one window
  const key = new THREE.SpotLight('#ffc48a', 0, 26, 1.12, 0.85, 1.15);
  key.position.set(LAMP.x - 0.25, LAMP.y + 3.3, LAMP.z - 0.1);
  key.target.position.set(-0.4, 0, 0.3);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(lite ? 1024 : 2048);
  key.shadow.camera.near = 0.6;
  key.shadow.camera.far = 16;
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.02;
  key.shadow.radius = 5;
  const spill = new THREE.PointLight('#ff9a4a', 0, 9, 1.8);
  spill.position.set(LAMP.x, LAMP.y, LAMP.z);

  const barC = Object.assign(document.createElement('canvas'), { width: 256, height: 256 });
  {
    const x = barC.getContext('2d');
    x.fillStyle = '#000';
    x.fillRect(0, 0, 256, 256);
    x.filter = 'blur(1.6px)';
    x.fillStyle = '#fff';
    for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) x.fillRect(44 + i * 35, 40 + j * 92, 26, 82);
  }
  const moon = new THREE.SpotLight('#c6d3da', 0, 30, 0.42, 0.3, 1.5);
  moon.position.set(-7.5, 8.5, -5.5);
  moon.target.position.set(-1.2, 0, 0.6);
  moon.map = new THREE.CanvasTexture(barC);
  moon.castShadow = true;
  moon.shadow.mapSize.setScalar(lite ? 512 : 1024);
  moon.shadow.bias = -0.0008;
  moon.shadow.normalBias = 0.02;
  moon.shadow.radius = 4;
  scene.add(key, key.target, spill, moon, moon.target);

  // --- dust in the lamplight
  const D = 420;
  const dg = new THREE.BufferGeometry();
  const dp = new Float32Array(D * 3);
  const ds = new Float32Array(D);
  for (let i = 0; i < D; i++) {
    dp.set([(Math.random() - 0.5) * 11, Math.random() * 5, (Math.random() - 0.5) * 8], i * 3);
    ds[i] = Math.random() * 100;
  }
  dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  dg.setAttribute('seed', new THREE.BufferAttribute(ds, 1));
  const dustMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uT: { value: 0 }, uI: { value: 1 }, uPx: { value: 1 }, uLamp: { value: LAMP } },
    vertexShader: `attribute float seed; uniform float uT, uPx; uniform vec3 uLamp; varying float vA;
      void main(){ vec3 p = position; p.x += sin(uT*.11+seed)*.6; p.y = mod(p.y + uT*(.02+fract(seed)*.03), 5.); p.z += cos(uT*.09+seed*2.)*.6;
        vec4 m = modelViewMatrix * vec4(p,1.); gl_Position = projectionMatrix*m; gl_PointSize = uPx*(8.+fract(seed*7.)*10.)/-m.z;
        vA = smoothstep(6.5, 1., distance(p,uLamp)) * (.4+.6*sin(uT*.6+seed*3.)*.5+.3); }`,
    fragmentShader: `varying float vA; uniform float uI; void main(){ float d = length(gl_PointCoord-.5); gl_FragColor = vec4(vec3(1.,.72,.42)*uI, smoothstep(.5,.0,d)*vA*.5*uI); }`,
  });
  const dust = new THREE.Points(dg, dustMat);
  dust.frustumCulled = false;
  scene.add(dust);

  // --- lens and film
  const composer = new EffectComposer(renderer, { frameBufferType: THREE.HalfFloatType });
  composer.addPass(new RenderPass(scene, camera));
  const ao = new N8AOPostPass(scene, camera, 1, 1);
  ao.configuration.aoRadius = 0.55;
  ao.configuration.distanceFalloff = 0.6;
  ao.configuration.intensity = 2.6;
  ao.configuration.color = new THREE.Color('#0a0503');
  ao.configuration.halfRes = true;
  ao.configuration.gammaCorrection = false;
  ao.setQualityMode('Medium');
  ao.enabled = !lite;
  composer.addPass(ao);
  const dof = new DepthOfFieldEffect(camera, { focusDistance: 6, focusRange: 3, bokehScale: 3.2, resolutionScale: lite ? 0.4 : 0.6 });
  const dofPass = new EffectPass(camera, dof);
  composer.addPass(dofPass);
  const bloom = new BloomEffect({ mipmapBlur: true, luminanceThreshold: 0.92, luminanceSmoothing: 0.25, intensity: 0.75, radius: 0.72 });
  const grain = new NoiseEffect({ blendFunction: BlendFunction.OVERLAY, premultiply: false });
  grain.blendMode.opacity.value = 0.13;
  const vignette = new VignetteEffect({ offset: 0.24, darkness: 0.5 });
  composer.addPass(new EffectPass(camera, bloom, new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }), vignette, grain, new SMAAEffect()));

  const q = { dpr: Math.min(devicePixelRatio, lite ? 1.6 : 1.75) };
  let size = '';
  const resize = () => {
    // measured from the canvas, which ignores a phone's address bar sliding in and out
    const { clientWidth: cw, clientHeight: ch } = canvas;
    if (size === `${cw}|${ch}|${q.dpr}`) return;
    size = `${cw}|${ch}|${q.dpr}`;
    renderer.setPixelRatio(q.dpr);
    composer.setSize(cw, ch, false);
    camera.aspect = cw / ch;
    camera.updateProjectionMatrix();
    dustMat.uniforms.uPx.value = q.dpr;
  };
  addEventListener('resize', resize);
  resize();

  // step quality down if this machine cannot hold the frame rate
  let slow = 0;
  let level = 0;
  const adapt = (dt) => {
    if (document.hidden) return;
    slow = dt > 0.026 ? slow + 1 : Math.max(0, slow - 0.5);
    if (slow > 80 && level < 3) {
      slow = 0;
      level++;
      if (level === 1) q.dpr = Math.min(q.dpr, 1.25);
      if (level === 2) ao.enabled = false;
      if (level === 3) {
        q.dpr = 1;
        key.shadow.mapSize.set(1024, 1024);
        key.shadow.map?.dispose();
        key.shadow.map = null;
      }
      resize();
    }
  };

  // compile hidden materials for the same target the composer draws into
  const warm = async () => {
    renderer.setRenderTarget(composer.inputBuffer);
    const done = renderer.compileAsync(scene, camera);
    renderer.setRenderTarget(null);
    await done;
  };

  return { warm, img, spreads: S, fetchPicture, props, ao, renderer, scene, camera, composer, dof, dofPass, book, portal, storm, cab, beads, live, key, spill, moon, flameMat, fire, dustMat, dust, vignette, adapt, PLATE, quality: () => level };
}
