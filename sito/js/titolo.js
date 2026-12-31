// La scritta System della prima pagina: le lettere sono piene di barre, come un equalizzatore.
// Con la radio accesa seguono la musica vera, altrimenti un ritmo inventato. Le forme vengono dal carattere Michroma.
{
  const LETTERE = ['M892 753Q892 710 885 685Q878 660 854 648Q831 636 780 632Q730 629 643 627L371 623Q271 622 209 611Q148 600 117 577Q86 554 75 515Q65 476 65 417Q65 353 79 312Q94 270 132 247Q169 223 239 214Q308 204 418 204H627Q727 204 793 211Q859 217 898 240Q938 263 954 311Q971 360 971 444H877Q877 379 865 345Q853 312 824 300Q795 287 747 286Q699 285 627 285H423Q335 285 283 289Q230 292 204 304Q177 317 168 344Q159 370 159 417Q159 457 165 481Q171 505 194 517Q216 530 262 534Q309 539 389 540L680 544Q782 545 844 556Q905 566 935 590Q966 613 976 653Q986 693 986 753Q986 819 973 864Q961 908 925 935Q890 962 822 974Q755 986 645 986H417Q316 986 249 977Q181 968 140 941Q100 915 83 862Q65 809 65 721H159Q159 790 170 828Q181 866 209 882Q237 898 288 901Q338 905 417 905H640Q728 905 778 899Q829 893 854 877Q878 862 885 832Q892 802 892 753Z',
    'M1166 1158V1079Q1217 1079 1250 1077Q1282 1075 1305 1065Q1327 1055 1345 1032Q1363 1010 1382 970H1351L1038 408H1146L1413 900L1638 408H1748L1463 1001Q1444 1041 1424 1070Q1404 1099 1373 1119Q1343 1138 1293 1148Q1244 1158 1166 1158Z',
    'M2132 981Q2029 981 1967 974Q1905 967 1873 949Q1841 930 1830 896Q1819 862 1819 807H1909Q1909 838 1913 856Q1918 875 1938 885Q1959 895 2005 899Q2051 903 2134 903Q2223 903 2272 899Q2321 895 2342 885Q2364 875 2368 856Q2373 837 2373 806Q2373 768 2366 749Q2359 730 2334 723Q2309 717 2253 716L2029 714Q1943 713 1898 699Q1852 685 1836 651Q1819 616 1819 553Q1819 494 1837 462Q1856 429 1895 416Q1934 402 1996 399Q2059 397 2147 397Q2251 397 2312 403Q2374 409 2404 427Q2435 445 2444 478Q2454 512 2454 565H2364Q2364 533 2359 515Q2355 497 2336 488Q2316 480 2273 477Q2230 475 2152 475Q2063 475 2014 477Q1964 479 1942 486Q1920 493 1916 509Q1911 525 1911 553Q1911 581 1914 598Q1917 614 1931 622Q1944 631 1975 633Q2006 636 2062 637L2255 638Q2342 639 2387 653Q2432 666 2449 702Q2465 738 2465 806Q2465 867 2447 902Q2429 937 2390 954Q2351 971 2287 976Q2224 981 2132 981Z',
    'M2820 970Q2734 970 2682 953Q2631 935 2608 891Q2584 847 2584 767V254H2678V408H3024V485H2678V767Q2678 822 2688 848Q2698 875 2729 884Q2759 892 2820 892Q2874 892 2905 888Q2936 885 2951 870Q2966 855 2970 821Q2973 787 2973 725H3056Q3056 806 3046 855Q3036 904 3011 928Q2985 953 2939 962Q2893 970 2820 970Z',
    'M3807 803Q3807 866 3788 902Q3770 938 3731 955Q3692 971 3633 976Q3573 981 3490 981Q3396 981 3330 971Q3265 962 3224 932Q3184 903 3166 844Q3148 784 3148 686Q3148 590 3165 532Q3183 475 3223 446Q3263 416 3328 407Q3394 397 3488 397Q3596 397 3667 412Q3737 427 3772 470Q3807 512 3807 594V715H3242Q3242 777 3251 815Q3259 852 3284 871Q3309 890 3358 897Q3408 903 3490 903Q3565 903 3610 900Q3656 897 3680 887Q3703 877 3712 857Q3720 837 3720 803ZM3488 475Q3408 475 3360 481Q3311 487 3286 503Q3260 520 3251 553Q3242 587 3242 641H3717V594Q3717 559 3709 536Q3701 512 3678 499Q3654 486 3609 480Q3563 475 3488 475Z',
    'M3900 970V408H3994V477Q4015 449 4044 430Q4074 411 4119 401Q4165 392 4236 392Q4325 392 4380 416Q4436 440 4462 498Q4486 461 4520 438Q4554 414 4605 403Q4656 392 4730 392Q4819 392 4875 416Q4931 440 4957 498Q4983 556 4983 658V970H4889V658Q4889 580 4873 540Q4857 500 4819 485Q4782 470 4719 470Q4594 470 4541 507Q4488 543 4488 626V626Q4489 641 4489 658V970H4395V658Q4395 580 4379 540Q4363 500 4325 485Q4288 470 4225 470Q4100 470 4047 507Q3994 543 3994 626V970Z'], LARGO = 5044, N = 44, PASSO = LARGO / N;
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
