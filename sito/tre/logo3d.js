// Contatti: il marchio si compone da centinaia di cubetti, poi prende la sua forma e comincia a trasmettere.
import * as T from './libreria.js';
import { RITMO } from './motore.js';
import { attrezzi, scatola, tubo, arrot, lastra, figura, disco, barattolo, anello } from './attrezzi.js';
const M = [[72, 96], [498, 96], [1017, 614], [1535, 96], [1961, 96], [1961, 1327], [1572, 1716], [1572, 541], [1017, 1095], [461, 541], [461, 1716], [72, 1327]], V = [[515, 674], [1016.5, 1171], [1518, 674], [1518, 1138], [1016.5, 1597], [515, 1138]];
export default async () => {
  const { gruppi, tempi, pezzo, scrivi, caso } = await attrezzi(21), K = 3.9 / 1889, CZ = 2.72, px = P => P.map(([x, y]) => [(x - 1016.5) * K, (906 - y) * K]), MM = px(M), VV = px(V), dentro = (P, x, z) => { let s = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [c, d] = P[j]; if (b > z !== d > z && x < (c - a) * (z - b) / (d - b) + a) s = !s; } return s; }, onde = [], aria = [];
  // i cubetti, a gruppi vicini
  const L = .155, mucchi = {}; for (let i = -13; i <= 13; i++) for (let j = -11; j <= 11; j++) { const x = i * L, z = j * L, m = dentro(MM, x, z) ? 'segnoB' : dentro(VV, x, z) ? 'segnoY' : null; if (m) (mucchi[`${Math.floor((i + 13) / 4)}-${Math.floor((j + 11) / 4)}-${m}`] ||= []).push([x, z]); }
  Object.entries(mucchi).sort((a, b) => a[1][0][1] - b[1][0][1]).forEach(([k, C], n) => { const a = caso(0, 6.283); pezzo('c' + k, n * 1.35, 20, [Math.cos(a) * 9, -caso(3, 9), Math.sin(a) * 7], [caso(-200, 200), caso(-200, 200), caso(-200, 200)], f => { const g = T.mergeGeometries(C.map(([x, z]) => { const b = new T.BoxGeometry(L * .9, .3, L * .9); b.translate(x, 0, CZ + z); return b; })), o = new T.Mesh(g, f.mm(k.split('-')[2])); o.castShadow = o.receiveShadow = true; f.g.add(o); f.g.add(new T.LineSegments(new T.EdgesGeometry(g), f.linea)); }); });
  // la forma vera
  pezzo('emme', 88, 18, [0, -7, 0], [0, 0, 0], f => { figura(f, 'segnoB', MM, .42, 0, -.23, CZ, true); }); pezzo('vu', 96, 18, [0, -8, 1], [0, 0, 0], f => { figura(f, 'segnoY', VV, .44, 0, -.25, CZ, true); });
  const filo = (f, m, P) => P.forEach(([x, z], i) => { const [a, b] = P[(i + 1) % P.length], d = Math.hypot(a - x, b - z), o = scatola(f, m, d + .02, .03, .03, (a + x) / 2, -.25, CZ + (b + z) / 2); o.rotation.y = -Math.atan2(b - z, a - x); }); pezzo('fili', 106, 14, [0, -6, 3], [0, 60, 0], f => { filo(f, 'ledB', MM); }); pezzo('fili2', 110, 14, [0, -6, -3], [0, -60, 0], f => { filo(f, 'ledY', VV); });
  for (let i = 0; i < 3; i++) pezzo('onda' + i, 112 + i * 3, 12, [0, 5, 0], [0, 0, 0], f => { const o = anello(f, 'ledB', 1, .012, 0, .5, CZ); onde.push(o); });
  // modi per parlarsi
  const cartello = (nome, t0, da, x, y, z, fai) => pezzo(nome, t0, 16, da, [40, 120, 0], f => { const p = new T.Group(); p.position.set(x, y, z); f.g.add(p); aria.push([p, y]); fai({ ...f, g: p }); });
  cartello('posta', 108, [-9, -5, 1], -1.72, -1, .82, q => { lastra(q, 'carta', 1.25, .86, .08, .08, 0, 0, 0, true); [[-1, 1], [1, 1]].forEach(([s]) => { const o = scatola(q, 't_blu', .74, .03, .045, s * .3, -.02, .17); o.rotation.y = s * .62; }); });
  cartello('ciao', 114, [9, -5, 1], 1.55, -1, .9, q => { lastra(q, 'barraN', 1.5, .78, .09, .2, 0, 0, 0, true); figura(q, 'barraN', [[-.1, 0], [.28, 0], [.32, -.32]], .09, .2, 0, -.38, true); scrivi(q, 't_giallo', 'Ciao!', -.56, 0, -.12, .37, .05); });
  cartello('chiocciola', 118, [0, -8, -1], -.02, -1.15, .62, q => { lastra(q, 't_giallo', .74, .74, .09, .2, 0, 0, 0, true); scrivi(q, 'rubber', '@', -.215, 0, -.14, .7, .04, false); });
  return { man: { gruppi, tempi, modelli: {} }, accende: 128, fine: 156, dentro: 0, sinistra: true,
    ogni(t, dt, acceso, G, u) {
      if (u > 118) for (const k in G) if (/^c\d/.test(k)) G[k].g.visible = false; // sotto la forma vera i cubetti non servono piu'
      onde.forEach((o, i) => { const k = (t * .28 + i / 3) % 1, s = .8 + k * 2.4; o.visible = acceso > .2; o.scale.set(s, 1, s); o.position.y = .5 + k * .5; }); aria.forEach(([p, y], i) => { p.position.y = y + Math.sin(t * .9 + i * 2.1) * .08 * acceso; p.rotation.y = Math.sin(t * .7 + i * 1.6) * .05 * acceso; });
    } };
};
