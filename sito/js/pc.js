// La scena della prima pagina: un PC in 3D che si monta pezzo per pezzo (sito/tre). Se il computer non ce la fa, o ha chiesto meno animazioni, resta l'immagine del PC finito.
MVOS.pc = (box, tasti, b, w, calmo) => {
  const { store } = MVOS, tela = box.querySelector('canvas'), [tl, tr] = tasti.children; let pc = null, carico = null, viva = false, via = false, rgb = store.get('luci-pc', true) !== false;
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
  const api = { pc: null, viva(on) { viva = on; if (on && !carico) monta(); pc?.viva(on); }, fine() { via = true; ro.disconnect(); b.removeEventListener('pointermove', punta); pc?.fine(); pc = null; } }; return api;
};
