// Dati del sito. Un recapito vuoto mostra "da inserire".
Object.assign(window.MV, {
  email: '',
  telefono: '',
  piva: '',
  // Le tue app: aggiungi qui una riga e compare in "Progetti" e nel menu.
  // Si apre in una finestra di MVSystem OS. L'indirizzo deve accettare di essere mostrato dentro un'altra pagina.
  // Esempio: { nome: 'Magazzino', testo: 'Gestione scorte per officine', url: 'https://magazzino.mvsystem.it' }
  progetti: [],
  // Quante schermate ha ogni app nella pagina App: i file sono sito/img/app/nome-1.webp, nome-2.webp... Le app Android sono quelle di os/js/config.js.
  schermate: { mycasa: 5, os: 4 },
  // Ordine delle icone sulla scrivania e nel menu. Le app che non sono in elenco vanno in fondo.
  ordine: ['chi', 'ai', 'galleria', 'servizi', 'progetti', 'note', 'calc', 'player', 'terminale', 'contatti', 'mano', 'impostazioni', 'scrivi', 'fogli', 'slide', 'pdf', 'disegno', 'telefono', 'radio']
});
