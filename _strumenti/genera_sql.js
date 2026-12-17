// Genera rewear.sql (MariaDB 10.4+ di XAMPP / MySQL 8) dagli STESSI dati di esempio dell'app (seed.js)
// e test_vincoli.sql (prove dei vincoli: ogni istruzione deve essere RIFIUTATA dal DBMS).
// Uso: node _strumenti/genera_sql.js
const fs = require('fs'), path = require('path');
const { tabelle: T } = require('./seed.js');

const DDL = `-- =====================================================================
-- ReWear – Database del marketplace dell'usato (tema D)
-- Valishta Hedijan · 5G Informatica · a.s. 2026/2027 · Prof. Buccino
-- Schema logico ricavato dal diagramma E/R definitivo + dati di esempio
-- Provato su MariaDB 10.4 (XAMPP / phpMyAdmin).
-- Uso: importa questo file in phpMyAdmin (scheda Importa), oppure:
--      mysql -u root -p < rewear.sql
-- =====================================================================

DROP DATABASE IF EXISTS rewear;
CREATE DATABASE rewear CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE rewear;

-- ---------- UTENTE e generalizzazione (totale, sovrapposta) ----------
-- Traduzione scelta: una tabella per il padre e una per ogni figlia.
-- La chiave delle figlie è anche chiave esterna verso UTENTE.
-- "Sovrapposta": lo stesso IdUtente può stare sia in VENDITORE sia in ACQUIRENTE.
CREATE TABLE UTENTE (
  IdUtente        INT          PRIMARY KEY,
  Username        VARCHAR(30)  NOT NULL UNIQUE CHECK (CHAR_LENGTH(Username) >= 3),
  Email           VARCHAR(100) NOT NULL UNIQUE CHECK (Email LIKE '%_@_%._%'),
  Citta           VARCHAR(50)  NULL,
  DataIscrizione  DATE         NOT NULL
);
CREATE TABLE VENDITORE (
  IdUtente        INT          PRIMARY KEY,
  Bio             VARCHAR(300) NULL,
  FOREIGN KEY (IdUtente) REFERENCES UTENTE(IdUtente) ON DELETE CASCADE
);
CREATE TABLE ACQUIRENTE (
  IdUtente            INT          PRIMARY KEY,
  IndirizzoSpedizione VARCHAR(150) NOT NULL,
  FOREIGN KEY (IdUtente) REFERENCES UTENTE(IdUtente) ON DELETE CASCADE
);
-- Relazione ricorsiva SEGUE (N:M) -> tabella ponte
CREATE TABLE SEGUE (
  IdFollower  INT  NOT NULL,
  IdSeguito   INT  NOT NULL,
  DataInizio  DATE NOT NULL,
  PRIMARY KEY (IdFollower, IdSeguito),
  CHECK (IdFollower <> IdSeguito),
  FOREIGN KEY (IdFollower) REFERENCES UTENTE(IdUtente) ON DELETE CASCADE,
  FOREIGN KEY (IdSeguito)  REFERENCES UTENTE(IdUtente) ON DELETE CASCADE
);

-- ---------- Tabelle di classificazione ----------
CREATE TABLE CATEGORIA (
  IdCategoria INT         PRIMARY KEY,
  Nome        VARCHAR(50) NOT NULL,
  IdPadre     INT         NULL,          -- SOTTOCATEGORIA (ricorsiva 1:N): NULL = categoria principale
  CHECK (IdPadre IS NULL OR IdPadre <> IdCategoria),
  FOREIGN KEY (IdPadre) REFERENCES CATEGORIA(IdCategoria)
);
CREATE TABLE TAGLIA (
  IdTaglia  INT         PRIMARY KEY,
  Etichetta VARCHAR(10) NOT NULL,
  Sistema   VARCHAR(2)  NOT NULL CHECK (Sistema IN ('IT','EU','US')),
  UNIQUE (Etichetta, Sistema)
);
CREATE TABLE MARCA (
  IdMarca INT         PRIMARY KEY,
  Nome    VARCHAR(50) NOT NULL UNIQUE
);
CREATE TABLE COLORE (
  IdColore  INT         PRIMARY KEY,
  Nome      VARCHAR(30) NOT NULL UNIQUE,
  CodiceHex CHAR(7)     NOT NULL CHECK (CodiceHex LIKE '#______')
);

-- ---------- ARTICOLO ----------
CREATE TABLE ARTICOLO (
  IdArticolo        INT           PRIMARY KEY,
  Titolo            VARCHAR(80)   NOT NULL CHECK (CHAR_LENGTH(Titolo) >= 5),
  Descrizione       VARCHAR(1000) NULL,
  Prezzo            DECIMAL(7,2)  NOT NULL CHECK (Prezzo > 0),
  Condizioni        VARCHAR(25)   NOT NULL CHECK (Condizioni IN ('nuovo con cartellino','ottime','buone','discrete')),
  Stato             VARCHAR(12)   NOT NULL DEFAULT 'disponibile' CHECK (Stato IN ('disponibile','riservato','venduto')),
  DataPubblicazione DATE          NOT NULL,
  IdVenditore       INT           NOT NULL,  -- PUBBLICA (1:N)
  IdCategoria       INT           NOT NULL,  -- APPARTIENE (N:1)
  IdTaglia          INT           NULL,      -- HA_TAGLIA: taglia facoltativa
  IdMarca           INT           NULL,      -- DI_MARCA: marca facoltativa
  FOREIGN KEY (IdVenditore) REFERENCES VENDITORE(IdUtente),
  FOREIGN KEY (IdCategoria) REFERENCES CATEGORIA(IdCategoria),
  FOREIGN KEY (IdTaglia)    REFERENCES TAGLIA(IdTaglia),
  FOREIGN KEY (IdMarca)     REFERENCES MARCA(IdMarca)
);
-- Entità debole: identificata da IdArticolo (relazione identificante HA_FOTO) + NumFoto (chiave parziale)
CREATE TABLE FOTO_ARTICOLO (
  IdArticolo INT          NOT NULL,
  NumFoto    INT          NOT NULL CHECK (NumFoto BETWEEN 1 AND 20),
  Url        VARCHAR(255) NOT NULL,
  PRIMARY KEY (IdArticolo, NumFoto),
  FOREIGN KEY (IdArticolo) REFERENCES ARTICOLO(IdArticolo) ON DELETE CASCADE
);
-- HA_COLORE (N:M) -> tabella ponte
CREATE TABLE ARTICOLO_COLORE (
  IdArticolo INT NOT NULL,
  IdColore   INT NOT NULL,
  PRIMARY KEY (IdArticolo, IdColore),
  FOREIGN KEY (IdArticolo) REFERENCES ARTICOLO(IdArticolo) ON DELETE CASCADE,
  FOREIGN KEY (IdColore)   REFERENCES COLORE(IdColore)
);
-- PREFERITO (N:M con attributo) -> tabella ponte
CREATE TABLE PREFERITO (
  IdAcquirente INT  NOT NULL,
  IdArticolo   INT  NOT NULL,
  DataAggiunta DATE NOT NULL,
  PRIMARY KEY (IdAcquirente, IdArticolo),
  FOREIGN KEY (IdAcquirente) REFERENCES ACQUIRENTE(IdUtente) ON DELETE CASCADE,
  FOREIGN KEY (IdArticolo)   REFERENCES ARTICOLO(IdArticolo) ON DELETE CASCADE
);
CREATE TABLE OFFERTA (
  IdOfferta    INT          PRIMARY KEY,
  Importo      DECIMAL(7,2) NOT NULL CHECK (Importo > 0),
  DataOra      DATETIME     NOT NULL,
  Stato        VARCHAR(10)  NOT NULL DEFAULT 'in attesa' CHECK (Stato IN ('in attesa','accettata','rifiutata')),
  IdAcquirente INT          NOT NULL,  -- FA (1:N)
  IdArticolo   INT          NOT NULL,  -- RIGUARDA (N:1)
  FOREIGN KEY (IdAcquirente) REFERENCES ACQUIRENTE(IdUtente),
  FOREIGN KEY (IdArticolo)   REFERENCES ARTICOLO(IdArticolo) ON DELETE CASCADE
);

-- ---------- ORDINE ----------
-- INCLUDE è 1:1 (ogni ordine contiene UN articolo, un articolo è venduto al massimo una volta):
-- la chiave esterna sta nel lato obbligatorio (ORDINE), NOT NULL e UNIQUE.
CREATE TABLE ORDINE (
  IdOrdine        INT          PRIMARY KEY,
  DataOra         DATETIME     NOT NULL,
  PrezzoVendita   DECIMAL(7,2) NOT NULL CHECK (PrezzoVendita > 0),   -- listino o offerta accettata
  CostoProtezione DECIMAL(6,2) NOT NULL CHECK (CostoProtezione >= 0),
  Totale          DECIMAL(8,2) NOT NULL,                             -- = PrezzoVendita + CostoProtezione + SPEDIZIONE.Costo
  Stato           VARCHAR(12)  NOT NULL DEFAULT 'pagato' CHECK (Stato IN ('pagato','spedito','consegnato','completato')),
  IdAcquirente    INT          NOT NULL,          -- EFFETTUA (1:N)
  IdArticolo      INT          NOT NULL UNIQUE,   -- INCLUDE (1:1)
  CHECK (Totale >= PrezzoVendita + CostoProtezione),
  FOREIGN KEY (IdAcquirente) REFERENCES ACQUIRENTE(IdUtente),
  FOREIGN KEY (IdArticolo)   REFERENCES ARTICOLO(IdArticolo)
);

-- ---------- Relazioni 1:1 con ORDINE: chiave esterna NOT NULL UNIQUE ----------
-- L'importo pagato NON è ripetuto in PAGAMENTO: è il Totale dell'ORDINE (niente dati duplicati).
CREATE TABLE PAGAMENTO (
  IdPagamento INT          PRIMARY KEY,
  Metodo      VARCHAR(12)  NOT NULL CHECK (Metodo IN ('carta','paypal','portafoglio')),
  DataOra     DATETIME     NOT NULL,
  IdOrdine    INT          NOT NULL UNIQUE,  -- PAGATO_CON (1:1)
  FOREIGN KEY (IdOrdine) REFERENCES ORDINE(IdOrdine)
);
CREATE TABLE SPEDIZIONE (
  IdSpedizione   INT          PRIMARY KEY,
  Modalita       VARCHAR(16)  NOT NULL CHECK (Modalita IN ('punto di ritiro','domicilio')),
  Costo          DECIMAL(5,2) NOT NULL CHECK (Costo >= 0),
  Corriere       VARCHAR(30)  NOT NULL,
  CodiceTracking VARCHAR(40)  NOT NULL UNIQUE,
  IdOrdine       INT          NOT NULL UNIQUE,  -- SPEDITO_CON (1:1)
  FOREIGN KEY (IdOrdine) REFERENCES ORDINE(IdOrdine)
);
CREATE TABLE RECENSIONE (
  IdRecensione INT          PRIMARY KEY,
  Voto         INT          NOT NULL CHECK (Voto BETWEEN 1 AND 5),
  Testo        VARCHAR(500) NULL,
  Data         DATE         NOT NULL,
  IdOrdine     INT          NOT NULL UNIQUE,  -- RICEVE (1:1, la recensione è facoltativa)
  FOREIGN KEY (IdOrdine) REFERENCES ORDINE(IdOrdine)
);

-- ---------- Chat ----------
CREATE TABLE CONVERSAZIONE (
  IdConversazione INT      PRIMARY KEY,
  DataCreazione   DATETIME NOT NULL
);
-- PARTECIPA (N:M) -> tabella ponte. Il massimo di 2 partecipanti è controllato da un trigger (sotto).
CREATE TABLE PARTECIPA (
  IdConversazione INT NOT NULL,
  IdUtente        INT NOT NULL,
  PRIMARY KEY (IdConversazione, IdUtente),
  FOREIGN KEY (IdUtente)        REFERENCES UTENTE(IdUtente) ON DELETE CASCADE,
  FOREIGN KEY (IdConversazione) REFERENCES CONVERSAZIONE(IdConversazione) ON DELETE CASCADE
);
CREATE TABLE MESSAGGIO (
  IdMessaggio     INT          PRIMARY KEY,
  Testo           VARCHAR(500) NOT NULL CHECK (CHAR_LENGTH(TRIM(Testo)) > 0),
  DataOra         DATETIME     NOT NULL,
  Letto           BOOLEAN      NOT NULL DEFAULT FALSE,
  IdConversazione INT          NOT NULL,  -- CONTIENE (1:N)
  IdMittente      INT          NOT NULL,  -- INVIA (1:N)
  FOREIGN KEY (IdConversazione) REFERENCES CONVERSAZIONE(IdConversazione) ON DELETE CASCADE,
  FOREIGN KEY (IdMittente)      REFERENCES UTENTE(IdUtente),
  -- il mittente deve essere uno dei due partecipanti della conversazione
  FOREIGN KEY (IdConversazione, IdMittente) REFERENCES PARTECIPA(IdConversazione, IdUtente) ON DELETE CASCADE
);
`;

