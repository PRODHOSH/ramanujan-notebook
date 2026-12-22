// Everything written, printed or pasted into the notebook. One canvas per page side.
import { lite } from './device.js';
import { t, row, frac, root, sup, paren, put, wrap, PRINT } from './ink.js';

export const PW = 1240;
export const PH = 1612; // matches the 2.0 x 2.6 page
const INK = '#22190f';
const RED = '#9c2a1a';
const FAINT = 'rgba(60,44,26,.62)';

const rnd = (seed) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

function paper(seed) {
  const r = rnd(seed);
  const c = Object.assign(document.createElement('canvas'), { width: PW, height: PH });
  const x = c.getContext('2d');
  x.fillStyle = '#e3d3b0';
  x.fillRect(0, 0, PW, PH);
  // uneven ageing
  for (let i = 0; i < 46; i++) {
    const R = 120 + r() * 420;
    const px = r() * PW;
    const py = r() * PH;
    const g = x.createRadialGradient(px, py, 0, px, py, R);
    const dark = r() > 0.45;
    g.addColorStop(0, dark ? 'rgba(150,108,56,.075)' : 'rgba(255,246,220,.11)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, PW, PH);
  }
  // fibres
  for (let i = 0; i < 2600; i++) {
    x.strokeStyle = r() > 0.5 ? 'rgba(92,64,30,.07)' : 'rgba(255,250,232,.12)';
    x.lineWidth = 0.6 + r();
    const px = r() * PW;
    const py = r() * PH;
    const a = r() * 6.3;
    x.beginPath();
    x.moveTo(px, py);
    x.lineTo(px + Math.cos(a) * 16 * r(), py + Math.sin(a) * 16 * r());
    x.stroke();
  }
  // foxing
  for (let i = 0; i < 70; i++) {
    x.fillStyle = `rgba(128,74,28,${0.05 + r() * 0.13})`;
    x.beginPath();
    x.arc(r() * PW, r() * PH, 1 + r() * r() * 8, 0, 7);
    x.fill();
  }
  // handled, browned edges
  for (const [x0, y0, x1, y1] of [[0, 0, 110, 0], [PW, 0, PW - 110, 0], [0, 0, 0, 110], [0, PH, 0, PH - 130]]) {
    const g = x.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, 'rgba(104,64,24,.34)');
    g.addColorStop(0.35, 'rgba(120,78,32,.12)');
    g.addColorStop(1, 'rgba(120,78,32,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, PW, PH);
  }
  return c;
}

const sheets = [];
const sheet = (i) => (sheets[i] ??= paper([11, 977, 5051][i]));

const K = lite ? 0.65 : 1; // phones get smaller pages, which keeps them inside Safari's memory limit
let n = 0;
// A page starts as a scrap of plain paper and is only written when the story gets near it.
// `needs` names the picture it carries, if any.
function page(draw, { ruled = true, needs } = {}) {
  const c = Object.assign(document.createElement('canvas'), { width: 4, height: 4 });
  const x = c.getContext('2d');
  x.fillStyle = '#d9c8a4';
  x.fillRect(0, 0, 4, 4);
  const k = n++ % 3;
  let last = [];
  c.needs = needs;
  c.written = false;
  c.write = () => {
    c.width = PW * K;
    c.height = PH * K;
    x.scale(K, K);
    c.written = true;
    c.redraw(...last);
    c.texture.dispose(); // the canvas changed size, so the GPU copy has to be remade
    c.texture.needsUpdate = true;
  };
  c.forget = () => {
    c.width = c.height = 4;
    c.written = false;
    c.texture.dispose();
  };
  c.redraw = (...args) => {
    last = args;
    if (!c.written) return;
    x.globalAlpha = 1;
    x.drawImage(sheet(k), 0, 0);
    if (ruled) {
      x.strokeStyle = 'rgba(70,84,120,.13)';
      x.lineWidth = 1.6;
      for (let y = 190; y < PH - 80; y += 58) {
        x.beginPath();
        x.moveTo(60, y);
        x.lineTo(PW - 60, y + 1);
        x.stroke();
      }
    }
    draw?.(x, ...args);
  };
  return c;
}

function print(x, img, cx, cy, w, { tilt = 0, tone = 0.22, crop } = {}) {
  const [sx, sy, sw, sh] = crop || [0, 0, img.width, img.height];
  const h = (w * sh) / sw;
  const b = 16;
  x.save();
  x.translate(cx, cy);
  x.rotate(tilt);
  x.shadowColor = 'rgba(30,16,4,.55)';
  x.shadowBlur = 26;
  x.shadowOffsetY = 9;
  x.fillStyle = '#e9dfc6';
  x.fillRect(-w / 2 - b, -h / 2 - b, w + b * 2, h + b * 2);
  x.shadowColor = 'transparent';
  x.filter = 'grayscale(1) contrast(1.06) brightness(1.04)';
  x.drawImage(img, sx, sy, sw, sh, -w / 2, -h / 2, w, h);
  x.filter = 'none';
  x.globalCompositeOperation = 'multiply';
  x.fillStyle = `rgba(196,150,88,${tone + 0.2})`;
  x.fillRect(-w / 2, -h / 2, w, h);
  x.globalCompositeOperation = 'source-over';
  // paper corners holding the print
  x.fillStyle = '#3d2b1c';
  const q = 58;
  for (const [a, d] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const X = a * (w / 2 + b + 5);
    const Y = d * (h / 2 + b + 5);
    x.beginPath();
    x.moveTo(X, Y);
    x.lineTo(X - a * q, Y);
    x.lineTo(X, Y - d * q);
    x.fill();
  }
  x.restore();
  return h;
}

export const PLATE = { w: 3.7, h: (3.7 * 841) / 1870, z: -0.22 }; // world size on the spread
const plateSide = (pics, name, side, caption) =>
  page(
    (x) => {
      const img = pics[name];
      const u = PW / 2; // px per world unit
      const W = PLATE.w * u;
      const H = PLATE.h * u;
      const top = PH / 2 + PLATE.z * u - H / 2;
      x.save();
      x.translate(side === 'L' ? PW : 0, top);
      x.shadowColor = 'rgba(30,16,4,.4)';
      x.shadowBlur = 14;
      const k = Math.max(W / img.width, H / img.height);
      const sw = W / k;
      const sh = H / k;
      x.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, -W / 2, 0, W, H);
      x.restore();
      put(x, caption, side === 'L' ? 110 : PW - 110, top + H + 92, 46, { align: side === 'L' ? 'left' : 'right', color: FAINT });
    },
    { ruled: false, needs: name },
  );

