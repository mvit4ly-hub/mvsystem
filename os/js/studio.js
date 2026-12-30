// MV Studio, montaggio video. Il programma sta in js/studio/ e si carica solo quando si apre.
{
  const src = document.currentScript.src, QUI = src.replace(/studio\.js.*$/, 'studio/'), V = '?v=3d11d47f';
  MVOS.app({ id: 'studio', nome: 'MV Studio', titolo: 'MV Studio', icona: 'studio', w: 1280, h: 760, pieno: true, classe: 'studio', parole: 'video editor montaggio filmora premiere taglia sottotitoli film registra schermo', apri(b, w, arg) {
    b.innerHTML = '<p class="st-no">Apro MV Studio…</p>'; let via = null, chiuso = false; const file = arg ? [arg].flat() : []; w.arg = a => { if (a) file.push(...[a].flat()); };
    if (!document.getElementById('st-css')) { const l = document.createElement('link'); l.id = 'st-css'; l.rel = 'stylesheet'; l.href = QUI + 'studio.css' + V; document.head.append(l); }
    if (!window.VideoDecoder || !window.AudioDecoder) { b.innerHTML = '<p class="st-no">Questo browser non sa lavorare sui video. Apri il sistema con Chrome o Edge aggiornati.</p>'; return; }
    import(QUI + 'finestra.js' + V).then(m => { if (!chiuso) via = m.default(b, w, file.length ? file : null); }).catch(e => { console.error(e); if (!chiuso) b.innerHTML = '<p class="st-no">Non riesco ad aprire MV Studio. Controlla la connessione e riprova.</p>'; });
    return () => { chiuso = true; via?.(); };
  } });
  const prima = MVOS.svuotaDocumenti; MVOS.svuotaDocumenti = () => Promise.all([prima?.(), new Promise(r => { MVOS.chiudi('studio'); const q = indexedDB.deleteDatabase('mvstudio'); q.onsuccess = q.onerror = q.onblocked = r; })]);
}
