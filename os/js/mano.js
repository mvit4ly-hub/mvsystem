// Controllo con la mano davanti alla webcam. Il riconoscimento (MediaPipe Hands, licenza Apache 2.0)
// gira tutto nel browser: nessuna immagine lascia il dispositivo.
window.MANO = { accesa: false, attesa: false, testo: '' };
{
  const $ = id => document.getElementById(id), box = $('occhio'), view = $('vista'), x = view.getContext('2d'), dot = $('puntatore'), say = t => { if (MANO.testo === t) return; MANO.testo = t; $('stato').textContent = t; MANO.avvisa?.(); };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), BONES = [[0, 1, 2, 3, 4], [0, 5, 6, 7, 8], [5, 9, 10, 11, 12], [9, 13, 14, 15, 16], [13, 17, 18, 19, 20], [0, 17]];
  const remember = v => { try { v ? sessionStorage.setItem('mv-mano', '1') : sessionStorage.removeItem('mv-mano'); } catch {} };
  let hands = null, stream = null, video = null, on = false, run = 0;

  /* ---------- gesto: la mano diventa il puntatore, il pugno (o il pizzico) preme ---------- */
  let grab = false, px = .5, py = .5, seen = 0, lastT = 0, votes = 0, hold = null; const PID = 77;
  const dist = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * .75, (a.z - b.z) * .6);
  const fire = (type, t) => t.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, composed: true, pointerId: PID, pointerType: 'touch', isPrimary: true, button: type === 'pointermove' ? -1 : 0, buttons: type === 'pointerup' ? 0 : 1, clientX: px * innerWidth, clientY: py * innerHeight }));
  const under = () => document.elementFromPoint(Math.min(innerWidth - 1, px * innerWidth), Math.min(innerHeight - 1, py * innerHeight)) || document.body;
  function press() { grab = true; dot.classList.add('presa'); const t = under(); hold = { t, x: px * innerWidth, y: py * innerHeight, far: false }; fire('pointerdown', t); }
  function release(click) { if (!grab) return; grab = false; dot.classList.remove('presa'); const h = hold; hold = null; fire('pointerup', h.t.isConnected ? h.t : document.body); if (click && !h.far && h.t.isConnected) { const b = h.t.closest('button,a,label,input,textarea,select'); if (b) { b.click(); if (b.matches('input,textarea')) b.focus(); } } }
  function read(p, now) {
    if (!p) { if (now - seen > 350) { release(false); dot.hidden = true; votes = 0; say('Mostra la mano alla webcam, a circa mezzo metro.'); } return; }
    const size = Math.max(.02, dist(p[0], p[9])), curl = [8, 12, 16, 20].reduce((s, i) => s + dist(p[i], p[0]), 0) / 4 / size, pinch = dist(p[4], p[8]) / size;
    const palm = [0, 5, 9, 13, 17].reduce((s, i) => [s[0] + p[i].x / 5, s[1] + p[i].y / 5], [0, 0]), first = now - seen > 350, dt = clamp((now - lastT) / 1000, .008, .2); lastT = seen = now;
    // la zona centrale dell'inquadratura copre tutto lo schermo, a specchio
    const tx = clamp((1 - palm[0] - .5) * 1.7 + .5, 0, 1), ty = clamp((palm[1] - .5) * 1.8 + .5, 0, 1), sp = Math.hypot(tx - px, ty - py) / dt, k = first ? 1 : 1 - Math.exp(-dt * (4 + sp * 15)), still = votes > 0;
    // mentre la mano si chiude il puntatore resta fermo, cosi' non scivola via dal bersaglio
    if (!still || grab) { px += (tx - px) * k; py += (ty - py) * k; }
    const want = grab ? !(curl > 1.62 && pinch > .5) : curl < 1.3 || pinch < .24; votes = want === grab ? 0 : votes + 1; if (votes >= 2) { votes = 0; want ? press() : release(true); }
    if (grab && hold) { if (Math.hypot(px * innerWidth - hold.x, py * innerHeight - hold.y) > 22) hold.far = true; if (hold.far) fire('pointermove', hold.t.isConnected ? hold.t : document.body); say(hold.far ? 'Stai trascinando. Apri la mano per lasciare.' : 'Preso. Riapri per cliccare, o sposta.'); } else say('Chiudi il pugno per premere o afferrare.');
    dot.hidden = false; dot.style.transform = `translate(${px * innerWidth}px,${py * innerHeight}px)`;
  }
  function paint(img, p) {
    const w = view.width, h = view.height; x.save(); x.translate(w, 0); x.scale(-1, 1); x.drawImage(img, 0, 0, w, h); x.fillStyle = '#050d2e73'; x.fillRect(0, 0, w, h);
    if (p) { x.lineWidth = 5; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = grab ? '#ffd21a' : '#7fa6ff'; BONES.forEach(b => { x.beginPath(); b.forEach(i => x.lineTo(p[i].x * w, p[i].y * h)); x.stroke(); }); x.fillStyle = '#fff'; p.forEach(q => { x.beginPath(); x.arc(q.x * w, q.y * h, 4, 0, 7); x.fill(); }); } x.restore();
  }
  window.mvLeggiMano = read; // per le prove

  /* ---------- accensione e spegnimento ---------- */
  const ui = () => { box.hidden = !on; box.classList.toggle('spento', !on); MANO.accesa = on; MANO.avvisa?.(); };
  function off(msg) { run++; on = false; release(false); stream?.getTracks().forEach(t => t.stop()); stream = null; if (video) video.srcObject = null; dot.hidden = true; ui(); say(msg || 'La webcam è spenta.'); }
  const script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('file')); document.head.append(s); });
  async function engine() {
    if (hands) return hands; say('Carico il riconoscimento della mano. La prima volta serve qualche secondo.');
    if (!window.Hands) await script(MVOS.via('mani/hands.js'));
    const h = new window.Hands({ locateFile: f => MVOS.via('mani/') + (window.MV_FILE?.[f] || f) }); h.setOptions({ maxNumHands: 1, modelComplexity: 0, minDetectionConfidence: .6, minTrackingConfidence: .55 });
    h.onResults(r => { if (!on) return; const p = r.multiHandLandmarks?.[0]; read(p, performance.now()); paint(r.image, p); }); await h.initialize(); return hands = h;
  }
  async function start() {
    const id = ++run; MANO.attesa = true; MANO.avvisa?.();
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error(), { name: 'NotFoundError' });
      say('Consenti l’uso della webcam nella finestra del browser.'); remember(true); // il permesso puo' ricaricare la pagina
      stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 30 }, facingMode: 'user' }, audio: false }); remember(false);
      if (id !== run) return stream.getTracks().forEach(t => t.stop());
      stream.getVideoTracks()[0].onended = () => off('La webcam si è scollegata.');
      video ||= Object.assign(document.createElement('video'), { muted: true, playsInline: true }); video.srcObject = stream; await video.play();
      const h = await engine(); if (id !== run) return; on = true; ui(); say('Mostra la mano alla webcam, a circa mezzo metro.');
      let past = -1; const loop = async () => { if (!on || id !== run) return; if (video.readyState > 1 && video.currentTime !== past) { past = video.currentTime; try { await h.send({ image: video }); } catch (e) { console.error(e); return off('Il riconoscimento si è fermato. Riprova ad accendere la webcam.'); } } requestAnimationFrame(loop); }; loop();
    } catch (e) {
      console.warn('mano', e); const m = { NotAllowedError: 'La webcam non è permessa qui. Controlla il permesso del browser, oppure apri il sito da un computer.', NotFoundError: 'Non trovo nessuna webcam su questo dispositivo.', NotReadableError: 'La webcam è occupata da un altro programma. Chiudilo e riprova.' }[e.name] || 'Non riesco a caricare il riconoscimento della mano. Controlla la connessione e riprova.'; off(m);
    } finally { MANO.attesa = false; MANO.avvisa?.(); }
  }
  MANO.accendi = start; MANO.spegni = () => off();
  document.addEventListener('visibilitychange', () => { if (document.hidden && on) off('Webcam spenta perché hai cambiato scheda.'); });
  addEventListener('pagehide', () => { if (on) off(); });
  // se il permesso ha ricaricato la pagina, basta premere di nuovo
  try { if (sessionStorage.getItem('mv-mano') === '1') { remember(false); location.hash = 'mano'; say('Permesso ricevuto? Premi ancora per accendere la webcam.'); } } catch {}
}