// 1 - 5(1/2)^3 + 9(1.3/2.4)^3 - ... = 2/pi   (first letter to Hardy, 1913)
const bauer = row(
  '1 – 5', sup(paren(frac('1', '2')), '3'), ' + 9', sup(paren(frac('1·3', '2·4')), '3'), ' – 13',
  sup(paren(frac('1·3·5', '2·4·6')), '3'), ' + … = ', frac('2', 'π'),
);
const contFrac = row(
  frac('1', row('1 + ', frac(sup('e', '–2π'), row('1 + ', frac(sup('e', '–4π'), '1 + …', 0.92)), 0.92)), 0.94), ' = ',
);
const contFracR = row(
  paren(row(root(frac(row('5 + ', root('5')), '2')), ' – ', frac(row(root('5'), ' + 1'), '2'))), sup('e', '2π/5'),
);
const pi1914 = row(frac('1', 'π'), ' = ', frac(row('2', root('2')), '9801'), ' ', t('Σ', { print: true }), ' ', frac('(4k)! (1103 + 26390k)', row(sup('(k!)', '4'), sup(' 396', '4k'))));
const hr = row('p(n) ~ ', frac('1', row('4n', root('3'))), ' ', sup('e', row('π', root(frac('2n', '3')))));

export function nested(depth) {
  // sqrt(1 + 2 sqrt(1 + 3 sqrt(1 + ...)))
  const build = (k) => (k > depth ? null : root(k === depth ? `1 + ${k + 1}` : row(`1 + ${k + 1}`, build(k + 1))));
  return build(1);
}
export function nestedValue(depth) {
  let v = 1;
  for (let k = depth; k >= 1; k--) v = Math.sqrt(1 + (k + 1) * v);
  return v;
}

