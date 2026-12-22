import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { createWorld, LAMP } from './world.js';
import { BEATS, CHAPTERS } from './story.js';
import { magic, LINES } from './pages.js';
import { createSound } from './sound.js';

gsap.registerPlugin(ScrollTrigger, SplitText);
const $ = (s, r = document) => r.querySelector(s);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
history.scrollRestoration = 'manual';

// ---- words -----------------------------------------------------------------
const now = new Date();
const today = now.getMonth() === 11 && now.getDate() === 22;
const age = now.getFullYear() - 1887 - (now < new Date(now.getFullYear(), 11, 22) ? 1 : 0);
BEATS.end.html = `<h2>${today ? `Today he would be ${age}` : 'Every 22 December, India does mathematics for him'}</h2>
  <p style="margin-inline:auto">${today ? 'India keeps 22 December, his birthday, as National Mathematics Day.' : 'His birthday is National Mathematics Day.'} His 1914 series for π is the basis of methods computers still use to break the record.</p>
  <div class="contents on"></div>`;

const story = $('#story');
for (const [id, b] of Object.entries(BEATS)) {
  if (id === 'hero') continue; // already in index.html, so it paints before any script runs
  const s = document.createElement('section');
  s.className = `beat ${b.side}`;
  s.id = id;
  s.innerHTML = b.html || `
    ${b.when ? `<div class="when"><b>${b.when[0]}</b>${b.when[1] ? `<span>${b.when[1]}</span>` : ''}${b.when[2] ? `<span lang="ta">${b.when[2]}</span>` : ''}</div>` : ''}
    ${b.quote ? `<blockquote>${b.quote}</blockquote>` : `<h2>${b.h}</h2>`}
    ${b.p ? `<p>${b.p}</p>` : ''}${b.soft ? `<p class="soft">${b.soft}</p>` : ''}${b.extra || ''}`;
  story.append(s);
}

// ---- world -----------------------------------------------------------------
const bar = $('.wick i');
const w = await createWorld($('#stage'), (k) => (bar.style.transform = `scaleX(${k})`)).catch((e) => {
  $('#loader').classList.add('failed');
  $('#hero').remove();
  $('#loader').innerHTML = '<p>This story needs WebGL. Please open it in an up-to-date Chrome, Edge or Safari with hardware acceleration on.</p>';
  throw e;
});
const { camera, book, portal, live, spreads } = w;

// everything the scroll controls
const S = {
  px: 0.75, py: 2.35, pz: 6.5, tx: 0.2, ty: 1.16, tz: -0.5,
  open: 0, page: 0, lamp: 1, moon: 1, dive: 0, dolly: 0, pan: 0, fade: 1, shade: 0,
  storm: 0, cube: 0, swap: 0, beads: 0, focus: 1, year: 1887.97, ruler: 0,
};
const SHOT = {
  spread: { px: -1.35, py: 6.5, pz: 4.7, tx: -1.35, ty: 0, tz: 0.12 }, // words on the left
  spreadR: { px: 1.35, py: 6.5, pz: 4.7, tx: 1.35, ty: 0, tz: 0.12 }, // words on the right
  leftPage: { px: -2.15, py: 5.1, pz: 3.0, tx: -2.15, ty: 0.1, tz: 0.12 },
  rightPage: { px: 2.25, py: 5.1, pz: 3.0, tx: 2.25, ty: 0.1, tz: 0.12 },
  storm: { px: -2.2, py: 3.3, pz: 8.8, tx: -0.75, ty: 1.9, tz: -0.4 },
  cubes: { px: 3.6, py: 3.7, pz: 5.7, tx: 1.3, ty: 0.45, tz: 0.05 },
  portrait: { px: 1.45, py: 6.0, pz: 3.7, tx: 1.45, ty: 0, tz: 0.1 },
  night: { px: 1.2, py: 7.6, pz: 5.6, tx: 0.9, ty: 0, tz: -0.1 },
  above: { px: 0, py: 4.6, pz: 1.4, tx: 0, ty: 0.3, tz: -0.18 },
};

// ---- timeline: one unit is roughly one flick of the wheel --------------------
const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.inOut' } });
const stops = [];
const at = {};
let T = 0;
const to = (v, d = 1.4, when = T, ease) => tl.to(S, { ...v, duration: d, ...(ease && { ease }) }, when);

