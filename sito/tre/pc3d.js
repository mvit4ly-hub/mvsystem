// La scena del PC da gaming: i pezzi veri arrivano da pc.bin, il dissipatore ad aria e' costruito qui.
import * as T from './libreria.js';
import { creaScena, scatola, tubo, arrot, qui } from './motore.js';
export const crea = (tela, opz) => creaScena(tela, opz, async () => {
  const [man, buf, tScheda] = await Promise.all([fetch(qui + 'pc.json').then(r => r.json()), fetch(qui + 'pc.bin').then(r => { if (!r.ok) throw new Error('pc.bin'); return r.arrayBuffer(); }), new T.TextureLoader().loadAsync(qui + 'scheda.jpg')]);
  /* raffreddamento ad aria: al posto di pompa, tubi, radiatore e serbatoio un dissipatore con tubi di rame, lamelle e ventola RGB rivolta verso il vetro */
  const CX = -.92, CZ = 3.45, LED = 'ledB';
  const DISS = {
    dbase(f) { scatola(f, 'dsteel', .86, .1, .86, CX, .87, 3.32, true); for (let i = 0; i < 5; i++) { const x = CX - .52 + i * .26, v = (y, z) => new T.Vector3(x, y, z); tubo(f, 'rame', new T.CatmullRomCurve3([v(.8, 2.95), v(.8, 3.5), v(.8, 4.12), v(.72, 4.32), v(.5, 4.42), v(.28, 4.36), v(.2, 4.2), v(.2, 3.9)]), 40, .052); } },
    dlam(f) { for (let i = 0; i < 15; i++) scatola(f, i % 14 ? 'lamella' : 'black', 1.54, .014, 1.46, CX, .62 - i * .052, CZ, i % 7 === 0); for (const s of [-1, 1]) scatola(f, LED, .02, .62, .03, CX + s * .775, .26, CZ + .5), scatola(f, LED, .02, .62, .03, CX + s * .775, .26, CZ - .5); },
    dcap(f) { const k = new T.Group(), s = .74; f.aggiungi({ pezzi: DP.pezzi.filter(p => /^logo|disco|^steel/.test(p.m)), ln: 0 }, k); k.scale.setScalar(s); k.position.set(CX * (1 - s), -.335 - .37 * s, CZ - 3.325 * s); f.g.add(k); const o = tubo(f, LED, arrot(.79, .79, .2), 160, .022, true); o.position.set(CX, -.27, CZ); }
  }, DP = man.gruppi.find(d => d.nome === 'pompa');
  man.gruppi = man.gruppi.filter(d => !/^(pompa|tubi|radiatore|serb)$/.test(d.nome)); man.tempi = man.tempi.filter(t => !/^(pompa|tubi|radiatore|serb)$/.test(t[0]));
  man.gruppi.forEach(d => { if (/^va/.test(d.nome)) d.mat[14] = 4.61; }); // senza radiatore le ventole in alto si attaccano al tetto
  for (const [nome, t0, dur, da, rot] of [['dbase', 74, 20, [-7, -8, 3], [0, 160, 0]], ['dlam', 82, 20, [2, -9, 6], [70, 0, 90]], ['vdiss', 98, 18, [-5, -8, 4], [0, 0, 260]], ['dcap', 108, 14, [3, -8, 2], [0, 180, 0]]]) { man.tempi.push([nome, t0, dur, da, rot]); man.gruppi.push(nome === 'vdiss' ? { nome, usa: 'casse', led: 'ledY', mat: [.73, 0, 0, 0, 0, 0, .73, 0, 0, -.73, 0, 0, CX, -.21, CZ, 1] } : { nome, pezzi: [], rotori: [], ln: 0, fai: DISS[nome] }); }
  return { man, buf, tScheda, accende: 132, fine: 160 };
});
