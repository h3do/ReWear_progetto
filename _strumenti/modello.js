// Modello concettuale di RIGIRO: unica fonte per tabelle degli attributi, relazioni e schema logico nei documenti.
// attributo: [nome, tipo, chiave ('PK' | 'PK parziale' | 'derivato' | ''), obbligatorio (true/false), vincoli]
const ENTITA = [
  { nome: 'UTENTE', desc: 'Persona registrata. Entità padre della generalizzazione.', attr: [
    ['IdUtente', 'INT', 'PK', true, 'intero progressivo'],
    ['Username', 'VARCHAR(30)', '', true, 'unico, 3–30 caratteri'],
    ['Email', 'VARCHAR(100)', '', true, 'unica, formato e-mail'],
    ['Città', 'VARCHAR(50)', '', false, '—'],
    ['DataIscrizione', 'DATE', '', true, 'non futura'] ] },
  { nome: 'VENDITORE', desc: 'Figlia di UTENTE: chi pubblica articoli. Eredita la chiave IdUtente.', attr: [
    ['Bio', 'VARCHAR(300)', '', false, '—'],
    ['NumeroVendite', 'INT', '', true, '≥ 0, iniziale 0'],
    ['ValutazioneMedia', 'DECIMAL(2,1)', 'derivato', false, 'NON memorizzato: media dei voti delle recensioni ricevute'] ] },
  { nome: 'ACQUIRENTE', desc: 'Figlia di UTENTE: chi compra, fa offerte e salva preferiti. Eredita IdUtente.', attr: [
    ['IndirizzoSpedizione', 'VARCHAR(150)', '', true, 'via, CAP, città'] ] },
  { nome: 'ARTICOLO', desc: 'Capo o accessorio usato messo in vendita.', attr: [
    ['IdArticolo', 'INT', 'PK', true, 'intero progressivo'],
    ['Titolo', 'VARCHAR(80)', '', true, '5–80 caratteri'],
    ['Descrizione', 'VARCHAR(1000)', '', false, '—'],
    ['Prezzo', 'DECIMAL(7,2)', '', true, '> 0 (€)'],
    ['Condizioni', 'VARCHAR(25)', '', true, 'nuovo con cartellino / ottime / buone / discrete'],
    ['Stato', 'VARCHAR(12)', '', true, 'disponibile / riservato / venduto (iniziale: disponibile)'],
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
  { nome: 'ORDINE', desc: 'Acquisto concluso da un acquirente.', attr: [
    ['IdOrdine', 'INT', 'PK', true, '—'], ['DataOra', 'DATETIME', '', true, '—'],
    ['Totale', 'DECIMAL(8,2)', '', true, '= prezzo + protezione + spedizione'],
    ['CostoProtezione', 'DECIMAL(6,2)', '', true, '0,70 € + 5% del prezzo'],
    ['Stato', 'VARCHAR(12)', '', true, 'pagato / spedito / consegnato / completato / annullato'] ] },
  { nome: 'PAGAMENTO', desc: 'Pagamento (simulato) di un ordine.', attr: [
    ['IdPagamento', 'INT', 'PK', true, '—'], ['Metodo', 'VARCHAR(12)', '', true, 'carta / paypal / portafoglio'],
    ['Importo', 'DECIMAL(8,2)', '', true, '= Totale dell\'ordine'], ['DataOra', 'DATETIME', '', true, '—'] ] },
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
const RELAZIONI = [
  ['SEGUE', 'UTENTE (follower)', '(0,N)', 'UTENTE (seguito)', '(0,N)', 'N:M ricorsiva', 'DataInizio', 'Un utente può seguire nessuno o molti utenti.', 'Un utente può essere seguito da nessuno o da molti utenti.'],
  ['PUBBLICA', 'VENDITORE', '(1,N)', 'ARTICOLO', '(1,1)', '1:N', '', 'Un venditore pubblica almeno un articolo (altrimenti non è venditore) e al massimo molti.', 'Ogni articolo è pubblicato da uno e un solo venditore.'],
  ['PREFERITO', 'ACQUIRENTE', '(0,N)', 'ARTICOLO', '(0,N)', 'N:M', 'DataAggiunta', 'Un acquirente può salvare nessuno o molti articoli tra i preferiti.', 'Un articolo può essere nei preferiti di nessuno o di molti acquirenti.'],
  ['FA', 'ACQUIRENTE', '(0,N)', 'OFFERTA', '(1,1)', '1:N', '', 'Un acquirente può fare nessuna o molte offerte.', 'Ogni offerta è fatta da uno e un solo acquirente.'],
  ['RIGUARDA', 'OFFERTA', '(1,1)', 'ARTICOLO', '(0,N)', 'N:1', '', 'Ogni offerta riguarda uno e un solo articolo.', 'Un articolo può ricevere nessuna o molte offerte.'],
  ['EFFETTUA', 'ACQUIRENTE', '(0,N)', 'ORDINE', '(1,1)', '1:N', '', 'Un acquirente può effettuare nessuno o molti ordini.', 'Ogni ordine è effettuato da uno e un solo acquirente.'],
  ['INCLUDE', 'ORDINE', '(1,N)', 'ARTICOLO', '(0,1)', '1:N', '', 'Un ordine include almeno un articolo (si possono unire più articoli dello stesso venditore in un pacco).', 'Un articolo usato è un pezzo unico: è incluso al massimo in un ordine (nessuno finché non è venduto).'],
  ['PAGATO_CON', 'ORDINE', '(1,1)', 'PAGAMENTO', '(1,1)', '1:1', '', 'Ogni ordine ha esattamente un pagamento (l\'ordine nasce quando si paga).', 'Ogni pagamento si riferisce a uno e un solo ordine.'],
  ['SPEDITO_CON', 'ORDINE', '(0,1)', 'SPEDIZIONE', '(1,1)', '1:1', '', 'Un ordine ha al massimo una spedizione (0 se, per esempio, viene annullato).', 'Ogni spedizione riguarda uno e un solo ordine.'],
  ['RICEVE', 'ORDINE', '(0,1)', 'RECENSIONE', '(1,1)', '1:1', '', 'Un ordine può ricevere al massimo una recensione (lasciarla è facoltativo).', 'Ogni recensione si riferisce a uno e un solo ordine.'],
  ['SOTTOCATEGORIA', 'CATEGORIA (padre)', '(0,N)', 'CATEGORIA (figlia)', '(0,1)', '1:N ricorsiva', '', 'Una categoria può avere nessuna o molte sottocategorie.', 'Una categoria ha al massimo una categoria padre (le principali non ne hanno).'],
  ['APPARTIENE', 'ARTICOLO', '(1,1)', 'CATEGORIA', '(0,N)', 'N:1', '', 'Ogni articolo appartiene a una e una sola categoria.', 'Una categoria può contenere nessuno o molti articoli.'],
  ['HA_TAGLIA', 'ARTICOLO', '(0,1)', 'TAGLIA', '(0,N)', 'N:1', '', 'Un articolo ha al massimo una taglia (borse e accessori non ne hanno).', 'Una taglia può essere usata da nessuno o da molti articoli.'],
  ['DI_MARCA', 'ARTICOLO', '(0,1)', 'MARCA', '(0,N)', 'N:1', '', 'Un articolo ha al massimo una marca (può essere senza marca).', 'Una marca può avere nessuno o molti articoli.'],
  ['HA_COLORE', 'ARTICOLO', '(1,N)', 'COLORE', '(0,N)', 'N:M', '', 'Un articolo ha almeno un colore e può averne molti (es. blu e bianco).', 'Un colore può comparire in nessuno o in molti articoli.'],
  ['HA_FOTO', 'ARTICOLO', '(1,N)', 'FOTO_ARTICOLO', '(1,1)', '1:N identificante', '', 'Un articolo ha almeno una foto e al massimo molte.', 'Ogni foto appartiene a uno e un solo articolo, che la identifica.'],
  ['PARTECIPA', 'UTENTE', '(0,N)', 'CONVERSAZIONE', '(2,2)', 'N:M', '', 'Un utente può partecipare a nessuna o molte conversazioni.', 'Ogni conversazione ha esattamente due partecipanti.'],
  ['CONTIENE', 'CONVERSAZIONE', '(1,N)', 'MESSAGGIO', '(1,1)', '1:N', '', 'Una conversazione contiene almeno un messaggio.', 'Ogni messaggio sta in una e una sola conversazione.'],
  ['INVIA', 'UTENTE', '(0,N)', 'MESSAGGIO', '(1,1)', '1:N', '', 'Un utente può inviare nessuno o molti messaggi.', 'Ogni messaggio è inviato da uno e un solo utente (il mittente).'],
];
const V1_ESCLUSE = ['CONVERSAZIONE', 'MESSAGGIO'];
const V1_REL_ESCLUSE = ['PARTECIPA', 'CONTIENE', 'INVIA'];

// schema logico: [tabella, [colonne con PK sottolineata (_x_) e FK con asterisco], nota]
const LOGICO = [
  ['UTENTE', '_IdUtente_, Username, Email, Citta, DataIscrizione', ''],
  ['VENDITORE', '_IdUtente*_, Bio, NumeroVendite', 'IdUtente → UTENTE (figlia della generalizzazione)'],
  ['ACQUIRENTE', '_IdUtente*_, IndirizzoSpedizione', 'IdUtente → UTENTE (figlia della generalizzazione)'],
  ['SEGUE', '_IdFollower*_, _IdSeguito*_, DataInizio', 'tabella ponte della N:M ricorsiva; entrambe → UTENTE'],
  ['CATEGORIA', '_IdCategoria_, Nome, IdPadre*', 'IdPadre → CATEGORIA (ricorsiva 1:N, può essere NULL)'],
  ['TAGLIA', '_IdTaglia_, Etichetta, Sistema', ''],
  ['MARCA', '_IdMarca_, Nome', ''],
  ['COLORE', '_IdColore_, Nome, CodiceHex', ''],
  ['ORDINE', '_IdOrdine_, DataOra, Totale, CostoProtezione, Stato, IdAcquirente*', 'IdAcquirente → ACQUIRENTE (EFFETTUA)'],
  ['ARTICOLO', '_IdArticolo_, Titolo, Descrizione, Prezzo, Condizioni, Stato, DataPubblicazione, IdVenditore*, IdCategoria*, IdTaglia*, IdMarca*, IdOrdine*', 'FK verso VENDITORE, CATEGORIA, TAGLIA, MARCA, ORDINE (le ultime tre possono essere NULL)'],
  ['FOTO_ARTICOLO', '_IdArticolo*_, _NumFoto_, Url', 'entità debole: la chiave include la chiave di ARTICOLO'],
  ['ARTICOLO_COLORE', '_IdArticolo*_, _IdColore*_', 'tabella ponte della N:M HA_COLORE'],
  ['PREFERITO', '_IdAcquirente*_, _IdArticolo*_, DataAggiunta', 'tabella ponte della N:M PREFERITO'],
  ['OFFERTA', '_IdOfferta_, Importo, DataOra, Stato, IdAcquirente*, IdArticolo*', 'FK → ACQUIRENTE (FA) e → ARTICOLO (RIGUARDA)'],
  ['PAGAMENTO', '_IdPagamento_, Metodo, Importo, DataOra, IdOrdine*', 'IdOrdine UNIQUE (1:1)'],
  ['SPEDIZIONE', '_IdSpedizione_, Modalita, Costo, Corriere, CodiceTracking, IdOrdine*', 'IdOrdine UNIQUE (1:1)'],
  ['RECENSIONE', '_IdRecensione_, Voto, Testo, Data, IdOrdine*', 'IdOrdine UNIQUE (1:1)'],
  ['CONVERSAZIONE', '_IdConversazione_, DataCreazione', ''],
  ['PARTECIPA', '_IdUtente*_, _IdConversazione*_', 'tabella ponte della N:M PARTECIPA'],
  ['MESSAGGIO', '_IdMessaggio_, Testo, DataOra, Letto, IdConversazione*, IdMittente*', 'FK → CONVERSAZIONE (CONTIENE) e → UTENTE (INVIA)'],
];

module.exports = { ENTITA, RELAZIONI, LOGICO, V1_ESCLUSE, V1_REL_ESCLUSE };