function say(id, start, hold) {
  const el = document.getElementById(id);
  const b = BEATS[id];
  const big = el.querySelector('h1, h2, blockquote');
  const rest = [...el.children].filter((c) => c !== big);
  const split = new SplitText(big, { type: 'lines', mask: 'lines', linesClass: 'line' });
  const instant = start === 0;
  tl.set(el, { visibility: 'visible', opacity: 1 }, start);
  if (!instant) {
    tl.fromTo(split.lines, { yPercent: calm.matches ? 0 : 108 }, { yPercent: 0, duration: 0.6, stagger: 0.07, ease: 'power3.out' }, start);
    if (rest.length) tl.fromTo(rest, { opacity: 0, y: calm.matches ? 0 : 14 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.09, ease: 'power2.out' }, start + 0.22);
  }
  if (hold !== Infinity) {
    tl.to(el, { opacity: 0, duration: 0.35, ease: 'power1.in' }, start + hold);
    tl.set(el, { visibility: 'hidden' }, start + hold + 0.36);
  }
  const mid = instant ? 0 : start + Math.min(1.0, hold * 0.62);
  stops.push(mid);
  at[id] = mid;
  if (b.y) to({ year: b.y }, 0.8, Math.max(0, start - 0.5));
}
const turns = []; // [time, spread]
const turn = (k, d = 1.5, when = T) => {
  turns.push([when + d / 2, k]);
  to({ page: k }, d, when, 'power1.inOut');
};
const spreadAt = (t) => turns.findLast(([when]) => when <= t)?.[1] ?? 0;

// A picture chapter: turn to the plate, fall into it, drift, come back out.
function plate(k, pans, beats) {
  turn(k);
  to(SHOT.above, 1.6, T);
  T += 1.25;
  to({ px: pans[0], tx: pans[0], py: 2.63, pz: -0.21, ty: 0.345, tz: -0.22, dive: 1, moon: 0.4 }, 1.7, T, 'power2.inOut');
  to({ shade: 1 }, 0.8, T + 1);
  T += 1.35;
  const total = beats.reduce((a, [, h]) => a + h, 0);
  to({ dolly: 1 }, total + 1.5, T - 0.7, 'none');
  to({ px: pans[1], tx: pans[1] }, total + 0.2, T + 0.2, 'sine.inOut');
  for (const [id, h] of beats) {
    say(id, T, h - 0.35);
    T += h;
  }
  to({ shade: 0 }, 0.5, T - 0.2);
}
const leavePlate = (shot, d = 1.7) => {
  to({ ...shot, dive: 0, moon: 1 }, d, T, 'power2.inOut');
  tl.set(S, { dolly: 0 }, T + d);
  T += d * 0.5;
};

