// La scritta System della prima pagina: le lettere sono piene di barre, come un equalizzatore.
// Con la radio accesa seguono la musica vera, altrimenti un ritmo inventato. Le forme vengono dal carattere Tektur (licenza OFL).
{
  const LETTERE = ['M51 970V753H440V673L40 635V330L200 170H680V387H291V456L691 493V810L531 970Z',
    'M767 1130V924H1044L1052 879H852L727 330H984L1041 684H1089L1147 330H1401L1222 1130Z',
    'M1431 970V776H1774V707H1431V479L1580 330H2026V524H1683V593H2026V825L1881 970Z',
    'M2096 227 2347 170V353H2519V559H2347V764H2519V970H2256L2096 810Z',
    'M2566 821V479L2714 330H3171V696H2817V764H3149V970H2714ZM2817 593 2966 581V513H2817Z',
    'M3241 330H4041L4201 490V970H3956V530H3841V970H3601V530H3487V970H3241Z'], LARGO = 4237, N = 44, PASSO = LARGO / N;
  const ritmo = matchMedia('(prefers-reduced-motion: reduce)'), via = c => LETTERE.map(d => `<path class="${c}" d="${d}"/>`).join('');
  MVOS.titolo = {
    svg: `<svg class="eq-sys" viewBox="0 0 ${LARGO} 1250" aria-hidden="true"><defs><clipPath id="eq-forma">${via('eq-l')}</clipPath><linearGradient id="eq-tinta" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="980" y2="170"><stop offset="0"/><stop offset=".36"/><stop offset=".6"/><stop offset="1"/></linearGradient></defs>${via('eq-l eq-vuota')}<g clip-path="url(#eq-forma)"><path class="eq-barre"/></g></svg>`,
    // visibile(): false quando la pagina non si vede, cosi' non lavora per niente. Restituisce come fermarla
    avvia(h, visibile) {
      const box = h.querySelector('.sys-eq'), svg = box.querySelector('svg'), barre = svg.querySelector('.eq-barre'), forme = [...svg.querySelectorAll('.eq-l')], vu = h.querySelector('.segno-h .vu'), v = new Float32Array(N).fill(.2);
      let id = 0, prima = 0, viste = -1, salto = 0;
      const lettere = () => { const n = [...box.childNodes].find(c => c.nodeType === 3 && c.data.trim())?.data.trim().length || 0; if (n !== viste) { viste = n; forme.forEach((f, i) => { f.style.display = i % 6 < n ? '' : 'none'; }); } };
      const disegna = t => {
        const R = MVOS.radio, D = R?.accesa && R.dati.k > .015 ? R.dati : null, colpo = Math.exp(-((t * 1.9) % 1) * 3.2); let d = '';
        for (let i = 0; i < N; i++) {
          const p = Math.abs(i + .5 - N / 2) / (N / 2), m = D ? D.b[Math.min(63, 2 + p * 46 | 0)] * (1 + p * .5) : (.38 + .34 * Math.sin(t * 2.3 + i * .71) * Math.sin(t * 1.37 + i * .29) + .22 * Math.sin(t * 5.1 + i * 1.9)) * .9 + colpo * .5 * (1 - p * .55), q = Math.max(.12, Math.min(1, m));
          v[i] += (q - v[i]) * (q > v[i] ? .5 : .16); d += `M${(i * PASSO).toFixed(0)} 1240V${(985 - v[i] * 830).toFixed(0)}h${(PASSO * .8).toFixed(0)}V1240z`;
        }
        barre.setAttribute('d', d); salto += ((D ? D.k : colpo) - salto) * .35; vu?.setAttribute('transform', `translate(0 ${(-52 * salto).toFixed(1)})`);
      };
      const passo = t => { id = requestAnimationFrame(passo); if (t - prima < 32 || !visibile()) return; prima = t; lettere(); disegna(t / 1000); };
      lettere(); for (let i = 0; i < 12; i++) disegna(4 + i / 30); if (!ritmo.matches) id = requestAnimationFrame(passo); return () => cancelAnimationFrame(id);
    }
  };
}
