// Assistenza: il PC si accende, la scheda video da' errore, esce, ne entra una nuova e il case si richiude.
import * as T from './libreria.js';
import { RITMO } from './motore.js';
import { attrezzi, scatola, tubo, arrot, lastra, figura, disco, barattolo, anello } from './attrezzi.js';
import pc from './pc3d.js';
const GUASTI = /^(gpu|vg\d+)$/, ERR = 66, ESCE = 88, ENTRA = 106;
export default async () => {
  const D = await pc(), A = await attrezzi(3), { pezzo, scrivi, gruppi, tempi } = A, man = D.man, rosso = new T.Color(0xff2a20), partenze = {};
  man.tempi.forEach(t => { if (/^(vetro|viti)$/.test(t[0])) { t[1] = t[0] === 'viti' ? 146 : 134; } else { t[1] *= .3; t[2] = Math.max(12, t[2] * .8); } if (GUASTI.test(t[0])) partenze[t[0]] = t[1]; });
  const X = 1.2, Y = -1.62, W = 2.75, H = 1.62, Z = .98, rz = i => Z + .2 - i * .37;
  pezzo('dg', 44, 16, [10, -4, 1], [0, 0, 50], f => { lastra(f, 'vetroN', W, H, .08, .07, X, Y, Z, true); scatola(f, 'barraN', W - .04, .06, .32, X, Y, Z + H / 2 - .18, true); scrivi(f, 't_bianco', 'Diagnosi', X - W / 2 + .15, Y - .03, Z + H / 2 - .25, .2, .025, false); });
  [['Memoria', 'ok'], ['Disco', 'ok'], ['Scheda video', '']].forEach(([a, b], i) => { pezzo('dv' + i, 52 + i * 5, 10, [8, -4, 0], [0, 40, 0], f => { scrivi(f, 't_bianco', a, X - W / 2 + .15, Y - .01, rz(i) - .06, .175, .025); if (b) scrivi(f, 't_verde', b, X + W / 2 - .38, Y - .01, rz(i) - .06, .175, .025); }); });
  pezzo('guasta', ERR, 8, [5, -4, 0], [0, 90, 0], f => { scatola(f, 'm_rosso', W - .1, .02, .32, X, Y - .005, rz(2), true); scrivi(f, 't_rosso', 'guasta', X + W / 2 - .8, Y - .03, rz(2) - .06, .175, .03); });
  pezzo('nuova', ENTRA + 20, 8, [5, -4, 0], [0, 90, 0], f => { scatola(f, 'm_verde', W - .1, .02, .32, X, Y - .005, rz(2), true); scrivi(f, 't_verde', 'nuova', X + W / 2 - .69, Y - .03, rz(2) - .06, .175, .03); });
  pezzo('dluce', 58, 12, [0, -5, 0], [0, 90, 0], f => { const o = tubo(f, 'ledY', arrot(W / 2 + .03, H / 2 + .03, .1), 180, .016, true); o.position.set(X, Y, Z); });
  man.gruppi.push(...gruppi); man.tempi.push(...tempi);
  const torna = G => { for (const k in partenze) { const gr = G[k]; gr.t0 = partenze[k] * RITMO; gr.uC.value.copy(gr.base); } };
  return { ...D, accende: 48, fine: 150, sinistra: true, dritta: true, ricomincia: torna,
    ogni(t, dt, acceso, G, u) {
      if (u < ERR - 4) torna(G); G.guasta.g.visible &&= u < ENTRA + 18;
      for (const k in partenze) { const gr = G[k];
        if (u >= ERR && u < ENTRA - 4) { const v = Math.max(0, (u - ESCE) / 14), n = Math.sin(t * 31) * Math.sin(t * 17.3); gr.uC.value.copy(rosso); gr.uA.value = .75 + .25 * n; gr.uF.value = u < ESCE ? .72 + .26 * Math.max(0, n) : .9 * (1 - v); gr.g.position.x -= v * v * 5; gr.g.position.y -= v * 3.5; gr.g.position.z += v * v * 1.5; gr.g.visible = v < 1; }
        else if (u >= ENTRA - 4) { const t0 = (ENTRA + (partenze[k] - partenze.gpu) * 1.6) * RITMO; if (gr.t0 !== t0) { gr.t0 = t0; gr.fatto = false; gr.g.visible = false; } if (gr.uC.value.equals(rosso)) gr.uC.value.set(0x35e08a); }
      }
    } };
};