say('hero', 0, 0.9);
T = 0.8;
to({ open: 1 }, 1.7, T, 'power1.inOut');
to({ ...SHOT.spread, ruler: 1 }, 2, T);
T += 1.5;
say('open', T, 1.9);
T += 2.1;
plate(1, [-0.45, 0.5], [['street', 2.4]]);
leavePlate(SHOT.above, 1.2);
plate(2, [0.5, -0.1], [['slate', 2.4]]);
leavePlate(SHOT.spread);
turn(3);
T += 1.1;
say('square', T, 2.4);
T += 2.5;
turn(4);
to(SHOT.storm, 2.2, T + 0.3);
to({ storm: 1, moon: 1.3 }, 2.6, T + 0.8, 'none');
T += 1.9;
say('carr', T, 2.9);
to({ px: 1.6, pz: 8.4, py: 2.4, tx: -0.3 }, 3, T + 0.6, 'sine.inOut');
T += 3.0;
to({ storm: 0, moon: 1 }, 1.7, T - 0.2, 'none');
to(SHOT.leftPage, 2, T);
turn(5, 1.4, T + 1);
T += 2;
say('euler', T, 2);
T += 2.1;
turn(6);
T += 1;
say('exam', T, 2.1);
to({ lamp: 0.55 }, 1.4, T);
T += 2.2;
to({ lamp: 1 }, 1.2);
to(SHOT.rightPage, 1.5);
T += 0.9;
say('radical', T, 2.6);
T += 2.7;
plate(7, [0.2, -0.5], [['port', 2], ['rao', 2]]);
leavePlate(SHOT.spreadR);
turn(8);
T += 1.1;
say('letter', T, 2);
to({ px: 1.15, tx: 1.15, py: 4.9, pz: 3.1 }, 2, T);
T += 2.1;
to(SHOT.rightPage, 1.4);
T += 0.5;
say('theorems', T, 2.1);
T += 2.2;
turn(9);
to({ px: 1.5, tx: 1.5, py: 5.9, pz: 3.9, tz: 0.1 }, 1.5);
T += 1.1;
say('hardy', T, 2.4);
T += 2.5;
to({ px: -1.3, py: 1.5, pz: 6.4, tx: -0.1, ty: 1.9, tz: -1.4, focus: 0.15, lamp: 1.35 }, 1.8);
T += 1.2;
say('noticed', T, 1.5);
T += 1.6;
to({ focus: 1, lamp: 1 }, 1);
plate(10, [-0.2, 0.45], [['ship', 2.5]]);
leavePlate(SHOT.above, 1.2);
plate(11, [0.35, -0.4], [['trinity', 2.7]]);
leavePlate(SHOT.rightPage);
turn(12);
to({ beads: 1 }, 1.4, T + 0.9, 'none');
T += 1.2;
say('parts', T, 2.7);
T += 2.7;
to({ beads: 0 }, 0.7, T, 'none');
turn(13, 1.5, T + 0.4);
to(SHOT.cubes, 1.8, T + 0.3);
to({ cube: 1 }, 1.7, T + 1.4, 'none');
T += 2.2;
say('taxi', T, 1.7);
T += 1.8;
to({ swap: 1 }, 2.6, T, 'none');
to({ px: 3.1, py: 2.9, pz: 5.6 }, 2.8, T, 'sine.inOut');
T += 1.7;
say('taxi2', T, 2.3);
T += 2.4;
to({ cube: 0 }, 1, T, 'none');
T += 0.8;
plate(14, [-0.45, 0.3], [['room', 2.7]]);
leavePlate(SHOT.portrait);
turn(15);
T += 1.4;
say('death', T, 1.8);
to({ lamp: 0 }, 0.9, T + 0.7, 'power2.in');
to({ moon: 5, ...SHOT.night }, 2.4, T + 0.9);
T += 2.7;
to({ lamp: 1, moon: 1 }, 1.1, T, 'power2.out');
to({ ...SHOT.spreadR, px: 1.6, tx: 1.6 }, 2, T);
turn(16, 1.6, T + 0.4);
T += 1.3;
say('lost', T, 2.2);
T += 2.3;
to({ px: -0.3, py: 1.9, pz: 7.2, tx: -0.45, ty: 1.7, tz: -1.4, focus: 0.1 }, 2);
T += 1.4;
say('end', T, Infinity);
at.end = stops[stops.length - 1] = T + 1.2;
tl.to(S, { shade: 0.55, duration: 1 }, T);
T += 1.3;
tl.to({}, { duration: 0.01 }, T);
const LEN = tl.duration();

// ---- scroll ------------------------------------------------------------------
const UNIT = 0.62; // viewport heights per timeline unit
$('#track').style.height = `${LEN * UNIT * 100 + 100}vh`;
const lenis = new Lenis({ lerp: calm.matches ? 1 : 0.085, wheelMultiplier: 0.9 });
const drive = gsap.to(tl, { time: LEN, ease: 'none', paused: true, duration: 1 });
ScrollTrigger.create({ trigger: '#track', start: 'top top', end: 'bottom bottom', onUpdate: (s) => drive.progress(s.progress) });
lenis.on('scroll', ScrollTrigger.update);
const yOf = (t) => (t / LEN) * (document.documentElement.scrollHeight - innerHeight);
const jump = (t) => {
  heading = spreadAt(t);
  const d = Math.abs(t - tl.time());
  if (calm.matches) lenis.scrollTo(yOf(t), { immediate: true, force: true });
  else lenis.scrollTo(yOf(t), { duration: Math.min(4.6, Math.max(1.4, d * 0.82)), easing: (k) => (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2), force: true });
};
let aim = null;
let heading = null; // the spread a jump is on its way to
let aimT = 0;
const step = (dir) => {
  const from = aim !== null && performance.now() - aimT < 5000 ? aim : tl.time();
  const next = dir > 0 ? stops.find((s) => s > from + 0.12) : stops.findLast((s) => s < from - 0.12);
  if (next === undefined) return;
  aim = next;
  aimT = performance.now();
  jump(next);
};
addEventListener('wheel', () => (aim = heading = null), { passive: true });
addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const typing = e.target.matches('input');
  if (typing && !/^Page/.test(e.key)) return;
  if (e.target.matches('button') && /^( |Enter)$/.test(e.key)) return;
  const fwd = ['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(e.key) && !(e.key === ' ' && e.shiftKey);
  const back = ['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key) || (e.key === ' ' && e.shiftKey);
  if (fwd || back) {
    e.preventDefault();
    step(fwd ? 1 : -1);
  } else if (e.key === 'Home' || e.key === 'End') {
    e.preventDefault();
    jump(e.key === 'Home' ? 0 : at.end);
  } else if (e.key === 'f') $('#full').click();
});

