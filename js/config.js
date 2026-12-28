// Dati di MVSystem OS. Un recapito vuoto mostra "da inserire".
window.MV = {
  email: '',
  telefono: '',
  piva: '',
  // Logo e System fatti di tessere che si muovono, nella prima pagina: false per toglierle
  tessere: true,
  // La radio. In "server" va l'indirizzo https del programma radio.js che gira sul tuo PC, per esempio 'https://pc.nome.ts.net'.
  // Vuoto, o a PC spento, va in onda la selezione automatica con i brani del sito.
  radio: { nome: 'MVSystem Radio', server: '' },
  // Le tue app: aggiungi qui una riga e compare in "Progetti" e nel menu.
  // Si apre in una finestra di MVSystem OS. L'indirizzo deve accettare di essere mostrato dentro un'altra pagina.
  // Esempio: { nome: 'Magazzino', testo: 'Gestione scorte per officine', url: 'https://magazzino.mvsystem.it' }
  progetti: []
};
