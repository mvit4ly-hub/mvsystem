// Piattaforme web: server, archivio, pannello e telefono si montano e si collegano; lungo i cavi corrono i dati.
import * as T from './libreria.js';
import { RITMO } from './motore.js';
import { attrezzi, scatola, tubo, arrot, lastra, figura, disco, barattolo, anello } from './attrezzi.js';
export default async () => {
  const { gruppi, tempi, pezzo, scrivi } = await attrezzi(9), RX = -1.62, V = (x, y, z) => new T.Vector3(x, y, z), lampi = [], corse = [], barre = [];
  pezzo('basa', 0, 20, [-10, 0, 0], [0, 0, 60], f => { scatola(f, 'alu', 1.5, 1.2, .1, RX, .35, .07, true); scatola(f, 'alu', 1.5, 1.2, .1, RX, .35, 3.7, true); [[-.72, -.55], [.72, -.55], [-.72, .55], [.72, .55]].forEach(([x, y]) => scatola(f, 'dsteel', .06, .06, 3.6, RX + x, .35 + y, 1.88)); });
  for (let i = 0; i < 6; i++) pezzo('srv' + i, 12 + i * 5, 16, [i % 2 ? -9 : 7, -6, 2], [0, 0, i % 2 ? 90 : -90], f => { const z = .42 + i * .58, y = -.25; scatola(f, 'black', 1.36, 1.05, .48, RX, .33, z, true); scatola(f, 'ledB', .9, .02, .025, RX + .12, y + .045, z - .17); for (let k = 0; k < 3; k++) { const o = disco(f, k === 2 ? 't_giallo' : 't_verde', .032, .03, RX - .55 + k * .11, y + .05, z + .1, false, 14); lampi.push([o, i * 3 + k]); } for (let k = 0; k < 9; k++) scatola(f, 'rubber', .035, .02, .2, RX - .12 + k * .085, y + .05, z + .08); });
  // il pannello
  const PX = .88, PZ = 3.42, PW = 3, PH = 2.35, PY = .1;
  pezzo('pannello', 44, 20, [10, -2, 4], [0, 0, 50], f => { lastra(f, 'vetroN', PW, PH, .09, .06, PX, PY, PZ, true); });
  pezzo('pbarra', 54, 16, [8, -6, 4], [60, 0, 0], f => { scatola(f, 'barraN', PW, .13, .34, PX, PY + .03, PZ + PH / 2 - .17, true); const x = PX - PW / 2 + .24, z = PZ + PH / 2 - .17; scatola(f, 't_verde', .15, .04, .12, x, PY - .05, z - .035); const o = anello(f, 't_verde', .05, .014, x, PY - .05, z + .035); o.scale.z = 1.2; scrivi(f, 't_bianco', 'gestionale.it', x + .18, PY - .035, z - .06, .185, .025, false); });
  [['Ordini', .8], ['Clienti', .55], ['Fatture', .68], ['Agenda', .38]].forEach(([n, v], i) => pezzo('voce' + i, 62 + i * 5, 14, [i % 2 ? 9 : -9, -5, 2], [0, 60, 30], f => { const z = PZ + .52 - i * .42, x = PX - PW / 2 + .2; scatola(f, 'barraN', PW - .3, .03, .34, PX, PY - .01, z, true); scrivi(f, 't_bianco', n, x, PY - .025, z - .055, .165, .025); const g = new T.BoxGeometry(1, .04, .1); g.translate(.5, 0, 0); const o = new T.Mesh(g, f.mm(i % 2 ? 'ledY' : 'ledB')); o.position.set(PX - .32, PY - .04, z); o.scale.x = .02; f.g.add(o); barre.push([o, v, i]); }));
  // archivio e telefono
  for (let i = 0; i < 3; i++) pezzo('arch' + i, 70 + i * 5, 15, [0, -7, 6], [i % 2 ? 90 : -90, 0, 0], f => { const z = .26 + i * .36; barattolo(f, 'barraN', .46, .28, .22, -.45, z, true); const o = new T.Mesh(new T.TorusGeometry(.468, .016, 8, 70), f.mm('ledY')); o.position.set(.22, -.45, z - .09); f.g.add(o); });
  pezzo('tel', 82, 16, [8, -6, 1], [0, 160, 0], f => { lastra(f, 'black', .98, 1.86, .1, .14, 1.75, -.9, 1.02, true); lastra(f, 'vetroN', .88, 1.76, .02, .11, 1.75, -.92, 1.02); scatola(f, 'barraN', .84, .02, .3, 1.75, -.93, 1.68); scrivi(f, 't_bianco', 'Ordini', 1.42, -.94, 1.63, .14, .02, false); [0, 1, 2].forEach(i => { scatola(f, 'barraN', .74, .02, .24, 1.75, -.93, 1.3 - i * .31); scatola(f, ['t_verde', 't_giallo', 't_cielo'][i], .1, .02, .1, 1.5, -.945, 1.3 - i * .31); scatola(f, 't_grigio', .38, .015, .04, 1.84, -.945, 1.3 - i * .31); }); });
  // i collegamenti
  const cavo = (nome, t0, p, m) => pezzo(nome, t0, 14, [0, -4, -2], [0, 0, 0], f => { const c = new T.CatmullRomCurve3(p); tubo(f, m, c, 60, .026); for (let i = 0; i < 3; i++) { const o = new T.Mesh(new T.BoxGeometry(.065, .065, .065), f.mm(i % 2 ? 't_giallo' : 't_bianco')); f.g.add(o); corse.push([o, c, i / 3, p.length]); } });
  cavo('c1', 92, [V(-.86, .2, 3.1), V(-.72, -.1, 3.1), V(-.66, .02, 3.3), V(-.6, .05, 3.42)], 'ledB'); cavo('c2', 96, [V(-.9, -.1, .7), V(-.6, -.5, .62), V(-.45, -.55, .62), V(-.24, -.45, .62)], 'ledY'); cavo('c3', 100, [V(.68, -.5, .6), V(.85, -.85, .5), V(1.05, -.95, .7), V(1.26, -.88, .9)], 'ledB'); cavo('c4', 104, [V(.22, -.45, 1.12), V(.22, -.42, 1.6), V(.34, -.2, 2), V(.4, .06, 2.28)], 'ledY');
  pezzo('pluce', 108, 14, [0, -7, 3], [0, 90, 0], f => { const o = tubo(f, 'ledB', arrot(PW / 2 + .035, PH / 2 + .035, .1), 200, .02, true); o.position.set(PX, PY, PZ); });
  return { man: { gruppi, tempi, modelli: {} }, accende: 128, fine: 158, dentro: .35, sinistra: true,
    ogni(t, dt, acceso) {
      lampi.forEach(([o, n]) => { o.visible = !acceso || Math.sin(t * (3 + n % 5) + n * 2.1) > -.5; }); barre.forEach(([o, v, i]) => { const m = .04 + 1.55 * v * (.88 + .12 * Math.sin(t * 1.3 + i * 2)) * acceso; o.scale.x += (m - o.scale.x) * Math.min(1, dt * 5); });
      corse.forEach(([o, c, k], i) => { o.visible = acceso > .3; if (o.visible) { c.getPoint((t * .55 + k + i * .07) % 1, o.position); o.rotation.set(t * 3, t * 2, 0); } });
    } };
};