// ---- the ruler -----------------------------------------------------------------
const Y0 = 1887;
const Y1 = 1921;
const pct = (y) => ((y - Y0) / (Y1 - Y0)) * 100;
const ticks = $('.ticks');
for (let y = Y0; y <= Y1; y++) ticks.insertAdjacentHTML('beforeend', `<i class="${y % 5 ? '' : 'five'}" style="left:${pct(y)}%"></i>`);
for (const [id, y, name] of CHAPTERS) {
  const b = Object.assign(document.createElement('button'), { type: 'button', textContent: y, title: name });
  b.setAttribute('aria-label', `${y}, ${name}`);
  b.style.left = `${pct(+y)}%`;
  b.onclick = () => jump(at[id]);
  b.dataset.y = y;
  $('#ruler').append(b);
  const c = Object.assign(document.createElement('button'), { type: 'button', innerHTML: `<b>${y}</b>${name}` });
  c.onclick = b.onclick;
  $('.contents').append(c);
}
const marker = $('.marker');
const marks = [...document.querySelectorAll('#ruler button')];

// ---- things the audience can touch ------------------------------------------------
const redraw = (page, ...a) => {
  page.redraw(...a);
  page.texture.needsUpdate = true;
};
let hot = -1;
let date = [22, 12, 18, 87];
$('#dob').addEventListener('submit', (e) => e.preventDefault());
$('#dob').addEventListener('input', () => {
  const f = $('#dob');
  if (!f.checkValidity()) return;
  const y = +f.y.value;
  date = [+f.d.value, +f.m.value, Math.floor(y / 100), y % 100];
  const total = date.reduce((a, b) => a + b);
  console.assert(LINES.every((l) => l.reduce((a, [i, j]) => a + magic(date)[i][j], 0) === total));
  $('#sum').textContent = total;
  hot = -1;
  redraw(live.square, date, hot);
});
setInterval(() => {
  if (document.hidden || paused || Math.abs(tl.time() - at.square) > 1.6) return;
  redraw(live.square, date, ++hot);
}, 900);
$('#depth').addEventListener('input', (e) => {
  $('#depthOut').textContent = e.target.value;
  redraw(live.radical, +e.target.value);
});
const P = [1n]; // Euler's pentagonal recurrence, exact
for (let n = 1; n <= 200; n++) {
  let s = 0n;
  for (let k = 1; ; k++) {
    const a = n - (k * (3 * k - 1)) / 2;
    const b = n - (k * (3 * k + 1)) / 2;
    if (a < 0) break;
    const g = k % 2 ? 1n : -1n;
    s += g * P[a];
    if (b >= 0) s += g * P[b];
  }
  P[n] = s;
}
$('#n').addEventListener('input', (e) => {
  const n = +e.target.value;
  $('#nOut').textContent = n;
  $('#pOut').textContent = P[n].toLocaleString('en-GB');
  w.beads.layout(Math.min(n, 8));
  const est = Math.exp(Math.PI * Math.sqrt((2 * n) / 3)) / (4 * n * Math.sqrt(3));
  $('#pNote').textContent = n <= 8 ? 'Every arrangement is on the page, in beads.' : `The beads stop at 8. The simple formula on the page says about ${Math.round(est).toLocaleString('en-GB')}, off by ${((est / Number(P[n]) - 1) * 100).toFixed(1)}%.`;
  redraw(live.parts, n, Number(P[n]));
});

const sound = createSound();
$('#sound').onclick = (e) => (e.currentTarget.textContent = sound.toggle() ? 'Sound off' : 'Sound on');
let paused = calm.matches;
const motionBtn = $('#motion');
const label = () => (motionBtn.textContent = paused ? 'Play motion' : 'Pause motion');
motionBtn.onclick = () => ((paused = !paused), label());
label();
$('#full').onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen());
document.addEventListener('fullscreenchange', () => ($('#full').textContent = document.fullscreenElement ? 'Leave full screen' : 'Full screen'));

