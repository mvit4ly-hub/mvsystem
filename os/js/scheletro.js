// L'ossatura del sistema: scrivania, menu, barra. La crea lui, cosi' chi lo usa deve solo caricare gli script.
document.currentScript.insertAdjacentHTML('beforebegin', `<main id="scrivania" aria-label="Scrivania"><div id="icone"></div><div id="aggancio" hidden></div><div id="lazo" hidden></div></main>
<div id="finestre"></div>

<div id="panorama" hidden role="dialog" aria-label="Vista dei desktop"></div>
<div id="cartello" hidden role="status"></div>
<div id="menu" hidden role="dialog" aria-label="Menu di MVSystem OS">
  <label id="ricerca-menu"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.500" cy="10.500" r="6"/><path d="M15 15l5 5"/></svg><input id="cerca-menu" type="search" placeholder="Cerca app e servizi" aria-label="Cerca app e servizi" autocomplete="off" spellcheck="false"></label>
  <div id="elenco"></div>
  <div class="piede"><button id="chi-sei"><i aria-hidden="true"></i><span></span></button><button id="ordina">Riordina le icone</button></div>
</div>
<div id="sotto" hidden role="menu"></div>
<div id="calendario" hidden role="dialog" aria-label="Calendario"></div>
<div id="contesto" hidden role="menu"></div>

<footer id="barra" aria-label="Barra delle applicazioni">
  <button id="avvio" aria-label="Menu di MVSystem OS" aria-expanded="false"></button>
  <label id="ricerca"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.500" cy="10.500" r="6"/><path d="M15 15l5 5"/></svg><input id="cerca" type="search" placeholder="Cerca" aria-label="Cerca app e servizi" autocomplete="off" spellcheck="false"></label>
  <button id="desktop" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 8V4h13v10h-4"/><path class="pieno" d="M3 8h14v11H3z"/></svg></button>
  <div id="aperte"></div>
  <div class="tray"><button id="mostra" aria-label="Mostra la scrivania" title="Mostra la scrivania"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18v11H3zM9 20h6"/></svg></button><button id="intero" hidden></button><button id="ora" aria-label="Calendario"></button></div>
</footer>

<aside id="occhio" class="spento" hidden aria-label="Controllo con la mano">
  <canvas id="vista" width="320" height="240" aria-hidden="true"></canvas><p id="stato" role="status"></p>
</aside>
<div id="puntatore" hidden aria-hidden="true"></div>`);
