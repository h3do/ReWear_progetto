// Test automatico della logica dell'app (js/db.js) con Node, senza browser.
// Carica data/dati.js e js/db.js in una "finta finestra" (localStorage in memoria) e prova le regole
// che lo script SQL fa rispettare con trigger, CHECK e chiavi esterne.
// Uso: node _strumenti/test_logica_app.js   → stampa OK/ERRORE per ogni prova e il conteggio finale.
const fs = require('fs'), path = require('path'), vm = require('vm');
const APP = path.join(__dirname, '..', '05_2026-12-09_PWA', 'rewear');

function nuovaApp() {
  const archivio = {};
  const finestra = {
    localStorage: { getItem: k => (k in archivio ? archivio[k] : null), setItem: (k, v) => { archivio[k] = String(v); }, removeItem: k => { delete archivio[k]; } },
    euro: n => n.toFixed(2).replace('.', ',') + ' €', toast: () => { }, console,
  };
  finestra.window = finestra;
  const ctx = vm.createContext(finestra);
  vm.runInContext(fs.readFileSync(path.join(APP, 'data', 'dati.js'), 'utf8'), ctx);
  vm.runInContext(fs.readFileSync(path.join(APP, 'js', 'db.js'), 'utf8') +
    '\n;window.__api = { Q, OP, caricaDB, protezione, get db() { return db; } };', ctx);
  return { api: finestra.__api, archivio };
}

let ok = 0, ko = 0;
const prova = (nome, cond) => { if (cond) { ok++; console.log('OK     ' + nome); } else { ko++; console.log('ERRORE ' + nome); } };
const errore = (nome, fn, msg) => { try { fn(); prova(nome + ' (doveva essere rifiutato)', false); } catch (e) { prova(nome + ' → «' + e.message + '»', !msg || e.message.includes(msg)); } };

