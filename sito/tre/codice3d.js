// La scena della prima pagina: le parole del codice arrivano in volo e si incastrano nell'editor; riga dopo riga si monta anche il programma, che alla fine si accende.
import * as T from './libreria.js';
import { creaScena, scatola, tubo, arrot, qui, RITMO } from './motore.js';
// le righe: [parola, colore] e in che momento (nei tempi del motore) comincia ad arrivare la prima parola
const RIGHE = [
  [24, [['const', 'blu'], [' app', 'bianco'], [' =', 'grigio'], [' finestra', 'cielo'], ['()', 'bianco']]],
  [44, [['app', 'bianco'], ['.titolo', 'cielo'], ['(', 'bianco'], ['"Visualizer"', 'giallo'], [')', 'bianco']]],
  [66, [['app', 'bianco'], ['.musica', 'cielo'], ['(barre,', 'bianco'], [' 24', 'verde'], [')', 'bianco']]],
  [90, [['app', 'bianco'], ['.luci', 'cielo'], ['({ rgb:', 'bianco'], [' true', 'blu'], [' })', 'bianco']]],
  [112, [['app', 'bianco'], ['.avvia', 'cielo'], ['()', 'bianco']]]
], BARRE = 24, EY = -.8, FY = .5;
export const crea = (tela, opz) => creaScena(tela, opz, async () => {
  const L = await fetch(qui + 'lettere.json').then(r => r.json()), forme = {};
  const forma = c => forme[c] ||= (() => { const pti = a => { const p = []; for (let i = 0; i < a.length; i += 2) p.push(new T.Vector2(a[i] / 1000, a[i + 1] / 1000)); return p; }, C = (L.l[c] || []).map(pti), S = C.filter(p => T.ShapeUtils.isClockWise(p)).map(p => new T.Shape(p)); C.filter(p => !T.ShapeUtils.isClockWise(p)).forEach(p => { (S.find(s => { const q = s.getPoints(), m = Math.min(...q.map(v => v.x)), M = Math.max(...q.map(v => v.x)), n = Math.min(...q.map(v => v.y)), N = Math.max(...q.map(v => v.y)); return p[0].x >= m && p[0].x <= M && p[0].y >= n && p[0].y <= N; }) || S[0]).holes.push(new T.Path(p)); }); return S; })();
  // scrive un testo in lettere spesse; x e z = inizio della riga di base, y = piano su cui poggia
  const scrivi = (f, m, testo, x, y, z, corpo, sp = .05, fili = true) => { const passo = L.passo / 1000, geo = []; [...testo].forEach((c, i) => { if (c === ' ') return; const g = new T.ExtrudeGeometry(forma(c), { depth: sp / corpo, bevelEnabled: false, curveSegments: 1 }); g.translate(i * passo, 0, 0); g.scale(corpo, corpo, corpo); g.rotateX(Math.PI / 2); g.translate(x, y, z); geo.push(g); }); geo.forEach(g => { const o = new T.Mesh(g, f.mm(m)); o.castShadow = true; f.g.add(o); if (fili) f.g.add(new T.LineSegments(new T.EdgesGeometry(g, 40), f.linea)); }); };
  const gruppi = [], tempi = [], pezzo = (nome, t0, dur, da, rot, fai) => { gruppi.push({ nome, pezzi: [], rotori: [], ln: 0, fai }); tempi.push([nome, t0, dur, da, rot]); };
  let seme = 7; const caso = (a, b) => { seme = seme * 16807 % 2147483647; return a + (b - a) * (seme / 2147483647); };

  /* l'editor */
  const EX = -2.4, EW = 4.8, EZ = .12, EH = 2.42, CORPO = .283, PASSO = CORPO * L.passo / 1000, rigaZ = i => EZ + EH - .66 - i * .375, TX = EX + .52; let evid = null, cur = null; const barre = [];
  pezzo('elastra', 0, 24, [-13, -3, 0], [0, 0, 40], f => { scatola(f, 'vetroN', EW, .09, EH, 0, EY, EZ + EH / 2, true); });
  pezzo('ebarra', 10, 20, [10, -6, 5], [60, 0, 20], f => { scatola(f, 'barraN', EW, .13, .32, 0, EY, EZ + EH - .16, true); scrivi(f, 't_bianco', 'app.js', EX + .16, EY - .065, EZ + EH - .225, .2, .02, false); const s = new T.Shape([[-.07, -.09], [.1, 0], [-.07, .09]].map(p => new T.Vector2(...p))), g = new T.ExtrudeGeometry([s], { depth: .05, bevelEnabled: false }); g.rotateX(Math.PI / 2); g.translate(EX + EW - .22, EY - .065, EZ + EH - .16); f.g.add(new T.Mesh(g, f.mm('t_verde'))); });
  pezzo('enumeri', 18, 16, [-9, -4, 3], [0, 60, 0], f => { RIGHE.forEach((r, i) => scrivi(f, 't_grigio', String(i + 1), EX + .16, EY - .045, rigaZ(i), CORPO * .82, .02, false)); evid = scatola(f, 'barraN', EW - .06, .02, .34, 0, EY - .05, rigaZ(0) + .09); evid.castShadow = false; });
  RIGHE.forEach(([t0, parole], r) => { let n = 0; parole.forEach(([p, c], i) => { const da = n; n += p.length; const lato = i % 2 ? 1 : -1; pezzo(`p${r}-${i}`, t0 + i * 3.4, 15, [lato * caso(5, 11), -caso(4, 8), caso(1, 7)], [caso(-120, 120), caso(-90, 90), caso(-150, 150)], f => scrivi(f, 't_' + c, p, TX + da * PASSO, EY - .06, rigaZ(r), CORPO)); }); });
  pezzo('cursore', 124, 8, [0, -5, 3], [0, 0, 90], f => { cur = scatola(f, 't_giallo', .035, .05, .3, TX + 11.4 * PASSO, EY - .085, rigaZ(4) + .085); });

  /* il programma che nasce dal codice: ogni riga ne porta un pezzo */
  const FX = -1.5, FW = 4.2, FZ = 2.32, FH = 2.45, CX = FX + FW / 2, DX = FX + .24, DW = (FW - .48) / BARRE;
  pezzo('flastra', 38, 22, [12, 2, 5], [0, 0, -50], f => { scatola(f, 'vetroN', FW, .1, FH, CX, FY, FZ + FH / 2, true); });
  pezzo('fbarra', 58, 18, [-10, -5, 4], [50, 0, -30], f => { scatola(f, 'barraN', FW, .15, .34, CX, FY, FZ + FH - .17, true); scrivi(f, 't_bianco', 'Visualizer', FX + .2, FY - .075, FZ + FH - .24, .22, .025, false); ['t_verde', 't_giallo', 't_rosso'].forEach((m, i) => scatola(f, m, .1, .04, .1, FX + FW - .22 - i * .2, FY - .09, FZ + FH - .17)); });
  for (let k = 0; k < 6; k++) pezzo('fb' + k, 80 + k * 3, 15, [(k - 2.5) * 3.4, -5, k % 2 ? 7 : 5], [k % 2 ? 120 : -120, 0, 0], f => { for (let j = 0; j < BARRE / 6; j++) { const i = k * (BARRE / 6) + j, g = new T.BoxGeometry(DW * .62, .06, 1); g.translate(DX + (i + .5) * DW, 0, .5); const o = new T.Mesh(g, f.mm('ledB')); o.position.set(0, FY - .15, FZ + .3); o.userData.i = i; f.g.add(o); const l = new T.LineSegments(new T.EdgesGeometry(g), f.linea); o.add(l); barre.push(o); } });
  pezzo('fbase', 100, 14, [9, -5, -1], [0, 0, 60], f => { scatola(f, 'barraN', FW - .4, .2, .05, CX, FY - .15, FZ + .25, true); });
  pezzo('fluci', 106, 16, [0, -7, 5], [0, 90, 0], f => { const o = tubo(f, 'ledB', arrot(FW / 2 + .035, FH / 2 + .035, .12), 200, .022, true); o.position.set(CX, FY - .06, FZ + FH / 2); });
  pezzo('eluci', 110, 14, [0, -7, -1], [0, -90, 0], f => { const o = tubo(f, 'ledY', arrot(EW / 2 + .035, EH / 2 + .035, .12), 200, .018, true); o.position.set(0, EY - .05, EZ + EH / 2); });

  const alta = new Float32Array(BARRE).fill(.1);
  return { man: { gruppi, tempi, modelli: {} }, buf: null, tScheda: null, accende: 134, fine: 160, dentro: 0,
    ogni(t, dt, acceso) {
      const u = t / RITMO, colpo = Math.exp(-((t * 2.1) % 1) * 4.5);
      barre.forEach(o => { const i = o.userData.i, p = i / BARRE, v = .1 + .95 * Math.exp(-p * 4) * colpo + .62 * (.5 + .5 * Math.sin(t * 5.1 + i * 1.7)) * (.5 + .5 * Math.sin(t * 2.3 - i * .61)) * (1 - p * .3) + Math.exp(-((t * 4.2 + .5) % 1) * 7) * p * .55, m = acceso ? Math.min(1, v) * acceso + .12 * (1 - acceso) : .12 + .5 * (.5 + .5 * Math.sin(i * .9)) * 0; alta[i] += (m - alta[i]) * Math.min(1, dt * (m > alta[i] ? 22 : 7)); o.scale.z = alta[i] * 1.68; });
      let r = 0; RIGHE.forEach(([t0], i) => { if (u > t0) r = i; }); evid.position.z += (rigaZ(r) + .09 - evid.position.z) * Math.min(1, dt * 9); cur.visible = (t * 1.6) % 1 < .55;
    } };
});
