# Il sito di MV System

Un sito che si presenta come un sistema operativo nel browser. Solo HTML, CSS e JavaScript: non serve niente da compilare.

- `index.html`: la pagina, con i testi dei servizi
- `sito/`: il sito vero e proprio. `sito/js/config.js` contiene i recapiti, `sito/js/sito.js` le pagine, `sito/js/horror.js` il tema horror, `sito/js/scene3d.js` e `sito/tre/` le scene 3D che si montano (three.js): `motore.js` è comune, `codice3d.js` è la prima pagina, `pc3d.js` il PC da gaming
- `os/`: copia di MVSystem OS, che vive nel repository `mvsystem-os`. **Non si modifica qui**
- `strumenti/aggiorna.py`: porta in `os/` l'ultima versione del sistema

Previsioni del tempo: [Open-Meteo](https://open-meteo.com/), licenza CC BY 4.0.
