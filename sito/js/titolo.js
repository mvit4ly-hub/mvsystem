// La scritta System della prima pagina: le lettere sono piene di barre, come un equalizzatore.
// Con la radio accesa seguono la musica vera, altrimenti un ritmo inventato. Le forme vengono dal carattere Goldman (licenza OFL).
{
  const LETTERE = ['M263 970Q170 970 127 962Q83 954 83 943L165 767Q196 773 294 777Q392 782 548 782H656Q703 782 720 769Q736 755 736 729V716Q736 683 720 671Q703 658 656 658H344Q207 658 144 607Q82 556 82 441V392Q82 332 104 282Q127 231 181 201Q235 170 331 170H782Q865 170 920 180Q976 189 976 200L935 369Q897 365 791 360Q686 355 524 355L426 354Q384 354 366 365Q348 377 347 408V418Q347 449 366 461Q385 473 427 473H727Q814 473 875 491Q936 509 969 556Q1001 603 1001 694V743Q1001 845 949 907Q897 970 767 970Z',
    'M1239 1237Q1164 1237 1103 1222Q1042 1208 1019 1194L1073 1027Q1114 1045 1161 1054Q1208 1064 1250 1064H1265Q1383 1064 1436 970H1353L1087 360H1360L1477 722L1497 805H1511L1531 722L1650 360H1919L1897 443Q1872 497 1838 565Q1805 634 1770 707Q1734 781 1701 849Q1668 917 1642 970Q1575 1106 1488 1171Q1401 1237 1276 1237Z',
    'M2158 970Q2067 970 2029 960Q1991 951 1991 941L2045 799Q2062 803 2143 807Q2224 812 2379 812H2475Q2509 812 2518 805Q2527 797 2527 778Q2527 755 2517 749Q2507 743 2475 743H2199Q2100 743 2045 705Q1991 668 1991 571V544Q1991 494 2004 452Q2018 411 2063 386Q2108 360 2199 360H2602Q2683 360 2717 370Q2751 380 2751 389L2738 533Q2716 529 2628 524Q2541 520 2387 520H2290Q2256 520 2247 527Q2239 535 2239 552Q2239 570 2247 577Q2256 585 2290 585H2572Q2678 585 2728 631Q2779 677 2779 760V786Q2779 835 2766 877Q2754 918 2711 944Q2667 970 2572 970Z',
    'M3155 970Q3052 970 3014 926Q2975 883 2975 796V532H2864V360H2921Q2944 360 2958 352Q2973 343 2977 320L3003 174H3226V360H3453V532H3226V743Q3226 777 3242 788Q3258 799 3291 799H3427L3454 956Q3426 960 3367 965Q3309 970 3239 970Z',
    'M3761 970Q3672 970 3623 944Q3575 918 3557 873Q3540 827 3540 767V562Q3540 507 3558 462Q3576 416 3624 388Q3672 360 3761 360H4043Q4149 360 4206 386Q4262 411 4283 456Q4304 502 4304 562V736H4066Q3944 736 3880 731Q3817 725 3791 724V744Q3790 799 3857 799H3899Q4008 799 4100 794Q4193 789 4238 785L4319 914Q4319 928 4296 940Q4273 952 4215 961Q4157 970 4051 970ZM3791 605H4053V586Q4053 559 4048 548Q4043 537 4019 535Q3994 532 3936 532H3857Q3791 532 3791 586Z',
    'M4445 970V360H4643L4677 377Q4716 370 4766 365Q4815 360 4872 360H4946Q4985 360 5022 371Q5059 381 5077 400Q5100 388 5127 379Q5154 370 5197 365Q5240 360 5306 360H5374Q5443 360 5479 380Q5516 399 5532 427Q5547 456 5551 485Q5554 514 5554 535V970H5305V586Q5305 532 5240 532H5164Q5142 532 5134 537Q5126 543 5126 562V970H4872V586Q4872 532 4807 532H4738Q4712 532 4704 537Q4697 541 4697 562V970Z'], LARGO = 5619, N = 44, PASSO = LARGO / N;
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
