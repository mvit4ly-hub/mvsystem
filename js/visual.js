// I visualizer della radio. Ognuno riceve la tela e i dati veri della musica: d.b = 64 bande da 0 a 1, d.o = forma d'onda, d.k = bassi, t = tempo.
{
  const TAU = Math.PI * 2, segno = document.createElement('div'); segno.innerHTML = ICONE.mv; const EMME = new Path2D(segno.querySelector('.emme').getAttribute('d')), VU = new Path2D(segno.querySelector('.vu').getAttribute('d'));
  const logo = (g, x, y, l) => { const k = l / 2073; g.save(); g.translate(x - l / 2, y - l / 2); g.scale(k, k); g.translate(20, 134); g.lineJoin = 'round'; g.lineWidth = 90; g.strokeStyle = '#fff'; g.stroke(EMME); g.stroke(VU); g.fillStyle = '#025dba'; g.fill(EMME); g.fillStyle = '#ffd01a'; g.fill(VU); g.restore(); };
  const val = (d, p) => { const x = Math.min(62.99, Math.max(0, p * 63)), i = x | 0; return d.b[i] + (d.b[i + 1] - d.b[i]) * (x - i); };
  const tondo = (g, x, y, r, c) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = c; g.fill(); };
  const picchi = new WeakMap(), storia = new WeakMap(), stelle = Array.from({ length: 260 }, (_, i) => [(i * .6180339) % 1 * TAU, (i * .3819) % 1, .35 + (i * .7548) % 1 * .65, i / 260]);

  const arcobaleno = (g, W, H, d, t) => { // quello della prima pagina, con la musica vera
    const u = Math.min(W / 900, H / 520), tinta = (p, a = 1) => `hsla(${(p * 300 + t * 26) % 360},96%,60%,${a})`, cx = W / 2, cy = H * .43, r = (92 + d.k * 20) * u;
    for (let i = 0; i < 60; i++) { const v = (t * .3 + i * .381) % 1, a = i * 2.399, q = r * 1.2 + v * 360 * u; g.globalAlpha = (1 - v) * (.25 + d.k * .75); tondo(g, cx + Math.cos(a) * q * 1.3, cy + Math.sin(a) * q, (1.5 + 3 * (1 - v)) * u, tinta(i / 60)); } g.globalAlpha = 1;
    const n = Math.min(96, W / 9 | 0), l = W / n; for (let i = 0; i < n; i++) { const p = Math.abs(i + .5 - n / 2) / (n / 2), h = Math.max(2, val(d, p) * H * .3); g.fillStyle = tinta(p, .92); g.beginPath(); g.roundRect(i * l + l * .16, H - h, l * .68, h + 4, [Math.min(4, l / 4), Math.min(4, l / 4), 0, 0]); g.fill(); }
    g.lineCap = 'round'; g.lineWidth = Math.max(1.5, 4.4 * u); for (let i = 0; i < 110; i++) { const q = Math.abs(i - 55) / 55, a = i / 110 * TAU + Math.PI / 2, v = 4 + val(d, q * .85) * 96 * u, c = Math.cos(a), s = Math.sin(a); g.strokeStyle = tinta(q); g.beginPath(); g.moveTo(cx + c * r, cy + s * r); g.lineTo(cx + c * (r + v), cy + s * (r + v)); g.stroke(); }
    tondo(g, cx, cy, r - 9 * u, '#0b2a57e6'); logo(g, cx, cy, r * 1.12);
  };
  const colonne = (g, W, H, d) => { // barre a segmenti, blu e gialle, con i picchi che scendono
    const n = Math.min(72, Math.max(16, W / 20 | 0)), l = W / n, alt = H * .56, s = Math.max(5, l * .42), pk = picchi.get(g) || picchi.set(g, new Float32Array(72)).get(g), tot = alt / s | 0;
    const f = g.createLinearGradient(0, H, 0, H - alt); f.addColorStop(0, '#025dba'); f.addColorStop(.5, '#4ba3ff'); f.addColorStop(.72, '#ffd01a'); f.addColorStop(1, '#fff3b8');
    g.fillStyle = f; g.beginPath(); for (let i = 0; i < n; i++) { const v = val(d, Math.abs(i + .5 - n / 2) / (n / 2)) * tot; pk[i] = Math.max(v, pk[i] - tot * .011); for (let k = 0; k < v; k++) g.rect(i * l + l * .12, H - (k + 1) * s + 1.5, l * .76, s - 3); } g.fill();
    g.fillStyle = '#fff'; for (let i = 0; i < n; i++) if (pk[i] > .6) g.fillRect(i * l + l * .12, H - (pk[i] + 1.4) * s, l * .76, Math.max(1.5, s * .22));
  };
  const onde = (g, W, H, d, t) => { // nastri di luce che seguono la forma d'onda
    g.globalCompositeOperation = 'lighter'; const m = d.o.length / 2 | 0, C = ['#025dba', '#2f8bea', '#7cc0ff', '#ffd01a'];
    C.forEach((c, j) => { const A = H * (.2 + .07 * j) * (.35 + d.k * .9), y0 = H * .5 + (j - 1.5) * H * .035; g.beginPath(); for (let x = 0; x <= 120; x++) { const p = x / 120, e = Math.sin(p * Math.PI) ** 1.2, i = (p * m * (1 - j * .16) + j * 40) | 0, w = ((d.o[i] + d.o[i + 2] + d.o[i + 4]) / 3 - 128) / 128, y = y0 + (w * A * 1.5 + Math.sin(p * (5 + j) + t * (.9 + j * .23) + j) * H * .05) * e; x ? g.lineTo(p * W, y) : g.moveTo(0, y); }
      g.strokeStyle = c; g.lineJoin = 'round'; for (const [l, a] of [[H * .035, .1], [H * .014, .22], [Math.max(1.5, H * .0036), 1]]) { g.lineWidth = l; g.globalAlpha = a; g.stroke(); } }); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  };
  const anelli = (g, W, H, d, t) => { // il logo che pulsa e cerchi concentrici, uno per gruppo di frequenze
    const cx = W / 2, cy = H / 2, R = Math.min(W, H) * .47; g.lineCap = 'round';
    for (let j = 0; j < 7; j++) { const v = val(d, .02 + j * .13), r = R * (.36 + j * .1) + v * R * .05, sp = Math.max(1.5, R * (.008 + v * .034)), giro = t * (.16 + j * .05) * (j % 2 ? -1 : 1); g.strokeStyle = j % 3 === 2 ? '#ffd01a' : j % 2 ? '#4ba3ff' : '#0f74dc'; g.lineWidth = sp; for (let k = 0; k < 3; k++) { const a = giro + k * TAU / 3, l = TAU / 3 * (.14 + v * .8); g.globalAlpha = .3 + v * .7; g.beginPath(); g.arc(cx, cy, r, a, a + l); g.stroke(); } }
    g.globalAlpha = 1; logo(g, cx, cy, R * (.44 + d.k * .13));
  };
  const spazio = (g, W, H, d, t) => { // si vola tra le stelle, piu' veloci quando battono i bassi
    const cx = W / 2, cy = H / 2, M = Math.hypot(W, H) / 2, z = d.viaggio; g.lineCap = 'round';
    for (const [a, f, v, p] of stelle) { const q = (f + z * v) % 1, r = q * q * M * 1.1 + 6, l = r * (.035 + d.k * .16), b = val(d, p); g.globalAlpha = Math.min(1, q * 2.2) * (.4 + b * .6); g.strokeStyle = p < .18 ? '#ffd01a' : p < .6 ? '#5fb0ff' : '#e6f2ff'; g.lineWidth = .8 + q * 3.4 * (.5 + b); const A = a + t * .03; g.beginPath(); g.moveTo(cx + Math.cos(A) * r, cy + Math.sin(A) * r); g.lineTo(cx + Math.cos(A) * (r + l), cy + Math.sin(A) * (r + l)); g.stroke(); } g.globalAlpha = 1;
  };
  const montagne = (g, W, H, d, t) => { // lo spettro diventa un paesaggio che si allontana
    let s = storia.get(g); if (!s) storia.set(g, s = { r: [], t: 0 }); if (t - s.t > .07 || t < s.t) { s.t = t; s.r.unshift(Float32Array.from(d.b)); s.r.length = Math.min(s.r.length, 26); } const f = Math.min(1, (t - s.t) / .07), n = s.r.length;
    for (let j = n - 1; j >= 0; j--) { const p = Math.min(1, (j + f) / 26), y = H * (.96 - .56 * p ** .72), l = W * (1.12 - .62 * p), x0 = (W - l) / 2, h = H * .34 * (1 - p * .72), r = s.r[j]; g.beginPath(); for (let i = 0; i <= 64; i++) { const q = Math.abs(i - 32) / 32, v = r[Math.min(62, q * 58 | 0)] * (1 - q * .25), x = x0 + l * i / 64; i ? g.lineTo(x, y - v * h) : g.moveTo(x, y - v * h); }
      g.globalAlpha = (1 - p) ** .8; { const z = Math.min(1, p * 2.2); g.strokeStyle = `rgb(${mixa(255, 62, z) | 0},${mixa(208, 150, z) | 0},${mixa(26, 255, z) | 0})`; } g.lineWidth = 2.4 - p * 1.4; g.save(); g.lineTo(x0 + l, y + H * .1); g.lineTo(x0, y + H * .1); g.fillStyle = '#04101fd9'; g.fill(); g.restore(); g.beginPath(); for (let i = 0; i <= 64; i++) { const q = Math.abs(i - 32) / 32, v = r[Math.min(62, q * 58 | 0)] * (1 - q * .25), x = x0 + l * i / 64; i ? g.lineTo(x, y - v * h) : g.moveTo(x, y - v * h); } g.stroke(); } g.globalAlpha = 1;
  }, mixa = (a, b, k) => a + (b - a) * k;

  MVOS.visual = { arcobaleno: ['Arcobaleno', arcobaleno], colonne: ['Colonne', colonne], onde: ['Onde', onde], anelli: ['Anelli', anelli], spazio: ['Spazio', spazio], montagne: ['Montagne', montagne] };
}