export const magic = ([A, B, C, D]) => [
  [A, B, C, D],
  [D + 1, C - 1, B - 3, A + 3],
  [B - 2, A + 2, D + 2, C - 2],
  [C + 1, D - 1, A + 1, B - 1],
];

export function buildPages(img) {
  const heading = (x, s, y = 160) => put(x, s, PW / 2, y, 62, { align: 'center' });

  // ---- live pages -------------------------------------------------------
  const square = page((x, date = [22, 12, 18, 87], hot = -1) => {
    heading(x, 'Magic squares');
    const m = magic(date);
    const s = 224;
    const x0 = PW / 2 - s * 2;
    const y0 = 330;
    x.strokeStyle = INK;
    for (let i = 0; i <= 4; i++) {
      x.lineWidth = i % 4 ? 3 : 5;
      x.beginPath();
      x.moveTo(x0 + i * s, y0 - 4);
      x.lineTo(x0 + i * s + 2, y0 + 4 * s + 3);
      x.moveTo(x0 - 4, y0 + i * s);
      x.lineTo(x0 + 4 * s + 4, y0 + i * s + 2);
      x.stroke();
    }
    m.forEach((r, i) => r.forEach((v, j) => {
      const lit = hot >= 0 && LINES[hot % LINES.length].some(([a, b]) => a === i && b === j);
      if (lit) {
        x.fillStyle = 'rgba(156,42,26,.16)';
        x.fillRect(x0 + j * s + 6, y0 + i * s + 6, s - 12, s - 12);
      }
      put(x, String(v), x0 + (j + 0.5) * s, y0 + (i + 0.64) * s, 98, { align: 'center', color: i === 0 || lit ? RED : INK });
    }));
    const sum = date.reduce((a, b) => a + b);
    put(x, `every line adds to ${sum}`, PW / 2, y0 + 4 * s + 130, 66, { align: 'center' });
  });

  const radical = page((x, depth = 3) => {
    heading(x, 'Question 289');
    put(x, row('Find the value of'), 110, 340, 58);
    const d = Math.min(depth, 9);
    put(x, row(nested(d), depth > 9 ? ' …' : ''), PW / 2, 660, 92, { maxW: PW - 170, align: 'center' });
    put(x, `= ${nestedValue(depth).toFixed(7)}`, PW / 2, 930, 104, { align: 'center', color: depth > 15 ? RED : INK });
    put(x, `after ${depth} root${depth > 1 ? 's' : ''}`, PW / 2, 1030, 54, { align: 'center', color: FAINT });
    if (depth > 15) put(x, 'It is 3.', PW / 2, 1240, 128, { align: 'center', color: RED, tilt: -0.02 });
  });

  const parts = page((x, k = 5, p = 7) => {
    heading(x, 'Partitions');
    put(x, row(`p(${k}) = ${p.toLocaleString('en-GB')}`), PW / 2, 330, 100, { align: 'center', maxW: PW - 180, color: RED });
  }, { ruled: false });

  // ---- spreads: [left, right] ------------------------------------------
  const S = [];
  S[0] = [
    page(null, { ruled: false }),
    page((x) => {
      const w = 800;
      x.globalAlpha = 0.88;
      x.drawImage(img.signature, PW / 2 - w / 2, 560, w, (w * 593) / 2500);
      x.globalAlpha = 1;
      put(x, 'Kumbakonam', PW / 2, 900, 62, { align: 'center', color: FAINT });
    }, { ruled: false }),
  ];
  S[1] = [plateSide(img, 'street', 'L', 'The temple street, at dusk'), plateSide(img, 'street', 'R', 'Kumbakonam, about 1892')];
  S[2] = [plateSide(img, 'slate', 'L', 'Slate, chalk, and an elbow'), plateSide(img, 'slate', 'R', 'the house on Sarangapani street')];
  S[3] = [
    page((x) => {
      heading(x, 'School');
      let y = 340;
      put(x, row('a + ar + ', sup('ar', '2'), ' + … = ', frac('a', '1 – r')), 120, y, 74);
      put(x, row(sup('x', '3'), ' + px = q'), 120, (y += 200), 74);
      put(x, row('x = ', root(row(frac('q', '2'), ' + ', root('…')), ), ' + …'), 120, (y += 210), 74);
      put(x, row(sup('x', '4'), ' : found my own way'), 120, (y += 200), 74);
      put(x, row(sup('x', '5'), ' : ?'), 120, (y += 190), 74, { color: RED });
      put(x, row(sup('e', 'ix'), ' = cos x + i sin x'), PW - 130, (y += 170), 84, { align: 'right' });
    }),
    square,
  ];
  S[4] = [
    page((x) => {
      const P = { print: true };
      const mid = (s, y, size) => put(x, t(s, P), PW / 2, y, size, { align: 'center', maxW: PW - 200 });
      mid('A SYNOPSIS', 360, 124);
      mid('of', 450, 46);
      mid('ELEMENTARY RESULTS', 570, 84);
      mid('in', 650, 46);
      mid('PURE MATHEMATICS', 770, 92);
      x.fillStyle = INK;
      x.fillRect(PW / 2 - 110, 850, 220, 3);
      mid('containing propositions, formulæ, and', 930, 44);
      mid('methods of analysis, with abridged demonstrations', 988, 44);
      mid('by G. S. CARR, M.A.', 1150, 58);
      mid('LONDON', 1370, 40);
      mid('1886', 1430, 48);
    }, { ruled: false }),
    page(null, { ruled: false }),
  ];
  S[5] = [
    page((x) => {
      heading(x, 'Infinite series');
      let y = 370;
      put(x, row('1 + ', frac('1', '2'), ' + ', frac('1', '3'), ' + ', frac('1', '4'), ' + … + ', frac('1', 'n'), ' – log n'), 110, y, 78, { maxW: PW - 200 });
      put(x, '= 0.577215664901533…', 110, (y += 170), 78, { color: RED });
      put(x, row('1 + 2 + 3 + 4 + … = –', frac('1', '12')), 110, (y += 280), 92);
      put(x, row(frac('1', sup('1', '2')), ' + ', frac('1', sup('2', '2')), ' + ', frac('1', sup('3', '2')), ' + … = ', frac(sup('π', '2'), '6')), 110, (y += 290), 80);
      put(x, row(t('∫', { print: true }), ' ', sup('e', row('–', sup('x', '2'))), ' dx = ', frac(root('π'), '2')), 110, (y += 270), 84);
    }),
    page((x) => {
      heading(x, 'Theorems, continued');
      put(x, bauer, 100, 380, 70, { maxW: PW - 190 });
      put(x, row(root(row('1 + ', root(row('1 + ', root('1 + …'))))), ' = ', frac(row('1 + ', root('5')), '2')), 110, 640, 78);
      put(x, row('φ(x) = ', frac('1', '1 – x'), ' + ', frac('x', sup('(1 – x)', '2')), ' + …'), 110, 900, 78);
      put(x, row(sup('1', '3'), ' + ', sup('2', '3'), ' + … + ', sup('n', '3'), ' = ', sup(paren(frac('n(n+1)', '2')), '2')), 110, 1160, 74, { maxW: PW - 200 });
      put(x, 'no proof given', PW - 130, 1390, 60, { align: 'right', color: RED });
    }),
  ];
  S[6] = [
    page((x) => {
      heading(x, 'First Arts examination');
      const rows = [['Mathematics', 'passed'], ['Every other subject', 'failed']];
      let y = 420;
      for (const [a, b] of rows) {
        put(x, a, 140, y, 76);
        put(x, b, PW - 150, y, 76, { align: 'right', color: b === 'failed' ? RED : INK });
        x.strokeStyle = 'rgba(40,28,14,.25)';
        x.lineWidth = 2;
        x.beginPath();
        x.moveTo(130, y + 40);
        x.lineTo(PW - 130, y + 42);
        x.stroke();
        y += 168;
      }
      put(x, 'Result', 140, 1010, 76);
      put(x, 'FAILED', PW / 2, 1230, 190, { align: 'center', color: RED, tilt: -0.05 });
    }),
    radical,
  ];
  S[7] = [plateSide(img, 'port', 'L', 'Accounts section, Madras Port Trust'), plateSide(img, 'port', 'R', '£20 a year, 1912')];
  S[8] = [
    page((x) => {
      put(x, 'Madras, 16th January 1913', PW - 110, 170, 54, { align: 'right' });
      put(x, 'Dear Sir,', 110, 300, 64);
      wrap(
        x,
        'I beg to introduce myself to you as a clerk in the Accounts Department of the Port Trust Office at Madras on a salary of only £20 per annum. I have had no university education but I have undergone the ordinary school course. After leaving school I have been employing the spare time at my disposal to work at Mathematics. I have not trodden through the conventional regular course … but I am striking out a new path for myself.',
        110, 420, PW - 220, 56, 87,
      );
    }),
    page((x) => {
      put(x, bauer, 90, 300, 70, { maxW: PW - 170 });
      put(x, contFrac, 90, 640, 78, { maxW: PW - 180 });
      put(x, contFracR, 170, 1010, 74, { maxW: PW - 260 });
      put(x, 'I remain, Dear Sir,', PW - 110, 1250, 58, { align: 'right' });
      put(x, 'Yours truly,', PW - 110, 1330, 58, { align: 'right' });
      x.globalAlpha = 0.9;
      x.drawImage(img.signature, PW - 660, 1370, 540, (540 * 593) / 2500);
      x.globalAlpha = 1;
    }),
  ];
  S[9] = [
    page((x) => {
      print(x, img.hardy, PW / 2, 700, 840, { tilt: -0.018 });
      put(x, 'G. H. Hardy, Trinity College', PW / 2, 1300, 58, { align: 'center' });
    }, { ruled: false, needs: 'hardy' }),
    page((x) => {
      put(x, 'Trinity College, Cambridge', PW - 110, 170, 54, { align: 'right' });
      put(x, '8 February 1913', PW - 110, 245, 54, { align: 'right' });
      wrap(
        x,
        'I was exceedingly interested by your letter and by the theorems which you state. You will however understand that, before I can judge properly of the value of what you have done, it is essential that I should see proofs of some of your assertions.',
        110, 440, PW - 220, 62, 96,
      );
    }),
  ];
  S[10] = [plateSide(img, 'ship', 'L', 'S.S. Nevasa, 17 March 1914'), plateSide(img, 'ship', 'R', 'Madras to London, 28 days')];
  S[11] = [plateSide(img, 'trinity', 'L', 'Great Court, Trinity College'), plateSide(img, 'trinity', 'R', 'the first winters')];
  S[12] = [
    page((x) => {
      heading(x, 'With Hardy at Cambridge');
      put(x, hr, PW / 2, 470, 104, { align: 'center', maxW: PW - 200 });
      const h = print(x, img.group, PW / 2, 1010, 960, { tilt: 0.012 });
      put(x, 'Ramanujan, centre. Hardy, far right.', PW / 2, 1010 + h / 2 + 100, 50, { align: 'center' });
    }, { ruled: false, needs: 'group' }),
    parts,
  ];
  S[13] = [
    page((x) => put(x, row(sup('1', '3'), ' + ', sup('12', '3')), PW / 2, PH - 170, 116, { align: 'center' }), { ruled: false }),
    page((x) => put(x, row(sup('9', '3'), ' + ', sup('10', '3')), PW / 2, PH - 170, 116, { align: 'center' }), { ruled: false }),
  ];
  S[14] = [plateSide(img, 'room', 'L', 'Madras, before dawn'), plateSide(img, 'room', 'R', 'April 1920')];
  S[15] = [
    page((x) => {
      print(x, img.portrait, PW / 2, 730, 830, { tilt: -0.012 });
      put(x, '1887 – 1920', PW / 2, 1450, 70, { align: 'center' });
    }, { ruled: false, needs: 'portrait' }),
    page((x) => {
      put(x, '12th January 1920', PW - 110, 170, 54, { align: 'right' });
      wrap(x, 'I discovered very interesting functions recently which I call “Mock” ϑ-functions.', 110, 330, PW - 220, 62, 96);
      put(x, row('f(q) = 1 + ', frac('q', sup('(1 + q)', '2')), ' + ', frac(sup('q', '4'), row(sup('(1 + q)', '2'), sup('(1 + q²)', '2'))), ' + …'), 100, 860, 74, { maxW: PW - 190 });
      put(x, row(sup('q', '1'), ',  ', sup('q', '4'), ',  ', sup('q', '9'), ',  ', sup('q', '16'), ' …'), 110, 1120, 74);
    }),
  ];
  S[16] = [
    page((x) => {
      heading(x, 'Series for π');
      put(x, pi1914, PW / 2, 520, 76, { align: 'center', maxW: PW - 150 });
      put(x, 'one term:   3.1415927', 130, 860, 66);
      put(x, 'two terms:  3.141592653589793', 130, 980, 66, { maxW: PW - 230 });
      put(x, 'eight new digits every term', 130, 1180, 60, { color: RED });
    }),
    page((x) => {
      heading(x, 'q-series');
      put(x, row('1 + ', frac('q', '1 – q'), ' + ', frac(sup('q', '4'), '(1 – q)(1 – q²)'), ' + …'), 110, 420, 82, { maxW: PW - 200 });
      put(x, row('= ', frac('1', '(1 – q)(1 – q⁴)(1 – q⁶)(1 – q⁹) …')), 110, 690, 82, { maxW: PW - 200 });
      x.globalAlpha = 0.88;
      x.drawImage(img.signature, PW - 760, 1120, 620, (620 * 593) / 2500);
      x.globalAlpha = 1;
    }),
  ];
  return { S, live: { square, radical, parts } };
}

