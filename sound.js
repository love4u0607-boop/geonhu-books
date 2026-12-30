/* Every sound is made on the spot with Web Audio, so there are no sound files to load. */
const Sound = (() => {
  let ctx = null, out = null, noise = null, on = true;
  try { on = localStorage.getItem('sound') !== 'off'; } catch {}
  const wake = () => {
    if (!on) return false;
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return false;
    if (!ctx) {
      ctx = new A(); out = ctx.createGain(); out.gain.value = 1.1; const c = ctx.createDynamicsCompressor(); out.connect(c).connect(ctx.destination);
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    return true;
  };
  const env = (t, peak, up, len) => { const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + up); g.gain.exponentialRampToValueAtTime(.0001, t + len); g.connect(out); return g; };
  const note = (f, at, len, peak = .2, type = 'sine', to) => { const t = ctx.currentTime + at, o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len); o.connect(env(t, peak, .008, len)); o.start(t); o.stop(t + len + .02); };
  const hiss = (at, len, peak, from, to, q = .8) => { const t = ctx.currentTime + at, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(); s.buffer = noise; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + len); s.connect(f).connect(env(t, peak, len * .35, len)); s.start(t, Math.random() * .5); s.stop(t + len + .02); };
  const bell = (f, at, len, peak) => { note(f, at, len, peak); note(f * 2.76, at, len * .5, peak * .28); };
  const page = at => { hiss(at, .26, .3, 900, 3800); hiss(at + .17, .09, .16, 2600, 1100); };
  const S = {
    tap: () => note(520, 0, .08, .24, 'sine', 700),
    page: () => page(0),
    open: () => { note(150, 0, .16, .3, 'triangle', 90); hiss(.02, .5, .2, 400, 1800); [.3, .48, .66, .84, 1.02].forEach(page); [784, 1047, 1319].forEach((f, i) => bell(f, 1.6 + i * .1, .6, .12)); },
    shutter: () => { hiss(0, .045, .5, 3200, 1800, 1.4); hiss(.085, .06, .4, 2200, 1200, 1.4); },
    card: () => { note(440, 0, .09, .2, 'sine', 660); note(880, .09, .16, .16); },
    oops: () => { note(330, 0, .13, .2, 'triangle'); note(262, .13, .22, .2, 'triangle'); },
    gem: () => [1047, 1319, 1568, 2093, 2637].forEach((f, i) => bell(f, i * .085, .75, .17)),
    gift: () => { [[523, 0], [659, .13], [784, .26], [1047, .39]].forEach(([f, t]) => { note(f, t, .3, .2, 'triangle'); note(f * 1.5, t, .3, .07); }); [523, 659, 784, 1047].forEach(f => note(f, .56, 1, .11, 'triangle')); [2093, 2637, 3136, 2637, 3520].forEach((f, i) => bell(f, .62 + i * .11, .6, .07)); }
  };
  return {
    play(n) { try { if (wake()) S[n](); } catch {} },
    get on() { return on; },
    toggle() { on = !on; try { localStorage.setItem('sound', on ? 'on' : 'off'); } catch {} if (on) this.play('card'); else ctx?.suspend().catch(() => {}); return on; }
  };
})();
