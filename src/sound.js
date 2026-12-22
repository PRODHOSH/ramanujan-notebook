// A quiet room, made from filtered noise: lamp hiss, crackle, and paper.
export function createSound() {
  let ac, out, on = false;
  const noise = (sec) => {
    const b = ac.createBuffer(1, ac.sampleRate * sec, ac.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return b;
  };
  const start = () => {
    ac = new AudioContext();
    out = ac.createGain();
    out.gain.value = 0;
    out.connect(ac.destination);
    const n = ac.createBufferSource();
    n.buffer = noise(4);
    n.loop = true;
    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 260;
    const g = ac.createGain();
    g.gain.value = 0.085;
    n.connect(lp).connect(g).connect(out);
    n.start();
    setInterval(() => on && !document.hidden && Math.random() < 0.4 && burst(0.012, 2600, 0.04), 380);
  };
  const burst = (len, freq, vol, sweep = 1) => {
    const s = ac.createBufferSource();
    s.buffer = noise(len + 0.02);
    const f = ac.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = 0.7;
    f.frequency.setValueAtTime(freq, ac.currentTime);
    f.frequency.exponentialRampToValueAtTime(freq * sweep, ac.currentTime + len);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(vol, ac.currentTime + len * 0.3);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + len);
    s.connect(f).connect(g).connect(out);
    s.start();
  };
  return {
    toggle() {
      if (!ac) start();
      on = !on;
      ac.resume();
      out.gain.linearRampToValueAtTime(on ? 1 : 0, ac.currentTime + 0.5);
      return on;
    },
    page: () => on && burst(0.42, 1500, 0.24, 2.4),
    wood: () => on && burst(0.05, 700, 0.14, 0.6),
  };
}
