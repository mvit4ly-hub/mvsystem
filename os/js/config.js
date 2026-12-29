// Dati di MVSystem OS. Chi lo usa (il sito, l'autoradio) puo' aggiungere o cambiare voci dopo questo file, con Object.assign(MV, { ... })
window.MV = {
  // La radio. In "server" va l'indirizzo https del programma radio.js che gira sul tuo PC, per esempio 'https://pc.nome.ts.net'.
  // Vuoto, o a PC spento, la radio risulta "Non in onda".
  radio: { nome: 'MILIS WEB RADIO', server: 'https://desktop-pu1n8ff.tail2a75af.ts.net' },
  // Le app Android mostrate dentro l'app "Telefono", nella loro versione web. Per aggiungerne una copia il blocco tra { }.
  // url: indirizzo https della versione web, o una cartella dentro telefono/. apk e store: indirizzi https, facoltativi.
  appTelefono: [
    { id: 'mycasa', nome: 'MyCasa', sotto: 'Agenda di famiglia', icona: 'telefono/mycasa/icona.png', colore: '#1b3cb4', url: 'telefono/mycasa/index.html',
      testo: 'Tiene insieme le cose di casa: quello che c’è da pagare, le medicine da prendere e la spesa da fare, condivisi tra i familiari.',
      punti: ['Bollette, scadenze e spese del mese', 'Promemoria dei farmaci', 'Lista della spesa condivisa', 'Accessi diversi per ogni familiare'],
      nota: 'È la vera app, con una famiglia di esempio. Quello che scrivi resta nel tuo browser.', apk: '', store: '' }
  ],
};
