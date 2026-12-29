// Le scene in 3D delle pagine (sito/tre). Ordine: si scrive il testo, intanto la scena si prepara senza disegnare niente e si vede il caricamento; finito il testo, parte il montaggio.
// Il palco e' uno solo e passa da una pagina all'altra; dove non c'e' resta l'ultimo fotogramma. Se il computer non ce la fa, o ha chiesto meno animazioni, resta l'immagine della scena finita.
MVOS.scene3d = (b, w, sez, calmo, LISTA) => {
  const { store, el } = MVOS, tre = document.getElementById('tre').href, v = new URL(tre).search, tela = el('canvas', 'tela'), P = new Map(); tela.setAttribute('aria-hidden', 'true');
  let palco = null, facendo = null, via = false, rotto = calmo, cur = -1, su = -1, attiva = false, rgb = store.get('luci-pc', true) !== false;
  const modulo = f => import(new URL(f + v, tre).href);
  LISTA.forEach(([i, file, nome, tasto], n) => {
    const s = sez[i], box = el('div', 'scena-pc', `<img src="sito/img/${nome}-finale.jpg" alt="" loading="lazy"><canvas class="ferma" aria-hidden="true"></canvas><div class="attesa" data-foto="no" aria-hidden="true"><div class="at-piano"></div><div class="at-cubo">${['f', 'd', 's', 'x', 'a', 'b'].map(k => `<i class="${k}"></i>`).join('')}<div class="at-dentro">${['f', 'd', 's', 'x', 'a', 'b'].map(k => `<i class="${k}"></i>`).join('')}</div></div><div class="at-riga"><b>0%</b><u><s></s></u></div></div>`), tasti = el('div', 'pc-tasti', `<button data-luci></button><button data-rimonta>${tasto}</button>`);
    s.classList.add('con-scena'); s.prepend(box, el('div', 'velo2 lieve'), tasti); const p = { i, file, nome, box, ferma: box.querySelector('.ferma'), perc: box.querySelector('.at-riga b'), barra: box.querySelector('.at-riga s'), tl: tasti.children[0], scena: null, testo: false, partita: false, k: -1 };
    P.set(i, p); if (rotto) box.classList.add('fermo'); p.tl.onclick = () => { rgb = !rgb; scrivi(); palco?.rgb(rgb); store.set('luci-pc', rgb); }; tasti.children[1].onclick = () => { if (su === i) palco.monta(); };
  });
  const scrivi = () => P.forEach(p => { p.tl.textContent = rgb ? 'Luci: RGB' : 'Luci: blu e giallo'; p.tl.title = rgb ? 'Passa al blu e giallo' : 'Passa alle luci RGB'; }); scrivi();
  const immagini = () => { rotto = true; P.forEach(p => { p.box.className = 'scena-pc fermo'; }); palco?.fine(); palco = null; tela.remove(); su = -1; };
  const misura = () => { const p = P.get(su); if (p) palco?.dim(p.box.clientWidth, p.box.clientHeight, w.scala || 1); }, ro = new ResizeObserver(misura); P.forEach(p => ro.observe(p.box));
  const segna = (p, k) => { k = Math.round(k * 100); if (k === p.k) return; p.k = k; p.perc.textContent = k + '%'; p.barra.style.transform = `scaleX(${k / 100})`; };
  // prepara il palco (una volta) e la scena della pagina, senza mostrare niente
  async function prepara(p) {
    if (rotto || p.scena || p.lavoro) return p.lavoro; return p.lavoro = (async () => {
      const [motore, scena] = await Promise.all([modulo('motore.js'), modulo(p.file)]); if (via || rotto) return; if (!palco) palco = await (facendo ||= motore.creaPalco(tela, { lento: immagini, fissa: window.PC_FISSA, rgb })); if (via) return palco.fine(); tela.ridisegna = () => palco?.foto();
      p.scena = await palco.carica(p.nome, scena.default);
    })().catch(e => { console.warn('3D non disponibile', e); if (!via) immagini(); }).finally(() => { p.lavoro = null; });
  }
  // il testo e' finito e la scena e' pronta: si va in scena
  async function parti(p) {
    if (rotto || !p.testo || p.i !== cur || su === p.i || p.parte) return; p.parte = true; await prepara(p); if (!p.partita) { segna(p, 1); await new Promise(r => setTimeout(r, 180)); } p.parte = false; if (via || rotto || !p.scena || p.i !== cur || su === p.i) return;
    const q = P.get(su); if (q) { palco.foto(); try { q.ferma.width = tela.width; q.ferma.height = tela.height; q.ferma.getContext('2d').drawImage(tela, 0, 0); q.box.classList.add('fissa'); } catch {} q.box.classList.remove('tre'); }
    su = p.i; p.box.insertBefore(tela, p.box.querySelector('.attesa')); misura(); palco.mostra(p.scena); if (!p.partita) { p.partita = true; palco.monta(); } p.box.classList.add('tre'); p.box.classList.remove('fissa'); api.vedi(attiva);
  }
  const punta = e => { const r = b.getBoundingClientRect(); palco?.mouse((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1); }; b.addEventListener('pointermove', punta);
  const api = {
    get palco() { return palco; }, get su() { return su; }, get passo() { const p = P.get(su); return p && p.i === cur ? p.scena.DEF.passo?.(p.scena.t / (1.12 / 24)) ?? -1 : -1; },
    // la pagina aperta e' cambiata
    pagina(i) { cur = i; const p = P.get(i); if (p && !rotto) { setTimeout(() => { if (cur === i && !via) prepara(p); }, 420); parti(p); } },
    // quanto testo e' gia' scritto, da 0 a 1; a 1 si parte
    testo(i, k) { const p = P.get(i); if (!p || p.testo) return; segna(p, Math.min(.96, k)); if (k >= 1) { p.testo = true; parti(p); } },
    // si disegna solo se la pagina col palco si vede davvero e nessun testo si sta scrivendo altrove
    vedi(on) { attiva = on; const p = P.get(su); let si = on && !!p; if (si) { const r = p.box.getBoundingClientRect(), z = b.getBoundingClientRect(); si = r.right > z.left + 2 && r.left < z.right - 2 && r.bottom > z.top + 2 && r.top < z.bottom - 2; } palco?.viva(si); },
    fine() { via = true; ro.disconnect(); b.removeEventListener('pointermove', punta); palco?.fine(); palco = null; }
  }; return api;
};
