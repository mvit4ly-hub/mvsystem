// Attrezzi per costruire i pezzi delle scene a mano. f = quello che riceve la funzione di un pezzo: { g gruppo, mm materiale, linea, gr }.
// Misure: x verso destra, z verso l'alto, y in profondita' (piu' piccola = piu' vicina a chi guarda). La scena sta circa tra -2.4 e 2.4 in x e tra 0 e 4.8 in z.
import * as T from './libreria.js';
import { qui } from './motore.js';
export const scatola = (f, m, w, d, h, x, y, z, riga) => { const g = new T.BoxGeometry(w, d, h), o = new T.Mesh(g, f.mm(m)); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; f.g.add(o); if (riga) { const l = new T.LineSegments(new T.EdgesGeometry(g), f.linea); l.position.copy(o.position); f.g.add(l); } return o; };
export const tubo = (f, m, c, n, r, chiuso) => { const o = new T.Mesh(new T.TubeGeometry(c, n, r, 10, chiuso), f.mm(m)); o.castShadow = !/^led/.test(m); f.g.add(o); return o; };
// rettangolo con gli angoli tondi, nel piano che guarda chi legge (y = 0)
export const arrot = (w, h, r) => { const c = new T.CurvePath(), v = (x, z) => new T.Vector3(x, 0, z), P = [[w - r, h], [w, h], [w, h - r], [w, r - h], [w, -h], [w - r, -h], [r - w, -h], [-w, -h], [-w, r - h], [-w, h - r], [-w, h], [r - w, h]].map(q => v(...q)); for (let i = 0; i < 12; i += 3) { c.add(new T.QuadraticBezierCurve3(P[i], P[i + 1], P[i + 2])); c.add(new T.LineCurve3(P[i + 2], P[(i + 3) % 12])); } return c; };
const metti = (f, m, g, x, y, z, riga) => { const o = new T.Mesh(g, f.mm(m)); o.position.set(x, y, z); o.castShadow = !/^led/.test(m); o.receiveShadow = true; f.g.add(o); if (riga) { const l = new T.LineSegments(new T.EdgesGeometry(g, 30), f.linea); l.position.copy(o.position); f.g.add(l); } return o; };
// lastra con gli angoli tondi: w larga, h alta, d spessa; x e z sono il centro, y la faccia davanti
export const lastra = (f, m, w, h, d, r, x, y, z, riga) => { const s = new T.Shape(), a = w / 2, b = h / 2; s.moveTo(r - a, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, r - b); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(r - a, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, r - b); s.quadraticCurveTo(-a, -b, r - a, -b); const g = new T.ExtrudeGeometry([s], { depth: d, bevelEnabled: false, curveSegments: 5 }); g.rotateX(Math.PI / 2); g.translate(0, d, 0); return metti(f, m, g, x, y, z, riga); };
// figura piatta qualsiasi: punti [x, z]
export const figura = (f, m, punti, d, x, y, z, riga) => { const g = new T.ExtrudeGeometry([new T.Shape(punti.map(p => new T.Vector2(...p)))], { depth: d, bevelEnabled: false }); g.rotateX(Math.PI / 2); g.translate(0, d, 0); return metti(f, m, g, x, y, z, riga); };
// disco che guarda verso chi legge, oppure in piedi come un barattolo
export const disco = (f, m, r, d, x, y, z, riga, lati = 48) => metti(f, m, new T.CylinderGeometry(r, r, d, lati), x, y, z, riga);
export const barattolo = (f, m, r, h, x, y, z, riga) => { const g = new T.CylinderGeometry(r, r, h, 40); g.rotateX(Math.PI / 2); return metti(f, m, g, x, y, z, riga); };
export const anello = (f, m, r, spesso, x, y, z) => { const g = new T.TorusGeometry(r, spesso, 10, 90); g.rotateX(Math.PI / 2); return metti(f, m, g, x, y, z); };
export async function attrezzi(seme = 7) {
  const L = await (attrezzi.lettere ||= fetch(qui + 'lettere.json').then(r => r.json())), forme = attrezzi.forme ||= {}, gruppi = [], tempi = [], passo = L.passo / 1000;
  const pti = a => { const p = []; for (let i = 0; i < a.length; i += 2) p.push(new T.Vector2(a[i] / 1000, a[i + 1] / 1000)); return p; };
  const forma = c => forme[c] ||= (() => { const C = (L.l[c] || []).map(pti), S = C.filter(p => T.ShapeUtils.isClockWise(p)).map(p => new T.Shape(p)); C.filter(p => !T.ShapeUtils.isClockWise(p)).forEach(p => { (S.find(s => { const q = s.getPoints(), X = q.map(v => v.x), Y = q.map(v => v.y); return p[0].x >= Math.min(...X) && p[0].x <= Math.max(...X) && p[0].y >= Math.min(...Y) && p[0].y <= Math.max(...Y); }) || S[0]).holes.push(new T.Path(p)); }); return S; })();
  return {
    gruppi, tempi, passo,
    // un pezzo che si monta: quando parte, quanto dura, da dove arriva, quanto e' girato, e la funzione che lo costruisce
    pezzo(nome, t0, dur, da, rot, fai) { gruppi.push({ nome, pezzi: [], rotori: [], ln: 0, fai }); tempi.push([nome, t0, dur, da, rot]); },
    caso(a, b) { seme = seme * 16807 % 2147483647; return a + (b - a) * (seme / 2147483647); },
    // scrive in lettere spesse; x e z = inizio della riga di base, y = piano su cui poggia, fili = contorni al neon
    scrivi(f, m, testo, x, y, z, corpo, sp = .05, fili = true) { const G = []; [...testo].forEach((c, i) => { if (c === ' ') return; const g = new T.ExtrudeGeometry(forma(c), { depth: sp / corpo, bevelEnabled: false, curveSegments: 1 }); g.translate(i * passo, 0, 0); G.push(g); }); const g = T.mergeGeometries(G); g.scale(corpo, corpo, corpo); g.rotateX(Math.PI / 2); return metti(f, m, g, x, y, z, fili); },
    larga: (testo, corpo) => testo.length * passo * corpo
  };
}
