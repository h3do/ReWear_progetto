// Modello concettuale di ReWear: unica fonte per tabelle degli attributi, relazioni e schema logico nei documenti.
// attributo: [nome, tipo, chiave ('PK' | 'PK parziale' | 'derivato' | ''), obbligatorio (true/false), vincoli]
const ENTITA = [
  { nome: 'UTENTE', desc: 'Persona registrata. Entità padre della generalizzazione.', attr: [
    ['IdUtente', 'INT', 'PK', true, 'intero progressivo'],
    ['Username', 'VARCHAR(30)', '', true, 'unico, 3–30 caratteri'],
    ['Email', 'VARCHAR(100)', '', true, 'unica, formato e-mail'],
    ['Città', 'VARCHAR(50)', '', false, '—'],
    ['DataIscrizione', 'DATE', '', true, 'non futura'] ] },
  { nome: 'VENDITORE', desc: 'Figlia di UTENTE: chi pubblica articoli. Eredita la chiave IdUtente e gli attributi di UTENTE. Numero di vendite e valutazione media NON sono attributi: si calcolano con una query (COUNT degli ordini, AVG dei voti delle recensioni), così non possono diventare incoerenti.', attr: [
    ['Bio', 'VARCHAR(300)', '', false, '—'] ] },
  { nome: 'ACQUIRENTE', desc: 'Figlia di UTENTE: chi compra, fa offerte e salva preferiti. Eredita IdUtente.', attr: [
    ['IndirizzoSpedizione', 'VARCHAR(150)', '', true, 'via, CAP, città'] ] },
  { nome: 'ARTICOLO', desc: 'Capo o accessorio usato messo in vendita.', attr: [
    ['IdArticolo', 'INT', 'PK', true, 'intero progressivo'],
    ['Titolo', 'VARCHAR(80)', '', true, '5–80 caratteri'],
    ['Descrizione', 'VARCHAR(1000)', '', false, '—'],
    ['Prezzo', 'DECIMAL(7,2)', '', true, '> 0 (€)'],
    ['Condizioni', 'VARCHAR(25)', '', true, 'nuovo con cartellino / ottime / buone / discrete'],
    ['Stato', 'VARCHAR(12)', '', true, 'disponibile / riservato (offerta accettata) / venduto (ha un ordine)'],
    ['DataPubblicazione', 'DATE', '', true, '—'] ] },
  { nome: 'FOTO_ARTICOLO', desc: 'ENTITÀ DEBOLE: una foto esiste solo come foto di un articolo. Chiave = IdArticolo + NumFoto.', attr: [
    ['NumFoto', 'INT', 'PK parziale', true, '1–20; la n. 1 è la copertina'],
    ['Url', 'VARCHAR(255)', '', true, 'percorso o indirizzo dell\'immagine'] ] },
  { nome: 'CATEGORIA', desc: 'Categoria del catalogo, organizzata ad albero (Uomo › Jeans).', attr: [
    ['IdCategoria', 'INT', 'PK', true, '—'], ['Nome', 'VARCHAR(50)', '', true, '—'] ] },
  { nome: 'TAGLIA', desc: 'Taglia secondo un sistema di misura.', attr: [
    ['IdTaglia', 'INT', 'PK', true, '—'], ['Etichetta', 'VARCHAR(10)', '', true, 'es. M, 42, W32'],
    ['Sistema', 'VARCHAR(2)', '', true, 'IT / EU / US; (Etichetta, Sistema) unica'] ] },
  { nome: 'MARCA', desc: 'Marchio del capo.', attr: [['IdMarca', 'INT', 'PK', true, '—'], ['Nome', 'VARCHAR(50)', '', true, 'unico']] },
  { nome: 'COLORE', desc: 'Colore usato nei filtri.', attr: [['IdColore', 'INT', 'PK', true, '—'], ['Nome', 'VARCHAR(30)', '', true, 'unico'], ['CodiceHex', 'CHAR(7)', '', true, 'formato #RRGGBB']] },
  { nome: 'OFFERTA', desc: 'Proposta di prezzo di un acquirente su un articolo. È un\'entità (non una relazione) perché lo stesso acquirente può fare più offerte sullo stesso articolo, ognuna con il suo stato.', attr: [
    ['IdOfferta', 'INT', 'PK', true, '—'], ['Importo', 'DECIMAL(7,2)', '', true, '> 0 e minore del prezzo'],
    ['DataOra', 'DATETIME', '', true, '—'], ['Stato', 'VARCHAR(10)', '', true, 'in attesa / accettata / rifiutata'] ] },
  { nome: 'ORDINE', desc: 'Acquisto di UN articolo da parte di un acquirente. PrezzoVendita, CostoProtezione e Totale sono memorizzati perché «fotografano» gli importi al momento dell\'acquisto: il venditore può cambiare il prezzo dell\'annuncio dopo, e con un\'offerta accettata si paga l\'importo dell\'offerta e non il prezzo di listino.', attr: [
    ['IdOrdine', 'INT', 'PK', true, '—'], ['DataOra', 'DATETIME', '', true, '—'],
    ['PrezzoVendita', 'DECIMAL(7,2)', '', true, 'prezzo effettivo: listino oppure importo dell\'offerta accettata'],
    ['CostoProtezione', 'DECIMAL(6,2)', '', true, '0,70 € + 5% di PrezzoVendita'],
    ['Totale', 'DECIMAL(8,2)', '', true, '= PrezzoVendita + CostoProtezione + costo spedizione (importo pagato)'],
    ['Stato', 'VARCHAR(12)', '', true, 'pagato → spedito → consegnato → completato (dopo la recensione)'] ] },
  { nome: 'PAGAMENTO', desc: 'Pagamento (simulato) di un ordine. L\'importo pagato è il Totale dell\'ORDINE collegato: non viene ripetuto qui (sarebbe un dato duplicato).', attr: [
    ['IdPagamento', 'INT', 'PK', true, '—'], ['Metodo', 'VARCHAR(12)', '', true, 'carta / paypal / portafoglio'],
    ['DataOra', 'DATETIME', '', true, '—'] ] },
  { nome: 'SPEDIZIONE', desc: 'Spedizione del pacco di un ordine.', attr: [
    ['IdSpedizione', 'INT', 'PK', true, '—'], ['Modalità', 'VARCHAR(16)', '', true, 'punto di ritiro / domicilio'],
    ['Costo', 'DECIMAL(5,2)', '', true, '≥ 0'], ['Corriere', 'VARCHAR(30)', '', true, '—'], ['CodiceTracking', 'VARCHAR(40)', '', true, 'unico'] ] },
  { nome: 'RECENSIONE', desc: 'Giudizio dell\'acquirente dopo la consegna.', attr: [
    ['IdRecensione', 'INT', 'PK', true, '—'], ['Voto', 'INT', '', true, 'da 1 a 5'], ['Testo', 'VARCHAR(500)', '', false, '—'], ['Data', 'DATE', '', true, '—'] ] },
  { nome: 'CONVERSAZIONE', desc: 'Chat tra due utenti.', attr: [['IdConversazione', 'INT', 'PK', true, '—'], ['DataCreazione', 'DATETIME', '', true, '—']] },
  { nome: 'MESSAGGIO', desc: 'Messaggio scritto in una conversazione.', attr: [
    ['IdMessaggio', 'INT', 'PK', true, '—'], ['Testo', 'VARCHAR(500)', '', true, 'non vuoto'], ['DataOra', 'DATETIME', '', true, '—'], ['Letto', 'BOOLEAN', '', true, 'iniziale: falso'] ] },
];

