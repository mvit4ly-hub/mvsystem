// Il suono del vetro che va in pezzi: nessun file audio, lo calcola il browser. E' ogni volta diverso.
{
  const CHIAVE = 'mvos-suono-vetro', calmo = matchMedia('(prefers-reduced-motion: reduce)');
  let ctx = null, timbri = null, fine = null, timer = 0;
  const caso = (a, b) => a + Math.random() * (b - a);

  // un frammento di vetro che tintinna: pochi modi acuti non armonici, ognuno si spegne per conto suo
  function prepara() {
    if (timbri) return timbri; const f = 44100;
    const tin = Array.from({ length: 9 }, () => { const n = f * .55 | 0, d = new Float32Array(n), base = caso(1900, 3900);
      [1, 1.52, 2.31, 2.87, 3.9].forEach((r, k) => { const w = base * r * caso(.96, 1.04) / f * 6.28318, a = caso(.4, 1) / (1 + k * .55), tau = caso(.035, .13) / (1 + k * .35) * f, ph = caso(0, 6.28); if (w > 2.9) return; for (let i = 0; i < n; i++) d[i] += Math.sin(w * i + ph) * a * Math.exp(-i / tau); });
      for (let i = 0; i < 70; i++) d[i] += caso(-1, 1) * (1 - i / 70) * .9; let m = 0; for (const v of d) m = Math.max(m, Math.abs(v)); return d.map((v, i) => v / m * Math.min(1, (n - i) / 900)); });
    const rumore = new Float32Array(f * 1.5 | 0).map(() => caso(-1, 1)); return timbri = { f, tin, rumore };
  }

  // x: da dove parte la rottura, 0 a sinistra e 1 a destra
  function componi(c, t0, x) {
    const { f, tin, rumore } = prepara(), buf = d => { const b = c.createBuffer(1, d.length, f); b.copyToChannel(d, 0); return b; }, T = tin.map(buf), R = buf(rumore);
    const tutto = c.createGain(), freno = c.createDynamicsCompressor(); tutto.gain.value = .62; freno.threshold.value = -9; freno.ratio.value = 8; freno.attack.value = .002; freno.release.value = .12; const dolce = c.createBiquadFilter(); dolce.type = 'highshelf'; dolce.frequency.value = 6500; dolce.gain.value = -9; tutto.connect(dolce); dolce.connect(freno); freno.connect(c.destination);
    // una stanza piccola intorno
    const n = c.sampleRate * .9 | 0, eco = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const d = eco.getChannelData(k); for (let i = 0; i < n; i++) d[i] = caso(-1, 1) * Math.exp(-i / (c.sampleRate * .16)); } const stanza = c.createConvolver(), umido = c.createGain(); stanza.buffer = eco; umido.gain.value = .2; stanza.connect(umido); umido.connect(tutto);
    const manda = (nodo, dove, vol) => { const g = c.createGain(); g.gain.value = vol; nodo.connect(g); let u = g; if (c.createStereoPanner) { u = c.createStereoPanner(); u.pan.value = Math.max(-1, Math.min(1, dove)); g.connect(u); } u.connect(tutto); u.connect(stanza); return g; };
    const posto = largo => (x * 2 - 1) * .7 + caso(-largo, largo);
    const soffio = (quando, dura, vol, tipo, freq, q = .7) => { const s = c.createBufferSource(), k = c.createBiquadFilter(), g = c.createGain(); s.buffer = R; k.type = tipo; k.frequency.value = freq; k.Q.value = q; g.gain.setValueAtTime(vol, quando); g.gain.exponentialRampToValueAtTime(.0008, quando + dura); s.connect(k); k.connect(g); manda(g, posto(.1), 1); s.start(quando, caso(0, 1.4 - Math.min(1.3, dura))); s.stop(quando + dura); };
    const pezzo = (quando, vol, rate, largo) => { const s = c.createBufferSource(); s.buffer = T[Math.random() * T.length | 0]; s.playbackRate.value = rate; manda(s, posto(largo), vol); s.start(quando); };
    // 1. il colpo
    const o = c.createOscillator(), og = c.createGain(); o.frequency.setValueAtTime(170, t0); o.frequency.exponentialRampToValueAtTime(48, t0 + .12); og.gain.setValueAtTime(.9, t0); og.gain.exponentialRampToValueAtTime(.001, t0 + .2); o.connect(og); manda(og, posto(0), 1); o.start(t0); o.stop(t0 + .22);
    soffio(t0, .05, 1.1, 'highpass', 2200); soffio(t0, .14, .5, 'bandpass', 900);
    // 2. le crepe che corrono, sempre piu' rade
    for (let t = .015; t < .38; t += caso(.006, .034)) { soffio(t0 + t, caso(.008, .025), caso(.25, .8), 'highpass', caso(2500, 6000)); if (Math.random() < .4) pezzo(t0 + t, caso(.05, .16), caso(1.1, 1.7), .3); }
    // 3. la lastra esplode, insieme all'immagine
    const b = t0 + .41; soffio(b, .1, 1.2, 'highpass', 1500); soffio(b, .5, .65, 'highpass', 3800); soffio(b + .03, .95, .22, 'highpass', 6200); soffio(b, .22, .7, 'bandpass', 1300);
    for (let i = 0; i < 34; i++) pezzo(b + Math.random() ** 1.6 * .3, caso(.14, .42), caso(.75, 1.7), .7);
    // 4. la pioggia di schegge
    for (let i = 0; i < 62; i++) { const q = Math.random() ** 1.7; pezzo(b + .18 + q * 1.75, caso(.05, .3) * (1 - q * .8), caso(.85, 1.8), 1); }
    return tutto;
  }

  MVOS.suonoVetro = {
    get acceso() { try { return localStorage.getItem(CHIAVE) !== 'no'; } catch { return true; } },
    set acceso(v) { try { localStorage.setItem(CHIAVE, v ? 'si' : 'no'); } catch { /* resta com'e' */ } },
    // durante il clic: cosi' il browser lascia passare l'audio
    sveglia() { if (!this.acceso || calmo.matches) return; clearTimeout(timer); try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); prepara(); } catch { ctx = null; } },
    parti(x) { if (!ctx || !this.acceso || calmo.matches) return; try { const g = componi(ctx, ctx.currentTime + .01, x); fine = () => { g.gain.setTargetAtTime(0, ctx.currentTime, .05); }; timer = setTimeout(() => { ctx.close(); ctx = null; fine = null; }, 5000); } catch (e) { console.warn('suono', e); } },
    zitto() { fine?.(); }, componi
  };
}