// mappa: tabella JSON -> [tabella SQL, [campo JSON -> colonna SQL]]  (ordine = ordine degli INSERT)
const M = {
  utenti: ['UTENTE', { idUtente: 'IdUtente', username: 'Username', email: 'Email', citta: 'Citta', dataIscrizione: 'DataIscrizione' }],
  venditori: ['VENDITORE', { idUtente: 'IdUtente', bio: 'Bio' }],
  acquirenti: ['ACQUIRENTE', { idUtente: 'IdUtente', indirizzoSpedizione: 'IndirizzoSpedizione' }],
  segue: ['SEGUE', { idFollower: 'IdFollower', idSeguito: 'IdSeguito', dataInizio: 'DataInizio' }],
  categorie: ['CATEGORIA', { idCategoria: 'IdCategoria', nome: 'Nome', idPadre: 'IdPadre' }],
  taglie: ['TAGLIA', { idTaglia: 'IdTaglia', etichetta: 'Etichetta', sistema: 'Sistema' }],
  marche: ['MARCA', { idMarca: 'IdMarca', nome: 'Nome' }],
  colori: ['COLORE', { idColore: 'IdColore', nome: 'Nome', codiceHex: 'CodiceHex' }],
  articoli: ['ARTICOLO', { idArticolo: 'IdArticolo', titolo: 'Titolo', descrizione: 'Descrizione', prezzo: 'Prezzo', condizioni: 'Condizioni', stato: 'Stato', dataPubblicazione: 'DataPubblicazione', idVenditore: 'IdVenditore', idCategoria: 'IdCategoria', idTaglia: 'IdTaglia', idMarca: 'IdMarca' }],
  foto_articolo: ['FOTO_ARTICOLO', { idArticolo: 'IdArticolo', numFoto: 'NumFoto', url: 'Url' }],
  articolo_colore: ['ARTICOLO_COLORE', { idArticolo: 'IdArticolo', idColore: 'IdColore' }],
  preferiti: ['PREFERITO', { idAcquirente: 'IdAcquirente', idArticolo: 'IdArticolo', dataAggiunta: 'DataAggiunta' }],
  offerte: ['OFFERTA', { idOfferta: 'IdOfferta', importo: 'Importo', dataOra: 'DataOra', stato: 'Stato', idAcquirente: 'IdAcquirente', idArticolo: 'IdArticolo' }],
  ordini: ['ORDINE', { idOrdine: 'IdOrdine', dataOra: 'DataOra', prezzoVendita: 'PrezzoVendita', costoProtezione: 'CostoProtezione', totale: 'Totale', stato: 'Stato', idAcquirente: 'IdAcquirente', idArticolo: 'IdArticolo' }],
  pagamenti: ['PAGAMENTO', { idPagamento: 'IdPagamento', metodo: 'Metodo', dataOra: 'DataOra', idOrdine: 'IdOrdine' }],
  spedizioni: ['SPEDIZIONE', { idSpedizione: 'IdSpedizione', modalita: 'Modalita', costo: 'Costo', corriere: 'Corriere', codiceTracking: 'CodiceTracking', idOrdine: 'IdOrdine' }],
  recensioni: ['RECENSIONE', { idRecensione: 'IdRecensione', voto: 'Voto', testo: 'Testo', data: 'Data', idOrdine: 'IdOrdine' }],
  conversazioni: ['CONVERSAZIONE', { idConversazione: 'IdConversazione', dataCreazione: 'DataCreazione' }],
  partecipa: ['PARTECIPA', { idConversazione: 'IdConversazione', idUtente: 'IdUtente' }],
  messaggi: ['MESSAGGIO', { idMessaggio: 'IdMessaggio', testo: 'Testo', dataOra: 'DataOra', letto: 'Letto', idConversazione: 'IdConversazione', idMittente: 'IdMittente' }],
};
const val = v => v === null || v === undefined ? 'NULL' : typeof v === 'boolean' ? (v ? 'TRUE' : 'FALSE') : typeof v === 'number' ? String(v)
  : /^\d{4}-\d\d-\d\d \d\d:\d\d$/.test(v) ? `'${v}:00'` : `'${String(v).replace(/\\/g, '\\\\').replace(/'/g, "''")}'`;

