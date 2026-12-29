// MVSystem OS: scrivania, icone, finestre, barra, menu. Le app si registrano con MVOS.app({...}) in app.js.
{
  const $ = id => document.getElementById(id), root = document.documentElement, clamp = (v, a, b) => Math.min(Math.max(a, b), Math.max(a, v));
  const store = { get(k, d) { try { const v = localStorage.getItem('mvos-' + k); return v === null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem('mvos-' + k, JSON.stringify(v)); } catch {} } };
  const RADICE = window.MV_RADICE || '', via = p => /^(img|telefono|mani)\//.test(p) ? RADICE + p : p; // dove stanno i file del sistema, se la pagina e' in un'altra cartella
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
  const apps = new Map(), wins = new Map(), desk = $('scrivania'), area = $('finestre'), BAR = 56;
  const W = () => innerWidth, H = () => innerHeight - BAR;
  let z = 10, active = null, count = 0;

  /* ---------- trascinamento unico per icone, finestre e bordi (mouse, dita, mano) ---------- */
  const drag = (ev, move, end) => {
    if (ev.button) return; const x0 = ev.clientX, y0 = ev.clientY, id = ev.pointerId; let moved = false;
    const m = e => { if (e.pointerId !== id) return; const dx = e.clientX - x0, dy = e.clientY - y0; if (!moved && Math.hypot(dx, dy) < 6) return; if (!moved) { moved = true; root.classList.add('trascina'); } move(dx, dy, e); };
    const u = e => { if (e.pointerId !== id) return; removeEventListener('pointermove', m); removeEventListener('pointerup', u); removeEventListener('pointercancel', u); root.classList.remove('trascina'); if (moved) { const stop = c => { c.stopPropagation(); c.preventDefault(); }; addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => removeEventListener('click', stop, { capture: true }), 60); } end?.(moved, e); };
    addEventListener('pointermove', m); addEventListener('pointerup', u); addEventListener('pointercancel', u);
  };

  /* ---------- icone ---------- */
  const CW = () => 104, CH = 104, PAD = () => 14;
  const rows = () => Math.max(1, Math.floor((H() - 12) / CH)), cols = () => Math.max(1, Math.floor((W() - PAD()) / CW()));
  let spots = store.get('icone', {});
  let scelte = store.get('sul-desktop', {}); // icone aggiunte o tolte a mano; le app nelle cartelle del menu partono solo dal menu
  const suDesk = a => scelte[a.id] ?? (a.scrivania !== false && !CARTELLE.some(c => c.soloMenu && c.app.includes(a.id))), shown = () => [...apps.values()].filter(suDesk), node = {};
  const togliIcona = id => { fissa(); scelte[id] = false; delete spots[id]; store.set('sul-desktop', scelte); store.set('icone', spots); icons(); };
  const fissa = () => shown().forEach(a => { if (node[a.id]?.isConnected) spots[a.id] = [+node[a.id].dataset.c, +node[a.id].dataset.r]; });
  function mettiIcona(id, x, y) { // nella casella libera piu' vicina al punto; senza punto, nella prima libera
    fissa(); delete spots[id]; scelte[id] = true; store.set('sul-desktop', scelte); if (x !== undefined) { const busy = new Set(shown().filter(a => a.id !== id).map(a => spots[a.id] + '')), c = (x - PAD()) / CW() - .5, q = (y - 10) / CH - .5; let best = null, bd = 1e9; for (let i = 0; i < cols(); i++) for (let j = 0; j < rows(); j++) if (!busy.has(i + ',' + j) && !coperta(i, j)) { const d = (i - c) ** 2 + (j - q) ** 2; if (d < bd) { bd = d; best = [i, j]; } } if (best) spots[id] = best; }
    store.set('icone', spots); icons(); pick([node[id]]);
  }
  const coperta = (c, r) => { const m = MVOS.meteo?.posto(); if (!m) return false; const x = PAD() + c * CW(), y = 10 + r * CH; return x + 90 > m.left && x < m.right && y + 90 > m.top && y < m.bottom; }; // sotto il riquadro del meteo non si mettono icone
  function layout() {
    const taken = new Set(), put = (id, c, r) => { taken.add(c + ',' + r); node[id].style.transform = `translate(${PAD() + c * CW()}px,${10 + r * CH}px)`; node[id].dataset.c = c; node[id].dataset.r = r; }, list = shown(), wait = [];
    list.forEach(a => { const s = spots[a.id]; if (s && s[0] < cols() && s[1] < rows() && !taken.has(s + '') && !coperta(...s)) put(a.id, ...s); else wait.push(a); });
    const cells = Array.from({ length: cols() * rows() }, (_, i) => [Math.floor(i / rows()), i % rows()]).filter(c => !coperta(...c)); let i = 0;
    wait.forEach(a => { while (cells[i] && taken.has(cells[i] + '')) i++; put(a.id, ...(cells[i] || [0, 0])); });
  }
  function icons() {
    $('icone').replaceChildren(); shown().forEach(a => {
      const b = node[a.id] = el('button', 'icona', ICONE[a.icona] + '<span></span>'); b.lastChild.textContent = a.nome; $('icone').append(b);
      b.addEventListener('click', () => open(a.id));
      b.addEventListener('pointerdown', ev => {
        const group = b.classList.contains('scelta') ? [...document.querySelectorAll('.icona.scelta')] : [b], from = group.map(g => [PAD() + g.dataset.c * CW(), 10 + g.dataset.r * CH]);
        if (!b.classList.contains('scelta')) pick([]);
        drag(ev, (dx, dy) => group.forEach((g, i) => { g.classList.add('volo'); g.style.transform = `translate(${from[i][0] + dx}px,${from[i][1] + dy}px)`; }), (moved, e) => {
          if (!moved) return; const dx = e.clientX - ev.clientX, dy = e.clientY - ev.clientY;
          const others = shown().filter(a => !group.includes(node[a.id])), busy = new Set(others.map(a => node[a.id].dataset.c + ',' + node[a.id].dataset.r)); others.forEach(a => { spots[a.id] = [+node[a.id].dataset.c, +node[a.id].dataset.r]; });
          group.forEach((g, i) => { g.classList.remove('volo'); let c = clamp(Math.round((from[i][0] + dx - PAD()) / CW()), 0, cols() - 1), r = clamp(Math.round((from[i][1] + dy - 10) / CH), 0, rows() - 1), best = null, bd = 1e9;
            for (let x = 0; x < cols(); x++) for (let y = 0; y < rows(); y++) if (!busy.has(x + ',' + y) && !coperta(x, y)) { const d = (x - c) ** 2 + (y - r) ** 2; if (d < bd) bd = d, best = [x, y]; }
            best ||= [0, 0]; busy.add(best + ''); spots[shown().find(a => node[a.id] === g).id] = best; });
          store.set('icone', spots); layout();
        });
      });
    }); layout();
  }
  const pick = list => document.querySelectorAll('.icona').forEach(i => i.classList.toggle('scelta', list.includes(i)));
  const tidy = () => { spots = {}; store.set('icone', spots); layout(); };
  desk.addEventListener('pointerdown', ev => {
    if (ev.target.closest('.icona,.meteo') || ev.button) return; focus(null); pick([]); const box = $('lazo');
    drag(ev, (dx, dy, e) => { const x = Math.min(ev.clientX, e.clientX), y = Math.min(ev.clientY, e.clientY), w = Math.abs(dx), h = Math.abs(dy); box.hidden = false; box.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; pick([...document.querySelectorAll('.icona')].filter(i => { const r = i.getBoundingClientRect(); return r.right > x && r.left < x + w && r.bottom > y && r.top < y + h; })); }, () => { box.hidden = true; });
  });

  /* ---------- finestre ---------- */
  // sugli schermi oltre 1080 (2K, 4K) solo il sito a tutto schermo si ingrandisce in proporzione, come se fosse a 1080; il sistema usa la risoluzione vera
  const scalaDi = w => w.app.addio && w.mode === 'max' && CSS.supports('zoom', '2') ? Math.max(1, Math.min(innerWidth / 1920, innerHeight / 940)) : 1;
  const setBox = (w, b) => { w.box = b; const f = w.scala = scalaDi(w); w.el.style.cssText = `left:${b.x / f}px;top:${b.y / f}px;width:${b.w / f}px;height:${b.h / f}px;z-index:${w.z}${f > 1 ? `;zoom:${f}` : ''}`; w.onsize?.(); };
  // un'app con "copre" (il sito) quando e' ingrandita e davanti prende tutto lo schermo, anche il posto della barra
  const copre = w => !!w && w === active && !!w.app.copre && w.mode === 'max' && !w.min, areaDi = w => copre(w) ? { x: 0, y: 0, w: W(), h: innerHeight } : area4(w.mode);
  const copri = () => { const c = copre(active); root.classList.toggle('copre', c); $('barra').inert = c; wins.forEach(w => { if (w.app.copre && w.mode === 'max') { const a = areaDi(w); if (a.h !== w.box.h || a.w !== w.box.w) setBox(w, a); } }); };
  const area4 = m => m === 'max' ? { x: 0, y: 0, w: W(), h: H() } : { x: m === 'sx' ? 0 : Math.ceil(W() / 2), y: 0, w: Math.floor(W() / 2), h: H() };
  function mode(w, m) { if (m && !w.mode) w.free = w.box; w.mode = m; w.el.classList.toggle('piena', !!m); w.el.classList.toggle('max', m === 'max'); w.big.setAttribute('aria-label', m === 'max' ? 'Ripristina' : 'Ingrandisci'); setBox(w, m ? areaDi(w) : fit(w.free || w.box)); copri(); save(); }
  const fit = b => { const w = Math.min(b.w, W()), h = Math.min(b.h, H()); return { w, h, x: clamp(b.x, 60 - w, W() - 60), y: clamp(b.y, 0, H() - 40) }; };
  function focus(w) {
    if (w && w.scriv !== qui) vai(w.scriv, true);
    active = w; wins.forEach(o => { const on = o === w; o.el.classList.toggle('attiva', on); o.tab.classList.toggle('attiva', on); on ? o.tab.setAttribute('aria-current', 'true') : o.tab.removeAttribute('aria-current'); });
    if (w) { w.z = ++z; w.el.style.zIndex = z; } document.title = w ? `${w.app.nome} · MVSystem OS` : 'MVSystem OS'; copri();
  }
  let qui = { nome: 'Desktop 1' }; const scrivanie = [qui];
  const top = () => [...wins.values()].filter(w => !w.min && w.scriv === qui).sort((a, b) => b.z - a.z)[0] || null;
  function minimize(w, on) { w.min = on; w.el.hidden = on || w.scriv !== qui; w.tab.classList.toggle('giu', on); on ? w.sleep?.() : w.onsize?.(); focus(on ? top() : w); save(); }
  function close(id) { const w = wins.get(id); if (!w) return; if (w.app.addio && w.avvio && !w.addio && !w.min && MVOS.riavvio && navigator.userActivation?.isActive) { w.addio = true; MVOS.riavvio(w.el, () => close(id)); return; } if (w.addio === true) w.addio = 1; w.done?.(); w.el.remove(); w.tab.remove(); wins.delete(id); const t = top(); focus(t); (t ? t.el : node[id] || $('avvio')).focus?.({ preventScroll: true }); save(); }
  const save = () => { try { sessionStorage.setItem('mvos-finestre', JSON.stringify([...wins.values()].sort((a, b) => a.z - b.z).map(w => [w.app.id, w.mode ? w.free : w.box, w.mode, w.min, scrivanie.indexOf(w.scriv)]))); sessionStorage.setItem('mvos-desktop', JSON.stringify(scrivanie.map(d => d.nome))); } catch {} };

  function open(id, opt = {}) {
    const app = apps.get(id); if (!app) return; hideAll(); let w = wins.get(id);
    if (w) { if (w.min) minimize(w, false); else focus(w); w.arg?.(opt.arg); if (!opt.quiet) w.el.focus({ preventScroll: true }); return w; }
    const e = el('section', 'finestra'), bar = el('header', 'titolo', `${ICONE[app.icona]}<h2></h2><div class="tasti"><button aria-label="Riduci a icona"><svg viewBox="0 0 16 16"><path d="M3 11h10"/></svg></button><button aria-label="Ingrandisci"><svg viewBox="0 0 16 16"><path class="q1" d="M3 3h10v10H3z"/><path class="q2" d="M3 6h7v7H3zM6 6V3h7v7h-3"/></svg></button><button aria-label="Chiudi" class="chiudi"><svg viewBox="0 0 16 16"><path d="M3.500 3.500l9 9M12.500 3.500l-9 9"/></svg></button></div>`), body = el('div', 'corpo ' + (app.classe || ''));
    bar.querySelector('h2').textContent = app.titolo || app.nome; e.tabIndex = -1; e.setAttribute('role', 'dialog'); e.setAttribute('aria-label', app.titolo || app.nome); e.append(bar, body); const [bMin, bMax, bClose] = bar.querySelectorAll('button'); if (app.copre && intero.possibile) { const bi = el('button', 'tasto-intero'); bi.onclick = () => intero.scambia(); bar.querySelector('.tasti').prepend(bi); intero.segna(bi); }
    const tab = el('button', 'scheda', ICONE[app.icona] + '<span></span>'); tab.lastChild.textContent = app.nome; tab.title = app.nome;
    w = { app, el: e, tab, body, big: bMax, z: ++z, mode: null, min: false, avvio: !!opt.avvio, scriv: opt.scriv || qui }; wins.set(id, w); area.append(e); $('aperte').append(tab);
    const ww = app.w || 640, hh = app.h || 480, n = count++ % 6; setBox(w, fit(opt.box || { w: ww, h: hh, x: clamp((W() - ww) / 2 + 60 + n * 28 - 56, 0, W() - Math.min(ww, W())), y: clamp((H() - hh) / 2 - 30 + n * 26 - 40, 0, H() - Math.min(hh, H())) }));
    const fisso = w.avvio && app.copre; if (fisso) e.classList.add('subito'); if (fisso) bMin.hidden = bMax.hidden = true; // il sito che si apre da solo resta a tutto schermo: si puo' solo chiudere
    bMin.onclick = () => minimize(w, true); bMax.onclick = () => mode(w, w.mode === 'max' ? null : 'max'); bClose.onclick = () => close(id); tab.oncontextmenu = ev => { ev.preventDefault(); hideAll(); contesto([...scrivanie.filter(d => d !== w.scriv).map(d => ['Sposta in ' + d.nome, () => sposta(w, d)]), ...(scrivanie.length < MASSIMO ? [['Sposta in un nuovo desktop', () => sposta(w, nuova())]] : []), ['Chiudi', () => close(id)]], ev); }; tab.onclick = () => active === w && !w.min ? minimize(w, true) : w.min ? minimize(w, false) : focus(w);
    e.addEventListener('pointerdown', () => { hideAll(); if (active !== w) focus(w); }, true);
    bar.addEventListener('dblclick', ev => { if (!fisso && !ev.target.closest('button')) mode(w, w.mode === 'max' ? null : 'max'); });
    bar.addEventListener('pointerdown', ev => {
      if (fisso || ev.target.closest('button')) return; let s = { ...w.box }, snap = null;
      drag(ev, (dx, dy, m) => {
        if (w.mode) { const f = w.free, k = (ev.clientX - w.box.x) / w.box.w; mode(w, null); s = { ...f, x: ev.clientX - f.w * k, y: 0 }; }
        setBox(w, { ...s, x: clamp(s.x + dx, 60 - s.w, W() - 60), y: clamp(s.y + dy, 0, H() - 40) });
        snap = m.clientY < 6 ? 'max' : m.clientX < 8 ? 'sx' : m.clientX > W() - 8 ? 'dx' : null; const g = $('aggancio'); g.hidden = !snap; if (snap) { const a = area4(snap); g.style.cssText = `left:${a.x}px;top:${a.y}px;width:${a.w}px;height:${a.h}px`; }
      }, moved => { $('aggancio').hidden = true; if (snap) { w.free = { ...s }; mode(w, snap); w.free = { ...s }; } else if (moved) save(); });
    });
    ['n', 's', 'o', 'e', 'no', 'ne', 'so', 'se'].forEach(d => { const h = el('i', 'bordo b-' + d); e.append(h); h.addEventListener('pointerdown', ev => { if (w.mode) return; const s = { ...w.box }; drag(ev, (dx, dy) => { const b = { ...s }, mw = 280, mh = 180; if (/e$/.test(d)) b.w = clamp(s.w + dx, mw, W() - s.x); if (/o$/.test(d)) { b.w = clamp(s.w - dx, mw, s.w + s.x); b.x = s.x + s.w - b.w; } if (/^s/.test(d)) b.h = clamp(s.h + dy, mh, H() - s.y); if (/^n/.test(d)) { b.h = clamp(s.h - dy, mh, s.h + s.y); b.y = s.y + s.h - b.h; } setBox(w, b); }, save); }); });
    w.done = app.apri?.(body, w, opt.arg); if (opt.mode || (app.pieno && !opt.box)) mode(w, opt.mode || 'max'); if (w.scriv !== qui) { w.min = !!opt.min; tab.classList.toggle('giu', w.min); e.hidden = tab.hidden = true; w.sleep?.(); } else if (opt.min) minimize(w, true); else focus(w); if (!opt.quiet) e.focus({ preventScroll: true }); save(); return w;
  }

  /* ---------- piu' desktop ----------
     ogni finestra sta su un desktop solo; icone, sfondo e radio sono comuni a tutti */
  const MASSIMO = 8; function nuova() { let n = 1; while (scrivanie.some(d => d.nome === 'Desktop ' + n)) n++; const d = { nome: 'Desktop ' + n }; scrivanie.push(d); segnaQui(); save(); return d; }
  function segnaQui() { const i = scrivanie.indexOf(qui) + 1, b = $('desktop'); b.title = `${qui.nome}. Apri la vista dei desktop`; b.setAttribute('aria-label', `Desktop: ${qui.nome}, ${i} di ${scrivanie.length}`); }
  let scivola = [], avvisa = 0; const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  function vai(d, senzaFuoco) { // passa a un altro desktop: le finestre di prima escono da un lato, le altre entrano
    if (!d || d === qui || document.querySelector('.riavvio') || active?.avvio && copre(active)) return false; scivola.forEach(f => f()); scivola = []; const verso = scrivanie.indexOf(d) > scrivanie.indexOf(qui) ? 1 : -1, anima = !calmo.matches && !document.hidden; qui = d;
    wins.forEach(w => { const dentro = w.scriv === qui, era = !w.el.hidden; w.tab.hidden = !dentro; if (dentro) { w.el.hidden = w.min; if (!w.min) w.onsize?.(); } const esce = !dentro && era; if (esce) { w.el.inert = true; w.sleep?.(); } const via = () => { if (w.scriv !== qui) w.el.hidden = true; w.el.inert = false; }; if (!esce && !(dentro && !w.min)) return; if (!anima) return via(); const X = verso * (W() + 40), a = w.el.animate([{ transform: `translateX(${esce ? 0 : X}px)` }, { transform: `translateX(${esce ? -X : 0}px)` }], { duration: 300, easing: 'cubic-bezier(.3,.75,.25,1)' }); const fine = () => { a.onfinish = null; a.cancel(); via(); }; a.onfinish = fine; scivola.push(fine); });
    segnaQui(); const c = $('cartello'); c.textContent = qui.nome; c.hidden = false; c.style.animation = 'none'; void c.offsetWidth; c.style.animation = ''; clearTimeout(avvisa); avvisa = setTimeout(() => { c.hidden = true; }, 1100); if (!senzaFuoco) { focus(top()); (active?.el || $('desktop')).focus({ preventScroll: true }); } save(); return true;
  }
  const accanto = n => vai(scrivanie[scrivanie.indexOf(qui) + n]);
  function sposta(w, d) { if (!d || w.scriv === d) return; w.scriv = d; const c = d === qui; w.tab.hidden = !c; w.el.hidden = !c || w.min; if (c) { if (!w.min) focus(w); } else { w.sleep?.(); if (active === w) focus(top()); } save(); }
  function togli(d) { if (scrivanie.length < 2) return; const i = scrivanie.indexOf(d), v = scrivanie[i ? i - 1 : 1]; if (d === qui) vai(v); wins.forEach(w => { if (w.scriv === d) sposta(w, v); }); scrivanie.splice(i, 1); segnaQui(); save(); }
  function vista() { // la panoramica: ogni desktop in miniatura con le sue finestre
    const v = $('panorama'), box = el('div', 'vi-fila'), stile = getComputedStyle(desk); v.replaceChildren(box, Object.assign(el('p'), { textContent: 'Trascina una finestra su un altro desktop per spostarla. Con Ctrl + Alt + freccia passi da un desktop all’altro.' }));
    scrivanie.forEach(d => { const c = el('div', 'vi-desk'), m = el('button', 'vi-mini'), n = el('input'), L = 288, k = L / W(); c.classList.toggle('vi-qui', d === qui); m.style.cssText = `width:${L}px;height:${Math.round(H() * k)}px`; m.style.backgroundImage = stile.backgroundImage; m.style.backgroundColor = stile.backgroundColor; m.setAttribute('aria-label', 'Vai a ' + d.nome + (d === qui ? ', attuale' : '')); m.onclick = () => { hideAll(); d === qui ? active?.el.focus({ preventScroll: true }) : vai(d); };
      [...wins.values()].filter(w => w.scriv === d).sort((a, b) => a.min - b.min || a.z - b.z).forEach((w, i) => { const f = el('span', 'vi-fin' + (w.min ? ' giu' : ''), ICONE[w.app.icona] + '<i></i>'), b = w.box; f.lastChild.textContent = w.app.nome; f.title = w.app.nome; f.style.cssText = w.min ? `left:${8 + i * 34}px;bottom:7px` : `left:${b.x * k}px;top:${b.y * k}px;width:${Math.max(56, b.w * k)}px;height:${Math.max(38, Math.min(b.h, H()) * k)}px`;
        f.addEventListener('pointerdown', ev => { if (ev.button) return; ev.stopPropagation(); const r = f.getBoundingClientRect(); let su = null, g = null; drag(ev, (dx, dy, e) => { if (!g) { g = f.cloneNode(true); g.classList.add('volo'); g.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`; v.append(g); f.style.opacity = .3; } g.style.transform = `translate(${dx}px,${dy}px)`; const t = document.elementsFromPoint(e.clientX, e.clientY).map(x => x.closest('.vi-desk,.vi-nuovo')).find(Boolean); if (su !== t) { su?.classList.remove('vi-sopra'); su = t; su?.classList.add('vi-sopra'); } }, mosso => { g?.remove(); f.style.opacity = ''; if (!mosso) { hideAll(); w.min ? minimize(w, false) : focus(w); w.el.focus({ preventScroll: true }); return; } const t = su && (su.classList.contains('vi-nuovo') ? scrivanie.length < MASSIMO && nuova() : su.dest); if (t) sposta(w, t); vista(); }); });
        f.addEventListener('click', e => e.stopPropagation()); m.append(f); });
      n.value = d.nome; n.maxLength = 24; n.setAttribute('aria-label', 'Nome del desktop'); n.title = 'Clicca per cambiare nome'; n.onchange = () => { d.nome = n.value.trim() || d.nome; segnaQui(); save(); }; n.onkeydown = e => { if (e.key === 'Enter') n.blur(); e.stopPropagation(); }; c.dest = d; c.append(m, n);
      if (scrivanie.length > 1) { const x = el('button', 'vi-via', '<svg viewBox="0 0 16 16"><path d="M4 4l8 8M12 4l-8 8"/></svg>'); x.setAttribute('aria-label', 'Chiudi ' + d.nome); x.title = 'Chiudi il desktop. Le sue finestre passano a quello accanto'; x.onclick = () => { togli(d); vista(); }; c.append(x); } box.append(c); });
    if (scrivanie.length < MASSIMO) { const b = el('button', 'vi-nuovo', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg><span>Nuovo desktop</span>'); b.style.height = Math.round(H() * 288 / W()) + 'px'; b.onclick = () => { nuova(); vista(); }; box.append(b); }
  }
  $('desktop').onclick = () => { const on = $('panorama').hidden; hideAll(); if (on) { $('panorama').hidden = false; $('desktop').setAttribute('aria-expanded', 'true'); vista(); } }; $('panorama').onclick = e => { if (e.target.id === 'panorama' || e.target.className === 'vi-fila') hideAll(); };
  let rotella = 0; $('desktop').addEventListener('wheel', e => { e.preventDefault(); if (Date.now() - rotella < 320) return; rotella = Date.now(); accanto(Math.sign(e.deltaY)); }, { passive: false });
  addEventListener('keydown', e => { if (!e.ctrlKey || !e.altKey || e.getModifierState('AltGraph') || !/^Arrow(Left|Right)$/.test(e.key) || document.querySelector('.riavvio')) return; e.preventDefault(); e.stopPropagation(); hideAll(); accanto(e.key === 'ArrowRight' ? 1 : -1); }, true);

  /* ---------- barra, menu, calendario ---------- */
  const campi = () => [$('cerca'), $('cerca-menu')]; // la ricerca c'e' nella barra e in cima al menu: scrivono la stessa cosa
  const hideAll = () => { ['menu', 'calendario', 'contesto', 'panorama'].forEach(i => { $(i).hidden = true; }); $('desktop').setAttribute('aria-expanded', 'false'); chiudiSotto(); $('avvio').setAttribute('aria-expanded', 'false'); campi().forEach(c => { c.value = ''; if (document.activeElement === c) c.blur(); }); };
  // cartelle del menu: si aprono di fianco, come in Windows. Cercando, le app dentro le cartelle si trovano lo stesso
  const CARTELLE = [{ nome: 'Office', icona: 'office', app: ['scrivi', 'fogli', 'slide'], soloMenu: true }, { nome: 'Grafica', icona: 'cgrafica', app: ['disegno', 'galleria'] }, { nome: 'Musica', icona: 'cmusica', app: ['radio', 'player'] }, { nome: 'Utility', icona: 'cutility', app: ['note', 'calc', 'terminale', 'mano'] }], voce = a => { const b = el('button', '', ICONE[a.icona] + '<span></span>'); b.lastChild.textContent = a.nome; b.onclick = () => open(a.id); b.title = 'Trascina sul desktop per creare l’icona';
    b.addEventListener('pointerdown', ev => { let g = null; drag(ev, (dx, dy, e) => { if (!g) { g = el('div', 'icona fantasma', ICONE[a.icona] + '<span></span>'); g.lastChild.textContent = a.nome; document.body.append(g); } g.style.transform = `translate(${e.clientX - 52}px,${e.clientY - 40}px)`; if (!$('menu').hidden && !e.target.closest?.('#menu,#sotto')) hideAll(); }, (moved, e) => { g?.remove(); if (!moved || e.type === 'pointercancel') return; if (e.clientY < H() && !document.elementFromPoint(e.clientX, e.clientY)?.closest('#menu,#sotto')) { hideAll(); mettiIcona(a.id, e.clientX, e.clientY); } }); });
    b.oncontextmenu = ev => { ev.preventDefault(); hideAll(); contesto([['Apri', () => open(a.id)], suDesk(a) ? ['Togli dal desktop', () => togliIcona(a.id)] : ['Metti sul desktop', () => mettiIcona(a.id)]], ev); }; return b; };
  let fuga = 0, aperta = null; const chiudiSotto = () => { clearTimeout(fuga); $('sotto').hidden = true; aperta?.setAttribute('aria-expanded', 'false'); aperta = null; };
  const apriSotto = (b, c, fuoco) => {
    clearTimeout(fuga); const s = $('sotto'); if (aperta !== b) { chiudiSotto(); aperta = b; b.setAttribute('aria-expanded', 'true'); s.setAttribute('aria-label', c.nome); s.replaceChildren(...c.app.filter(i => apps.has(i)).map(i => { const v = voce(apps.get(i)); v.setAttribute('role', 'menuitem'); return v; })); s.hidden = false;
      const m = $('menu').getBoundingClientRect(), r = b.getBoundingClientRect(), k = s.getBoundingClientRect(); s.style.left = clamp(m.right - 4, 8, W() - k.width - 8) + 'px'; s.style.top = clamp(r.top - 6, 8, H() - k.height - 8) + 'px'; }
    if (fuoco) s.querySelector('button').focus();
  };
  const cartella = c => { const b = el('button', 'cartella', ICONE[c.icona] + '<span></span><i aria-hidden="true"></i>'); b.children[1].textContent = c.nome; b.setAttribute('aria-haspopup', 'menu'); b.setAttribute('aria-expanded', 'false'); b.onpointerenter = e => { if (e.pointerType !== 'touch') { clearTimeout(fuga); fuga = setTimeout(() => apriSotto(b, c), aperta && aperta !== b ? 220 : 90); } }; b.onpointerleave = () => { clearTimeout(fuga); fuga = setTimeout(chiudiSotto, 320); }; b.onclick = e => apriSotto(b, c, !e.detail); b.onkeydown = e => { if (e.key === 'ArrowRight') { e.preventDefault(); apriSotto(b, c, true); } }; return b; };
  $('sotto').onpointerenter = () => clearTimeout(fuga); $('sotto').onpointerleave = () => { fuga = setTimeout(chiudiSotto, 320); };
  $('sotto').onkeydown = e => { const v = [...$('sotto').children], i = v.indexOf(document.activeElement), d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); v[(i + d + v.length) % v.length].focus(); } if (e.key === 'ArrowLeft' || e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); const b = aperta; chiudiSotto(); b?.focus(); } };
  const list = q => { const t = q.trim().toLowerCase(), r = [...apps.values()].filter(a => (a.nome + ' ' + (a.parole || '') + ' ' + (CARTELLE.find(c => c.app.includes(a.id))?.nome || '')).toLowerCase().includes(t)); if (t) { const v = a => { const n = a.nome.toLowerCase(); return n.startsWith(t) ? 0 : n.includes(t) ? 1 : 2; }; r.sort((a, b) => v(a) - v(b)); } $('menu').classList.toggle('trovati', !!t); chiudiSotto(); const fuori = t ? r : r.filter(a => !CARTELLE.some(c => c.app.includes(a.id))); $('elenco').replaceChildren(...(t ? [] : CARTELLE.map(cartella)), ...(r.length ? fuori.map(voce) : [Object.assign(el('p'), { textContent: 'Nessun risultato. Prova con “pc”, “app” o “note”.' })])); };
  $('avvio').innerHTML = ICONE.mv; document.querySelectorAll('.marchio').forEach(m => { m.innerHTML = m.closest('.piede') ? ICONE.mv : SEGNO; });
  const apriMenu = campo => { hideAll(); $('menu').hidden = false; $('avvio').setAttribute('aria-expanded', 'true'); const m = $('menu'); m.style.minHeight = ''; list(''); m.style.minHeight = `min(${m.offsetHeight}px, calc(100dvh - 80px))`; /* mentre si scrive la tendina non cambia altezza */ campo.focus({ preventScroll: true }); };
  $('avvio').onpointerdown = e => e.preventDefault(); $('avvio').onclick = () => { $('menu').hidden ? apriMenu($('cerca-menu')) : hideAll(); }; $('cerca').onfocus = $('cerca').onclick = () => { if ($('menu').hidden) apriMenu($('cerca')); };
  campi().forEach(c => { c.oninput = () => { campi().forEach(x => { if (x !== c) x.value = c.value; }); list(c.value); }; c.onkeydown = e => { if (e.key === 'Enter' && e.target.value.trim()) $('elenco').querySelector('button')?.click(); if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); $('elenco').querySelector('button')?.focus(); } }; });
  $('ordina').onclick = () => { tidy(); hideAll(); };
  $('mostra').onclick = () => { hideAll(); const v = [...wins.values()].filter(w => w.scriv === qui), down = v.some(w => !w.min); v.sort((a, b) => a.z - b.z).forEach(w => minimize(w, down)); };
  const tick = () => { const d = new Date(); $('ora').innerHTML = `<b>${d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit', ...(store.get('secondi', false) && { second: '2-digit' }) })}</b><span>${d.toLocaleDateString('it-IT')}</span>`; }; tick(); setInterval(tick, 1000);
  let month = null; const cal = () => { const y = month.getFullYear(), m = month.getMonth(), off = (new Date(y, m, 1).getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate(), now = new Date(), c = $('calendario'); c.innerHTML = `<div class="mese"><button aria-label="Mese precedente">‹</button><b>${month.toLocaleDateString('it-IT', { month: 'long', year: 'numeric' })}</b><button aria-label="Mese successivo">›</button></div><div class="giorni">${['lu', 'ma', 'me', 'gi', 've', 'sa', 'do'].map(g => `<span class="g">${g}</span>`).join('')}${'<span></span>'.repeat(off)}${Array.from({ length: n }, (_, i) => `<span${now.getFullYear() === y && now.getMonth() === m && now.getDate() === i + 1 ? ' class="oggi"' : ''}>${i + 1}</span>`).join('')}</div>`; const [a, b] = c.querySelectorAll('button'); a.onclick = () => { month = new Date(y, m - 1, 1); cal(); }; b.onclick = () => { month = new Date(y, m + 1, 1); cal(); }; };
  $('ora').onclick = () => { const on = $('calendario').hidden; hideAll(); if (on) { month = new Date(); cal(); $('calendario').hidden = false; } };
  desk.addEventListener('contextmenu', ev => {
    const mt = MVOS.meteo; if (ev.target.closest('.meteo a,.meteo input')) return; ev.preventDefault(); hideAll(); if (ev.target.closest('.meteo')) return contesto([['Cambia città', mt.scegli], ['Aggiorna il meteo', mt.aggiorna], ['Nascondi il meteo', () => mt.accendi(false)]], ev); const ic = ev.target.closest('.icona'), a = ic && shown().find(x => node[x.id] === ic);
    contesto(a ? [['Apri', () => open(a.id)], ['Togli dal desktop', () => togliIcona(a.id)]] : [['Cambia sfondo', () => open('impostazioni', { arg: 'sfondo' })], ['Riordina le icone', tidy], [mt.acceso ? 'Nascondi il meteo' : 'Mostra il meteo', () => mt.accendi(!mt.acceso)]], ev);
  });
  function contesto(items, ev) {
    const m = $('contesto');
    m.replaceChildren(...items.map(([t, f]) => { const b = el('button'); b.setAttribute('role', 'menuitem'); b.textContent = t; b.onclick = () => { hideAll(); f(); }; return b; })); m.hidden = false; m.style.left = clamp(ev.clientX, 0, W() - 230) + 'px'; m.style.top = clamp(ev.clientY, 0, H() - items.length * 46 - 12) + 'px'; m.firstChild.focus();
  }
  addEventListener('pointerdown', e => { if (!e.target.closest('#menu,#sotto,#calendario,#contesto,#barra,#panorama')) hideAll(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$('panorama').hidden) { hideAll(); $('desktop').focus(); } else if (['menu', 'calendario', 'contesto'].some(i => !$(i).hidden)) { hideAll(); $('avvio').focus(); } } });
  document.addEventListener('click', e => { const b = e.target.closest('[data-apri]'); if (b) open(b.dataset.apri, { arg: b.dataset.arg }); });

  /* ---------- schermo intero ----------
     solo quando chi guarda preme il pulsante, nella barra o in alto a destra nel sito */
  const FS = document.fullscreenEnabled, dentro = () => !!document.fullscreenElement;
  const entra = async () => { try { await root.requestFullscreen({ navigationUI: 'hide' }); return true; } catch { return false; } };
  const intero = { possibile: FS, scambia() { if (dentro()) { document.exitFullscreen().catch(() => {}); } else entra(); } };
  if (FS) {
    const b = $('intero'), segna = (...x) => (x.length ? x : [b, ...document.querySelectorAll('.tasto-intero')]).forEach(b => { const d = dentro(); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d ? 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5' : 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'}"/></svg>`; b.title = d ? 'Esci dallo schermo intero' : 'Schermo intero'; b.setAttribute('aria-label', b.title); }); intero.segna = segna; b.hidden = false; segna(); b.onclick = () => { hideAll(); intero.scambia(); };
    document.addEventListener('fullscreenchange', () => segna());
  }

  /* ---------- sfondo ---------- */
  const SF = { scena: `url(${via('img/fondo.webp')})`, logo: `url(${via('img/sfondo-logo.jpg')})`, pc: `url(${via('img/sfondo-pc.jpg')})`, blu: 'none', giallo: 'none' };
  function wall(v) { if (v !== undefined) store.set('sfondo', v); v = store.get('sfondo', 'scena'); const own = typeof v === 'string' && /^data:image\/|^(sito\/)?img\//.test(v); desk.style.backgroundImage = own ? `url("${via(v).replace(/["\\]/g, '')}")` : SF[v] || SF.scena; desk.dataset.sfondo = own ? 'foto' : v; }

  let rs = 0; addEventListener('resize', () => { cancelAnimationFrame(rs); rs = requestAnimationFrame(() => { layout(); wins.forEach(w => { setBox(w, w.mode ? areaDi(w) : fit(w.box)); }); }); });
  const fromHash = () => { const id = location.hash.slice(1); if (apps.has(id)) { open(id); return true; } };
  addEventListener('hashchange', fromHash);
  window.MVOS = {
    app: a => apps.set(a.id, a), apps, apri: open, chiudi: close, via, sfondo: wall, intero, ordina: tidy, orologio: () => tick(), suScrivania: { ha: id => apps.has(id) && suDesk(apps.get(id)), mostra: (id, on) => on ? mettiIcona(id) : togliIcona(id) }, disponi: () => { if ($('icone').firstChild) layout(); }, store, el, text: id => document.querySelector(`#testi [data-t="${id}"]`).cloneNode(true),
    avvia() {
      const ord = window.MV.ordine, sito = [...apps.values()].find(a => a.addio); // un'app con "addio" si apre da sola all'avvio e copre tutto: e' il sito
      if (ord) { const l = [...apps], p = k => { const i = ord.indexOf(k); return i < 0 ? 1e3 : i; }; l.sort((a, b) => p(a[0]) - p(b[0])); apps.clear(); l.forEach(([k, v]) => apps.set(k, v)); }
      MVOS.meteo?.avvia(); icons(); wall(); list(''); let old = []; try { old = JSON.parse(sessionStorage.getItem('mvos-finestre')) || []; } catch {} try { const n = JSON.parse(sessionStorage.getItem('mvos-desktop')); if (Array.isArray(n)) n.slice(0, MASSIMO).forEach((t, i) => i ? scrivanie.push({ nome: String(t) }) : (scrivanie[0].nome = String(t))); } catch {} segnaQui(); old.filter(o => apps.has(o[0]) && !apps.get(o[0]).addio).forEach(([id, box, m, min, d]) => open(id, { box, mode: m, min, quiet: true, scriv: scrivanie[d] })); if (fromHash()) root.classList.remove('carica'); else if (sito) open(sito.id, { avvio: true }); else MVOS.riavvio(null, () => root.classList.remove('carica')); root.classList.add('pronto'); }
  };
}
