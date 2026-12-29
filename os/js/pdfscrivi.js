// PDF, seconda parte: dal modello (pagine, oggetti, moduli) al file .pdf vero. La finestra sta in pdfapp.js.
// Le misure sono in punti, con l'origine in alto a sinistra della pagina come la si vede quando si apre il file.
{
  const QUI = document.currentScript.src.replace(/pdfscrivi\.js.*$/, 'pdf/'); let lib = null, js = null;
  const PDF = window.PDFMV = {
    lib: () => lib ||= import(QUI + 'pdf-lib.js').catch(e => { lib = null; throw e; }),
    js: () => js ||= import(QUI + 'pdf.js').then(m => { m.GlobalWorkerOptions.workerSrc = QUI + 'pdf.worker.js'; return m; }).catch(e => { js = null; throw e; }),
    opzioni: { cMapUrl: QUI + 'cmaps/', cMapPacked: true, standardFontDataUrl: QUI + 'standard_fonts/', wasmUrl: QUI + 'wasm/', isEvalSupported: false },
    FONT: { helv: { n: 'Arial', css: 'Arial,"Liberation Sans",Helvetica,sans-serif', b: .9465, f: ['Helvetica', 'HelveticaBold', 'HelveticaOblique', 'HelveticaBoldOblique'] }, times: { n: 'Times', css: '"Times New Roman","Liberation Serif",Times,serif', b: .9375, f: ['TimesRoman', 'TimesRomanBold', 'TimesRomanItalic', 'TimesRomanBoldItalic'] }, cour: { n: 'Courier', css: '"Courier New","Liberation Mono",Courier,monospace', b: .8665, f: ['Courier', 'CourierBold', 'CourierOblique', 'CourierBoldOblique'] } },
    INTER: 1.2
  };
  const LATINO = /^[\x20-\x7e\xa0-\xff€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ]*$/; // le lettere che i caratteri base del PDF hanno
  const n2 = v => +v.toFixed(2), misura = document.createElement('canvas').getContext('2d');
  PDF.largo = (t, o) => { misura.font = `${o.i ? 'italic ' : ''}${o.b ? 700 : 400} 100px ${PDF.FONT[o.f].css}`; return Math.max(...t.split('\n').map(r => misura.measureText(r).width)) * o.z / 100; };
  // il disegno di linee e forme: lo usano sia lo schermo sia il file
  PDF.tracciato = (o, X = 0, Y = 0) => {
    const { w, h } = o; if (o.t === 'forma') return o.k === 'ell' ? `M${n2(X)},${n2(Y + h / 2)}A${n2(w / 2)},${n2(h / 2)} 0 1 1 ${n2(X + w)},${n2(Y + h / 2)}A${n2(w / 2)},${n2(h / 2)} 0 1 1 ${n2(X)},${n2(Y + h / 2)}Z` : `M${n2(X)},${n2(Y)}H${n2(X + w)}V${n2(Y + h)}H${n2(X)}Z`;
    const p = o.pts.map(([a, b]) => [X + a * w, Y + b * h]), u = p.at(-1); let d = `M${n2(p[0][0])},${n2(p[0][1])}`; if (p.length === 1) return d + `L${n2(p[0][0] + .01)},${n2(p[0][1])}`; if (o.punta) { const a = Math.atan2(u[1] - p[0][1], u[0] - p[0][0]), L = o.sw * 2; return d + `L${n2(u[0] - L * Math.cos(a))},${n2(u[1] - L * Math.sin(a))}`; }
    for (let i = 1; i < p.length - 1; i++) d += `Q${n2(p[i][0])},${n2(p[i][1])} ${n2((p[i][0] + p[i + 1][0]) / 2)},${n2((p[i][1] + p[i + 1][1]) / 2)}`; return d + `L${n2(u[0])},${n2(u[1])}`;
  };
  PDF.punta = (o, X = 0, Y = 0) => { const p = o.pts.map(([a, b]) => [X + a * o.w, Y + b * o.h]), u = p.at(-1), a = Math.atan2(u[1] - p[0][1], u[0] - p[0][0]), L = Math.max(7, o.sw * 4), v = k => `${n2(u[0] - L * Math.cos(a + k))},${n2(u[1] - L * Math.sin(a + k))}`; return `M${n2(u[0])},${n2(u[1])}L${v(.45)}L${v(-.45)}Z`; };
  // evidenziato, sottolineato, barrato: rettangoli dentro l'oggetto
  PDF.segni = o => o.q.map(([x, y, w, h]) => o.k === 'sott' ? [x, y + h * .9, w, Math.max(.7, h * .07)] : o.k === 'barra' ? [x, y + h * .52, w, Math.max(.7, h * .07)] : [x, y, w, h]);
  // numeri di pagina e filigrana diventano oggetti come gli altri, dritti anche se la pagina e' girata
  PDF.extra = (D, p, i, tot) => {
    const E = D.extra || {}, r = [], gir = p.rot % 180 !== 0, W = gir ? p.h : p.w, H = gir ? p.w : p.h, metti = (o, cx, cy, rot) => { const a = p.rot * Math.PI / 180, dx = cx - W / 2, dy = cy - H / 2, x = p.w / 2 + dx * Math.cos(a) + dy * Math.sin(a), y = p.h / 2 - dx * Math.sin(a) + dy * Math.cos(a); r.push({ ...o, x: x - o.w / 2, y: y - o.h / 2, rot: rot - p.rot }); };
    if (E.fil?.txt) { const o = { t: 'testo', f: 'helv', b: 1, c: E.fil.c, op: E.fil.op, txt: E.fil.txt, z: 100 }, l = PDF.largo(o.txt, o), rot = E.fil.dritta ? 0 : -Math.atan2(H, W) * 180 / Math.PI; o.z = Math.min(100 * (E.fil.dritta ? W * .82 : Math.hypot(W, H) * .66) / l, H * .25); o.w = PDF.largo(o.txt, o); o.h = o.z * PDF.INTER; metti(o, W / 2, H / 2, rot); }
    if (E.num && i + 1 >= (E.num.dalla || 1)) { const n = i + 1 - (E.num.dalla || 1) + (E.num.inizio ?? 1), t = { n: `${n}`, pag: `Pagina ${n}`, di: `${n} di ${tot - (E.num.dalla || 1) + (E.num.inizio ?? 1)}` }[E.num.k] || `${n}`, o = { t: 'testo', f: 'helv', c: E.num.c || '#333333', op: 1, txt: t, z: E.num.z || 10 }; o.w = PDF.largo(t, o); o.h = o.z * PDF.INTER; const [v, l] = E.num.dove.split('-'); metti(o, l === 'sx' ? 36 + o.w / 2 : l === 'dx' ? W - 36 - o.w / 2 : W / 2, v === 'su' ? 26 : H - 26, 0); }
    return r;
  };

  /* ---------- scrittura ----------
     o: { quali: [indici], appiattisci, qualita, pw, raster(bytes, elenco), avanza(testo) } */
  PDF.scrivi = async (D, o = {}) => {
    const L = await PDF.lib(), { PDFDocument, PDFName, PDFDict, PDFArray, PDFRef, PDFStream, PDFHexString, PDFString, PDFNumber, degrees, rgb, StandardFonts, BlendMode, LineCapStyle } = L, N = PDFName.of;
    const col = c => rgb(...[1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255)), tot = D.pagine.length, quali = o.quali || D.pagine.map((_, i) => i), lista = quali.map(i => D.pagine[i]); if (!lista.length) throw Object.assign(new Error('vuoto'), { messaggio: 'Non c’è nessuna pagina da salvare.' });
    const visti = new Set(); let doppi = false; lista.forEach(p => { const k = p.s + ':' + p.n; if (p.s >= 0 && visti.has(k)) doppi = true; visti.add(k); }); const base = lista.some(p => p.s === 0) ? 0 : -1, docs = {};
    async function apri(s) { // il file di partenza, con il modulo gia' compilato
      const f = D.fonti[s]; let d; try { d = await PDFDocument.load(f.bytes, { updateMetadata: false, throwOnInvalidObject: false, password: '' }); if (d.getPageCount() !== f.n) throw new Error('pagine'); } catch (e) { console.warn('PDF irregolare', e); d = await PDFDocument.create(); const im = await o.raster(f.bytes, Array.from({ length: f.n }, (_, i) => ({ i, buchi: [] }))); for (const r of im) { const g = d.addPage([r.w, r.h]); g.drawImage(await d.embedJpg(r.jpg), { x: 0, y: 0, width: r.w, height: r.h }); } d.rifatto = true; return d; }
      if (!d.catalog.lookup(N('AcroForm'))) return d; const form = d.getForm(), v = D.campi?.[s] || {}; d.modulo = form;
      for (const [nome, x] of Object.entries(v)) { try { const c = form.getField(nome); if (c instanceof L.PDFTextField) c.setText(String(x)); else if (c instanceof L.PDFCheckBox) x ? c.check() : c.uncheck(); else if (c instanceof L.PDFRadioGroup) { const op = c.getOptions(); x === '' ? c.clear() : c.select(op.includes(x) ? x : op[+x] ?? op[0]); } else if (c instanceof L.PDFDropdown || c instanceof L.PDFOptionList) c.select(x); } catch (e) { console.warn('campo', nome, e); } }
      try { form.updateFieldAppearances(); } catch (e) { console.warn('aspetto dei campi', e); try { form.acroForm.dict.set(N('NeedAppearances'), L.PDFBool.True); } catch { /* pazienza */ } }
      if (o.appiattisci || s !== base || doppi) { try { form.flatten({ updateFieldAppearances: false }); d.modulo = null; } catch (e) { console.warn('modulo', e); } } return d;
    }
    for (const p of lista) if (p.s >= 0) docs[p.s] ||= await apri(p.s);
    const out = base === 0 ? docs[0] : await PDFDocument.create(), cx = out.context, orig = base === 0 ? out.getPages() : [], usate = new Set(), pag = [];
    orig.forEach(g => ['Resources', 'MediaBox', 'CropBox', 'Rotate'].forEach(k => { const v = g.node.getInheritableAttribute(N(k)); if (v && !g.node.get(N(k))) g.node.set(N(k), v); }));
    for (const p of lista) { let g; if (p.s < 0) { g = L.PDFPage.create(out); g.setSize(p.w, p.h); } else if (p.s === base && !usate.has(p.n)) { usate.add(p.n); g = orig[p.n]; } else [g] = await out.copyPages(docs[p.s], [p.n]); pag.push(g); }

    /* oggetti */
    const font = {}, foto = {}, F = async (f, b, i) => { const k = PDF.FONT[f].f[(b ? 1 : 0) + (i ? 2 : 0)]; return font[k] ||= await out.embedFont(StandardFonts[k]); }, img = async k => { if (!foto[k]) { const s = D.imm[k].src, b = Uint8Array.from(atob(s.split(',')[1]), c => c.charCodeAt(0)); foto[k] = await (/^data:image\/jpe?g/.test(s) ? out.embedJpg(b) : out.embedPng(b)); } return foto[k]; };
    const buchi = []; let campo = 0; const nomi = new Set(out.modulo?.getFields().map(c => c.getName()) || []);
    for (let k = 0; k < lista.length; k++) {
      const p = lista[k], g = pag[k], tutti = [...p.ogg.filter(x => x.t === 'evid'), ...p.ogg.filter(x => x.t !== 'evid')], ex = PDF.extra(D, p, quali[k], tot), rif = p.s >= 0 && docs[p.s].rifatto, R = rif ? 0 : ((g.getRotation().angle % 360) + 360) % 360, m = g.getMediaBox(), c = g.getCropBox(), x0 = Math.max(m.x, c.x), y0 = Math.max(m.y, c.y), BW = Math.min(m.x + m.width, c.x + c.width) - x0, BH = Math.min(m.y + m.height, c.y + c.height) - y0, u = p.w / (R % 180 ? BH : BW), H = p.h;
      const M = { 0: [1, 0, 0, 1, 0, 0], 90: [0, 1, -1, 0, BW, 0], 180: [-1, 0, 0, -1, BW, BH], 270: [0, -1, 1, 0, 0, BH] }[R] || [1, 0, 0, 1, 0, 0], mat = [M[0] / u, M[1] / u, M[2] / u, M[3] / u, M[4] + x0, M[5] + y0], pt = (x, y) => { const v = H - y; return [mat[0] * x + mat[2] * v + mat[4], mat[1] * x + mat[3] * v + mat[5]]; }, area = q => { const [a, b] = pt(q.x, q.y), [d, e] = pt(q.x + q.w, q.y + q.h); return [Math.min(a, d), Math.min(b, e), Math.max(a, d), Math.max(b, e)]; };
      const nero = tutti.filter(x => x.t === 'oscura'); if (nero.length) buchi.push({ i: k, R, rot: p.rot, tutti, H, buchi: nero.map(q => [q.x, q.y, q.w, q.h]) });
      const cm = a => L.concatTransformationMatrix(...a), dis = [...tutti, ...ex].filter(x => !['nota', 'link', 'campo', 'oscura'].includes(x.t));
      if (dis.length) {
        g.pushOperators(L.pushGraphicsState(), cm(mat));
        for (const q of dis) {
          if (q.cop) g.drawRectangle({ x: q.cop[0], y: H - q.cop[1] - q.cop[3], width: q.cop[2], height: q.cop[3], color: col(q.copc) });
          g.pushOperators(L.pushGraphicsState()); if (q.rot) { const a = -q.rot * Math.PI / 180, X = q.x + q.w / 2, Y = H - q.y - q.h / 2, C = Math.cos(a), S = Math.sin(a); g.pushOperators(cm([C, S, -S, C, X - C * X + S * Y, Y - S * X - C * Y])); } const op = q.op ?? 1;
          if (q.t === 'testo') { const f = await F(q.f, q.b, q.i), righe = q.txt.replace(/\t/g, '    ').split('\n'); const ok = righe.every(r => LATINO.test(r));
            if (ok) { if (q.sx && q.sx !== 1) g.pushOperators(cm([q.sx, 0, 0, 1, q.x - q.x * q.sx, 0])); righe.forEach((r, i) => { if (r) g.drawText(r, { x: q.x, y: H - (q.y + PDF.FONT[q.f].b * q.z + i * PDF.INTER * q.z), size: q.z, font: f, color: col(q.c), opacity: op }); }); }
            else { const S = 4, cv = document.createElement('canvas'), l = PDF.largo(q.txt, q); cv.width = Math.ceil(l * S) + 8; cv.height = Math.ceil(righe.length * q.z * PDF.INTER * S) + 8; const t = cv.getContext('2d'); t.scale(S, S); t.font = `${q.i ? 'italic ' : ''}${q.b ? 700 : 400} ${q.z}px ${PDF.FONT[q.f].css}`; t.fillStyle = q.c; righe.forEach((r, i) => t.fillText(r, 0, PDF.FONT[q.f].b * q.z + i * PDF.INTER * q.z)); const im = await out.embedPng(await (await new Promise(r => cv.toBlob(r, 'image/png'))).arrayBuffer()); g.drawImage(im, { x: q.x, y: H - q.y - cv.height / S, width: cv.width / S * (q.sx || 1), height: cv.height / S, opacity: op }); } } // lettere che i caratteri base del PDF non hanno
          else if (q.t === 'img') g.drawImage(await img(q.src), { x: q.x, y: H - q.y - q.h, width: q.w, height: q.h, opacity: op });
          else if (q.t === 'evid') PDF.segni(q).forEach(([x, y, w, h]) => g.drawRectangle({ x: q.x + x, y: H - q.y - y - h, width: w, height: h, color: col(q.c), ...(q.k === 'evid' && { blendMode: BlendMode.Multiply }) }));
          else if (q.t === 'timbro') { const f = await F('helv', 1), z = Math.min(q.h * .52, q.w * .84 / f.widthOfTextAtSize(q.txt || ' ', 1)); const t = [...q.txt].filter(x => LATINO.test(x)).join(''); const bw = q.h * .07; g.drawSvgPath(`M${n2(q.x + bw / 2)},${n2(q.y + bw / 2)}h${n2(q.w - bw)}v${n2(q.h - bw)}h${n2(bw - q.w)}Z`, { x: 0, y: H, borderColor: col(q.c), borderWidth: bw, borderOpacity: op }); g.drawText(t, { x: q.x + (q.w - f.widthOfTextAtSize(t, z)) / 2, y: H - q.y - q.h / 2 - z * .36, size: z, font: f, color: col(q.c), opacity: op }); }
          else if (q.t === 'forma') g.drawSvgPath(PDF.tracciato(q, q.x, q.y), { x: 0, y: H, ...(q.fill && { color: col(q.fill), opacity: op }), ...(q.sw && { borderColor: col(q.c), borderWidth: q.sw, borderOpacity: op }) });
          else if (q.t === 'penna') { g.drawSvgPath(PDF.tracciato(q, q.x, q.y), { x: 0, y: H, borderColor: col(q.c), borderWidth: q.sw, borderOpacity: op, borderLineCap: q.punta ? LineCapStyle.Butt : LineCapStyle.Round }); if (q.punta) g.drawSvgPath(PDF.punta(q, q.x, q.y), { x: 0, y: H, color: col(q.c), opacity: op }); }
          g.pushOperators(L.popGraphicsState());
        }
        g.pushOperators(L.popGraphicsState());
      }
      if (!nero.length) await annota(out, g, tutti, area); g.setRotation(degrees((R + p.rot) % 360));
    }
    async function annota(doc, g, tutti, area) { const cx = doc.context;
      for (const q of tutti) {
        if (q.t === 'nota') g.node.addAnnot(cx.register(cx.obj({ Type: 'Annot', Subtype: 'Text', Rect: area({ x: q.x, y: q.y, w: 20, h: 20 }), Contents: PDFHexString.fromText(q.txt || ''), T: PDFHexString.fromText(MVOS.utente?.nome || 'MVSystem OS'), Name: 'Comment', C: [1, .82, .1], F: 28, M: PDFString.fromDate(new Date()) })));
        if (q.t === 'link' && /^(https?:|mailto:|tel:)/i.test(q.url || '')) g.node.addAnnot(cx.register(cx.obj({ Type: 'Annot', Subtype: 'Link', Rect: area(q), Border: [0, 0, 0], A: { Type: 'Action', S: 'URI', URI: PDFString.of(encodeURI(decodeURI(q.url)).replace(/[()\\]/g, x => '%' + x.charCodeAt(0).toString(16))) } })));
        if (q.t === 'campo') { const form = doc.modulo ||= doc.getForm(); let n = (q.nome || '').replace(/\./g, ' ').trim() || 'Campo'; const b0 = n; while (nomi.has(n)) n = `${b0} ${++campo + 1}`; nomi.add(n); const [x, y, X, Y] = area(q), op = { x, y, width: X - x, height: Y - y, borderWidth: 1, borderColor: col('#5b86bd'), backgroundColor: col('#ffffff') }; try { if (q.k === 'spunta') form.createCheckBox(n).addToPage(g, op); else if (q.k === 'elenco') { const d = form.createDropdown(n); d.addOptions((q.voci || '').split(',').map(s => s.trim()).filter(Boolean)); d.addToPage(g, op); d.setFontSize(Math.min(12, q.h * .6)); } else { const t = form.createTextField(n); if (q.h > 34) t.enableMultiline(); t.addToPage(g, op); t.setFontSize(Math.min(12, q.h * .6)); } } catch (e) { console.warn('campo', e); } }
      }
    }

    /* l'elenco delle pagine si rifa' da capo; quello che non serve piu' esce davvero dal file */
    async function chiudi(doc, pagine) {
      const c = doc.context, rad = doc.catalog.get(N('Pages')), radice = doc.catalog.Pages(), prima = new Set(doc.getPages().map(g => g.ref)), ref = pagine.map(g => g.ref); prima.forEach(r => { if (ref.includes(r)) prima.delete(r); });
      if (doc.modulo) { const tenuti = new Set(); pagine.forEach(g => g.node.Annots()?.asArray().forEach(a => { tenuti.add(c.lookup(a)); })); doc.modulo.getFields().forEach(f => { try { if (!f.acroField.getWidgets().some(w => tenuti.has(w.dict))) doc.modulo.removeField(f); } catch { /* resta */ } }); try { doc.modulo.updateFieldAppearances(); } catch { /* gia' provato */ } }
      radice.set(N('Kids'), c.obj(ref)); radice.set(N('Count'), PDFNumber.of(ref.length)); ['Resources', 'MediaBox', 'CropBox', 'Rotate'].forEach(k => radice.delete(N(k))); pagine.forEach(g => g.node.set(N('Parent'), rad)); doc.pageCache?.invalidate(); await doc.flush();
      const vivi = new Set(), pila = [c.trailerInfo.Root, c.trailerInfo.Info, c.trailerInfo.ID].filter(Boolean); while (pila.length) { const x = pila.pop(); if (x instanceof PDFRef) { if (vivi.has(x) || prima.has(x)) continue; vivi.add(x); const v = c.lookup(x); if (v instanceof PDFDict && v.lookup(N('Type')) === N('Page') && !ref.includes(x)) { vivi.delete(x); prima.add(x); continue; } /* pagina tolta, anche se l'indice la nomina ancora */ if (v) pila.push(v); } else if (x instanceof PDFDict) pila.push(...x.values()); else if (x instanceof PDFArray) pila.push(...x.asArray()); else if (x?.dict instanceof PDFDict) pila.push(...x.dict.values()); }
      c.enumerateIndirectObjects().forEach(([r]) => { if (!vivi.has(r)) c.delete(r); });
    }
    const meta = D.meta || {}; [['titolo', 'Title'], ['autore', 'Author'], ['soggetto', 'Subject'], ['parole', 'Keywords']].forEach(([k, f]) => { if (meta[k] !== undefined) f === 'Keywords' ? out.setKeywords(meta[k].split(',').map(s => s.trim()).filter(Boolean)) : out['set' + f](meta[k]); }); if (base < 0) { out.setCreator('MVSystem OS'); } out.setModificationDate(new Date());
    await chiudi(out, pag); if (o.qualita) await leggera(out, L, o.qualita); const salva = d => d.save({ useObjectStreams: true, updateFieldAppearances: false }); let fine = out;
    if (buchi.length) { // oscurare vuol dire togliere: la pagina diventa un'immagine, sotto il nero non resta nulla
      const im = await o.raster(await salva(out), buchi), d = await PDFDocument.load(await salva(out), { updateMetadata: false }), gg = [...d.getPages()]; if (d.catalog.lookup(N('AcroForm'))) d.modulo = d.getForm(); for (let i = 0; i < im.length; i++) { const r = im[i], g = L.PDFPage.create(d); g.setSize(r.w, r.h); g.drawImage(await d.embedJpg(r.jpg), { x: 0, y: 0, width: r.w, height: r.h }); await annota(d, g, buchi[i].tutti, q => [q.x, r.h - q.y - q.h, q.x + q.w, r.h - q.y]); g.setRotation(degrees(buchi[i].rot % 360)); gg[buchi[i].i] = g; } await chiudi(d, gg); fine = d;
    }
    if (o.pw) { fine = await PDFDocument.load(await salva(fine), { updateMetadata: false }); fine.encrypt({ userPassword: o.pw, ownerPassword: o.pw }); } return salva(fine);
  };
  // riduce le foto (JPEG) dentro il file
  async function leggera(d, L, k) {
    const { PDFName, PDFNumber } = L, N = PDFName.of, [max, q] = { media: [1600, .72], bassa: [1000, .55] }[k]; for (const [r, x] of d.context.enumerateIndirectObjects()) { if (!(x instanceof L.PDFRawStream)) continue; const v = x.dict, f = v.lookup(N('Filter')), nome = f?.asArray ? (f.size() === 1 ? f.lookup(0) : null) : f; if (v.lookup(N('Subtype')) !== N('Image') || nome !== N('DCTDecode') || v.get(N('Decode')) || x.contents.length < 20000) continue; const cs = v.lookup(N('ColorSpace')); let n = cs === N('DeviceRGB') ? 3 : cs === N('DeviceGray') ? 1 : 0; if (cs?.asArray && cs.lookup(0) === N('ICCBased')) n = cs.lookup(1)?.dict.lookup(N('N'))?.asNumber() || 0; if (n !== 3 && n !== 1) continue;
      try { const b = await createImageBitmap(new Blob([x.contents], { type: 'image/jpeg' })), s = Math.min(1, max / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(b.width * s)); c.height = Math.max(1, Math.round(b.height * s)); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); b.close(); const j = new Uint8Array(await (await new Promise(ok => c.toBlob(ok, 'image/jpeg', q))).arrayBuffer()); if (j.length > x.contents.length * .92) continue; const dict = v.clone(); dict.set(N('Width'), PDFNumber.of(c.width)); dict.set(N('Height'), PDFNumber.of(c.height)); dict.set(N('ColorSpace'), N('DeviceRGB')); dict.set(N('BitsPerComponent'), PDFNumber.of(8)); dict.set(N('Filter'), N('DCTDecode')); dict.delete(N('DecodeParms')); d.context.assign(r, L.PDFRawStream.of(dict, j)); } catch { /* questa resta com'e' */ } }
  }
}