let ins = '\n-- =====================================================================\n-- DATI DI ESEMPIO (gli stessi della demo dell\'app: data/*.json)\n-- =====================================================================\n';
for (const [t, [tab, cols]] of Object.entries(M)) {
  const rows = T[t]; const ks = Object.keys(cols);
  ins += `\nINSERT INTO ${tab} (${ks.map(k => cols[k]).join(', ')}) VALUES\n` +
    rows.map(r => '  (' + ks.map(k => val(r[k])).join(', ') + ')').join(',\n') + ';\n';
}

/* Vincoli che coinvolgono PIÙ tabelle: un CHECK non basta, servono i trigger.
   Sono creati DOPO i dati di esempio (che rappresentano ordini già conclusi). */
const TRIGGER = `
-- =====================================================================
-- REGOLE CHE COINVOLGONO PIÙ TABELLE (trigger)
-- Un CHECK può guardare solo la riga che sta inserendo: per confrontare
-- dati di tabelle diverse servono i trigger. SIGNAL blocca l'operazione.
-- =====================================================================
DELIMITER $$

-- Offerta: non sul proprio articolo, solo su articoli disponibili, importo minore del prezzo
CREATE TRIGGER OFFERTA_controlli BEFORE INSERT ON OFFERTA FOR EACH ROW
BEGIN
  DECLARE vVenditore INT; DECLARE vPrezzo DECIMAL(7,2); DECLARE vStato VARCHAR(12);
  SELECT IdVenditore, Prezzo, Stato INTO vVenditore, vPrezzo, vStato FROM ARTICOLO WHERE IdArticolo = NEW.IdArticolo;
  IF vVenditore = NEW.IdAcquirente THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Non puoi fare offerte sui tuoi articoli'; END IF;
  IF vStato <> 'disponibile' THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Articolo non disponibile'; END IF;
  IF NEW.Importo >= vPrezzo THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'L''offerta deve essere minore del prezzo'; END IF;
  IF NEW.Stato <> 'in attesa' THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Una nuova offerta parte sempre in attesa'; END IF;
END$$

-- Risposta a un'offerta: solo da "in attesa"; se accettata l'articolo diventa riservato
CREATE TRIGGER OFFERTA_risposta BEFORE UPDATE ON OFFERTA FOR EACH ROW
BEGIN
  IF NEW.Stato <> OLD.Stato AND OLD.Stato <> 'in attesa' THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Si può rispondere solo a un''offerta in attesa'; END IF;
  IF NEW.Stato = 'accettata' AND OLD.Stato = 'in attesa' AND
     (SELECT Stato FROM ARTICOLO WHERE IdArticolo = NEW.IdArticolo) <> 'disponibile' THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'L''articolo ha già un''offerta accettata o è venduto'; END IF;
END$$
CREATE TRIGGER OFFERTA_accettata AFTER UPDATE ON OFFERTA FOR EACH ROW
BEGIN
  IF NEW.Stato = 'accettata' AND OLD.Stato = 'in attesa' THEN
    UPDATE ARTICOLO SET Stato = 'riservato' WHERE IdArticolo = NEW.IdArticolo;
  END IF;
END$$

-- Ordine: niente acquisti dei propri articoli; articolo disponibile, oppure riservato per chi ha
-- l'offerta accettata; PrezzoVendita = offerta accettata (se c'è) oppure prezzo di listino;
-- CostoProtezione = 0,70 + 5%; un nuovo ordine parte dallo stato "pagato"
CREATE TRIGGER ORDINE_controlli BEFORE INSERT ON ORDINE FOR EACH ROW
BEGIN
  DECLARE vVenditore INT; DECLARE vPrezzo DECIMAL(7,2); DECLARE vStato VARCHAR(12); DECLARE vOfferta DECIMAL(7,2);
  SELECT IdVenditore, Prezzo, Stato INTO vVenditore, vPrezzo, vStato FROM ARTICOLO WHERE IdArticolo = NEW.IdArticolo;
  SET vOfferta = (SELECT Importo FROM OFFERTA WHERE IdArticolo = NEW.IdArticolo AND IdAcquirente = NEW.IdAcquirente AND Stato = 'accettata' LIMIT 1);
  IF vVenditore = NEW.IdAcquirente THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Non puoi comprare i tuoi articoli'; END IF;
  IF vStato = 'venduto' OR (vStato = 'riservato' AND vOfferta IS NULL) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Articolo non acquistabile'; END IF;
  IF NEW.PrezzoVendita <> COALESCE(vOfferta, vPrezzo) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'PrezzoVendita deve essere l''offerta accettata o il prezzo di listino'; END IF;
  IF NEW.CostoProtezione <> ROUND(0.70 + NEW.PrezzoVendita * 0.05, 2) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'CostoProtezione errato (0,70 + 5%)'; END IF;
  IF NEW.Stato <> 'pagato' THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Un nuovo ordine parte dallo stato pagato'; END IF;
END$$
CREATE TRIGGER ORDINE_venduto AFTER INSERT ON ORDINE FOR EACH ROW
BEGIN
  UPDATE ARTICOLO SET Stato = 'venduto' WHERE IdArticolo = NEW.IdArticolo;
END$$
-- Stati dell'ordine: solo in avanti, un passo alla volta (pagato → spedito → consegnato → completato)
CREATE TRIGGER ORDINE_stati BEFORE UPDATE ON ORDINE FOR EACH ROW
BEGIN
  IF NEW.Stato <> OLD.Stato AND NOT (
       (OLD.Stato = 'pagato' AND NEW.Stato = 'spedito') OR
       (OLD.Stato = 'spedito' AND NEW.Stato = 'consegnato') OR
       (OLD.Stato = 'consegnato' AND NEW.Stato = 'completato')) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Passaggio di stato dell''ordine non valido'; END IF;
  IF NEW.Stato = 'completato' AND OLD.Stato <> 'completato' AND NOT EXISTS (SELECT * FROM RECENSIONE WHERE IdOrdine = NEW.IdOrdine) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Un ordine diventa completato con la recensione'; END IF;
END$$

-- Spedizione: il Totale dell'ordine deve essere prezzo + protezione + costo della spedizione
CREATE TRIGGER SPEDIZIONE_totale BEFORE INSERT ON SPEDIZIONE FOR EACH ROW
BEGIN
  IF (SELECT Totale FROM ORDINE WHERE IdOrdine = NEW.IdOrdine) <>
     (SELECT PrezzoVendita + CostoProtezione FROM ORDINE WHERE IdOrdine = NEW.IdOrdine) + NEW.Costo THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Totale ordine diverso da prezzo + protezione + spedizione'; END IF;
END$$

-- Recensione: solo dopo la consegna; poi l'ordine diventa "completato"
CREATE TRIGGER RECENSIONE_dopo_consegna BEFORE INSERT ON RECENSIONE FOR EACH ROW
BEGIN
  IF (SELECT Stato FROM ORDINE WHERE IdOrdine = NEW.IdOrdine) <> 'consegnato' THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Si può recensire solo un ordine consegnato'; END IF;
END$$
CREATE TRIGGER RECENSIONE_completa AFTER INSERT ON RECENSIONE FOR EACH ROW
BEGIN
  UPDATE ORDINE SET Stato = 'completato' WHERE IdOrdine = NEW.IdOrdine;
END$$

-- Conversazione: al massimo 2 partecipanti (il minimo di 2 lo garantisce l'app, che li inserisce insieme)
CREATE TRIGGER PARTECIPA_max2 BEFORE INSERT ON PARTECIPA FOR EACH ROW
BEGIN
  IF (SELECT COUNT(*) FROM PARTECIPA WHERE IdConversazione = NEW.IdConversazione) >= 2 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Una conversazione ha esattamente due partecipanti'; END IF;
END$$

DELIMITER ;

-- =====================================================================
-- ATTRIBUTI DERIVATI: NumeroVendite e ValutazioneMedia del venditore
-- Non sono colonne (non possono diventare sbagliati): li calcola questa vista.
-- =====================================================================
CREATE VIEW STATISTICHE_VENDITORE AS
SELECT V.IdUtente, U.Username,
       COUNT(O.IdOrdine)     AS NumeroVendite,
       ROUND(AVG(R.Voto), 1) AS ValutazioneMedia
FROM VENDITORE V
JOIN UTENTE U          ON U.IdUtente = V.IdUtente
LEFT JOIN ARTICOLO A   ON A.IdVenditore = V.IdUtente
LEFT JOIN ORDINE O     ON O.IdArticolo = A.IdArticolo
LEFT JOIN RECENSIONE R ON R.IdOrdine = O.IdOrdine
GROUP BY V.IdUtente, U.Username;
`;