// ---- frame ---------------------------------------------------------------------
const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
addEventListener('pointermove', (e) => {
  mouse.x = e.clientX / innerWidth - 0.5;
  mouse.y = e.clientY / innerHeight - 0.5;
});
const PLATE_ID = { 1: 'street', 2: 'slate', 7: 'port', 10: 'ship', 11: 'trinity', 14: 'room' };
const wob = (t) => 0.86 + 0.09 * Math.sin(t * 7.3) * Math.sin(t * 2.9) + 0.06 * Math.sin(t * 17.1 + 2) + 0.05 * Math.sin(t * 1.3);
let clock = 0;
let lastPage = 0;
let settled = 0;
let ready = false;
let late = 1;
let inside = false;
let cur;
const shade = $('#shade');
const ruler = $('#ruler');

function frame(dt) {
  if (!paused) clock += dt;
  const ease = 1 - Math.exp(-dt * 3.2);
  mouse.sx += ((paused ? 0 : mouse.x) - mouse.sx) * ease;
  mouse.sy += ((paused ? 0 : mouse.y) - mouse.sy) * ease;

  book.setState(S.open, S.page);
  if (Math.floor(S.page + 0.55) !== lastPage) {
    lastPage = Math.floor(S.page + 0.55);
    sound.page();
  }

  // the picture being entered is simply the spread that is open
  const id = PLATE_ID[Math.round(S.page)];
  const here = id && portal.show(id);
  const u = portal.material.uniforms;
  const o = gsap.utils.clamp(0, 1, (S.dive - 0.5) / 0.26);
  // a picture that arrives late fades in rather than snapping
  late = !here ? 0 : S.dive < 0.4 ? 1 : Math.min(1, late + dt * 1.6);
  portal.visible = here && o > 0;
  u.uOpacity.value = o * late;
  // depth only wakes once the flat print has fully dissolved, so the two never ghost
  const deep = gsap.utils.clamp(0, 1, (S.dive - 0.76) / 0.24) ** 2;
  u.uDolly.value = (calm.matches ? 0.04 : 0.03 + S.dolly * 0.32) * deep;
  u.uView.value.set((mouse.sx * 0.05 + S.pan) * deep, -mouse.sy * 0.028 * deep);
  const top = 0.045 + Math.max(book.thickL, book.thickR) + 0.03;
  portal.position.y = top;
  u.uTime.value = clock;

  // inside a picture, never let the frame show the plate's edge
  let { px, py, pz, tx, ty, tz } = S;
  const tan = Math.tan((camera.fov * Math.PI) / 360);
  if (S.dive > 0) {
    const fitH = w.PLATE.h / 2 / tan;
    const fitW = w.PLATE.w / 2 / (tan * camera.aspect);
    const hgt = Math.min(2.63, fitH, fitW) * 0.97;
    const lim = Math.max(0, w.PLATE.w / 2 - hgt * tan * camera.aspect - 0.02);
    const k = S.dive ** 2;
    const cx = gsap.utils.clamp(-lim, lim, px);
    py += (top + hgt - 2.63) * k * (S.dive > 0.5 ? 1 : 0.5);
    px += (cx - px) * k;
    tx += (cx - tx) * k;
  }
  const sway = 1 - S.dive;
  // hold framing on squarer screens by stepping back
  const back = Math.max(1, 1.72 / camera.aspect);
  camera.position.set(tx + (px - tx) * (1 + (back - 1) * sway), ty + (py - ty) * (1 + (back - 1) * sway), tz + (pz - tz) * (1 + (back - 1) * sway));
  camera.position.x += mouse.sx * 0.55 * sway;
  camera.position.y -= mouse.sy * 0.35 * sway;
  camera.lookAt(tx, ty, tz);
  camera.updateMatrixWorld();

  const f = wob(clock) * S.lamp;
  w.key.intensity = 84 * f;
  w.spill.intensity = 9 * f;
  w.key.position.x = LAMP.x - 0.25 + Math.sin(clock * 5.1) * 0.018;
  w.moon.intensity = 34 * S.moon;
  w.scene.environmentIntensity = 0.12 + 0.3 * Math.min(1, S.lamp);
  w.flameMat.uniforms.uT.value = clock;
  w.flameMat.uniforms.uI.value = Math.min(1.2, S.lamp * (0.9 + 0.1 * f));
  w.fire.visible = S.lamp > 0.01 && S.dive < 0.95;
  w.fire.scale.setScalar(0.6 + 0.4 * Math.min(1, S.lamp));
  w.dustMat.uniforms.uT.value = clock;
  w.dustMat.uniforms.uI.value = Math.min(1, S.lamp) * (1 - S.dive);
  w.dust.visible = S.dive < 0.98;

  w.storm.update(S.storm, clock);
  w.cab.update(S.cube, S.swap);
  w.beads.update(S.beads, dt, 0.045 + book.thickR + 0.012);

  const dist = Math.hypot(px - tx, py - ty, pz - tz) * (1 + (back - 1) * sway);
  w.dofPass.enabled = S.dive < 0.6;
  const near = dist * (0.35 + 0.65 * S.focus);
  w.dof.cocMaterial.focusDistance = near;
  w.dof.cocMaterial.focusRange = 2.6 + S.storm * 5 + S.cube * 1.5;
  w.dof.bokehScale = S.focus < 1 ? 3.2 + (1 - S.focus) * 2 : 3.2;

  shade.style.opacity = S.shade;
  ruler.style.opacity = S.ruler;
  ruler.style.pointerEvents = S.ruler > 0.5 ? 'auto' : 'none';
  marker.style.transform = `translateX(${pct(S.year)}%)`;
  const mark = marks.findLast((m) => +m.dataset.y <= S.year + 0.1);
  if (mark !== cur) {
    cur?.removeAttribute('aria-current');
    mark?.setAttribute('aria-current', 'step');
    cur = mark;
  }

  // fully inside a picture the desk is hidden behind it, so do not draw it at all
  const now = S.dive > 0.985 && late === 1;
  if (now !== inside) {
    inside = now;
    for (const p of w.props) p.visible = !inside;
    book.visible = !inside;
    w.ao.enabled = !inside && w.quality() < 2;
    w.renderer.shadowMap.autoUpdate = !inside;
  }

  w.composer.render(dt);
  if (settled++ > 90) w.adapt(dt);
}

