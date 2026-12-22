// A tiny typesetter for handwritten mathematics on a canvas.
// Each node measures itself {w, a, d} (width, ascent, descent) and draws at a baseline.

export const HAND = `"Cedarville Cursive", "Old Standard TT", serif`;
export const PRINT = `"Old Standard TT", serif`;
const SYMBOL = /[^\x20-\x7e]/;

const fontFor = (ch, size, print) =>
  print || SYMBOL.test(ch)
    ? `${/[α-ωπθ]/.test(ch) ? 'italic ' : ''}${size * (print ? 1 : 1.06)}px ${PRINT}`
    : `${size}px ${HAND}`;

export const t = (text, { print = false } = {}) => ({
  // split into runs so symbols the hand font lacks fall back to the print face
  runs: text.match(/[\x20-\x7e]+|[^\x20-\x7e]+/g) || [],
  measure(c, s) {
    let w = 0;
    for (const r of this.runs) {
      c.font = fontFor(r[0], s, print);
      w += c.measureText(r).width;
    }
    return { w, a: s * 0.74, d: s * 0.24 };
  },
  draw(c, x, y, s) {
    for (const r of this.runs) {
      c.font = fontFor(r[0], s, print);
      c.fillText(r, x, y);
      x += c.measureText(r).width;
    }
  },
});

const N = (n) => (typeof n === 'string' ? t(n) : n);

export const row = (...items) => {
  const k = items.map(N);
  return {
    measure(c, s) {
      return k.reduce(
        (m, i) => {
          const q = i.measure(c, s);
          return { w: m.w + q.w, a: Math.max(m.a, q.a), d: Math.max(m.d, q.d) };
        },
        { w: 0, a: 0, d: 0 },
      );
    },
    draw(c, x, y, s) {
      for (const i of k) {
        i.draw(c, x, y, s);
        x += i.measure(c, s).w;
      }
    },
  };
};

const stroke = (c, s, pts) => {
  c.lineWidth = Math.max(1.4, s * 0.045);
  c.lineCap = c.lineJoin = 'round';
  c.strokeStyle = c.fillStyle;
  c.beginPath();
  c.moveTo(...pts[0]);
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    // slight bow, as a pen makes
    c.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 - s * 0.012, x1, y1);
  }
  c.stroke();
};

export const frac = (a, b, k = 0.8) => {
  a = N(a);
  b = N(b);
  return {
    measure(c, s) {
      const A = a.measure(c, s * k);
      const B = b.measure(c, s * k);
      return { w: Math.max(A.w, B.w) + s * 0.4, a: A.a + A.d + s * 0.42, d: B.a + B.d - s * 0.1 };
    },
    draw(c, x, y, s) {
      const A = a.measure(c, s * k);
      const B = b.measure(c, s * k);
      const w = Math.max(A.w, B.w);
      const m = y - s * 0.26;
      a.draw(c, x + s * 0.2 + (w - A.w) / 2, m - A.d - s * 0.1, s * k);
      b.draw(c, x + s * 0.2 + (w - B.w) / 2, m + B.a + s * 0.14, s * k);
      stroke(c, s, [[x + s * 0.1, m], [x + w + s * 0.3, m - s * 0.02]]);
    },
  };
};

export const root = (n) => {
  n = N(n);
  return {
    measure(c, s) {
      const m = n.measure(c, s);
      return { w: m.w + s * 0.62, a: m.a + s * 0.16, d: m.d };
    },
    draw(c, x, y, s) {
      const m = n.measure(c, s);
      const top = y - m.a - s * 0.1;
      const bot = y + m.d * 0.7;
      stroke(c, s, [
        [x + s * 0.02, y - s * 0.22],
        [x + s * 0.14, y - s * 0.3],
        [x + s * 0.28, bot],
        [x + s * 0.48, top],
        [x + m.w + s * 0.58, top - s * 0.02],
      ]);
      n.draw(c, x + s * 0.54, y, s);
    },
  };
};

export const sup = (b, e) => {
  b = N(b);
  e = N(e);
  return {
    measure(c, s) {
      const B = b.measure(c, s);
      const E = e.measure(c, s * 0.62);
      return { w: B.w + E.w + s * 0.04, a: Math.max(B.a, B.a * 0.62 + E.a + E.d * 0.4), d: B.d };
    },
    draw(c, x, y, s) {
      const B = b.measure(c, s);
      b.draw(c, x, y, s);
      e.draw(c, x + B.w + s * 0.02, y - B.a * 0.62, s * 0.62);
    },
  };
};

export const paren = (n) => {
  n = N(n);
  return {
    measure(c, s) {
      const m = n.measure(c, s);
      return { w: m.w + s * 0.44, a: m.a, d: m.d };
    },
    draw(c, x, y, s) {
      const m = n.measure(c, s);
      const h = m.a + m.d;
      c.strokeStyle = c.fillStyle;
      c.lineWidth = Math.max(1.4, s * 0.045);
      c.lineCap = 'round';
      const arc = (px, dir) => {
        c.beginPath();
        c.moveTo(px + dir * s * 0.12, y - m.a);
        c.quadraticCurveTo(px - dir * s * 0.08, y - m.a + h / 2, px + dir * s * 0.12, y + m.d);
        c.stroke();
      };
      arc(x + s * 0.08, 1);
      n.draw(c, x + s * 0.22, y, s);
      arc(x + m.w + s * 0.36, -1);
    },
  };
};

// Draw a node, shrinking it if it would run past maxW. Returns the height used.
export function put(c, node, x, y, size, { maxW = Infinity, align = 'left', color = '#231a12', tilt = 0 } = {}) {
  node = N(node);
  let m = node.measure(c, size);
  if (m.w > maxW) {
    size *= maxW / m.w;
    m = node.measure(c, size);
  }
  c.save();
  c.fillStyle = color;
  c.translate(align === 'center' ? x - m.w / 2 : align === 'right' ? x - m.w : x, y);
  c.rotate(tilt);
  node.draw(c, 0, 0, size);
  c.restore();
  return m.a + m.d;
}

export function wrap(c, text, x, y, maxW, size, lead, { color = '#231a12', print = false, align = 'left' } = {}) {
  let line = '';
  const flush = () => {
    put(c, t(line, { print }), align === 'center' ? x + maxW / 2 : x, y, size, { color, align, tilt: print ? 0 : (Math.sin(y * 12.9) * 0.004) });
    y += lead;
  };
  for (const w of text.split(' ')) {
    const next = line ? `${line} ${w}` : w;
    if (t(next, { print }).measure(c, size).w > maxW && line) {
      flush();
      line = w;
    } else line = next;
  }
  if (line) flush();
  return y;
}
