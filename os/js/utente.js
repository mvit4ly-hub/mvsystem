// Il nome utente: lo si sceglie la prima volta che si entra in MVSystem OS e resta solo in questo browser.
{
  const { store, el } = MVOS, pulisci = s => String(s ?? '').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g, '').replace(/\s+/g, ' ').trim().slice(0, 24), buono = s => /[\p{L}\p{N}]/u.test(s);
  let nome = pulisci(store.get('utente', '')); if (!buono(nome)) nome = '';
  const mostra = () => { const b = document.getElementById('chi-sei'); b.children[0].textContent = nome ? [...nome][0].toUpperCase() : '?'; b.children[1].textContent = nome || 'Scegli il nome'; b.title = 'Cambia il nome utente'; };
  const U = MVOS.utente = {
    get nome() { return nome; }, get breve() { return nome.toLowerCase().replace(/\s+/g, '.'); },
    cambia(s) { s = pulisci(s); if (!buono(s)) return false; nome = s; store.set('utente', s); mostra(); return true; },
    // o = la schermata di avvio: il modulo prende il posto della scritta e si va avanti solo con un nome
    chiedi(o) {
      return new Promise(fatto => {
        const altri = [...document.body.children].filter(e => e !== o && !e.inert), f = el('form', 'ut-modulo', '<label class="ut-titolo" for="ut-nome">Scegli il tuo nome utente</label><div class="ut-riga"><input id="ut-nome" maxlength="24" placeholder="Nome" autocomplete="off" autocapitalize="words" spellcheck="false" aria-describedby="ut-nota"><button>Entra</button></div><p id="ut-nota" role="status">Resta salvato solo in questo browser.</p>' + (MVOS.intero.possibile ? '<p class="ut-intero">Per una migliore esperienza si avvia la modalità a schermo intero.<br>Puoi disattivarla premendo il tasto Esc.</p>' : '')); f.noValidate = true;
        const i = f.querySelector('input'), p = f.querySelector('p'); altri.forEach(e => { e.inert = true; }); o.classList.add('ut-chiede'); o.querySelector('.rv-scena').append(f); i.focus({ preventScroll: true });
        const ferma = e => e.stopPropagation(); f.addEventListener('keydown', ferma); i.oninput = () => { if (f.classList.contains('ut-no')) { f.classList.remove('ut-no'); p.textContent = 'Resta salvato solo in questo browser.'; } };
        f.onsubmit = e => { e.preventDefault(); if (!U.cambia(i.value)) { f.classList.remove('ut-no'); void f.offsetWidth; f.classList.add('ut-no'); p.textContent = 'Scrivi un nome per entrare.'; i.focus(); return; } if (MVOS.intero.possibile && !document.fullscreenElement) MVOS.intero.scambia(); /* il browser lo permette solo subito dopo il clic su Entra */ altri.forEach(x => { x.inert = false; }); f.remove(); o.classList.remove('ut-chiede'); fatto(nome); };
      });
    }
  };
  document.getElementById('chi-sei').onclick = () => MVOS.apri('impostazioni', { arg: 'account' }); mostra();
}
