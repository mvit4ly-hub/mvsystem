// La scena della pagina PC gaming: un PC in 3D che si monta pezzo per pezzo (sito/tre). Se il computer non ce la fa, o ha chiesto meno animazioni, resta l'immagine del PC finito.
MVOS.pc = (box, tasti, b, w, calmo) => {
  const { store } = MVOS, tela = box.querySelector('canvas'), [tl, tr] = tasti.children; let pc = null, carico = null, viva = false, via = false, caldo = false, attesa = 0, rgb = store.get('luci-pc', true) !== false;
  const scrivi = () => { tl.textContent = rgb ? 'Luci: RGB' : 'Luci: blu e giallo'; tl.title = rgb ? 'Passa al blu e giallo' : 'Passa alle luci RGB'; }; scrivi();
  const immagine = () => { box.className = 'scena-pc fermo'; pc?.fine(); pc = api.pc = null; }, misura = () => pc?.dim(box.clientWidth, box.clientHeight, w.scala || 1), ro = new ResizeObserver(misura); ro.observe(box);
  async function monta() {
    if (calmo) return immagine(); if (pc) return pc.monta(); if (carico) return;
    try {
      carico = import(document.getElementById('tre').href); const m = await carico; if (via) return; const p = await m.creaPC(tela, { lento: immagine, fissa: window.PC_FISSA, rgb }); if (via) return p.fine();
      pc = api.pc = p; tela.ridisegna = () => p.foto(); misura(); pc.monta(); box.className = 'scena-pc tre'; pc.viva(viva);
    } catch (e) { console.warn('3D non disponibile', e); if (!via) immagine(); }
  }
  const punta = e => { const r = b.getBoundingClientRect(); pc?.mouse((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1); }; b.addEventListener('pointermove', punta);
  tr.onclick = monta; tl.onclick = () => { rgb = !rgb; scrivi(); pc?.rgb(rgb); store.set('luci-pc', rgb); };
  const api = { pc: null, // on = si vede; qui = e' la pagina aperta: il montaggio parte quando ci si ferma, non mentre ci si passa sopra; vicino = si e' nei Servizi: intanto scarica
    viva(on, qui, vicino) { viva = on; pc?.viva(on); if (calmo) return immagine(); if (vicino && !caldo) { caldo = true; const h = document.getElementById('tre').href; ['libreria.js', 'pc.json', 'pc.bin', 'scheda.jpg'].forEach(f => fetch(new URL(f, h)).catch(() => {})); } clearTimeout(attesa); if (on && qui && !carico) attesa = setTimeout(monta, 350); }, fine() { via = true; clearTimeout(attesa); ro.disconnect(); b.removeEventListener('pointermove', punta); pc?.fine(); pc = null; } }; return api;
};
