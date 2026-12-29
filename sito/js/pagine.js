// Le finestre del sito dentro MVSystem OS: Codice AI, Servizi, Progetti, Contatti. In piu' i render nella galleria e due comandi del terminale.
{
  const { app, el, text, store } = MVOS, { esc, copia: copy } = MVOS.utili, C = window.MV;
  const missing = { email: 'da inserire', telefono: 'da inserire', piva: 'da inserire' };
  const page = id => (body) => { const t = text(id); t.querySelectorAll('[data-dato]').forEach(d => { d.textContent = C[d.dataset.dato] || missing[d.dataset.dato]; }); body.append(t); };
  const RENDER = [['sfondo-logo', 'Il marchio in metallo verniciato'], ['sfondo-pc', 'PC da gaming completo'], ['raffreddamento', 'Raffreddamento con display'], ['pc', 'Interno del PC'], ['cassa', 'Altoparlante da studio'], ['mixer', 'Mixer, cursori in primo piano'], ['telefono', 'App su telefono e circuito'], ['codice', 'Codice sullo schermo']].map(([k, t]) => { const f = (/^sfondo/.test(k) ? 'img/' : 'sito/img/') + k + '.jpg'; return [f, t, f]; });
  MVOS.render = RENDER; // le immagini "sfondo-" sono del sistema
  // chi aveva scelto un render come sfondo prima che le immagini cambiassero cartella lo ritrova
  { const s = store.get('sfondo', ''), v = /^img\/(cassa|codice|mixer|pc|raffreddamento|telefono)\.jpg$/; if (v.test(s)) store.set('sfondo', 'sito/' + s); }

  app({ id: 'ai', nome: 'Codice AI', icona: 'codice', w: 680, h: 560, classe: 'pagina', parole: 'intelligenza artificiale siti android gestionali', apri: page('ai') });

  /* ---------- servizi ---------- */
  const SERV = [['s-android', 'App Android'], ['s-web', 'Piattaforme web'], ['s-gaming', 'PC gaming'], ['s-assistenza', 'Assistenza'], ['s-dati', 'Recupero dati']];
  app({ id: 'servizi', nome: 'Servizi', icona: 'servizi', w: 820, h: 560, classe: 'esplora', parole: 'assistenza pc gaming recupero dati android web riparazione virus', apri(b, w, arg) {
    b.innerHTML = `<nav aria-label="Servizi">${SERV.map(([k, t]) => `<button data-k="${k}">${t}</button>`).join('')}</nav><div class="pagina"></div>`; const box = b.lastChild;
    const show = k => { const t = text(k), z = el('div', 'azioni', '<button data-apri="contatti">Chiedi un preventivo</button>'); t.append(z); box.replaceChildren(t); box.scrollTop = 0; b.querySelectorAll('nav button').forEach(x => x.classList.toggle('su', x.dataset.k === k)); };
    b.querySelector('nav').onclick = e => { const t = e.target.closest('button'); if (t) show(t.dataset.k); }; w.arg = k => k && show(k); show(arg || SERV[0][0]);
  } });

  /* ---------- progetti ---------- */
  const MINE = [['telefono', 'Telefono', 'Le mie app Android, da usare qui dentro come su un telefono vero.'], ['scrivi', 'Writer', 'Scrivi, impagina e salva documenti Word.'], ['fogli', 'Fogli', 'Tabelle, formule e grafici. Apre e salva file Excel.'], ['slide', 'Slide', 'Prepara e proietta presentazioni. Apre e salva file PowerPoint.'], ['disegno', 'Pixel', 'Fotoritocco e disegno con livelli, selezioni e filtri. Apre e salva file Photoshop.'], ['radio', 'Radio', 'La radio di MV System in diretta, con cinquanta visualizer sullo sfondo del desktop.'], ['player', 'MV Player', 'Suona i brani e le cartelle del tuo computer, con equalizzatore a cinque bande.'], ['calc', 'Calcolatrice', 'Parentesi, percentuali e cronologia.'], ['note', 'Blocco note', 'Salva da solo mentre scrivi.'], ['terminale', 'Terminale', 'Scrivi “aiuto” e vedi cosa sa fare.']];
  app({ id: 'progetti', nome: 'Progetti', icona: 'progetti', w: 720, h: 520, classe: 'pagina progetti', parole: 'app sviluppate portfolio lavori', apri(b) {
    b.innerHTML = `<h2>App che puoi provare</h2><p>Girano tutte qui, dentro MVSystem OS.</p><div class="lista">${C.progetti.map((p, i) => `<button data-apri="mio-${i}">${ICONE.app}<b>${esc(p.nome)}</b><span>${esc(p.testo || '')}</span></button>`).join('')}${MINE.map(([k, n, t]) => `<button data-apri="${k}">${ICONE[MVOS.apps.get(k)?.icona || k]}<b>${n}</b><span>${t}</span></button>`).join('')}</div>`;
  } });
  C.progetti.forEach((p, i) => app({ id: 'mio-' + i, nome: p.nome, icona: 'app', w: p.w || 960, h: p.h || 620, classe: 'esterna', parole: p.testo, apri(b) { if (!/^https:\/\//.test(p.url)) return void (b.textContent = 'L’indirizzo di questa app deve iniziare con https://'); const f = el('iframe'); f.src = p.url; f.title = p.nome; f.allow = 'autoplay; fullscreen; camera; microphone'; b.append(f); } }));

  /* ---------- contatti ---------- */
  const CASI = [['Un’app o un sito con AI', 'Scrivi chi la userà e cosa deve poter fare. Bastano poche righe.'], ['Grafica o render 3D', 'Scrivi cosa vuoi mostrare e dove lo userai: sito, social, stampa.'], ['Un PC da gaming', 'Scrivi a cosa giochi, su che schermo e quanto vuoi spendere.'], ['Assistenza', 'Scrivi modello, sistema operativo e cosa succede. Copia il messaggio di errore, se c’è.'], ['Recupero dati', 'Spegni il dispositivo e non riaccenderlo. Scrivi di che tipo è e quali file ti servono di più.']];
  app({ id: 'contatti', nome: 'Contatti', icona: 'contatti', w: 600, h: 600, classe: 'pagina contatti', parole: 'email telefono preventivo scrivimi', apri(b) {
    let d = {}; try { d = JSON.parse(sessionStorage.getItem('mvos-richiesta')) || {}; } catch {}
    b.innerHTML = `<h2>Di cosa hai bisogno?</h2><form novalidate><div class="casi" role="radiogroup" aria-label="Argomento">${CASI.map((c, i) => `<label><input type="radio" name="caso" value="${i}"${i === (d.caso || 0) ? ' checked' : ''}><span>${c[0]}</span></label>`).join('')}</div><p class="guida" role="status"></p><div class="due"><label>Nome<input id="nome" autocomplete="name"></label><label>Email o telefono<input id="recapito"></label></div><label>Descrivi in breve<textarea id="testo" rows="4"></textarea></label><div class="azioni"><button>Prepara la richiesta</button></div></form><div class="esito" hidden><p role="status"></p><pre></pre><div class="azioni"><a hidden>Apri nella tua email</a><button class="altro">Copia il testo</button></div></div><p class="recapiti"></p>`;
    const f = b.querySelector('form'), g = k => f.querySelector('#' + k), caso = () => +f.caso.value, res = b.querySelector('.esito'), msg = res.querySelector('p'), pre = res.querySelector('pre'), a = res.querySelector('a'), cp = res.querySelector('button'); ['nome', 'recapito', 'testo'].forEach(k => { g(k).value = d[k] || ''; });
    const hint = () => { b.querySelector('.guida').textContent = CASI[caso()][1]; }; hint(); b.querySelector('.recapiti').textContent = `Email: ${C.email || missing.email}. Telefono: ${C.telefono || missing.telefono}.`;
    f.oninput = () => { hint(); try { sessionStorage.setItem('mvos-richiesta', JSON.stringify({ caso: caso(), nome: g('nome').value, recapito: g('recapito').value, testo: g('testo').value })); } catch {} };
    f.onsubmit = e => { e.preventDefault(); const miss = ['nome', 'recapito', 'testo'].find(k => !g(k).value.trim()); res.hidden = false; pre.hidden = cp.hidden = !!miss; a.hidden = !!miss || !C.email; if (miss) { msg.textContent = { nome: 'Manca il tuo nome.', recapito: 'Manca un’email o un telefono a cui risponderti.', testo: 'Manca la descrizione: bastano due righe.' }[miss]; return g(miss).focus(); } const t = `${CASI[caso()][0]}\n\n${g('testo').value.trim()}\n\n${g('nome').value.trim()}\n${g('recapito').value.trim()}`; pre.textContent = t; msg.textContent = C.email ? `La richiesta è pronta, manca solo l’invio a ${C.email}.` : 'La richiesta è pronta. L’indirizzo a cui inviarla è ancora da inserire.'; if (C.email) a.href = `mailto:${C.email}?subject=${encodeURIComponent(CASI[caso()][0])}&body=${encodeURIComponent(t)}`; res.scrollIntoView({ block: 'nearest' }); }; cp.onclick = () => copy(pre.textContent, cp, 'Copia il testo');
  } });

  MVOS.comandi = { servizi: ['cosa faccio', () => SERV.map(s => '- ' + s[1]).join('\n')], contatti: ['come scrivermi', () => `Email: ${C.email || missing.email}\nTelefono: ${C.telefono || missing.telefono}`] };
}
