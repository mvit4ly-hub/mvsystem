// I suoni del sito: tasti mentre il testo si scrive e disturbo quando un titolo va in tilt. Li calcola il browser, nessun file.
// I browser lasciano passare l'audio solo dopo il primo clic o tasto di chi guarda: prima di allora si resta in silenzio.
{
  const CHIAVE = 'mvos-suoni', caso = (a, b) => a + Math.random() * (b - a); let ctx = null, uscita = null, tasti = null, rumore = null, ultimo = 0;
  const pronto = () => ctx?.state === 'running' && MVOS.suoni.acceso, piano = () => MVOS.radio?.accesa ? .4 : 1; // se suona la radio, piu' piano
  function crea() {
    if (ctx) return; try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; } const f = ctx.sampleRate; uscita = ctx.createDynamicsCompressor(); uscita.threshold.value = -14; uscita.connect(ctx.destination);
    const buf = (dur, fn) => { const n = f * dur | 0, b = ctx.createBuffer(1, n, f), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = fn(i / f, i); return b; };
    tasti = Array.from({ length: 7 }, () => { const a = caso(210, 330), b = caso(1500, 2300), c = caso(3300, 4700), giu = caso(.048, .066); let p = 0; return buf(.11, t => { const r = Math.random() * 2 - 1, h = r - p; p = r; const v = t > giu ? t - giu : -1; return Math.sin(6.283 * a * t) * Math.exp(-t / .011) * .55 + Math.sin(6.283 * b * t) * Math.exp(-t / .0032) * .3 + Math.sin(6.283 * c * t) * Math.exp(-t / .0016) * .22 + h * Math.exp(-t / .0024) * .5 + (v >= 0 ? h * Math.exp(-v / .0018) * .16 + Math.sin(6.283 * b * 1.2 * v) * Math.exp(-v / .0022) * .09 : 0); }); });
    let q = 0; rumore = buf(.6, (t, i) => (i % 9 ? q : q = Math.random() * 2 - 1)); // rumore "digitale", a gradini
  }
  const suona = (nodo, vol, dove = 0) => { const g = ctx.createGain(); g.gain.value = vol * piano(); nodo.connect(g); if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = dove; g.connect(p); p.connect(uscita); } else g.connect(uscita); return g; };
  MVOS.suoni = {
    nodi() { return pronto() ? { ctx, collega: suona } : null; }, // per gli altri suoni del sito
    get acceso() { try { return localStorage.getItem(CHIAVE) !== 'no'; } catch { return true; } },
    set acceso(v) { try { localStorage.setItem(CHIAVE, v ? 'si' : 'no'); } catch { /* resta com'e' */ } },
    get attivo() { return !!pronto(); },
    tasto(lettera, forte) { if (!pronto()) return; const n = performance.now(); if (n - ultimo < (forte ? 40 : 74)) return; ultimo = n + (forte ? 0 : caso(-8, 22)); const s = ctx.createBufferSource(); s.buffer = tasti[Math.random() * tasti.length | 0]; s.playbackRate.value = lettera === ' ' ? caso(.68, .76) : caso(.92, 1.1); suona(s, (forte ? .3 : .13) * caso(.75, 1.1), caso(-.22, .22)); s.start(); },
    // uno per ogni scatto dell'immagine: f e' quanto e' forte
    disturbo(f) {
      if (!pronto() || !f) return; const t = ctx.currentTime, d = caso(.022, .055), x = Math.random(), dove = caso(-.7, .7);
      if (x < .62) { const o = ctx.createOscillator(); o.type = 'square'; const h = [62, 110, 220, 440, 880, 1760, 2640][Math.random() * 7 | 0] * caso(.94, 1.06); o.frequency.setValueAtTime(h, t); o.frequency.setValueAtTime(h * (Math.random() < .5 ? .5 : 1.5), t + d * .55); suona(o, .035 * f * (h < 200 ? 1.7 : h > 1500 ? .45 : 1), dove); o.start(t); o.stop(t + d); }
      if (x > .34) { const s = ctx.createBufferSource(), k = ctx.createBiquadFilter(); s.buffer = rumore; s.playbackRate.value = caso(.35, 1.9); k.type = 'bandpass'; k.frequency.value = caso(700, 5200); k.Q.value = .9; s.connect(k); suona(k, .15 * f, -dove); s.start(t, caso(0, .4), d * 1.1); }
    }
  };
  crea(); const sveglia = () => { crea(); ctx?.resume().then(() => { if (ctx.state === 'running') ['pointerdown', 'keydown', 'click'].forEach(e => removeEventListener(e, sveglia, true)); }).catch(() => {}); }; ['pointerdown', 'keydown', 'click'].forEach(e => addEventListener(e, sveglia, true));
}
