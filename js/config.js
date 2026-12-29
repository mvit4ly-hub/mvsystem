// Dati di MVSystem OS. Un recapito vuoto mostra "da inserire".
window.MV = {
  email: '',
  telefono: '',
  piva: '',
  // La radio. In "server" va l'indirizzo https del programma radio.js che gira sul tuo PC, per esempio 'https://pc.nome.ts.net'.
  // Vuoto, o a PC spento, va in onda la selezione automatica con i brani del sito.
  radio: { nome: 'MVSystem Radio', server: 'https://desktop-pu1n8ff.tail2a75af.ts.net' },
  // Le app Android mostrate dentro l'app "Telefono", nella loro versione web. Per aggiungerne una copia il blocco tra { }.
  // url: indirizzo https della versione web, o una cartella dentro telefono/. apk e store: indirizzi https, facoltativi.
  appTelefono: [
    { id: 'mycasa', nome: 'MyCasa', sotto: 'Agenda di famiglia', icona: 'telefono/mycasa/icona.png', colore: '#1b3cb4', url: 'telefono/mycasa/index.html',
      testo: 'Tiene insieme le cose di casa: quello che c’è da pagare, le medicine da prendere e la spesa da fare, condivisi tra i familiari.',
      punti: ['Bollette, scadenze e spese del mese', 'Promemoria dei farmaci', 'Lista della spesa condivisa', 'Accessi diversi per ogni familiare'],
      nota: 'È la vera app, con una famiglia di esempio. Quello che scrivi resta nel tuo browser.', apk: '', store: '' }
  ],
  // Le tue app: aggiungi qui una riga e compare in "Progetti" e nel menu.
  // Si apre in una finestra di MVSystem OS. L'indirizzo deve accettare di essere mostrato dentro un'altra pagina.
  // Esempio: { nome: 'Magazzino', testo: 'Gestione scorte per officine', url: 'https://magazzino.mvsystem.it' }
  progetti: []
};
