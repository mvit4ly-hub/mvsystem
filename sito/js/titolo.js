// La scritta System della prima pagina: dentro le lettere blu si accendono quadratini gialli, a onde.
// Con la radio accesa seguono la musica vera, altrimenti un ritmo inventato. Le forme vengono dal carattere Zen Dots (licenza OFL).
{
  const LETTERE = ['M52 970V827L686 828Q735 828 761 805Q787 782 787 732Q787 681 761 658Q735 636 686 636H291Q169 636 101 577Q33 518 33 403Q33 288 101 229Q169 170 291 170H911V313L310 312Q263 312 236 334Q210 355 210 403Q210 450 236 472Q263 493 310 493H705Q828 493 895 553Q963 614 963 732Q963 849 895 909Q828 970 705 970Z',
    'M1175 1213V1086H1508Q1575 1086 1575 1019V964H1234Q1136 964 1092 916Q1047 867 1047 790V396H1207V771Q1207 838 1273 838H1569V396H1735V1038Q1735 1117 1689 1165Q1644 1213 1548 1213Z',
    'M1827 970V843H2368Q2414 843 2414 791Q2414 740 2368 740H2018Q1920 740 1869 696Q1818 651 1818 567Q1818 482 1870 436Q1921 391 2018 391H2521V518H2026Q1978 518 1978 564Q1978 587 1992 600Q2005 614 2026 614H2397Q2483 614 2528 658Q2574 703 2574 788Q2574 874 2528 922Q2482 970 2397 970Z',
    'M2954 964Q2858 964 2812 916Q2767 868 2767 790V523H2603V396H2767V222H2927V396H3163V523H2927V770Q2927 838 2993 838H3194V964Z',
    'M3558 970Q3410 970 3328 897Q3245 823 3245 681Q3245 537 3328 464Q3410 391 3558 391H3834Q3931 391 3983 436Q4034 482 4034 567Q4034 740 3834 740H3417Q3440 843 3558 843H4005V970ZM3558 518Q3445 518 3418 614H3826Q3849 614 3861 600Q3874 587 3874 564Q3874 518 3826 518Z',
    'M4123 964V396H4859Q4956 396 5002 444Q5047 492 5047 571V964H4887V590Q4887 523 4818 523H4665V964H4505V523H4283V964Z'], LARGO = 5092, C = 88;
  const ritmo = matchMedia('(prefers-reduced-motion: reduce)'), via = c => LETTERE.map(d => `<path class="${c}" d="${d}"/>`).join('');
  MVOS.titolo = {
    svg: `<svg class="eq-sys" viewBox="0 0 ${LARGO} 1250" aria-hidden="true"><defs><clipPath id="eq-forma">${via('eq-l')}</clipPath></defs>${via('eq-l eq-vuota')}<g clip-path="url(#eq-forma)"><path class="eq-barre"/></g></svg>`,
    // visibile(): false quando la pagina non si vede, cosi' non lavora per niente. Restituisce come fermarla
    avvia(h, visibile) {
      const box = h.querySelector('.sys-eq'), svg = box.querySelector('svg'), barre = svg.querySelector('.eq-barre'), forme = [...svg.querySelectorAll('.eq-l')], vu = h.querySelector('.segno-h .vu'), v = new Float32Array(Math.ceil(LARGO / C));
      let id = 0, prima = 0, viste = -1, salto = 0;
      const lettere = () => { const n = [...box.childNodes].find(c => c.nodeType === 3 && c.data.trim())?.data.trim().length || 0; if (n !== viste) { viste = n; forme.forEach((f, i) => { f.style.display = i % 6 < n ? '' : 'none'; }); } };
      // solo i quadratini che toccano una lettera
      const celle = []; { const x = document.createElement('canvas').getContext('2d'), P = LETTERE.map(d => new Path2D(d)); for (let i = 0; i * C < LARGO; i++) for (let j = 0; j < 14; j++) if ([.08, .5, .92].some(a => [.08, .5, .92].some(b => P.some(q => x.isPointInPath(q, (i + a) * C, 130 + (j + b) * C))))) celle.push([i, j]); }
      const disegna = t => {
        const R = MVOS.radio, D = R?.accesa && R.dati.k > .015 ? R.dati : null, colpo = Math.exp(-((t * 1.9) % 1) * 3.2); let d = '';
        for (let i = 0; i < v.length; i++) { const p = Math.abs(i + .5 - v.length / 2) / (v.length / 2), q = D ? (Math.min(1, D.b[Math.min(63, 2 + p * 46 | 0)] * (1 + p * .5)) - .35) * 1.1 : colpo * .18; v[i] += (q - v[i]) * (q > v[i] ? .55 : .18); }
        for (const [i, j] of celle) {
          const a = .5 + .5 * Math.sin(i * .33 - t * 2.4 + Math.sin(j * .6 + t * 1.3) * 1.5) * Math.cos(j * .45 + t * 1.1 - i * .07) + v[i], q = Math.max(0, Math.min(1, (a - .3) * 1.9)) * C * .92;
          if (q > 6) { const w = q.toFixed(0); d += `M${(i * C + (C - q) / 2).toFixed(0)} ${(130 + j * C + (C - q) / 2).toFixed(0)}h${w}v${w}h-${w}z`; }
        }
        barre.setAttribute('d', d); salto += ((D ? D.k : colpo) - salto) * .35; vu?.setAttribute('transform', `translate(0 ${(-52 * salto).toFixed(1)})`);
      };
      const passo = t => { id = requestAnimationFrame(passo); if (!visibile()) return; lettere(); if (t - prima < 32) return; prima = t; disegna(t / 1000); };
      lettere(); for (let i = 0; i < 12; i++) disegna(4 + i / 30); if (!ritmo.matches) id = requestAnimationFrame(passo); return () => cancelAnimationFrame(id);
    }
  };
}
