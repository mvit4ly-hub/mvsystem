// Motore di un piatto di DJ Console: legge il brano a velocita' variabile, avanti e indietro. Gira come AudioWorklet, o in riserva come ScriptProcessor.
(root => {
  class Piatto {
    constructor(sr) { this.sr = sr; this.L = this.R = null; this.n = 0; this.p = 0; this.v = 0; this.vel = 1; this.suona = false; this.frena = 0; this.tocco = false; this.meta = 0; this.vm = 0; this.loop = null; this.nota = false; this.xf = 0; this.xp = 0; this.gr = null; this.mix = 0; this.fine = false; }
    ordine(m) {
      switch (m.t) {
        case 'carica': this.L = m.L; this.R = m.R; this.n = m.L ? m.L.length : 0; this.p = m.p || 0; this.v = 0; this.suona = false; this.loop = null; this.gr = null; this.xf = 0; this.fine = false; this.tocco = false; break;
        case 'suona': this.suona = m.on; this.frena = m.freno || 0; this.fine = false; if (!this.frena) this.gr = null; break;
        case 'vel': this.vel = m.v; break;
        case 'vai': this.salta(m.p); if (!this.suona) this.xf = 0; this.fine = false; break;
        case 'sposta': this.salta(this.p + m.d); break;
        case 'tocco': this.tocco = m.on; this.meta = this.p; this.vm = this.v; this.gr = null; break;
        case 'gira': this.meta += m.d; break;
        case 'loop': this.loop = m.a === null ? null : [m.a, m.b]; if (this.loop && this.p >= m.b && m.dentro) this.salta(m.a + (this.p - m.a) % (m.b - m.a)); break;
        case 'nota': this.nota = m.on; this.gr = null; break;
        case 'indietro': this.v = -6 * this.vel; this.rit = 1; break;
      }
    }
    salta(q) { this.xp = this.p; this.xf = 256; this.p = Math.max(-this.sr, Math.min(this.n - 1, q)); this.gr = null; }
    leggi(d, p) { const i = Math.floor(p), f = p - i; if (i < 1 || i > this.n - 3) return i >= 0 && i < this.n ? d[i] * (1 - f) : 0; const a = d[i - 1], b = d[i], c = d[i + 1], e = d[i + 2]; return b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - e + f * (3 * (b - c) + e - a))); }
    // stessa nota a velocita' diversa: grani sovrapposti, agganciati dove l'onda combacia
    grano() { const H = this.H ||= Math.round(this.sr * .04), S = Math.round(this.sr * .011), M = 160, d = this.L; if (!this.gr) { this.gr = { a: this.p, b: this.p - H, i: 0 }; return; } const g = this.gr, c = Math.round(g.a + H), q = Math.round(this.p); let best = q, bs = -1e9; if (c > 0 && c + M * 6 < this.n && q - S > 0 && q + S + M * 6 < this.n) { const prova = (s, passo) => { let x = 0, e = 1e-6; for (let k = 0; k < M; k += passo) { const u = d[s + k * 6]; x += u * d[c + k * 6]; e += u * u; } return x / Math.sqrt(e); }; for (let s = q - S; s <= q + S; s += 6) { const r = prova(s, 2); if (r > bs) { bs = r; best = s; } } bs = -1e9; const b0 = best; for (let s = b0 - 5; s <= b0 + 5; s++) { const r = prova(s, 1); if (r > bs) { bs = r; best = s; } } } g.b = g.a; g.a = best; g.i = 0; }
    rendi(oL, oR) {
      const N = oL.length; if (!this.L || (!this.suona && !this.tocco && Math.abs(this.v) < 1e-4)) { oL.fill(0); oR.fill(0); this.v = 0; return; }
      const kv = 1 - Math.exp(-1 / (this.sr * .004)), km = 1 - Math.exp(-1 / (this.sr * .006)), kf = this.frena ? 1 / (this.sr * this.frena) : 0;
      for (let i = 0; i < N; i++) {
        let vt; if (this.tocco) { this.vm += ((this.meta - this.p) / (this.sr * .018) - this.vm) * km; vt = Math.max(-24, Math.min(24, this.vm)); this.v += (vt - this.v) * km * 2; }
        else { vt = this.suona ? this.vel : 0; if (this.rit) { this.v += .000022 * (44100 / this.sr) * 6; if (this.v >= 0) { this.v = 0; this.rit = 0; this.suona = false; this.fine = 'giro'; } } else if (kf && !this.suona) { this.v = Math.max(0, this.v - kf); } else this.v += (vt - this.v) * kv; }
        if (this.loop && this.suona && !this.tocco && this.p >= this.loop[1] && this.p < this.loop[1] + this.sr) { const [a, b] = this.loop; this.salta(this.p - (b - a)); }
        const stirato = this.nota && !this.tocco && this.suona && !this.rit && this.v > .5 && this.v < 2 && Math.abs(this.v - 1) > .0005; let l, r;
        if (stirato) { if (!this.gr || this.gr.i >= this.H) this.grano(); const g = this.gr, w = .5 - .5 * Math.cos(Math.PI * g.i / this.H), a = g.a + g.i, b = g.b + this.H + g.i; l = this.leggi(this.L, a) * w + this.leggi(this.L, b) * (1 - w); r = this.leggi(this.R, a) * w + this.leggi(this.R, b) * (1 - w); g.i++; } else { this.gr = null; l = this.leggi(this.L, this.p); r = this.leggi(this.R, this.p); }
        if (this.xf > 0) { const w = this.xf / 256; l = l * (1 - w) + this.leggi(this.L, this.xp) * w; r = r * (1 - w) + this.leggi(this.R, this.xp) * w; this.xp += this.v; this.xf--; }
        const g = Math.min(1, Math.abs(this.v) * 12); oL[i] = l * g; oR[i] = r * g; this.p += this.v; if (this.p > this.n + this.sr * .2 && this.suona && !this.tocco) { this.suona = false; this.v = 0; this.fine = 'fine'; } if (this.p < -this.sr) this.p = -this.sr;
      }
    }
  }
  if (typeof registerProcessor === 'function') registerProcessor('piatto', class extends AudioWorkletProcessor { constructor() { super(); this.m = new Piatto(sampleRate); this.c = 0; this.port.onmessage = e => { this.m.ordine(e.data); this.di(); }; } di() { const m = this.m; this.port.postMessage({ p: m.p, v: m.tocco || !m.suona || m.rit ? m.v : m.vel, t: currentTime, on: m.suona, fine: m.fine }); m.fine = false; } process(_, o) { const c = o[0]; this.m.rendi(c[0], c[1] || c[0]); if (++this.c >= (this.m.tocco || this.m.rit ? 4 : 12)) { this.c = 0; this.di(); } return true; } });
  else root.PIATTO = Piatto;
})(globalThis);