(async () => {
  const { api, archivio } = nuovaApp();
  const { Q, OP, protezione } = api;
  await api.caricaDB();
  const db = () => api.db;
  const GIULIA = 1, MARCO = 2;

  /* ---- dati iniziali ---- */
  prova('dati iniziali caricati (20 tabelle)', Object.keys(db()).length === 20);
  prova('ogni ordine ha un solo articolo e ogni articolo al massimo un ordine (INCLUDE 1:1)',
    db().ordini.every(o => Q.articolo(o.idArticolo)) && new Set(db().ordini.map(o => o.idArticolo)).size === db().ordini.length);
  prova('ordine 3: prezzo di vendita = offerta accettata (8 €), non il listino (10 €)', Q.ordine(3).prezzoVendita === 8 && Q.articolo(9).prezzo === 10);
  prova('totale = prezzo + protezione + spedizione per tutti gli ordini',
    db().ordini.every(o => Math.abs(o.totale - (o.prezzoVendita + o.costoProtezione + Q.spedizioneDi(o.idOrdine).costo)) < 0.001));
  prova('attributi derivati: giulia.m 2 vendite, media 4,5', Q.numeroVendite(GIULIA) === 2 && Q.valutazioneMedia(GIULIA) === 4.5);

  /* ---- offerte ---- */
  const art = db().articoli.find(a => a.idVenditore == GIULIA && a.stato === 'disponibile' && a.prezzo > 20);
  errore('offerta sul proprio articolo', () => OP.faiOfferta(GIULIA, art.idArticolo, 5), 'tuoi articoli');
  errore('offerta uguale al prezzo', () => OP.faiOfferta(MARCO, art.idArticolo, art.prezzo), 'minore del prezzo');
  errore('offerta di 0 €', () => OP.faiOfferta(MARCO, art.idArticolo, 0), 'minore del prezzo');
  const nOff = db().offerte.length;
  OP.faiOfferta(MARCO, art.idArticolo, art.prezzo - 6);
  OP.faiOfferta(MARCO, art.idArticolo, art.prezzo - 5);
  const [o1, o2] = db().offerte.slice(nOff);
  prova('due offerte valide salvate "in attesa"', o1.stato === 'in attesa' && o2.stato === 'in attesa');
  const conv = Q.conversazioneTra(MARCO, GIULIA);
  prova('l\'offerta apre (o riusa) una sola conversazione tra i due utenti', conv && db().partecipa.filter(p => p.idConversazione == conv).length === 2);
  OP.rispondiOfferta(o2.idOfferta, true);
  prova('offerta accettata → articolo "riservato"', o2.stato === 'accettata' && Q.articolo(art.idArticolo).stato === 'riservato');
  prova('le altre offerte in attesa sullo stesso articolo diventano "rifiutate"', o1.stato === 'rifiutata');
  OP.rispondiOfferta(o1.idOfferta, true);
  prova('non si può accettare un\'offerta già rifiutata', o1.stato === 'rifiutata');
  errore('nuova offerta su un articolo riservato', () => OP.faiOfferta(3, art.idArticolo, 1), 'non disponibile');

  /* ---- ordine ---- */
  errore('acquisto del proprio articolo', () => OP.creaOrdine(GIULIA, art.idArticolo, 'domicilio', 'carta'), 'tuoi articoli');
  errore('acquisto di un articolo riservato a un altro', () => OP.creaOrdine(3, art.idArticolo, 'domicilio', 'carta'), 'non acquistabile');
  const idO = OP.creaOrdine(MARCO, art.idArticolo, 'domicilio', 'carta');
  const ord = Q.ordine(idO), prezzo = art.prezzo - 5;
  prova('ordine creato con PrezzoVendita = offerta accettata', ord.prezzoVendita === prezzo);
  prova('protezione = 0,70 € + 5%', ord.costoProtezione === protezione(prezzo));
  prova('totale = prezzo + protezione + 4,49 € (domicilio)', Math.abs(ord.totale - (prezzo + ord.costoProtezione + 4.49)) < 0.001);
  prova('un pagamento e una spedizione per l\'ordine (1:1)', db().pagamenti.filter(p => p.idOrdine == idO).length === 1 && db().spedizioni.filter(s => s.idOrdine == idO).length === 1);
  prova('articolo "venduto" e stato iniziale "pagato"', Q.articolo(art.idArticolo).stato === 'venduto' && ord.stato === 'pagato');
  errore('secondo ordine sullo stesso articolo', () => OP.creaOrdine(MARCO, art.idArticolo, 'domicilio', 'carta'), 'non acquistabile');
  errore('eliminazione di un articolo venduto', () => OP.eliminaArticolo(art.idArticolo), 'venduto');

  /* ---- stati e recensione ---- */
  errore('recensione prima della consegna', () => OP.lasciaRecensione(idO, 5, 'ok'), 'consegnato');
  OP.avanzaOrdine(idO); prova('pagato → spedito', ord.stato === 'spedito');
  OP.avanzaOrdine(idO); prova('spedito → consegnato', ord.stato === 'consegnato');
  OP.avanzaOrdine(idO); prova('da consegnato non si avanza da soli (completato solo con la recensione)', ord.stato === 'consegnato');
  OP.lasciaRecensione(idO, 5, 'Perfetto');
  prova('recensione → ordine "completato"', ord.stato === 'completato' && Q.recensioneDi(idO).voto === 5);
  errore('seconda recensione sullo stesso ordine', () => OP.lasciaRecensione(idO, 4, 'bis'), 'consegnato');
  prova('derivati aggiornati: giulia.m 3 vendite, media 4,7', Q.numeroVendite(GIULIA) === 3 && Math.round(Q.valutazioneMedia(GIULIA) * 10) / 10 === 4.7);

  /* ---- chat ---- */
  errore('messaggio di chi non partecipa alla conversazione', () => OP.inviaMessaggio(conv, 4, 'ciao'), 'Non partecipi');
  prova('riaprire la chat tra gli stessi utenti non crea una nuova conversazione', OP.apriConversazione(GIULIA, MARCO) === conv);

  /* ---- modifica prezzo ---- */
  const art2 = db().articoli.find(a => a.idVenditore == GIULIA && a.stato === 'disponibile' && a.prezzo > 20 && a.idArticolo != art.idArticolo);
  OP.faiOfferta(MARCO, art2.idArticolo, 15);
  const o3 = db().offerte[db().offerte.length - 1];
  OP.modificaArticolo(art2.idArticolo, { ...art2, prezzo: 14 }, Q.foto(art2.idArticolo).map(f => f.url), Q.coloriDi(art2.idArticolo).map(c => c.idColore));
  prova('se il prezzo scende sotto un\'offerta in attesa, l\'offerta viene rifiutata', o3.stato === 'rifiutata');

  /* ---- registrazione, generalizzazione, pubblicazione ---- */
  const nuovo = OP.registraUtente({ username: 'prova_test', email: 'prova@esempio.it', citta: '', indirizzo: 'Via Roma 1' });
  prova('registrazione: una riga in UTENTE e una in ACQUIRENTE, nessuna in VENDITORE', Q.utente(nuovo) && Q.acquirente(nuovo) && !Q.venditore(nuovo));
  const idA = OP.pubblicaArticolo(nuovo, { titolo: 'Felpa di prova', prezzo: 12, condizioni: 'buone', idCategoria: db().categorie[0].idCategoria }, ['a.jpg', 'b.jpg'], []);
  prova('pubblicando diventa anche VENDITORE (generalizzazione sovrapposta)', Q.venditore(nuovo) && Q.acquirente(nuovo));
  prova('foto numerate 1 e 2 (chiave IdArticolo + NumFoto)', Q.foto(idA).map(f => f.numFoto).join() === '1,2');
  OP.eliminaArticolo(idA);
  prova('dopo l\'eliminazione il venditore resta con 0 articoli (PUBBLICA (0,N))', Q.venditore(nuovo) && Q.articoliDi(nuovo).length === 0);

  /* ---- persistenza ---- */
  prova('i dati sono salvati nel localStorage (chiave rewear_db_v3)', JSON.parse(archivio.rewear_db_v3).ordini.length === db().ordini.length);

  console.log(`\nRisultato: ${ok} prove superate, ${ko} fallite`);
  process.exitCode = ko ? 1 : 0;
})();
