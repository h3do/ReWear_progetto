// Controlla i dati di esempio (seed.js) come farebbe il DBMS: PK, FK, UNIQUE, CHECK, cardinalità minime
// e le regole del progetto (importi, stati, offerte, chat). Uso: node _strumenti/verifica_dati.js
const { tabelle: T } = require('./seed.js');
let errori = 0, controlli = 0; const ok = (cond, m) => { controlli++; if (!cond) { errori++; console.log('ERRORE:', m); } };
const arr = v => Math.round(v * 100) / 100;
// chiavi primarie
const pk = { utenti: ['idUtente'], venditori: ['idUtente'], acquirenti: ['idUtente'], segue: ['idFollower', 'idSeguito'], categorie: ['idCategoria'], taglie: ['idTaglia'], marche: ['idMarca'], colori: ['idColore'], ordini: ['idOrdine'], articoli: ['idArticolo'], foto_articolo: ['idArticolo', 'numFoto'], articolo_colore: ['idArticolo', 'idColore'], preferiti: ['idAcquirente', 'idArticolo'], offerte: ['idOfferta'], pagamenti: ['idPagamento'], spedizioni: ['idSpedizione'], recensioni: ['idRecensione'], conversazioni: ['idConversazione'], partecipa: ['idConversazione', 'idUtente'], messaggi: ['idMessaggio'] };
for (const [t, k] of Object.entries(pk)) { const s = new Set(); for (const r of T[t]) { const v = k.map(x => r[x]).join('|'); ok(!s.has(v), `PK duplicata ${t} ${v}`); s.add(v); } }
// chiavi esterne
const has = (t, c, v) => T[t].some(r => r[c] === v);
const fk = [['venditori', 'idUtente', 'utenti', 'idUtente'], ['acquirenti', 'idUtente', 'utenti', 'idUtente'], ['segue', 'idFollower', 'utenti', 'idUtente'], ['segue', 'idSeguito', 'utenti', 'idUtente'],
  ['categorie', 'idPadre', 'categorie', 'idCategoria'], ['ordini', 'idAcquirente', 'acquirenti', 'idUtente'], ['ordini', 'idArticolo', 'articoli', 'idArticolo'], ['articoli', 'idVenditore', 'venditori', 'idUtente'], ['articoli', 'idCategoria', 'categorie', 'idCategoria'],
  ['articoli', 'idTaglia', 'taglie', 'idTaglia'], ['articoli', 'idMarca', 'marche', 'idMarca'], ['foto_articolo', 'idArticolo', 'articoli', 'idArticolo'],
  ['articolo_colore', 'idArticolo', 'articoli', 'idArticolo'], ['articolo_colore', 'idColore', 'colori', 'idColore'], ['preferiti', 'idAcquirente', 'acquirenti', 'idUtente'], ['preferiti', 'idArticolo', 'articoli', 'idArticolo'],
  ['offerte', 'idAcquirente', 'acquirenti', 'idUtente'], ['offerte', 'idArticolo', 'articoli', 'idArticolo'], ['pagamenti', 'idOrdine', 'ordini', 'idOrdine'], ['spedizioni', 'idOrdine', 'ordini', 'idOrdine'],
  ['recensioni', 'idOrdine', 'ordini', 'idOrdine'], ['partecipa', 'idUtente', 'utenti', 'idUtente'], ['partecipa', 'idConversazione', 'conversazioni', 'idConversazione'], ['messaggi', 'idConversazione', 'conversazioni', 'idConversazione'], ['messaggi', 'idMittente', 'utenti', 'idUtente']];
