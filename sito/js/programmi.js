// La scena della seconda pagina: richiesta, codice, errore, correzione. Il codice mostrato e' il sorgente vero delle funzioni qui sotto
// (letto con toString), ed e' quello che disegna l'anteprima: prima la versione sbagliata, poi quella corretta. Per questo l'impaginazione delle funzioni conta.
MVOS.programmi = (box, passi, calmo) => {
  const TAU = Math.PI * 2, lim = k => Math.max(0, Math.min(1, k));
  /* cose di contorno, usate dalle funzioni mostrate */
  let scintille = [], corpo = [], mela = { x: 9, y: 3 }, griglia = [22, 10];
  const vertici = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], spigoli = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
  const esplodi = (L, A) => { const x = L * (.2 + Math.random() * .6), y = A * (.22 + Math.random() * .3), tinta = Math.random() * 360 | 0; for (let i = 0; i < 70; i++) { const a = i / 70 * TAU, v = (.35 + Math.random() * .65) * A / 70; scintille.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vita: 1, tinta: tinta + Math.random() * 40 | 0 }); } };
  const spostaMela = () => { do mela = { x: Math.random() * griglia[0] | 0, y: Math.random() * griglia[1] | 0 }; while (corpo.some(p => p.x === mela.x && p.y === mela.y)); };
  const disegna = (c, q) => { const { width: W, height: H } = c.canvas, d = c.getTransform().a, L = W / d, A = H / d, ox = (L - griglia[0] * q) / 2, oy = (A - griglia[1] * q) / 2; c.fillStyle = '#071832'; c.fillRect(0, 0, L, A); c.fillStyle = '#ffffff0a'; for (let x = 0; x < griglia[0]; x++) for (let y = x % 2; y < griglia[1]; y += 2) c.fillRect(ox + x * q, oy + y * q, q, q); c.fillStyle = '#ff5a4d'; c.beginPath(); c.arc(ox + (mela.x + .5) * q, oy + (mela.y + .5) * q, q * .36, 0, TAU); c.fill(); corpo.slice().reverse().forEach((p, i, l) => { const t = i === l.length - 1; c.fillStyle = t ? '#ffd01a' : `hsl(${212 - (l.length - i) * 2},90%,${60 - Math.min(24, (l.length - i) * 1.4)}%)`; c.beginPath(); c.roundRect(ox + p.x * q + 1, oy + p.y * q + 1, q - 2, q - 2, q * .28); c.fill(); }); };
  const quadrante = (c, x, y, r) => { c.clearRect(0, 0, x * 2, y * 2); c.fillStyle = '#0c2a55'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.lineWidth = 3; c.strokeStyle = '#4aa3ff'; c.stroke(); for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, g = i % 5 === 0; c.lineWidth = g ? 3 : 1; c.strokeStyle = g ? '#fff' : '#ffffff66'; c.beginPath(); c.moveTo(x + Math.cos(a) * r * (g ? .84 : .9), y + Math.sin(a) * r * (g ? .84 : .9)); c.lineTo(x + Math.cos(a) * r * .94, y + Math.sin(a) * r * .94); c.stroke(); } };
  const lancetta = (c, x, y, a, l, i) => { c.lineCap = 'round'; c.lineWidth = [6, 4, 2][i]; c.strokeStyle = ['#fff', '#cfe0f4', '#ffd01a'][i]; c.beginPath(); c.moveTo(x - Math.cos(a) * l * .15, y - Math.sin(a) * l * .15); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); c.lineCap = 'butt'; if (i === 2) { c.fillStyle = '#ffd01a'; c.beginPath(); c.arc(x, y, 5, 0, TAU); c.fill(); } };
  const linea = (c, p, q) => { c.lineWidth = 2.6; c.lineCap = 'round'; c.strokeStyle = '#ffd01a'; c.beginPath(); c.moveTo(...p); c.lineTo(...q); c.stroke(); c.fillStyle = '#6db4ff'; [p, q].forEach(z => { c.beginPath(); c.arc(...z, 4, 0, TAU); c.fill(); }); };

  /* i programmi: la prima versione ha un errore, la seconda no. Cambia una riga sola */
  const FUOCHI = [function fuochi(c, L, A) {
  c.fillStyle = 'rgba(3, 15, 34, .25)'
  c.fillRect(0, 0, L, A)
  if (Math.random() < .07) esplodi(L, A)
  for (const s of scintille) {
    s.x += s.vx
    s.y += s.vy
    s.vy -= 0.04
    s.vita -= 0.016
    c.fillStyle = `hsla(${s.tinta}, 95%, 65%, ${s.vita})`
    c.fillRect(s.x, s.y, 3, 3)
  }
}, function fuochi(c, L, A) {
  c.fillStyle = 'rgba(3, 15, 34, .25)'
  c.fillRect(0, 0, L, A)
  if (Math.random() < .07) esplodi(L, A)
  for (const s of scintille) {
    s.x += s.vx
    s.y += s.vy
    s.vy += 0.04
    s.vita -= 0.016
    c.fillStyle = `hsla(${s.tinta}, 95%, 65%, ${s.vita})`
    c.fillRect(s.x, s.y, 3, 3)
  }
}];
  const SERPENTE = [function serpente(c, q) {
  const testa = { ...corpo[0] }
  const dx = Math.sign(mela.x - testa.x)
  const dy = Math.sign(mela.y - testa.y)
  if (dx) testa.x += dx
  else testa.y += dy
  corpo.unshift(testa)
  const mangia = !dx && !dy
  if (mangia) spostaMela()
  corpo.pop()
  disegna(c, q)
}, function serpente(c, q) {
  const testa = { ...corpo[0] }
  const dx = Math.sign(mela.x - testa.x)
  const dy = Math.sign(mela.y - testa.y)
  if (dx) testa.x += dx
  else testa.y += dy
  corpo.unshift(testa)
  const mangia = !dx && !dy
  if (mangia) spostaMela()
  if (!mangia) corpo.pop()
  disegna(c, q)
}];
  const OROLOGIO = [function orologio(c, x, y, r) {
  const ora = new Date()
  const giri = [
    (ora.getHours() + ora.getMinutes() / 60) / 12,
    ora.getMinutes() / 60,
    ora.getSeconds() / 60
  ]
  quadrante(c, x, y, r)
  giri.forEach((g, i) => {
    const a = g * Math.PI * 2
    lancetta(c, x, y, a, r * [.5, .72, .82][i], i)
  })
}, function orologio(c, x, y, r) {
  const ora = new Date()
  const giri = [
    (ora.getHours() + ora.getMinutes() / 60) / 12,
    ora.getMinutes() / 60,
    ora.getSeconds() / 60
  ]
  quadrante(c, x, y, r)
  giri.forEach((g, i) => {
    const a = g * Math.PI * 2 - Math.PI / 2
    lancetta(c, x, y, a, r * [.5, .72, .82][i], i)
  })
}];
  const CUBO = [function cubo(c, L, A, t) {
  const m = A * .27
  const punti = vertici.map(([x, y, z]) => {
    const a = x * Math.cos(t) - z * Math.sin(t)
    const b = x * Math.sin(t) + z * Math.cos(t)
    const d = 1
    return [L / 2 + a * d * m, A / 2 + y * d * m]
  })
  c.clearRect(0, 0, L, A)
  for (const [i, j] of spigoli) {
    linea(c, punti[i], punti[j])
  }
}, function cubo(c, L, A, t) {
  const m = A * .27
  const punti = vertici.map(([x, y, z]) => {
    const a = x * Math.cos(t) - z * Math.sin(t)
    const b = x * Math.sin(t) + z * Math.cos(t)
    const d = 4 / (b + 4)
    return [L / 2 + a * d * m, A / 2 + y * d * m]
  })
  c.clearRect(0, 0, L, A)
  for (const [i, j] of spigoli) {
    linea(c, punti[i], punti[j])
  }
}];
  const azzera = { fuochi: () => { scintille = []; }, serpente: () => { corpo = [[6, 5], [5, 5], [4, 5], [3, 5]].map(([x, y]) => ({ x, y })); mela = { x: 14, y: 3 }; } };
  const gira = [
    (f, c, L, A) => { f(c, L, A); scintille = scintille.filter(s => s.vita > 0); },
    (f, c, L, A, t, n) => { if (n % 3 && corpo.disegnato) return; if (corpo.length > 34) azzera.serpente(); f(c, Math.min(L / (griglia[0] + 1), A / (griglia[1] + .8))); corpo.disegnato = true; },
    (f, c, L, A) => f(c, L / 2, A / 2, Math.min(L, A) * .43),
    (f, c, L, A, t) => f(c, L, A, t * .9)
  ];
  const ATTI = [['fuochi.js', 'Fammi dei fuochi d’artificio che partono da soli', FUOCHI, 'Le scintille cadono verso l’alto'], ['serpente.js', 'Un serpente che va a mangiare le mele', SERPENTE, 'Mangia ma non cresce'], ['orologio.js', 'Un orologio con l’ora vera', OROLOGIO, 'Le lancette sono avanti di un quarto di giro'], ['cubo.js', 'Un cubo in 3D che gira', CUBO, 'È piatto, manca la prospettiva']].map(([file, chiede, [no, si], guaio]) => { const a = String(no).split('\n'), b = String(si).split('\n'); return { file, chiede, no, si, guaio, righe: a, giusta: b.find((r, i) => r !== a[i]), riga: a.findIndex((r, i) => r !== b[i]), lung: a.map(r => r.length) }; });
  let tot = 0; ATTI.forEach(A => { const n = A.lung.reduce((s, x) => s + x, 0); A.da = tot; A.scritto = tot + .5 + A.chiede.length * .045; A.genera = A.scritto + .7; A.prova = A.genera + n / 88 + .35; A.trova = A.prova + 2.3; A.corregge = A.trova + 1.5; A.fatto = A.corregge + 1.5; A.fine = tot = A.fatto + 6; });

  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;'), colora = r => esc(r).replace(/(`[^`]*`|'[^']*')|\b(function|const|for|of|if|else|return|new)\b|(\b\d*\.?\d+\b)|([a-z]+)(?=\()/gi, (x, s, k, n, f) => s ? `<span class="of-s">${x}</span>` : k ? `<span class="of-k">${x}</span>` : n ? `<span class="of-n">${x}</span>` : `<span class="of-f">${x}</span>`);
  box.innerHTML = `<div class="of-vista"><header><b>Anteprima</b><span></span></header><canvas></canvas></div><div class="of-codice"><header>${ATTI.map(a => `<b>${a.file}</b>`).join('')}</header><div class="sc-chiede"><i>Io</i><span></span></div><div class="of-righe">${'<p><s></s><code></code></p>'.repeat(13)}</div><footer></footer></div>`;
  const tela = box.querySelector('canvas'), c = tela.getContext('2d'), righe = [...box.querySelectorAll('.of-righe p')], schede = [...box.querySelectorAll('.of-codice header b')], stato = box.querySelector('.of-vista header span'), chiede = box.querySelector('.sc-chiede span'), piede = box.querySelector('footer'); righe.forEach((r, i) => { r.firstChild.textContent = i + 1; });
  let W = 0, H = 0, D = 1, t = 0, prec = 0, raf = 0, viva = false, atto = -1, modo = '', passo = -1, n = 0; const metti = (e, s) => { if (e.textContent !== s) e.textContent = s; };
  function quadro() {
    const i = ATTI.findIndex(a => t < a.fine), A = ATTI[i];
    if (i !== atto) { atto = i; modo = ''; schede.forEach((s, j) => s.classList.toggle('su', j === i)); righe.forEach((r, j) => { r.hidden = j >= A.righe.length; r.lastChild.innerHTML = colora(A.righe[j] || ''); r.className = 'vuota'; r.lastChild.style.width = 0; r.k = -1; r.v = 0; }); }
    const s = Math.max(0, Math.floor((t - A.da - .5) / .045)); metti(chiede, A.chiede.slice(0, s)); chiede.classList.toggle('scrive', t < A.genera);
    let resta = Math.floor((t - A.genera) * 88), ora = -1; righe.forEach((r, j) => { if (j >= A.righe.length) return; let l = Math.max(0, Math.min(A.lung[j], resta)); if (resta > 0) ora = j; resta -= A.lung[j]; if (j === A.riga && t > A.corregge) { const ini = A.righe[j].search(/\S/), k = t - A.corregge, nuova = k > .4; if (nuova !== !!r.v) { r.v = nuova; r.lastChild.innerHTML = colora(nuova ? A.giusta : A.righe[j]); } l = nuova ? Math.floor(ini + (A.giusta.length - ini) * lim((k - .4) / .85)) : Math.floor(A.lung[j] - (A.lung[j] - ini) * lim(k / .35)); } if (r.k !== l) { r.k = l; r.lastChild.style.width = l + 'ch'; } });
    const scrive = t > A.genera && t < A.prova, qui = scrive ? ora : t > A.corregge && t < A.fatto ? A.riga : -1; righe.forEach((r, j) => { r.classList.toggle('vuota', !r.k && j > ora); r.classList.toggle('ora', j === qui); r.classList.toggle('sc-rotta', j === A.riga && t > A.trova && t < A.corregge + .4); r.classList.toggle('sc-buona', j === A.riga && t >= A.corregge + .4); });
    const p = t < A.genera ? 0 : t < A.prova ? 1 : t < A.corregge ? 2 : 3; if (p !== passo) { passo = p; passi.forEach((x, j) => x.classList.toggle('su', j === p)); }
    metti(piede, p === 0 ? 'Descrivo cosa mi serve' : p === 1 ? `L’AI scrive, riga ${ora + 1} di ${A.righe.length}` : t < A.trova ? 'Lo provo…' : t < A.corregge ? `${A.guaio}: riga ${A.riga + 1}` : t < A.fatto ? `Correggo la riga ${A.riga + 1}` : 'Ora funziona'); piede.className = t > A.trova && t < A.corregge ? 'no' : t > A.fatto ? 'si' : '';
    const m = t < A.prova ? 'ferma' : t < A.corregge + .4 ? 'no' : t < A.fatto - .2 ? 'attesa' : 'si'; metti(stato, m === 'ferma' ? '' : m === 'no' ? 'prima versione' : m === 'si' ? 'versione corretta' : ''); if (m !== modo) { modo = m; c.clearRect(0, 0, W, H); azzera[A.no.name]?.(); corpo.disegnato = false; }
    if (m === 'no' || m === 'si') { c.globalAlpha = 1; gira[i](m === 'no' ? A.no : A.si, c, W, H, t, n++); } else { c.clearRect(0, 0, W, H); const k = Math.min(W, H) * .1; for (let j = 0; j < 3; j++) { c.fillStyle = `rgba(109,180,255,${.16 + .5 * Math.max(0, Math.sin(t * 4 - j * .8))})`; c.beginPath(); c.arc(W / 2 + (j - 1) * k, H / 2, k * .24, 0, TAU); c.fill(); } }
  }
  function giro(o) { raf = requestAnimationFrame(giro); const d = o - prec; if (d < 30) return; prec = o; t = (t + Math.min(.1, d / 1000)) % tot; if (W) quadro(); }
  const misura = () => { W = tela.clientWidth; H = tela.clientHeight; D = Math.min(2, (devicePixelRatio || 1) * (+box.closest('.finestra')?.style.zoom || 1)); tela.width = W * D; tela.height = H * D; c.setTransform(D, 0, 0, D, 0, 0); corpo.disegnato = false; if (W) quadro(); }, ro = new ResizeObserver(misura); ro.observe(tela); azzera.serpente(); if (calmo) t = ATTI[2].fatto + 2; misura();
  return { viva(on) { on = on && !calmo; if (on === viva) return; viva = on; if (on) { prec = performance.now(); raf = requestAnimationFrame(giro); } else cancelAnimationFrame(raf); }, tempo(x) { t = x; quadro(); }, ATTI, tot, fine() { cancelAnimationFrame(raf); viva = false; ro.disconnect(); } };
};
