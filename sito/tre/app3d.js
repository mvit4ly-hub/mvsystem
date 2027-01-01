// App: nove icone arrivano da ogni parte e si incastrano attorno al marchio. Poi si accendono e ognuna fa il suo lavoro.
import * as T from './libreria.js';
import { attrezzi, scatola, tubo, arrot, lastra, figura, disco, anello } from './attrezzi.js';
const M = [[72, 96], [498, 96], [1017, 614], [1535, 96], [1961, 96], [1961, 1327], [1572, 1716], [1572, 541], [1017, 1095], [461, 541], [461, 1716], [72, 1327]], V = [[515, 674], [1016.5, 1171], [1518, 674], [1518, 1138], [1016.5, 1597], [515, 1138]];
const L = 1.34, PASSO = 1.5, CZ = 2.52, posto = i => [(i % 3 - 1) * PASSO, CZ + (1 - Math.floor(i / 3)) * PASSO], ORDINE = [4, 1, 5, 7, 3, 0, 2, 8, 6];
export default async () => {
  const { gruppi, tempi, pezzo, caso, scrivi } = await attrezzi(17), su = Array.from({ length: 9 }, () => []), barre = [], colonne = []; const ora = {}; let ruota = null, giro = null, cursore = null, finestra = null;
  // un pezzo dell'icona i: sta in un gruppo suo, cosi' l'icona puo' venire avanti tutta insieme
  const parte = (nome, i, t0, dur, da, rot, fai) => pezzo(nome, t0, dur, da, rot, f => { const p = new T.Group(), [x, z] = posto(i); p.position.set(x, 0, z); f.g.add(p); su[i].push(p); fai({ ...f, g: p }); });
  const FONDO = ['vetroN', 'segnoB', 'barraN', 'vetroN', 'barraN', 'm_verde', 'alu', 'segnoB', 'rubber'];
  ORDINE.forEach((i, n) => { const a = caso(0, 6.283); parte('base' + i, i, n * 5, 20, [Math.cos(a) * 9, -caso(3, 8), Math.sin(a) * 6], [caso(-120, 120), caso(-160, 160), caso(-120, 120)], f => lastra(f, FONDO[i], L, L, .26, .3, 0, 0, 0, true)); });
  const segno = (i, n, fai, k = '') => parte(`s${i}${k}`, i, 34 + n * 6, 16, [(i % 3 - 1) * 5 || (n % 2 ? 5 : -5), -7, 2 - Math.floor(i / 3) * 2], [0, caso(-180, 180), 60], fai);
  // al centro il marchio
  segno(4, 0, f => { const K = 1.0 / 1889, px = P => P.map(([x, y]) => [(x - 1016.5) * K, (906 - y) * K]); figura(f, 'logoB', px(M), .14, 0, -.14, 0, true); figura(f, 'logoY', px(V), .17, 0, -.17, 0, true); });
  // documenti
  segno(1, 1, f => { lastra(f, 'carta', .78, .98, .06, .06, 0, -.06, 0, true); scatola(f, 't_blu', .36, .03, .08, -.13, -.07, .3); [.12, -.02, -.16, -.3].forEach((z, k) => scatola(f, 't_grigio', k === 3 ? .34 : .58, .03, .045, k === 3 ? -.12 : 0, -.07, z)); });
  // fogli: le colonne crescono
  segno(5, 2, f => { [.5, .78, .38, .9].forEach((h, k) => { const g = new T.BoxGeometry(.17, .12, 1); g.translate(0, 0, .5); const o = new T.Mesh(g, f.mm(k === 3 ? 't_giallo' : 't_bianco')); o.position.set(-.36 + k * .24, -.06, -.44); o.scale.z = .05; o.castShadow = true; f.g.add(o); colonne.push([o, h, k]); }); });
  // la casa
  segno(7, 3, f => { scatola(f, 'carta', .7, .12, .5, 0, -.06, -.22, true); figura(f, 't_rosso', [[-.52, 0], [0, .46], [.52, 0]], .16, 0, -.15, .02, true); scatola(f, 't_blu', .17, .04, .3, .15, -.13, -.32); finestra = scatola(f, 't_giallo', .18, .04, .18, -.17, -.13, -.18); disco(f, 't_rosso', .17, .08, .52, -.1, .52, false, 32); scatola(f, 't_bianco', .035, .03, .15, .525, -.15, .52); });
  // fotoritocco: la ruota dei colori
  segno(3, 4, f => { const p = giro = new T.Group(); f.g.add(p); ['t_rosso', 't_giallo', 't_verde', 't_cielo', 't_blu', 't_bianco'].forEach((m, k) => { const a = k / 6 * 6.2832, P = [[Math.cos(a) * .16, Math.sin(a) * .16]]; for (let j = 0; j <= 8; j++) { const b = a + j / 8 * 1.0; P.push([Math.cos(b) * .48, Math.sin(b) * .48]); } P.push([Math.cos(a + 1) * .16, Math.sin(a + 1) * .16]); figura({ ...f, g: p }, m, P, .1, 0, -.1, 0, false); }); });
  // la radio
  segno(0, 5, f => { [['t_blu', .98], ['t_blu', .76], ['t_cielo', .5], ['t_giallo', .34], ['t_giallo', .5], ['t_giallo', .76], ['t_giallo', .98]].forEach(([m, h], k) => { const o = scatola(f, m, .078, .1, 1, (k - 3) * .15, -.06, 0); o.scale.z = h; barre.push([o, h, k]); }); });
  // l'orologio
  segno(2, 6, f => { disco(f, 'carta', .48, .07, 0, -.04, 0, true, 60); for (let k = 0; k < 12; k++) { const a = k / 12 * 6.2832, o = scatola(f, 'rubber', .03, .02, k % 3 ? .06 : .11, Math.sin(a) * .4, -.085, Math.cos(a) * .4); o.rotation.y = a; } [['h', .055, .27, 'rubber'], ['m', .04, .38, 'rubber'], ['s', .018, .4, 't_rosso']].forEach(([n, w, l, m], k) => { const p = ora[n] = new T.Group(); p.position.y = -.1 - k * .02; f.g.add(p); scatola({ ...f, g: p }, m, w, .02, l, 0, 0, l / 2 - .05); }); disco(f, 't_rosso', .045, .03, 0, -.16, 0, false, 20); });
  // il terminale
  segno(8, 7, f => { [[.16, .6], [-.16, -.6]].forEach(([z, r]) => { const o = scatola(f, 't_verde', .42, .08, .1, -.24, -.05, z * .75); o.rotation.y = r; }); cursore = scatola(f, 't_bianco', .36, .08, .1, .26, -.05, -.26); });
  // le impostazioni
  segno(6, 8, f => { const p = ruota = new T.Group(); f.g.add(p); const P = []; for (let k = 0; k < 32; k++) { const a = (k + .5) / 32 * 6.2832, r = k % 4 < 2 ? .5 : .37; P.push([Math.cos(a) * r, Math.sin(a) * r]); } figura({ ...f, g: p }, 't_giallo', P, .12, 0, -.12, 0, true); disco({ ...f, g: p }, 'rubber', .17, .05, 0, -.12, 0, false, 36); anello({ ...f, g: p }, 'ledB', .17, .018, 0, -.15, 0); });
  // un filo di luce attorno a ogni icona
  ORDINE.forEach((i, n) => parte('luce' + i, i, 92 + n * 3, 12, [0, -7, 0], [0, n % 2 ? 90 : -90, 0], f => { const o = tubo(f, n % 2 ? 'ledY' : 'ledB', arrot(L / 2 + .012, L / 2 + .012, .3), 120, i === 4 ? .024 : .015, true); o.position.y = -.02; }));
  return { man: { gruppi, tempi, modelli: {} }, accende: 122, fine: 150, dentro: 0, sinistra: true,
    ogni(t, dt, acceso, G, u) {
      // a turno un'icona viene avanti, come quando la si tocca; il marchio sta sempre un po' davanti
      su.forEach((l, i) => { const k = (t * .55 + ORDINE.indexOf(i) / 9 * 6) % 6, tocco = i === 4 ? .5 + .12 * Math.sin(t * 1.4) : k < 1 ? Math.sin(k * Math.PI) ** 2 * .75 : 0; l.forEach(p => { p.position.y = -tocco * acceso; }); });
      barre.forEach(([o, h, k]) => { const s = h * (1 - acceso) + acceso * (.3 + .65 * Math.abs(Math.sin(t * (2.1 + (k * 37 % 5) * .43) + k * 1.3))); o.scale.z += (s - o.scale.z) * Math.min(1, dt * 12); });
      colonne.forEach(([o, h, k]) => { const s = Math.max(.05, h * acceso * (.86 + .14 * Math.sin(t * 1.2 + k * 1.7))); o.scale.z += (s - o.scale.z) * Math.min(1, dt * 4); });
      const d = new Date(), s = d.getSeconds() + d.getMilliseconds() / 1000, m = d.getMinutes() + s / 60, h = d.getHours() % 12 + m / 60; if (ora.h) { ora.h.rotation.y = h / 12 * 6.2832; ora.m.rotation.y = m / 60 * 6.2832; ora.s.rotation.y = s / 60 * 6.2832; }
      if (ruota) ruota.rotation.y = t * .5 * acceso; if (giro) giro.rotation.y = -t * .35 * acceso; if (cursore) cursore.visible = acceso < .5 || t % 1.1 < .6; if (finestra) finestra.visible = acceso < .5 || t % 5 > .35;
    } };
};
