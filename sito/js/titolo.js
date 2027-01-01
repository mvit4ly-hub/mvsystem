// La scritta System della prima pagina: dentro le lettere blu cadono scie gialle in diagonale.
// Con la radio accesa seguono la musica vera (piu' forte, piu' grandi e veloci), altrimenti un ritmo inventato. Le forme vengono dal carattere Zen Dots (licenza OFL).
{
  const LETTERE = ['M52 970V827L686 828Q735 828 761 805Q787 782 787 732Q787 681 761 658Q735 636 686 636H291Q169 636 101 577Q33 518 33 403Q33 288 101 229Q169 170 291 170H911V313L310 312Q263 312 236 334Q210 355 210 403Q210 450 236 472Q263 493 310 493H705Q828 493 895 553Q963 614 963 732Q963 849 895 909Q828 970 705 970Z',
    'M1175 1213V1086H1508Q1575 1086 1575 1019V964H1234Q1136 964 1092 916Q1047 867 1047 790V396H1207V771Q1207 838 1273 838H1569V396H1735V1038Q1735 1117 1689 1165Q1644 1213 1548 1213Z',
    'M1827 970V843H2368Q2414 843 2414 791Q2414 740 2368 740H2018Q1920 740 1869 696Q1818 651 1818 567Q1818 482 1870 436Q1921 391 2018 391H2521V518H2026Q1978 518 1978 564Q1978 587 1992 600Q2005 614 2026 614H2397Q2483 614 2528 658Q2574 703 2574 788Q2574 874 2528 922Q2482 970 2397 970Z',
    'M2954 964Q2858 964 2812 916Q2767 868 2767 790V523H2603V396H2767V222H2927V396H3163V523H2927V770Q2927 838 2993 838H3194V964Z',
    'M3558 970Q3410 970 3328 897Q3245 823 3245 681Q3245 537 3328 464Q3410 391 3558 391H3834Q3931 391 3983 436Q4034 482 4034 567Q4034 740 3834 740H3417Q3440 843 3558 843H4005V970ZM3558 518Q3445 518 3418 614H3826Q3849 614 3861 600Q3874 587 3874 564Q3874 518 3826 518Z',
    'M4123 964V396H4859Q4956 396 5002 444Q5047 492 5047 571V964H4887V590Q4887 523 4818 523H4665V964H4505V523H4283V964Z'], LARGO = 5092;
  const ritmo = matchMedia('(prefers-reduced-motion: reduce)'), via = c => LETTERE.map(d => `<path class="${c}" d="${d}"/>`).join('');
  MVOS.titolo = {
    svg: `<svg class="eq-sys" viewBox="0 0 ${LARGO} 1250" aria-hidden="true"><defs><clipPath id="eq-forma">${via('eq-l')}</clipPath></defs>${via('eq-l eq-vuota')}<g clip-path="url(#eq-forma)"><path class="eq-barre"/></g></svg>`,
    // visibile(): false quando la pagina non si vede, cosi' non lavora per niente. Restituisce come fermarla
    avvia(h, visibile) {
      const box = h.querySelector('.sys-eq'), svg = box.querySelector('svg'), barre = svg.querySelector('.eq-barre'), forme = [...svg.querySelectorAll('.eq-l')], vu = h.querySelector('.segno-h .vu');
      let id = 0, prima = 0, viste = -1, salto = 0;
      const lettere = () => { const n = [...box.childNodes].find(c => c.nodeType === 3 && c.data.trim())?.data.trim().length || 0; if (n !== viste) { viste = n; forme.forEach((f, i) => { f.style.display = i % 6 < n ? '' : 'none'; }); } };
      // ogni scia: dove cade, quanto va veloce, da dove parte, quanto e' larga, quanto suona adesso
      const scie = Array.from({ length: 28 }, (_, i) => ({ x: i / 28 * (LARGO + 1400), v: .41 + (i * .37 % 1) * .52, f: i * .618 % 1, l: 38 + (i * 7 % 5) * 16, s: 0 })); let strada = 23, ora = 0;
      const disegna = t => {
        const R = MVOS.radio, D = R?.accesa && R.dati.k > .015 ? R.dati : null, colpo = Math.exp(-((t * 1.9) % 1) * 3.2), dt = Math.max(0, Math.min(.1, t - ora)); ora = t; strada += dt * (D ? .7 + D.k * 1.3 : 1); let d = '';
        for (const m of scie) {
          const c = Math.abs(m.x / (LARGO + 1400) - .5) * 2, n = D ? Math.min(1, D.b[Math.min(63, 2 + c * 46 | 0)] * (1 + c * .5)) * 1.5 : .85 + colpo * .35; m.s += (n - m.s) * .25;
          const l = m.l * (.25 + m.s * .85), y = ((strada * m.v + m.f) % 1) * 2300 - 500, x = m.x - y * .75;
          d += `M${(x - l).toFixed(0)} ${y.toFixed(0)}L${(x + 420).toFixed(0)} ${(y - 560).toFixed(0)}L${(x + l).toFixed(0)} ${y.toFixed(0)}L${x.toFixed(0)} ${(y + l).toFixed(0)}z`;
        }
        barre.setAttribute('d', d); salto += ((D ? D.k : colpo) - salto) * .25; vu?.setAttribute('transform', `translate(0 ${(-52 * salto).toFixed(1)})`);
      };
      const passo = t => { id = requestAnimationFrame(passo); if (!visibile()) return; lettere(); if (t - prima < 15) return; prima = t; disegna(t / 1000); };
      lettere(); for (let i = 0; i < 12; i++) disegna(4 + i / 30); if (!ritmo.matches) id = requestAnimationFrame(passo); return () => cancelAnimationFrame(id);
    }
  };
}
