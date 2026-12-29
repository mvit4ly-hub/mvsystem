// Le scene in 3D che si montano pezzo per pezzo (motore e scene in sito/tre). Se il computer non ce la fa, o ha chiesto meno animazioni, resta l'immagine della scena finita.
// modulo = file della scena; altri = file da scaricare in anticipo
MVOS.scena3d = (sezione, b, w, calmo, modulo, altri) => {
  const { store } = MVOS, box = sezione.querySelector('.scena-pc'), tela = box.querySelector('canvas'), [tl, tr] = sezione.querySelector('.pc-tasti').children, casa = document.getElementById('tre').href; let pc = null, carico = null, viva = false, via = false, caldo = false, attesa = 0, rgb = store.get('luci-pc', true) !== false;
  const scrivi = () => { tl.textContent = rgb ? 'Luci: RGB' : 'Luci: blu e giallo'; tl.title = rgb ? 'Passa al blu e giallo' : 'Passa alle luci RGB'; }; scrivi();
  const immagine = () => { box.className = 'scena-pc fermo'; pc?.fine(); pc = api.pc = null; }, misura = () => pc?.dim(box.clientWidth, box.clientHeight, w.scala || 1), ro = new ResizeObserver(misura); ro.observe(box);
  async function monta() {
    if (calmo) return immagine(); if (pc) return pc.monta(); if (carico) return;
    try {
      carico = import(new URL(modulo + new URL(casa).search, casa).href); const m = await carico; if (via) return; const p = await m.crea(tela, { lento: immagine, fissa: window.PC_FISSA, rgb }); if (via) return p.fine();
      pc = api.pc = p; tela.ridisegna = () => p.foto(); misura(); pc.monta(); box.className = 'scena-pc tre'; pc.viva(viva);
    } catch (e) { console.warn('3D non disponibile', e); if (!via) immagine(); }
  }
  const punta = e => { const r = b.getBoundingClientRect(); pc?.mouse((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1); }; b.addEventListener('pointermove', punta);
  tr.onclick = monta; tl.onclick = () => { const on = !rgb; MVOS.scena3d.tutte.forEach(s => s.luci(on)); };
  const api = { pc: null, luci(on) { rgb = on; scrivi(); pc?.rgb(rgb); store.set('luci-pc', rgb); }, // on = si vede; qui = e' la pagina aperta: il montaggio parte quando ci si ferma, non mentre ci si passa sopra; vicino = manca poco: intanto scarica
    viva(on, qui, vicino) { viva = on; pc?.viva(on); if (calmo) return immagine(); if (vicino && !caldo) { caldo = true; ['libreria.js', 'motore.js', ...altri].forEach(f => fetch(new URL(f, casa)).catch(() => {})); } clearTimeout(attesa); if (on && qui && !carico) attesa = setTimeout(monta, 350); },
    fine() { via = true; clearTimeout(attesa); MVOS.scena3d.tutte.delete(api); ro.disconnect(); b.removeEventListener('pointermove', punta); pc?.fine(); pc = null; } }; MVOS.scena3d.tutte.add(api); return api;
};
MVOS.scena3d.tutte = new Set();
