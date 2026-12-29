// App Android: un telefono si monta pezzo per pezzo, poi entrano le schermate dell'app e intorno le funzioni che usa.
import * as T from './libreria.js';
import { RITMO } from './motore.js';
import { attrezzi, scatola, tubo, arrot, lastra, figura, disco, barattolo, anello } from './attrezzi.js';
export default async () => {
  const { gruppi, tempi, pezzo, scrivi, larga } = await attrezzi(5), Z = 2.42, W = 2.34, H = 4.62, SY = -.2; let tasto = null; const pill = [];
  pezzo('dietro', 0, 20, [0, 9, 3], [0, 0, 90], f => { lastra(f, 'black', W, H, .1, .32, 0, .1, Z, true); });
  pezzo('scheda', 10, 18, [-9, -4, 4], [60, 0, 60], f => { lastra(f, 'chip', 2, 1.5, .04, .05, 0, .05, Z + 1.35, true); [[-.6, .2, .5, .42], [.1, .25, .36, .36], [.62, -.2, .3, .5], [-.5, -.42, .4, .24]].forEach(([x, z, w, h], i) => scatola(f, i % 2 ? 'gold' : 'steel', w, .05, h, x, .03, Z + 1.35 + z)); });
  pezzo('pila', 18, 18, [9, -4, 0], [0, 60, 0], f => { lastra(f, 'barraN', 1.7, 2, .08, .08, 0, .01, Z - .75, true); scrivi(f, 't_giallo', '5000 mAh', -.6, .0, Z - .8, .24, .03, false); });
  pezzo('cornice', 28, 20, [0, -9, 2], [0, 160, 0], f => { const o = tubo(f, 'alu', arrot(W / 2, H / 2, .32), 160, .075, true); o.position.set(0, .02, Z); });
  pezzo('schermo', 42, 18, [0, -10, 0], [70, 0, 0], f => { lastra(f, 'vetroN', W - .1, H - .1, .06, .28, 0, SY + .05, Z, true); });
  pezzo('testata', 56, 14, [-8, -5, 4], [0, 40, 0], f => { lastra(f, 'barraN', W - .16, .98, .05, .24, 0, SY, Z + H / 2 - .57, true); scrivi(f, 't_bianco', 'Le mie note', -.98, SY, Z + H / 2 - .86, .25, .03); scrivi(f, 't_bianco', '10:24', -.95, SY, Z + H / 2 - .37, .14, .02, false); disco(f, 'rubber', .05, .03, 0, SY - .01, Z + H / 2 - .32, false, 20); scatola(f, 't_verde', .2, .02, .09, .86, SY - .01, Z + H / 2 - .32); });
  [['Idee per il sito', 'Oggi', 't_cielo'], ['Backup del PC', 'Ieri', 't_verde'], ['Lista della spesa', 'Sabato', 't_rosso']].forEach(([a, b, m], i) => pezzo('nota' + i, 68 + i * 8, 14, [i % 2 ? 9 : -9, -5, 1 - i], [0, i % 2 ? 60 : -60, 40], f => { const z = Z + .82 - i * .74; lastra(f, 'barraN', W - .34, .62, .06, .1, 0, SY - .01, z, true); scatola(f, m, .05, .03, .4, -.88, SY - .03, z); scrivi(f, 't_bianco', a, -.76, SY - .01, z + .03, .165, .025); scrivi(f, 't_grigio', b, -.76, SY - .01, z - .2, .125, .02, false); }));
  pezzo('piu', 94, 14, [6, -7, -2], [0, 200, 0], f => { const p = tasto = new T.Group(); p.position.set(.72, SY - .05, Z - 1.72); f.g.add(p); const q = { ...f, g: p }; lastra(q, 't_giallo', .54, .54, .09, .16, 0, 0, 0, true); scatola(q, 'rubber', .26, .03, .05, 0, -.015, 0); scatola(q, 'rubber', .05, .03, .26, 0, -.015, 0); });
  pezzo('barretta', 96, 10, [0, -6, -3], [0, 0, 0], f => { lastra(f, 't_grigio', .7, .045, .02, .02, 0, SY - .01, .24); });
  [['Fotocamera', -1.98, 3.75, 't_cielo'], ['Bluetooth', -2.02, 1.35, 't_blu'], ['GPS', 1.86, 3.05, 't_verde'], ['Notifiche', 1.98, .95, 't_giallo'], ['Offline', -1.9, 2.55, 't_rosso']].forEach(([n, x, z, m], i) => pezzo('pi' + i, 98 + i * 4, 15, [Math.sign(x) * 8, -5, i % 2 ? 4 : -2], [caso2(i), 0, 60], f => { const p = new T.Group(), w = larga(n, .165) + .5; p.position.set(x, -.55, z); f.g.add(p); pill.push(p); const q = { ...f, g: p }; lastra(q, 'barraN', w, .42, .09, .2, 0, 0, 0, true); disco(q, m, .07, .05, .24 - w / 2, -.01, 0, false, 20); scrivi(q, 't_bianco', n, .38 - w / 2, 0, -.06, .165, .025); }));
  pezzo('luce', 116, 14, [0, -7, 0], [0, 0, 120], f => { const o = tubo(f, 'ledB', arrot(W / 2 + .1, H / 2 + .1, .38), 220, .026, true); o.position.set(0, -.06, Z); });
  pezzo('avviso', 128, 12, [0, -2, 4], [0, 0, 0], f => { lastra(f, 'carta', W - .3, .5, .07, .14, 0, SY - .14, Z + H / 2 - .42, true); disco(f, 't_verde', .11, .04, -.78, SY - .15, Z + H / 2 - .42, false, 24); scrivi(f, 'rubber', 'Nota salvata', -.58, SY - .14, Z + H / 2 - .48, .165, .02, false); });
  return { man: { gruppi, tempi, modelli: {} }, accende: 132, fine: 160, dentro: 0,
    ogni(t, dt, acceso, G, u) {
      pill.forEach((p, i) => { p.position.y = -.55 + Math.sin(t * .9 + i * 1.9) * .07 * acceso; p.rotation.y = Math.sin(t * .7 + i) * .03 * acceso; });
      const c = (t % 5.2) / 5.2, su = u < 160 ? 0 : c < .08 ? 1 - c / .08 : c > .62 ? Math.min(1, (c - .62) / .07) : 0, tocca = Math.max(0, 1 - Math.abs(c - .955) * 22) * (u > 160); if (G.avviso.g.visible) { G.avviso.g.position.z += su * .9; G.avviso.g.visible = su < .98; } if (tasto) { const s = 1 - tocca * .16; tasto.scale.set(s, 1, s); }
    } };
};
const caso2 = i => [40, -70, 90, -30, 60][i];
