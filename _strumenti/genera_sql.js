// Genera rewear.sql (MySQL 8 / MariaDB 10.4+) dagli STESSI dati di esempio dell'app (seed.js).
const fs = require('fs'), path = require('path');
const { tabelle: T } = require('./seed.js');

const DDL = `-- =====================================================================
-- ReWear – Database del marketplace dell'usato (tema D)
-- Schema logico ricavato dal diagramma E/R definitivo + dati di esempio
-- Compatibile con MySQL 8 e MariaDB 10.4+ (phpMyAdmin / XAMPP)
-- Uso: importa questo file in phpMyAdmin, oppure:  mysql -u root -p < rewear.sql
-- =====================================================================

DROP DATABASE IF EXISTS rewear;
CREATE DATABASE rewear CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE rewear;

-- ---------- UTENTE e generalizzazione (totale, sovrapposta) ----------
-- Traduzione scelta: una tabella per il padre e una per ogni figlia.
-- La chiave delle figlie è anche chiave esterna verso UTENTE.
CREATE TABLE UTENTE (
  IdUtente        INT          PRIMARY KEY,
  Username        VARCHAR(30)  NOT NULL UNIQUE,
  Email           VARCHAR(100) NOT NULL UNIQUE,
  Citta           VARCHAR(50)  NULL,
  DataIscrizione  DATE         NOT NULL
);
CREATE TABLE VENDITORE (
  IdUtente        INT          PRIMARY KEY,
  Bio             VARCHAR(300) NULL,
  NumeroVendite   INT          NOT NULL DEFAULT 0 CHECK (NumeroVendite >= 0),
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
  IdPadre     INT         NULL,          -- SOTTOCATEGORIA (ricorsiva 1:N)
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
  CodiceHex CHAR(7)     NOT NULL
);

-- ---------- ORDINE (prima di ARTICOLO, che lo referenzia) ----------
CREATE TABLE ORDINE (
  IdOrdine        INT          PRIMARY KEY,
  DataOra         DATETIME     NOT NULL,
  Totale          DECIMAL(8,2) NOT NULL CHECK (Totale > 0),
  CostoProtezione DECIMAL(6,2) NOT NULL CHECK (CostoProtezione >= 0),
  Stato           VARCHAR(12)  NOT NULL CHECK (Stato IN ('pagato','spedito','consegnato','completato','annullato')),
  IdAcquirente    INT          NOT NULL,   -- EFFETTUA (1:N)
  FOREIGN KEY (IdAcquirente) REFERENCES ACQUIRENTE(IdUtente)
);

-- ---------- ARTICOLO ----------
CREATE TABLE ARTICOLO (
  IdArticolo        INT           PRIMARY KEY,
  Titolo            VARCHAR(80)   NOT NULL,
  Descrizione       VARCHAR(1000) NULL,
  Prezzo            DECIMAL(7,2)  NOT NULL CHECK (Prezzo > 0),
  Condizioni        VARCHAR(25)   NOT NULL CHECK (Condizioni IN ('nuovo con cartellino','ottime','buone','discrete')),
  Stato             VARCHAR(12)   NOT NULL DEFAULT 'disponibile' CHECK (Stato IN ('disponibile','riservato','venduto')),
  DataPubblicazione DATE          NOT NULL,
  IdVenditore       INT           NOT NULL,  -- PUBBLICA (1:N)
  IdCategoria       INT           NOT NULL,  -- APPARTIENE (N:1)
  IdTaglia          INT           NULL,      -- HA_TAGLIA (0,1)
  IdMarca           INT           NULL,      -- DI_MARCA (0,1)
  IdOrdine          INT           NULL,      -- INCLUDE (0,1): valorizzato quando l'articolo è venduto
  FOREIGN KEY (IdVenditore) REFERENCES VENDITORE(IdUtente),
  FOREIGN KEY (IdCategoria) REFERENCES CATEGORIA(IdCategoria),
  FOREIGN KEY (IdTaglia)    REFERENCES TAGLIA(IdTaglia),
  FOREIGN KEY (IdMarca)     REFERENCES MARCA(IdMarca),
  FOREIGN KEY (IdOrdine)    REFERENCES ORDINE(IdOrdine)
);
-- Entità debole: identificata da IdArticolo (relazione identificante HA_FOTO) + NumFoto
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

-- ---------- Relazioni 1:1 con ORDINE: chiave esterna UNIQUE ----------
CREATE TABLE PAGAMENTO (
  IdPagamento INT          PRIMARY KEY,
  Metodo      VARCHAR(12)  NOT NULL CHECK (Metodo IN ('carta','paypal','portafoglio')),
  Importo     DECIMAL(8,2) NOT NULL CHECK (Importo > 0),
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
  IdOrdine       INT          NOT NULL UNIQUE,  -- SPEDITO_CON (ORDINE 0,1 – SPEDIZIONE 1,1)
  FOREIGN KEY (IdOrdine) REFERENCES ORDINE(IdOrdine)
);
CREATE TABLE RECENSIONE (
  IdRecensione INT          PRIMARY KEY,
  Voto         INT          NOT NULL CHECK (Voto BETWEEN 1 AND 5),
  Testo        VARCHAR(500) NULL,
  Data         DATE         NOT NULL,
  IdOrdine     INT          NOT NULL UNIQUE,  -- RICEVE (ORDINE 0,1 – RECENSIONE 1,1)
  FOREIGN KEY (IdOrdine) REFERENCES ORDINE(IdOrdine)
);

-- ---------- Chat ----------
CREATE TABLE CONVERSAZIONE (
  IdConversazione INT      PRIMARY KEY,
  DataCreazione   DATETIME NOT NULL
);
-- PARTECIPA (N:M) -> tabella ponte. Il vincolo (2,2) lato CONVERSAZIONE
-- (esattamente 2 partecipanti) è un vincolo che l'applicazione deve garantire.
CREATE TABLE PARTECIPA (
  IdUtente        INT NOT NULL,
  IdConversazione INT NOT NULL,
  PRIMARY KEY (IdUtente, IdConversazione),
  FOREIGN KEY (IdUtente)        REFERENCES UTENTE(IdUtente) ON DELETE CASCADE,
  FOREIGN KEY (IdConversazione) REFERENCES CONVERSAZIONE(IdConversazione) ON DELETE CASCADE
);
CREATE TABLE MESSAGGIO (
  IdMessaggio     INT          PRIMARY KEY,
  Testo           VARCHAR(500) NOT NULL,
  DataOra         DATETIME     NOT NULL,
  Letto           BOOLEAN      NOT NULL DEFAULT FALSE,
  IdConversazione INT          NOT NULL,  -- CONTIENE (1:N)
  IdMittente      INT          NOT NULL,  -- INVIA (1:N)
  FOREIGN KEY (IdConversazione) REFERENCES CONVERSAZIONE(IdConversazione) ON DELETE CASCADE,
  FOREIGN KEY (IdMittente)      REFERENCES UTENTE(IdUtente)
);
`;