for (const [t, c, rt, rc] of fk) for (const r of T[t]) if (r[c] !== null && r[c] !== undefined) ok(has(rt, rc, r[c]), `FK ${t}.${c}=${r[c]} non esiste in ${rt}`);
// UNIQUE delle relazioni 1:1
for (const [t, c] of [['pagamenti', 'idOrdine'], ['spedizioni', 'idOrdine'], ['recensioni', 'idOrdine'], ['ordini', 'idArticolo'], ['spedizioni', 'codiceTracking'], ['utenti', 'email'], ['utenti', 'username']]) { const v = T[t].map(r => r[c]); ok(new Set(v).size === v.length, `UNIQUE ${t}.${c}`); }
// generalizzazione totale
for (const u of T.utenti) ok(has('venditori', 'idUtente', u.idUtente) || has('acquirenti', 'idUtente', u.idUtente), 'generalizzazione non totale: utente ' + u.idUtente);
// cardinalità minime 1
for (const a of T.articoli) { ok(has('foto_articolo', 'idArticolo', a.idArticolo), 'articolo senza foto ' + a.idArticolo); ok(has('articolo_colore', 'idArticolo', a.idArticolo), 'articolo senza colore ' + a.idArticolo); }
for (const o of T.ordini) { ok(has('pagamenti', 'idOrdine', o.idOrdine), 'ordine senza pagamento ' + o.idOrdine); ok(has('spedizioni', 'idOrdine', o.idOrdine), 'ordine senza spedizione ' + o.idOrdine); }
// chat: 2 partecipanti, mittente partecipante
for (const c of T.conversazioni) ok(T.partecipa.filter(p => p.idConversazione === c.idConversazione).length === 2, 'conversazione senza 2 partecipanti ' + c.idConversazione);
for (const m of T.messaggi) ok(T.partecipa.some(p => p.idConversazione === m.idConversazione && p.idUtente === m.idMittente), 'mittente fuori dalla conversazione: messaggio ' + m.idMessaggio);
// ordini: importi, prezzo effettivo, niente acquisti dei propri articoli, stati
for (const o of T.ordini) {
  const a = T.articoli.find(x => x.idArticolo === o.idArticolo), s = T.spedizioni.find(x => x.idOrdine === o.idOrdine);
  const off = T.offerte.find(f => f.idArticolo === o.idArticolo && f.idAcquirente === o.idAcquirente && f.stato === 'accettata');
  ok(o.prezzoVendita === (off ? off.importo : a.prezzo), `ordine ${o.idOrdine}: PrezzoVendita non è offerta accettata/listino`);
  ok(o.costoProtezione === arr(0.70 + o.prezzoVendita * 0.05), `ordine ${o.idOrdine}: protezione errata`);
  ok(o.totale === arr(o.prezzoVendita + o.costoProtezione + s.costo), `ordine ${o.idOrdine}: totale errato`);
  ok(a.idVenditore !== o.idAcquirente, `ordine ${o.idOrdine}: acquisto del proprio articolo`);
  ok(['pagato', 'spedito', 'consegnato', 'completato'].includes(o.stato), `ordine ${o.idOrdine}: stato non valido`);
  ok((o.stato === 'completato') === has('recensioni', 'idOrdine', o.idOrdine), `ordine ${o.idOrdine}: completato se e solo se recensito`);
}
for (const a of T.articoli) ok((a.stato === 'venduto') === has('ordini', 'idArticolo', a.idArticolo), `articolo ${a.idArticolo}: stato incoerente con gli ordini`);
for (const a of T.articoli.filter(x => x.stato === 'riservato')) ok(T.offerte.some(f => f.idArticolo === a.idArticolo && f.stato === 'accettata'), `articolo ${a.idArticolo} riservato senza offerta accettata`);
// offerte
for (const f of T.offerte) { const a = T.articoli.find(x => x.idArticolo === f.idArticolo); ok(f.importo > 0 && f.importo < a.prezzo, `offerta ${f.idOfferta}: importo`); ok(f.idAcquirente !== a.idVenditore, `offerta ${f.idOfferta} sul proprio articolo`); }
for (const a of T.articoli) ok(T.offerte.filter(f => f.idArticolo === a.idArticolo && f.stato === 'accettata').length <= 1, `articolo ${a.idArticolo}: più offerte accettate`);
// CHECK semplici
for (const r of T.recensioni) ok(r.voto >= 1 && r.voto <= 5, 'voto fuori range');
for (const s of T.segue) ok(s.idFollower !== s.idSeguito, 'segue sé stesso');
for (const f of T.foto_articolo) ok(f.numFoto >= 1 && f.numFoto <= 20, 'NumFoto fuori range');
console.log(errori ? `${errori} errori su ${controlli} controlli` : `Tutti i ${controlli} controlli superati: PK, FK, UNIQUE, CHECK, cardinalità minime, importi, stati, offerte e chat.`);
process.exitCode = errori ? 1 : 0;