const QUERY = `
-- =====================================================================
-- INTERROGAZIONI DI ESEMPIO (quelle che usa l'app)
-- =====================================================================

-- 1) Catalogo: articoli disponibili del reparto "Uomo" sotto i 20 €, dal più economico.
--    Le categorie hanno 3 livelli (reparto › gruppo › sottocategoria): si risale due volte con IdPadre.
SELECT A.IdArticolo, A.Titolo, A.Prezzo, C.Nome AS Sottocategoria, G.Nome AS Gruppo, T.Etichetta AS Taglia
FROM ARTICOLO A
JOIN CATEGORIA C ON C.IdCategoria = A.IdCategoria
JOIN CATEGORIA G ON G.IdCategoria = C.IdPadre
LEFT JOIN TAGLIA T ON T.IdTaglia = A.IdTaglia
WHERE A.Stato = 'disponibile' AND G.IdPadre = 2 AND A.Prezzo <= 20
ORDER BY A.Prezzo;

-- 2) Scheda articolo: foto in ordine (entità debole FOTO_ARTICOLO)
SELECT NumFoto, Url FROM FOTO_ARTICOLO WHERE IdArticolo = 1 ORDER BY NumFoto;

-- 3) Numero di vendite e valutazione media di ogni venditore (attributi derivati, dalla vista)
SELECT Username, NumeroVendite, ValutazioneMedia FROM STATISTICHE_VENDITORE ORDER BY NumeroVendite DESC;

-- 4) Offerte in attesa ricevute dalla venditrice giulia.m (IdUtente = 1)
SELECT O.IdOfferta, A.Titolo, A.Prezzo, O.Importo, U.Username AS Acquirente
FROM OFFERTA O
JOIN ARTICOLO A ON A.IdArticolo = O.IdArticolo
JOIN UTENTE U   ON U.IdUtente = O.IdAcquirente
WHERE A.IdVenditore = 1 AND O.Stato = 'in attesa';

-- 5) Preferiti di marco_99 (N:M ACQUIRENTE–ARTICOLO)
SELECT A.Titolo, A.Prezzo, P.DataAggiunta
FROM PREFERITO P JOIN ARTICOLO A ON A.IdArticolo = P.IdArticolo
WHERE P.IdAcquirente = 2 ORDER BY P.DataAggiunta DESC;

-- 6) Articoli con più "cuori"
SELECT A.Titolo, COUNT(P.IdAcquirente) AS NumPreferiti
FROM ARTICOLO A LEFT JOIN PREFERITO P ON P.IdArticolo = A.IdArticolo
GROUP BY A.IdArticolo, A.Titolo ORDER BY NumPreferiti DESC LIMIT 5;

-- 7) Dettaglio di un ordine: prezzo di listino, prezzo pagato (offerta accettata), importi e spedizione
SELECT O.IdOrdine, O.Stato, A.Titolo, A.Prezzo AS PrezzoListino, O.PrezzoVendita, O.CostoProtezione,
       S.Costo AS CostoSpedizione, O.Totale AS ImportoPagato, PG.Metodo, S.Modalita, S.CodiceTracking, R.Voto
FROM ORDINE O
JOIN ARTICOLO A    ON A.IdArticolo = O.IdArticolo
JOIN PAGAMENTO PG  ON PG.IdOrdine = O.IdOrdine
JOIN SPEDIZIONE S  ON S.IdOrdine = O.IdOrdine
LEFT JOIN RECENSIONE R ON R.IdOrdine = O.IdOrdine
ORDER BY O.IdOrdine;

-- 8) Follower di ogni utente (relazione ricorsiva SEGUE)
SELECT U.Username, COUNT(S.IdFollower) AS Follower
FROM UTENTE U LEFT JOIN SEGUE S ON S.IdSeguito = U.IdUtente
GROUP BY U.IdUtente, U.Username ORDER BY Follower DESC;

-- 9) Messaggi di una conversazione, con mittente
SELECT M.DataOra, U.Username AS Mittente, M.Testo, M.Letto
FROM MESSAGGIO M JOIN UTENTE U ON U.IdUtente = M.IdMittente
WHERE M.IdConversazione = 1 ORDER BY M.DataOra;

-- 10) Generalizzazione sovrapposta: utenti che sono SIA venditori SIA acquirenti
SELECT U.Username FROM UTENTE U
JOIN VENDITORE V  ON V.IdUtente = U.IdUtente
JOIN ACQUIRENTE Q ON Q.IdUtente = U.IdUtente;

-- =====================================================================
-- CONTROLLI DI COERENZA: ogni query deve restituire 0 righe
-- =====================================================================
-- a) Totale ≠ PrezzoVendita + CostoProtezione + costo spedizione
SELECT O.IdOrdine FROM ORDINE O JOIN SPEDIZIONE S ON S.IdOrdine = O.IdOrdine
WHERE O.Totale <> O.PrezzoVendita + O.CostoProtezione + S.Costo;
-- b) ordini senza pagamento o senza spedizione (devono averli entrambi: cardinalità (1,1))
SELECT O.IdOrdine FROM ORDINE O
WHERE NOT EXISTS (SELECT * FROM PAGAMENTO P WHERE P.IdOrdine = O.IdOrdine)
   OR NOT EXISTS (SELECT * FROM SPEDIZIONE S WHERE S.IdOrdine = O.IdOrdine);
-- c) articoli comprati dal loro stesso venditore
SELECT O.IdOrdine FROM ORDINE O JOIN ARTICOLO A ON A.IdArticolo = O.IdArticolo WHERE A.IdVenditore = O.IdAcquirente;
-- d) stato dell'articolo incoerente con l'ordine ("venduto" se e solo se ha un ordine)
SELECT A.IdArticolo FROM ARTICOLO A LEFT JOIN ORDINE O ON O.IdArticolo = A.IdArticolo
WHERE (A.Stato = 'venduto') <> (O.IdOrdine IS NOT NULL);
-- e) PrezzoVendita diverso da offerta accettata / prezzo di listino
SELECT O.IdOrdine FROM ORDINE O JOIN ARTICOLO A ON A.IdArticolo = O.IdArticolo
LEFT JOIN OFFERTA F ON F.IdArticolo = O.IdArticolo AND F.IdAcquirente = O.IdAcquirente AND F.Stato = 'accettata'
WHERE O.PrezzoVendita <> COALESCE(F.Importo, A.Prezzo);
-- f) recensioni di ordini non ancora consegnati
SELECT R.IdRecensione FROM RECENSIONE R JOIN ORDINE O ON O.IdOrdine = R.IdOrdine WHERE O.Stato NOT IN ('consegnato','completato');
-- g) conversazioni che non hanno esattamente 2 partecipanti
SELECT C.IdConversazione FROM CONVERSAZIONE C LEFT JOIN PARTECIPA P ON P.IdConversazione = C.IdConversazione
GROUP BY C.IdConversazione HAVING COUNT(P.IdUtente) <> 2;
-- h) offerte con importo non minore del prezzo, o fatte sul proprio articolo
SELECT F.IdOfferta FROM OFFERTA F JOIN ARTICOLO A ON A.IdArticolo = F.IdArticolo
WHERE F.Importo >= A.Prezzo OR F.IdAcquirente = A.IdVenditore;
-- i) più di un'offerta accettata sullo stesso articolo
SELECT IdArticolo FROM OFFERTA WHERE Stato = 'accettata' GROUP BY IdArticolo HAVING COUNT(*) > 1;
-- j) articoli senza foto o senza colore (cardinalità minima 1)
SELECT A.IdArticolo FROM ARTICOLO A
WHERE NOT EXISTS (SELECT * FROM FOTO_ARTICOLO F WHERE F.IdArticolo = A.IdArticolo)
   OR NOT EXISTS (SELECT * FROM ARTICOLO_COLORE C WHERE C.IdArticolo = A.IdArticolo);
-- k) generalizzazione totale: utenti che non sono né venditori né acquirenti
SELECT U.IdUtente FROM UTENTE U
WHERE U.IdUtente NOT IN (SELECT IdUtente FROM VENDITORE) AND U.IdUtente NOT IN (SELECT IdUtente FROM ACQUIRENTE);
`;

