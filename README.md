# Il sito di MV System

Un sito che si presenta come un sistema operativo nel browser. Solo HTML, CSS e JavaScript: non serve niente da compilare.

- `index.html`: la pagina, con i testi dei servizi
- `os/index.html`: il sistema operativo da solo, all’indirizzo `/os` (lo scrive `strumenti/aggiorna.py`)
- `sito/`: il sito vero e proprio. `sito/js/config.js` contiene i recapiti, `sito/js/sito.js` le pagine, `sito/js/horror.js` il tema horror, `sito/js/scene3d.js` decide quando parte la scena 3D di ogni pagina
- `sito/tre/`: le scene 3D (three.js). `motore.js` è il palco comune, `attrezzi.js` i pezzi per costruire, e un file per scena: `codice3d` (prima pagina), `ai3d`, `telefono3d`, `web3d`, `pc3d`, `assistenza3d`, `disco3d`, `logo3d` (contatti)
- `os/`: copia di MVSystem OS, che vive nel repository `mvsystem-os`. **Non si modifica qui**
- `strumenti/aggiorna.py`: porta in `os/` l'ultima versione del sistema

Previsioni del tempo: [Open-Meteo](https://open-meteo.com/), licenza CC BY 4.0.