// the ten lines of a 4x4 square
export const LINES = [
  ...[0, 1, 2, 3].map((i) => [0, 1, 2, 3].map((j) => [i, j])),
  ...[0, 1, 2, 3].map((j) => [0, 1, 2, 3].map((i) => [i, j])),
  [0, 1, 2, 3].map((i) => [i, i]),
  [0, 1, 2, 3].map((i) => [i, 3 - i]),
];

export function labelTexture(img) {
  const c = Object.assign(document.createElement('canvas'), { width: 900, height: 560 });
  const x = c.getContext('2d');
  x.drawImage(sheet(1), 100, 200, 900, 560, 0, 0, 900, 560);
  x.strokeStyle = '#3a2818';
  x.lineWidth = 5;
  x.strokeRect(34, 34, 832, 492);
  x.lineWidth = 1.5;
  x.strokeRect(46, 46, 808, 468);
  x.drawImage(img.signature, 130, 150, 640, (640 * 593) / 2500);
  x.fillStyle = '#3a2818';
  x.font = `44px ${PRINT}`;
  x.textAlign = 'center';
  x.fillText('Notebook', 450, 420);
  return c;
}

export function slipTexture() {
  // a small atlas of printed results, one per cell, for the storm of Carr's theorems
  const c = Object.assign(document.createElement('canvas'), { width: 1024, height: 1024 });
  const x = c.getContext('2d');
  const F = [
    row(sup('a', '2'), ' – ', sup('b', '2')), row(frac('n(n+1)', '2')), row(sup('e', 'iθ')), row(t('∫ x dx', { print: true })),
    row(root('1 + x')), row('sin 2θ'), row(frac('dy', 'dx')), row(sup('x', 'n'), ' – 1'),
    row(t('Σ', { print: true }), ' ', frac('1', 'n')), row('log (1+x)'), row(frac('π', '4')), row('cos nθ'),
    row(sup('(1+x)', 'n')), row(frac('a', 'sin A')), row('n!'), row(sup('tan', '–1'), ' x'),
  ];
  F.forEach((f, i) => {
    const X = (i % 4) * 256;
    const Y = Math.floor(i / 4) * 256;
    x.drawImage(sheet(i % 3), 200, 200, 256, 256, X, Y, 256, 256);
    put(x, f, X + 128, Y + 150, 62, { align: 'center', maxW: 210 });
  });
  return c;
}