// relazioni: [nome, entità A, card A, entità B, card B, tipo, attributi, lettura A→B, lettura B→A]
// relazioni: [nome, entità A, cardinalità scritta vicino ad A, entità B, cardinalità scritta vicino a B, tipo, attributi, lettura A→B, lettura B→A]
// CONVENZIONE DELLA PROFESSORESSA: la cardinalità scritta vicino a un'entità dice quante istanze di QUELL'entità
// sono associate a UNA istanza dell'altra. Es. VENDITORE (1,1) — PUBBLICA — (1,N) ARTICOLO:
// ogni articolo ha 1 solo venditore; un venditore ha da 1 a N articoli.
const RELAZIONI = [
  ['SEGUE', 'UTENTE (follower)', '(0,N)', 'UTENTE (seguito)', '(0,N)', 'N:M ricorsiva', 'DataInizio', 'Un utente (seguito) può avere nessuno o molti follower.', 'Un utente (follower) può seguire nessuno o molti utenti.'],
  ['PUBBLICA', 'VENDITORE', '(1,1)', 'ARTICOLO', '(0,N)', '1:N', '', 'Ogni articolo è pubblicato da uno e un solo venditore.', 'Un venditore può avere nessuno o molti articoli: diventa venditore pubblicando il primo, ma poi può eliminare i suoi annunci.'],
  ['PREFERITO', 'ACQUIRENTE', '(0,N)', 'ARTICOLO', '(0,N)', 'N:M', 'DataAggiunta', 'Un articolo può essere nei preferiti di nessuno o di molti acquirenti.', 'Un acquirente può salvare nessuno o molti articoli tra i preferiti.'],
  ['FA', 'ACQUIRENTE', '(1,1)', 'OFFERTA', '(0,N)', '1:N', '', 'Ogni offerta è fatta da uno e un solo acquirente.', 'Un acquirente può fare nessuna o molte offerte.'],
  ['RIGUARDA', 'OFFERTA', '(0,N)', 'ARTICOLO', '(1,1)', 'N:1', '', 'Un articolo può ricevere nessuna o molte offerte.', 'Ogni offerta riguarda uno e un solo articolo.'],
  ['EFFETTUA', 'ACQUIRENTE', '(1,1)', 'ORDINE', '(0,N)', '1:N', '', 'Ogni ordine è effettuato da uno e un solo acquirente.', 'Un acquirente può effettuare nessuno o molti ordini.'],
  ['INCLUDE', 'ORDINE', '(0,1)', 'ARTICOLO', '(1,1)', '1:1', '', 'Un articolo è incluso al massimo in un ordine (nessuno finché non è venduto): un pezzo usato si vende una volta sola.', 'Ogni ordine include uno e un solo articolo (nell\'app si compra un articolo alla volta).'],
  ['PAGATO_CON', 'ORDINE', '(1,1)', 'PAGAMENTO', '(1,1)', '1:1', '', 'Ogni pagamento si riferisce a uno e un solo ordine.', 'Ogni ordine ha esattamente un pagamento (l\'ordine nasce quando si paga).'],
  ['SPEDITO_CON', 'ORDINE', '(1,1)', 'SPEDIZIONE', '(1,1)', '1:1', '', 'Ogni spedizione riguarda uno e un solo ordine.', 'Ogni ordine ha esattamente una spedizione (modalità e corriere si scelgono al pagamento, insieme all\'ordine).'],
  ['RICEVE', 'ORDINE', '(1,1)', 'RECENSIONE', '(0,1)', '1:1', '', 'Ogni recensione si riferisce a uno e un solo ordine.', 'Un ordine può ricevere al massimo una recensione (lasciarla è facoltativo).'],
  ['SOTTOCATEGORIA', 'CATEGORIA (padre)', '(0,1)', 'CATEGORIA (figlia)', '(0,N)', '1:N ricorsiva', '', 'Una categoria ha al massimo una categoria padre (le principali, come Donna, non ne hanno).', 'Una categoria può avere nessuna o molte sottocategorie (figlie).'],
  ['APPARTIENE', 'ARTICOLO', '(0,N)', 'CATEGORIA', '(1,1)', 'N:1', '', 'Una categoria può contenere nessuno o molti articoli.', 'Ogni articolo appartiene a una e una sola categoria.'],
  ['HA_TAGLIA', 'ARTICOLO', '(0,N)', 'TAGLIA', '(0,1)', 'N:1', '', 'Una taglia può essere usata da nessuno o da molti articoli.', 'Un articolo ha al massimo una taglia (borse, libri ed elettronica non ne hanno).'],
  ['DI_MARCA', 'ARTICOLO', '(0,N)', 'MARCA', '(0,1)', 'N:1', '', 'Una marca può avere nessuno o molti articoli.', 'Un articolo ha al massimo una marca (può essere senza marca).'],
  ['HA_COLORE', 'ARTICOLO', '(0,N)', 'COLORE', '(1,N)', 'N:M', '', 'Un colore può comparire in nessuno o in molti articoli.', 'Un articolo ha almeno un colore e può averne molti (es. blu e bianco).'],
  ['HA_FOTO', 'ARTICOLO', '(1,1)', 'FOTO_ARTICOLO', '(1,N)', '1:N identificante', '', 'Ogni foto appartiene a uno e un solo articolo, che la identifica.', 'Un articolo ha almeno una foto e al massimo molte (nell\'app da 1 a 5).'],
  ['PARTECIPA', 'UTENTE', '(2,2)', 'CONVERSAZIONE', '(0,N)', 'N:M', '', 'Ogni conversazione ha esattamente due partecipanti.', 'Un utente può partecipare a nessuna o molte conversazioni.'],
  ['CONTIENE', 'CONVERSAZIONE', '(1,1)', 'MESSAGGIO', '(0,N)', '1:N', '', 'Ogni messaggio sta in una e una sola conversazione.', 'Una conversazione contiene nessuno o molti messaggi (si apre con «Chiedi al venditore» anche prima di scrivere).'],
  ['INVIA', 'UTENTE', '(1,1)', 'MESSAGGIO', '(0,N)', '1:N', '', 'Ogni messaggio è inviato da uno e un solo utente (il mittente).', 'Un utente può inviare nessuno o molti messaggi.'],
];
const V1_ESCLUSE = ['CONVERSAZIONE', 'MESSAGGIO'];
const V1_REL_ESCLUSE = ['PARTECIPA', 'CONTIENE', 'INVIA'];

