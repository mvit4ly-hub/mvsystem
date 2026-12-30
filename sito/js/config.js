// Dati del sito. Un recapito vuoto mostra "da inserire".
Object.assign(window.MV, {
  email: '',
  telefono: '',
  piva: '',
  // Le tue app: aggiungi qui una riga e compare in "Progetti" e nel menu.
  // Si apre in una finestra di MVSystem OS. L'indirizzo deve accettare di essere mostrato dentro un'altra pagina.
  // Esempio: { nome: 'Magazzino', testo: 'Gestione scorte per officine', url: 'https://magazzino.mvsystem.it' }
  progetti: [],
  // Ordine delle icone sulla scrivania e nel menu. Le app che non sono in elenco vanno in fondo.
  ordine: ['chi', 'ai', 'galleria', 'servizi', 'progetti', 'note', 'calc', 'player', 'terminale', 'contatti', 'mano', 'impostazioni', 'scrivi', 'fogli', 'slide', 'pdf', 'studio', 'disegno', 'telefono', 'radio']
});