// ---- streaming -------------------------------------------------------------------
// Pages are written and pictures fetched a few spreads ahead of the reader, never all at once.
const NEAR = [0, 1, -1, 2, 3, -2];
const writable = (c) => !c.written && (!c.needs || w.img[c.needs]);
function write(c) {
  c.write();
  w.renderer.initTexture(c.texture);
}
function writeOpen() {
  // whatever is on show right now cannot wait for an idle moment
  for (const k of new Set([Math.floor(S.page), Math.ceil(S.page)])) for (const c of spreads[k]) if (writable(c)) write(c);
}
function stream() {
  const from = Math.round(S.page);
  if (heading === from) heading = null;
  const want = [];
  for (const k of heading === null ? [from] : [heading, from]) for (const d of NEAR) if (spreads[k + d]) want.push(k + d);
  for (const k of want) for (const c of spreads[k]) if (c.needs) w.fetchPicture(c.needs);
  // text pages cost no download, so spare moments go to writing the rest of the book
  for (const k of new Set([...want, ...spreads.keys()])) {
    const c = spreads[k].find(writable);
    if (c) return write(c);
  }
}
const idle = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 400 }) : (f) => setTimeout(f, 60);
const keepStreaming = () => {
  stream();
  setTimeout(() => idle(keepStreaming), 40);
};

gsap.ticker.lagSmoothing(0);
let last = performance.now();
gsap.ticker.add((time) => {
  lenis.raf(time * 1000);
  const t = performance.now();
  const dt = Math.min((t - last) / 1000, 0.3);
  last = t;
  if (ready && !document.hidden) {
    writeOpen();
    frame(dt);
  }
});

const mark = (n) => performance.mark(n);
const paint = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
scrollTo(0, 0);
mark('assets');
writeOpen();
tl.time(0);
S.lamp = 1;
frame(0.016);
await paint();
mark('lit');
settled = 0;
ready = true;
document.body.classList.add('ready');
gsap.from(S, { lamp: 0, moon: 0.2, duration: calm.matches ? 0 : 1.8, ease: 'power2.out' });
gsap.to('#loader', { autoAlpha: 0, duration: 0.8 });

// The set pieces are hidden until their moment. Compile their shaders in the background now,
// while the title is being read, so none of them hitches on entry.
w.warm().then(() => {
  mark('warm');
  idle(keepStreaming);
});

if (import.meta.env.DEV) window.__r = { S, tl, at, stops, w, lenis, yOf, frame, go: (t) => { lenis.scrollTo(yOf(t), { immediate: true, force: true }); } };
