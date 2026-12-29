// Codice AI: una richiesta in parole diventa codice, il codice ha un errore, l'errore si corregge e l'orologio parte. Segna l'ora vera.
import * as T from './libreria.js';
import { RITMO } from './motore.js';
import { attrezzi, scatola, tubo, arrot, lastra, figura, disco, barattolo, anello } from './attrezzi.js';
const liscio = k => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };
const RIGHE = [[26, [['ora', 'bianco'], [' = ', 'grigio'], ['adesso', 'cielo'], ['()', 'bianco']]], [42, [['ore', 'bianco'], ['.gira', 'cielo'], ['(ora / ', 'bianco'], ['12', 'verde'], [')', 'bianco']]], [60, [['minuti', 'bianco'], ['.gira', 'cielo'], ['(ora)', 'bianco']]], [78, [['luci', 'bianco'], ['.accendi', 'cielo'], ['()', 'bianco']]]];
const TROVA = 106, CORREGGE = 128, CX = 1.2, CZ = 2.5, R = 1.2;
export default async () => {
  const { gruppi, tempi, pezzo, caso, scrivi, passo } = await attrezzi(11), EX = -2.45, EW = 3.2, EZ = .1, EH = 2.02, EY = -.8, CORPO = .245, P = CORPO * passo, rz = i => EZ + EH - .66 - i * .36, TX = EX + .46; let evid = null; const lanc = {};
  // la richiesta
  pezzo('fumetto', 0, 20, [0, -6, 6], [40, 0, 0], f => { lastra(f, 'barraN', 4.15, .82, .12, .2, -.3, -.2, 4.28, true); figura(f, 'barraN', [[0, 0], [.42, 0], [.05, -.34]], .12, -1.95, -.2, 3.89, true); });
  ['Mi serve', 'un', 'orologio'].forEach((p, i) => { const da = [0, 9, 12][i]; pezzo('r' + i, 8 + i * 5, 14, [i % 2 ? 8 : -8, -6, 3], [caso(-90, 90), 0, caso(-90, 90)], f => scrivi(f, i === 2 ? 't_giallo' : 't_bianco', p, -2.15 + da * .31 * passo, -.2, 4.17, .31)); });
  // l'editor e le parole
  pezzo('elastra', 14, 20, [12, -3, 0], [0, 0, -40], f => { lastra(f, 'vetroN', EW, EH, .09, .05, EX + EW / 2, EY - .045, EZ + EH / 2, true); });
  pezzo('ebarra', 20, 18, [-9, -6, 4], [60, 0, 20], f => { scatola(f, 'barraN', EW, .13, .3, EX + EW / 2, EY, EZ + EH - .15, true); scrivi(f, 't_bianco', 'orologio.js', EX + .14, EY - .065, EZ + EH - .21, .18, .02, false); RIGHE.forEach((r, i) => scrivi(f, 't_grigio', String(i + 1), EX + .14, EY - .045, rz(i), CORPO * .82, .02, false)); });
  pezzo('evid', 24, 10, [-6, -3, 0], [0, 0, 0], f => { evid = scatola(f, 'barraN', EW - .06, .02, .32, EX + EW / 2, EY - .05, rz(0) + .08); });
  pezzo('rossa', TROVA, 6, [0, -3, 0], [0, 0, 0], f => { scatola(f, 'm_rosso', EW - .42, .03, .32, EX + EW / 2 + .17, EY - .052, rz(1) + .08, true); }); pezzo('verde', CORREGGE + 6, 6, [0, -3, 0], [0, 0, 0], f => { scatola(f, 'm_verde', EW - .42, .035, .32, EX + EW / 2 + .17, EY - .053, rz(1) + .08, true); });
  RIGHE.forEach(([t0, parole], r) => { let n = 0; parole.forEach(([p, c], i) => { const da = n, giusta = p === '12'; n += p.length; const v = [(i % 2 ? 1 : -1) * caso(5, 10), -caso(4, 7), caso(2, 7)], g = [caso(-120, 120), caso(-90, 90), caso(-150, 150)], x = TX + da * P; pezzo(`p${r}-${i}`, giusta ? CORREGGE - 4 : t0 + i * 3.4, 14, v, g, f => scrivi(f, 't_' + c, p, x, EY - .075, rz(r), CORPO)); if (giusta) pezzo('sbaglio', t0 + i * 3.4, 14, v, g, f => scrivi(f, 't_rosso', '21', x, EY - .075, rz(r), CORPO)); }); });
  // l'orologio
  pezzo('quadrante', 62, 20, [9, 2, 5], [0, 120, 0], f => { disco(f, 'barraN', R, .16, CX, .42, CZ, true, 72); disco(f, 'vetroN', R - .09, .03, CX, .33, CZ, false, 72); });
  for (let k = 0; k < 4; k++) pezzo('ta' + k, 74 + k * 3, 14, [(k - 1.5) * 5, -6, 4], [0, 180, 0], f => { for (let i = k; i < 12; i += 4) { const a = i / 12 * 6.2832, gr = i % 3 === 0, o = scatola(f, gr ? 't_giallo' : 't_bianco', gr ? .06 : .035, .04, gr ? .2 : .12, CX + Math.sin(a) * (R - .24), .3, CZ + Math.cos(a) * (R - .24)); o.rotation.y = a; } });
  [['ore', 88, .07, .6, 't_bianco', .28], ['minuti', 91, .05, .88, 't_bianco', .25], ['secondi', 94, .022, .98, 't_giallo', .22]].forEach(([n, t0, w, l, m, y]) => pezzo(n, t0, 14, [n === 'ore' ? -8 : 8, -6, 2], [0, 200, 0], f => { const p = lanc[n] = new T.Group(); p.position.set(CX, y, CZ); f.g.add(p); scatola({ ...f, g: p }, m, w, .03, l, 0, 0, l / 2 - .1); if (n === 'secondi') disco({ ...f, g: p }, 't_giallo', .075, .05, 0, -.01, 0, false, 24); }));
  pezzo('cerchio', 98, 16, [0, -8, 0], [90, 0, 0], f => { anello(f, 'ledB', R + .03, .032, CX, .34, CZ); }); pezzo('eluci', 100, 14, [0, -7, -1], [0, -90, 0], f => { const o = tubo(f, 'ledY', arrot(EW / 2 + .035, EH / 2 + .035, .12), 200, .017, true); o.position.set(EX + EW / 2, EY - .05, EZ + EH / 2); });
  return { man: { gruppi, tempi, modelli: {} }, accende: 142, fine: 166, dentro: 0, sinistra: true, passo: u => u < 24 ? 0 : u < 100 ? 1 : u < CORREGGE - 4 ? 2 : 3,
    ogni(t, dt, acceso, G, u) {
      let r = 0; RIGHE.forEach(([t0], i) => { if (u > t0) r = i; }); if (u > TROVA - 4 && u < 142) r = 1; if (evid) evid.position.z += (rz(r) + .08 - evid.position.z) * Math.min(1, dt * 9);
      const via = (u - CORREGGE + 6) / 12; if (via > 0) { G.sbaglio.g.visible = via < 1; G.sbaglio.g.position.z -= via * via * 3; G.sbaglio.g.position.y -= via * 2; } if (u > CORREGGE + 6) G.rossa.g.visible = false;
      const d = new Date(), s = d.getSeconds() + d.getMilliseconds() / 1000, mi = d.getMinutes() + s / 60, h = d.getHours() % 12 + mi / 60, k = liscio((u - 138) / 16), matto = u > 100 && u < 142 ? (u - 100) * .5 : u >= 142 ? 21 : 0; // prima della correzione le lancette girano a caso
      if (lanc.ore) { lanc.ore.rotation.y = -matto * .9 * (1 - k) + h / 12 * 6.2832 * k; lanc.minuti.rotation.y = matto * 1.7 * (1 - k) + mi / 60 * 6.2832 * k; lanc.secondi.rotation.y = matto * 2.3 * (1 - k) + s / 60 * 6.2832 * k; }
    } };
};
