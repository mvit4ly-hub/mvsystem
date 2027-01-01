// Le finestre del sito dentro MVSystem OS: Codice AI e Progetti. In piu' i render nella galleria.
{
  const { app, el, text, store } = MVOS, { esc } = MVOS.utili, C = window.MV;
  const missing = { email: 'da inserire', telefono: 'da inserire', piva: 'da inserire' };
  const page = id => (body) => { const t = text(id); t.querySelectorAll('[data-dato]').forEach(d => { d.textContent = C[d.dataset.dato] || missing[d.dataset.dato]; }); body.append(t); };
  const RENDER = [['sfondo-logo', 'Il marchio in metallo verniciato'], ['sfondo-pc', 'PC da gaming completo'], ['raffreddamento', 'Raffreddamento con display'], ['pc', 'Interno del PC'], ['cassa', 'Altoparlante da studio'], ['mixer', 'Mixer, cursori in primo piano'], ['telefono', 'App su telefono e circuito'], ['codice', 'Codice sullo schermo']].map(([k, t]) => { const f = (/^sfondo/.test(k) ? 'img/' : 'sito/img/') + k + '.jpg'; return [f, t, f]; });
  MVOS.render = RENDER; // le immagini "sfondo-" sono del sistema
  // chi aveva scelto un render come sfondo prima che le immagini cambiassero cartella lo ritrova
  { const s = store.get('sfondo', ''), v = /^img\/(cassa|codice|mixer|pc|raffreddamento|telefono)\.jpg$/; if (v.test(s)) store.set('sfondo', 'sito/' + s); }

  app({ id: 'ai', nome: 'Codice AI', icona: 'codice', w: 680, h: 560, classe: 'pagina', parole: 'intelligenza artificiale siti android gestionali', apri: page('ai') });

  /* ---------- progetti ---------- */
  const MINE = [['telefono', 'Telefono', 'Le mie app Android, da usare qui dentro come su un telefono vero.'], ['scrivi', 'Writer', 'Scrivi, impagina e salva documenti Word.'], ['fogli', 'Fogli', 'Tabelle, formule e grafici. Apre e salva file Excel.'], ['slide', 'Slide', 'Prepara e proietta presentazioni. Apre e salva file PowerPoint.'], ['disegno', 'Pixel', 'Fotoritocco e disegno con livelli, selezioni e filtri. Apre e salva file Photoshop.'], ['radio', 'Web Radio', 'MILIS WEB RADIO in diretta, con tredici visualizer sullo sfondo del desktop.'], ['mondo', 'Radio Mondo', 'Le web radio di tutti i paesi, da cercare per nome, paese e genere.'], ['player', 'MV Player', 'Suona i brani e le cartelle del tuo computer, con equalizzatore a cinque bande.'], ['calc', 'Calcolatrice', 'Parentesi, percentuali e cronologia.'], ['note', 'Blocco note', 'Salva da solo mentre scrivi.'], ['terminale', 'Terminale', 'Scrivi “aiuto” e vedi cosa sa fare.']];
  app({ id: 'progetti', nome: 'Progetti', icona: 'progetti', w: 720, h: 520, classe: 'pagina progetti', parole: 'app sviluppate portfolio lavori', apri(b) {
    b.innerHTML = `<h2>App che puoi provare</h2><p>Girano tutte qui, dentro MVSystem OS.</p><div class="lista">${C.progetti.map((p, i) => `<button data-apri="mio-${i}">${ICONE.app}<b>${esc(p.nome)}</b><span>${esc(p.testo || '')}</span></button>`).join('')}${MINE.map(([k, n, t]) => `<button data-apri="${k}">${ICONE[MVOS.apps.get(k)?.icona || k]}<b>${n}</b><span>${t}</span></button>`).join('')}</div>`;
  } });
  C.progetti.forEach((p, i) => app({ id: 'mio-' + i, nome: p.nome, icona: 'app', w: p.w || 960, h: p.h || 620, classe: 'esterna', parole: p.testo, apri(b) { if (!/^https:\/\//.test(p.url)) return void (b.textContent = 'L’indirizzo di questa app deve iniziare con https://'); const f = el('iframe'); f.src = p.url; f.title = p.nome; f.allow = 'autoplay; fullscreen; camera; microphone'; b.append(f); } }));
}