/* Prove dei vincoli: ogni blocco deve FALLIRE con l'errore indicato. Si esegue dopo rewear.sql. */
const TEST = `-- =====================================================================
-- ReWear – prove dei vincoli (da eseguire DOPO rewear.sql)
-- Ogni istruzione qui sotto deve essere RIFIUTATA dal DBMS: il commento dice perché.
-- In phpMyAdmin eseguile una alla volta; da riga di comando:
--   mysql -u root -p --force rewear < test_vincoli.sql
-- =====================================================================
USE rewear;

-- 1) offerta sul proprio articolo (giulia.m, IdUtente 1, sull'articolo 1 che è suo)
INSERT INTO OFFERTA VALUES (100, 10, NOW(), 'in attesa', 1, 1);
-- 2) offerta uguale o maggiore del prezzo (articolo 2 costa 40 €)
INSERT INTO OFFERTA VALUES (101, 40, NOW(), 'in attesa', 2, 2);
-- 3) offerta su un articolo venduto (articolo 17)
INSERT INTO OFFERTA VALUES (102, 5, NOW(), 'in attesa', 2, 17);
-- 4) comprare un proprio articolo (sara.v, IdUtente 3, articolo 2 che è suo)
INSERT INTO ORDINE VALUES (100, NOW(), 40, 2.70, 45.69, 'pagato', 3, 2);
-- 5) comprare un articolo già venduto (articolo 17 è nell'ordine 1): UNIQUE su IdArticolo / trigger
INSERT INTO ORDINE VALUES (101, NOW(), 14, 1.40, 18.39, 'pagato', 3, 17);
-- 6) PrezzoVendita diverso dal prezzo di listino (articolo 1 costa 25 €, senza offerta accettata)
INSERT INTO ORDINE VALUES (102, NOW(), 20, 1.70, 24.69, 'pagato', 3, 1);
-- 7) Totale incoerente con la spedizione: ordine corretto (25 + 1,95 + 2,99 = 29,94) ma totale 30,00
INSERT INTO ORDINE VALUES (103, NOW(), 25, 1.95, 30.00, 'pagato', 3, 1);
INSERT INTO SPEDIZIONE VALUES (103, 'punto di ritiro', 2.99, 'InPost', 'TEST103', 103);
DELETE FROM ORDINE WHERE IdOrdine = 103;
UPDATE ARTICOLO SET Stato = 'disponibile' WHERE IdArticolo = 1;
-- 8) recensione di un ordine non ancora consegnato (l'ordine 3 è "spedito")
INSERT INTO RECENSIONE VALUES (100, 5, 'test', CURDATE(), 3);
-- 9) salto di stato dell'ordine (spedito → completato senza consegna e senza recensione)
UPDATE ORDINE SET Stato = 'completato' WHERE IdOrdine = 3;
-- 10) terzo partecipante in una conversazione
INSERT INTO PARTECIPA VALUES (1, 3);
-- 11) messaggio da un utente che non partecipa alla conversazione (sara.v nella conversazione 1)
INSERT INTO MESSAGGIO VALUES (100, 'Ciao', NOW(), FALSE, 1, 3);
-- 12) cambiare idea su un'offerta già rifiutata (offerta 2): si risponde una volta sola
UPDATE OFFERTA SET Stato = 'accettata' WHERE IdOfferta = 2;
-- 13) voto fuori scala (CHECK)
UPDATE RECENSIONE SET Voto = 6 WHERE IdRecensione = 1;
-- 14) un utente che segue sé stesso (CHECK)
INSERT INTO SEGUE VALUES (2, 2, CURDATE());
-- 15) foto duplicata: stessa chiave IdArticolo + NumFoto (entità debole)
INSERT INTO FOTO_ARTICOLO VALUES (1, 1, 'img/doppia.jpg');

-- =====================================================================
-- FLUSSO CORRETTO: queste istruzioni devono RIUSCIRE
-- marco_99 (2) compra la giacca (articolo 1, 25 €) di giulia.m (1) con l'offerta da 20 €
-- =====================================================================
UPDATE OFFERTA SET Stato = 'accettata' WHERE IdOfferta = 1;           -- l'articolo diventa "riservato"
SELECT Stato AS StatoArticoloDopoAccettazione FROM ARTICOLO WHERE IdArticolo = 1;
INSERT INTO ORDINE VALUES (10, NOW(), 20.00, 1.70, 24.69, 'pagato', 2, 1);   -- 20 + 1,70 + 2,99
INSERT INTO PAGAMENTO VALUES (10, 'carta', NOW(), 10);
INSERT INTO SPEDIZIONE VALUES (10, 'punto di ritiro', 2.99, 'InPost', 'TEST0010IT', 10);
SELECT Stato AS StatoArticoloDopoOrdine FROM ARTICOLO WHERE IdArticolo = 1;
UPDATE ORDINE SET Stato = 'spedito' WHERE IdOrdine = 10;
UPDATE ORDINE SET Stato = 'consegnato' WHERE IdOrdine = 10;
INSERT INTO RECENSIONE VALUES (10, 5, 'Giacca perfetta!', CURDATE(), 10);  -- l'ordine diventa "completato"
SELECT IdOrdine, PrezzoVendita, CostoProtezione, Totale, Stato FROM ORDINE WHERE IdOrdine = 10;
SELECT * FROM STATISTICHE_VENDITORE WHERE IdUtente = 1;
`;

const dir = path.join(__dirname, '..', '04_2026-12-04_ER_definitivo_e_SQL');
fs.writeFileSync(path.join(dir, 'rewear.sql'), DDL + ins + TRIGGER + QUERY);
fs.writeFileSync(path.join(dir, 'test_vincoli.sql'), TEST);
console.log('scritto rewear.sql', fs.statSync(path.join(dir, 'rewear.sql')).size, 'byte e test_vincoli.sql');