// schema logico: [tabella, [colonne con PK sottolineata (_x_) e FK con asterisco], nota]
const LOGICO = [
  ['UTENTE', '_IdUtente_, Username, Email, Citta, DataIscrizione', ''],
  ['VENDITORE', '_IdUtente*_, Bio', 'IdUtente → UTENTE (figlia della generalizzazione)'],
  ['ACQUIRENTE', '_IdUtente*_, IndirizzoSpedizione', 'IdUtente → UTENTE (figlia della generalizzazione)'],
  ['SEGUE', '_IdFollower*_, _IdSeguito*_, DataInizio', 'tabella ponte della N:M ricorsiva; entrambe → UTENTE'],
  ['CATEGORIA', '_IdCategoria_, Nome, IdPadre*', 'IdPadre → CATEGORIA (ricorsiva 1:N, può essere NULL)'],
  ['TAGLIA', '_IdTaglia_, Etichetta, Sistema', ''],
  ['MARCA', '_IdMarca_, Nome', ''],
  ['COLORE', '_IdColore_, Nome, CodiceHex', ''],
  ['ARTICOLO', '_IdArticolo_, Titolo, Descrizione, Prezzo, Condizioni, Stato, DataPubblicazione, IdVenditore*, IdCategoria*, IdTaglia*, IdMarca*', 'FK → VENDITORE (PUBBLICA), CATEGORIA (APPARTIENE), TAGLIA e MARCA (queste due possono essere NULL)'],
  ['ORDINE', '_IdOrdine_, DataOra, PrezzoVendita, CostoProtezione, Totale, Stato, IdAcquirente*, IdArticolo*', 'IdAcquirente → ACQUIRENTE (EFFETTUA); IdArticolo → ARTICOLO NOT NULL UNIQUE (INCLUDE 1:1: la chiave esterna va nel lato obbligatorio)'],
  ['FOTO_ARTICOLO', '_IdArticolo*_, _NumFoto_, Url', 'entità debole: la chiave include la chiave di ARTICOLO'],
  ['ARTICOLO_COLORE', '_IdArticolo*_, _IdColore*_', 'tabella ponte della N:M HA_COLORE'],
  ['PREFERITO', '_IdAcquirente*_, _IdArticolo*_, DataAggiunta', 'tabella ponte della N:M PREFERITO'],
  ['OFFERTA', '_IdOfferta_, Importo, DataOra, Stato, IdAcquirente*, IdArticolo*', 'FK → ACQUIRENTE (FA) e → ARTICOLO (RIGUARDA)'],
  ['PAGAMENTO', '_IdPagamento_, Metodo, DataOra, IdOrdine*', 'IdOrdine UNIQUE (1:1)'],
  ['SPEDIZIONE', '_IdSpedizione_, Modalita, Costo, Corriere, CodiceTracking, IdOrdine*', 'IdOrdine UNIQUE (1:1)'],
  ['RECENSIONE', '_IdRecensione_, Voto, Testo, Data, IdOrdine*', 'IdOrdine UNIQUE (1:1)'],
  ['CONVERSAZIONE', '_IdConversazione_, DataCreazione', ''],
  ['PARTECIPA', '_IdUtente*_, _IdConversazione*_', 'tabella ponte della N:M PARTECIPA'],
  ['MESSAGGIO', '_IdMessaggio_, Testo, DataOra, Letto, IdConversazione*, IdMittente*', 'FK → CONVERSAZIONE (CONTIENE) e → UTENTE (INVIA); (IdMittente, IdConversazione) → PARTECIPA: il mittente deve partecipare alla conversazione'],
];

module.exports = { ENTITA, RELAZIONI, LOGICO, V1_ESCLUSE, V1_REL_ESCLUSE };