// mappa: tabella JSON -> [tabella SQL, [campo JSON -> colonna SQL]]
const M = {
  utenti: ['UTENTE', { idUtente: 'IdUtente', username: 'Username', email: 'Email', citta: 'Citta', dataIscrizione: 'DataIscrizione' }],
  venditori: ['VENDITORE', { idUtente: 'IdUtente', bio: 'Bio', numeroVendite: 'NumeroVendite' }],
  acquirenti: ['ACQUIRENTE', { idUtente: 'IdUtente', indirizzoSpedizione: 'IndirizzoSpedizione' }],
  segue: ['SEGUE', { idFollower: 'IdFollower', idSeguito: 'IdSeguito', dataInizio: 'DataInizio' }],
  categorie: ['CATEGORIA', { idCategoria: 'IdCategoria', nome: 'Nome', idPadre: 'IdPadre' }],
  taglie: ['TAGLIA', { idTaglia: 'IdTaglia', etichetta: 'Etichetta', sistema: 'Sistema' }],
  marche: ['MARCA', { idMarca: 'IdMarca', nome: 'Nome' }],
  colori: ['COLORE', { idColore: 'IdColore', nome: 'Nome', codiceHex: 'CodiceHex' }],
  ordini: ['ORDINE', { idOrdine: 'IdOrdine', dataOra: 'DataOra', totale: 'Totale', costoProtezione: 'CostoProtezione', stato: 'Stato', idAcquirente: 'IdAcquirente' }],
  articoli: ['ARTICOLO', { idArticolo: 'IdArticolo', titolo: 'Titolo', descrizione: 'Descrizione', prezzo: 'Prezzo', condizioni: 'Condizioni', stato: 'Stato', dataPubblicazione: 'DataPubblicazione', idVenditore: 'IdVenditore', idCategoria: 'IdCategoria', idTaglia: 'IdTaglia', idMarca: 'IdMarca', idOrdine: 'IdOrdine' }],
  foto_articolo: ['FOTO_ARTICOLO', { idArticolo: 'IdArticolo', numFoto: 'NumFoto', url: 'Url' }],
  articolo_colore: ['ARTICOLO_COLORE', { idArticolo: 'IdArticolo', idColore: 'IdColore' }],
  preferiti: ['PREFERITO', { idAcquirente: 'IdAcquirente', idArticolo: 'IdArticolo', dataAggiunta: 'DataAggiunta' }],
  offerte: ['OFFERTA', { idOfferta: 'IdOfferta', importo: 'Importo', dataOra: 'DataOra', stato: 'Stato', idAcquirente: 'IdAcquirente', idArticolo: 'IdArticolo' }],
  pagamenti: ['PAGAMENTO', { idPagamento: 'IdPagamento', metodo: 'Metodo', importo: 'Importo', dataOra: 'DataOra', idOrdine: 'IdOrdine' }],
  spedizioni: ['SPEDIZIONE', { idSpedizione: 'IdSpedizione', modalita: 'Modalita', costo: 'Costo', corriere: 'Corriere', codiceTracking: 'CodiceTracking', idOrdine: 'IdOrdine' }],
  recensioni: ['RECENSIONE', { idRecensione: 'IdRecensione', voto: 'Voto', testo: 'Testo', data: 'Data', idOrdine: 'IdOrdine' }],
  conversazioni: ['CONVERSAZIONE', { idConversazione: 'IdConversazione', dataCreazione: 'DataCreazione' }],
  partecipa: ['PARTECIPA', { idUtente: 'IdUtente', idConversazione: 'IdConversazione' }],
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

-- 3) Attributo DERIVATO: valutazione media di ogni venditore (calcolata dalle recensioni)
SELECT U.Username, ROUND(AVG(R.Voto), 1) AS ValutazioneMedia, COUNT(*) AS NumRecensioni
FROM RECENSIONE R
JOIN ORDINE O   ON O.IdOrdine = R.IdOrdine
JOIN ARTICOLO A ON A.IdOrdine = O.IdOrdine
JOIN UTENTE U   ON U.IdUtente = A.IdVenditore
GROUP BY U.IdUtente, U.Username;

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

-- 7) Dettaglio completo di un ordine: articolo, pagamento, spedizione e recensione
SELECT O.IdOrdine, O.Stato, A.Titolo, PG.Metodo, PG.Importo, S.Modalita, S.CodiceTracking, R.Voto
FROM ORDINE O
JOIN ARTICOLO A    ON A.IdOrdine = O.IdOrdine
JOIN PAGAMENTO PG  ON PG.IdOrdine = O.IdOrdine
LEFT JOIN SPEDIZIONE S ON S.IdOrdine = O.IdOrdine
LEFT JOIN RECENSIONE R ON R.IdOrdine = O.IdOrdine
WHERE O.IdOrdine = 1;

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
`;

const out = path.join(__dirname, '..', '04_2026-12-04_ER_definitivo_e_SQL', 'rewear.sql');
fs.writeFileSync(out, DDL + ins + QUERY);
console.log('scritto', out, fs.statSync(out).size, 'byte');
