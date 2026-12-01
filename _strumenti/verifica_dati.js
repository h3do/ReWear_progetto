// Controlla i dati di esempio come farebbe il DBMS: PK uniche, FK esistenti, vincoli CHECK e UNIQUE.
const { tabelle: T } = require('./seed.js');
let errori = 0; const err = m => { errori++; console.log('ERRORE:', m); };
const pk = { utenti: ['idUtente'], venditori: ['idUtente'], acquirenti: ['idUtente'], segue: ['idFollower', 'idSeguito'], categorie: ['idCategoria'], taglie: ['idTaglia'], marche: ['idMarca'], colori: ['idColore'], ordini: ['idOrdine'], articoli: ['idArticolo'], foto_articolo: ['idArticolo', 'numFoto'], articolo_colore: ['idArticolo', 'idColore'], preferiti: ['idAcquirente', 'idArticolo'], offerte: ['idOfferta'], pagamenti: ['idPagamento'], spedizioni: ['idSpedizione'], recensioni: ['idRecensione'], conversazioni: ['idConversazione'], partecipa: ['idUtente', 'idConversazione'], messaggi: ['idMessaggio'] };
for (const [t, k] of Object.entries(pk)) { const s = new Set(); for (const r of T[t]) { const v = k.map(x => r[x]).join('|'); if (s.has(v)) err(`PK duplicata ${t} ${v}`); s.add(v); } }
const has = (t, c, v) => T[t].some(r => r[c] === v);
const fk = [['venditori', 'idUtente', 'utenti', 'idUtente'], ['acquirenti', 'idUtente', 'utenti', 'idUtente'], ['segue', 'idFollower', 'utenti', 'idUtente'], ['segue', 'idSeguito', 'utenti', 'idUtente'],
  ['categorie', 'idPadre', 'categorie', 'idCategoria'], ['ordini', 'idAcquirente', 'acquirenti', 'idUtente'], ['articoli', 'idVenditore', 'venditori', 'idUtente'], ['articoli', 'idCategoria', 'categorie', 'idCategoria'],
  ['articoli', 'idTaglia', 'taglie', 'idTaglia'], ['articoli', 'idMarca', 'marche', 'idMarca'], ['articoli', 'idOrdine', 'ordini', 'idOrdine'], ['foto_articolo', 'idArticolo', 'articoli', 'idArticolo'],
  ['articolo_colore', 'idArticolo', 'articoli', 'idArticolo'], ['articolo_colore', 'idColore', 'colori', 'idColore'], ['preferiti', 'idAcquirente', 'acquirenti', 'idUtente'], ['preferiti', 'idArticolo', 'articoli', 'idArticolo'],
  ['offerte', 'idAcquirente', 'acquirenti', 'idUtente'], ['offerte', 'idArticolo', 'articoli', 'idArticolo'], ['pagamenti', 'idOrdine', 'ordini', 'idOrdine'], ['spedizioni', 'idOrdine', 'ordini', 'idOrdine'],
  ['recensioni', 'idOrdine', 'ordini', 'idOrdine'], ['partecipa', 'idUtente', 'utenti', 'idUtente'], ['partecipa', 'idConversazione', 'conversazioni', 'idConversazione'], ['messaggi', 'idConversazione', 'conversazioni', 'idConversazione'], ['messaggi', 'idMittente', 'utenti', 'idUtente']];
for (const [t, c, rt, rc] of fk) for (const r of T[t]) if (r[c] !== null && r[c] !== undefined && !has(rt, rc, r[c])) err(`FK ${t}.${c}=${r[c]} non esiste in ${rt}`);
// UNIQUE sulle 1:1
for (const t of ['pagamenti', 'spedizioni', 'recensioni']) { const v = T[t].map(r => r.idOrdine); if (new Set(v).size !== v.length) err('UNIQUE IdOrdine in ' + t); }
// generalizzazione totale: ogni utente è venditore o acquirente
for (const u of T.utenti) if (!has('venditori', 'idUtente', u.idUtente) && !has('acquirenti', 'idUtente', u.idUtente)) err('generalizzazione non totale: utente ' + u.idUtente);
// (1,N) ARTICOLO–FOTO e ARTICOLO–COLORE, (1,N) VENDITORE–ARTICOLO, (1,N) ORDINE–ARTICOLO
for (const a of T.articoli) { if (!has('foto_articolo', 'idArticolo', a.idArticolo)) err('articolo senza foto ' + a.idArticolo); if (!has('articolo_colore', 'idArticolo', a.idArticolo)) err('articolo senza colore ' + a.idArticolo); }
for (const v of T.venditori) if (!has('articoli', 'idVenditore', v.idUtente)) err('venditore senza articoli ' + v.idUtente);
for (const o of T.ordini) { if (!has('articoli', 'idOrdine', o.idOrdine)) err('ordine senza articoli ' + o.idOrdine); if (!has('pagamenti', 'idOrdine', o.idOrdine)) err('ordine senza pagamento ' + o.idOrdine); }
// (2,2) partecipanti per conversazione
for (const c of T.conversazioni) if (T.partecipa.filter(p => p.idConversazione === c.idConversazione).length !== 2) err('conversazione senza 2 partecipanti');
// coerenza importi: totale = prezzo + protezione + spedizione, pagamento = totale
for (const o of T.ordini) { const p = T.articoli.filter(a => a.idOrdine === o.idOrdine).reduce((s, a) => s + a.prezzo, 0); const s = T.spedizioni.find(x => x.idOrdine === o.idOrdine); const tot = Math.round((p + o.costoProtezione + s.costo) * 100) / 100; if (tot !== o.totale) err(`totale ordine ${o.idOrdine}: atteso ${tot}, trovato ${o.totale}`); if (T.pagamenti.find(x => x.idOrdine === o.idOrdine).importo !== o.totale) err('importo pagamento ≠ totale ' + o.idOrdine); }
// CHECK
for (const r of T.recensioni) if (r.voto < 1 || r.voto > 5) err('voto fuori range');
for (const s of T.segue) if (s.idFollower === s.idSeguito) err('segue sé stesso');
console.log(errori ? `${errori} errori` : 'Tutti i controlli superati: PK, FK, UNIQUE, CHECK, cardinalità minime e importi.');
