# ReWear – Indice dei materiali (in ordine di scadenza)
Progetto individuale «Progettare un database» · Classe 5G · Informatica · prof.ssa Buccino · Tema D – Vendita dell'usato  
Scadenze su Classroom alle **23:59**, salvo dove indicato. **Consegni tu**: nessun file è stato inviato alla prof.

> **Tutto pronto da caricare:** cartella `00_CONSEGNA_PRONTA` (una sottocartella per scadenza, i link, le versioni Word modificabili e `LEGGIMI.md`). Si rigenera con `powershell -ExecutionPolicy Bypass -File _strumenti\prepara_consegna.ps1`.
> **Schema E/R per buildER:** `04_2026-12-04_ER_definitivo_e_SQL/ReWear_ER_definitivo.erschema` (File › Importa schema .erschema), generato da `modello.js` con `node _strumenti/genera_erschema.js`.

| Data e ora | Cosa consegnare | File |
|---|---|---|
| mer 18/11 ore 14:00 | Scelta del tema (**già scaduta**: comunicala subito) | messaggio alla prof: «Tema D – Vendita dell'usato» |
| ven 20/11, 23:59 | Descrizione del tema ed entità candidate (in ritardo: consegnala comunque) | `01_2026-11-20_descrizione_tema/ReWear_Descrizione_tema_ed_entita_candidate.pdf` |
| mer 25/11, 23:59 | Entità e attributi | `02_2026-11-25_entita_e_attributi/ReWear_Tabelle_entita_attributi.pdf` |
| ven 27/11, 23:59 | E/R versione 1 + log | `03_2026-11-27_ER_v1/ReWear_ER_v1.pdf` (+ `.png`, `.drawio`), `ReWear_ER_v1_spiegazione.pdf`; log da `08_log_settimanale/` |
| ven 04/12, 23:59 | E/R definitivo + log · **mini-E/R in classe** | `04_2026-12-04_ER_definitivo_e_SQL/ReWear_ER_definitivo.pdf` (+ `.png`, `.drawio`), `ReWear_ER_definitivo_e_schema_logico.pdf`, `rewear.sql`; allenamento: `mini_ER_di_prova/MiniER_esercizio.pdf` (soluzione a parte: `MiniER_soluzione.pdf`, `.drawio`, `.png`) |
| mer 09/12, 23:59 | Prima versione dell'app online su GitHub | cartella `05_2026-12-09_PWA/rewear/` (sorgenti + README + docs) · istruzioni: `05_2026-12-09_PWA/Istruzioni_pubblicazione_GitHub.pdf` |
| **gio 10/12, ore 8:00** | **Prodotto finale**: link app, link GitHub, video, PDF | `06_2026-12-10_consegna_finale/ReWear_Documento_finale.pdf`, `ReWear_Copione_video.pdf` (registra tu), `Riepilogo_link_da_consegnare.md` |
| gio 10 – ven 11/12 | Presentazione in classe (~5 min) e domande | `07_2026-12-10_11_presentazione/ReWear_Presentazione_orale.pdf` |
| ogni venerdì | Log settimanale | `08_log_settimanale/Modello_log_del_venerdi.md` |

## Cosa c'è nelle altre cartelle
- `05_2026-12-09_PWA/rewear/` → **tutto il sito da caricare su GitHub** (11 pagine HTML, `css/`, `js/`, `data/` con un JSON per tabella, `img/`, `icons/`, `manifest.webmanifest`, `sw.js`, `README.md`, `docs/`).
- `_strumenti/` → **non va consegnato**: script che ho usato per generare dati, immagini, E/R, SQL, schermate e PDF. Se cambi qualcosa in `seed.js` o `modello.js` puoi rigenerare tutto (servono Node.js ed Edge).

## Verifiche eseguite
Percorso completo provato con i due utenti di prova (annuncio con foto → preferito → offerta → accettazione → pagamento simulato → spedito → consegnato → recensione), rifiuto di un'offerta, filtri, salvataggio dopo il ricaricamento, apertura offline, layout su telefono 375 px, integrità dei dati (PK, FK, UNIQUE, CHECK, totali). **Non verificati qui**: l'esecuzione di `rewear.sql` su MySQL (non installato su questo PC), l'apertura dei `.drawio` su diagrams.net e la pubblicazione su GitHub (manca l'accesso: vedi istruzioni).

## Aprire l'app e lavorare con Visual Studio Code
Per vederla subito: **doppio clic** su `05_2026-12-09_PWA/rewear/index.html`.
Apri **questa cartella** in VS Code (File › Apri cartella). VS Code ti propone l'estensione **Live Server**: installala, poi tasto destro su `05_2026-12-09_PWA/rewear/index.html` › **Open with Live Server**. In alternativa: Terminale › Esegui attività… › **Avvia ReWear (server locale)** e apri http://localhost:8765.
Se modifichi i file dell'app, esegui l'attività **Aggiorna service worker** prima di pubblicare, così i telefoni scaricano la versione nuova.

## Mettere foto vere
Apri `_strumenti/prepara_foto.html` (doppio clic, oppure in VS Code: Terminale › Esegui attività… › **Prepara le foto degli articoli**).
1. Premi **Scegli la cartella img/articoli** e seleziona `05_2026-12-09_PWA/rewear/img/articoli`.
2. Trascina la tua foto sul riquadro dell'articolo (Foto 1 = copertina), spostala e usa lo zoom.
3. Premi **Salva**: la foto viene ritagliata in verticale (600×750), resa leggera e salvata con il nome giusto (es. `a1_1.jpg`).
4. Riapri ReWear e premi **Ctrl + Shift + R**. Prima di pubblicare online esegui anche l'attività **Aggiorna service worker**.
Usa foto tue o con licenza libera (unsplash.com, pexels.com) e, in questo caso, scrivi la fonte nel README.
