# ReWear – cartella pronta per la consegna

Progetto individuale «Progettare un database» · Classe 5G · prof.ssa Buccino · Tema D – Vendita dell'usato.
Le cartelle sono in ordine di scadenza (Classroom, ore 23:59 salvo dove indicato). Carica su Classroom **i file della cartella** di quella scadenza.

| Cartella | Scadenza | Cosa caricare |
|---|---|---|
| `1_ven-20-11_Descrizione_tema` | ven 20/11 (in ritardo: consegnala comunque) | il PDF |
| `2_mer-25-11_Entita_e_attributi` | mer 25/11 | il PDF |
| `3_ven-27-11_ER_versione_1` | ven 27/11 | PDF dell'E/R, PNG, PDF della spiegazione (il `.drawio` è il file modificabile) + log del venerdì |
| `4_ven-04-12_ER_definitivo_e_SQL` | ven 04/12 | PDF dell'E/R, PNG, PDF «E/R definitivo e schema logico», `rewear.sql`, il file buildER `ReWear_ER_definitivo.erschema` + log del venerdì. **In classe: mini-E/R** |
| `5_mer-09-12_App_online_su_GitHub` | mer 09/12 | i due link del file `LINK_da_consegnare.txt` |
| `6_gio-10-12_ore8_Prodotto_finale` | **gio 10/12 entro le 8:00** | `ReWear_Documento_finale.pdf`, link app, link GitHub, **link del video** (da registrare: segui `ReWear_Copione_video.pdf`) |
| `7_gio-ven-10-11-12_Presentazione` | gio 10 – ven 11/12 | niente da caricare: è la scaletta per presentare in classe (circa 5 minuti) |
| `Log_del_venerdi` | ogni venerdì | modello e spunti: scrivi il log con parole tue |

## Controllo dei requisiti della traccia
- **Almeno 10 entità** → 16 (UTENTE, VENDITORE, ACQUIRENTE, ARTICOLO, FOTO_ARTICOLO, CATEGORIA, TAGLIA, MARCA, COLORE, OFFERTA, ORDINE, PAGAMENTO, SPEDIZIONE, RECENSIONE, CONVERSAZIONE, MESSAGGIO).
- **Almeno 2 relazioni N:M** → 4 (PREFERITO, HA_COLORE, SEGUE, PARTECIPA).
- **1 generalizzazione** → UTENTE → VENDITORE, ACQUIRENTE (totale e sovrapposta).
- **1 entità debole** → FOTO_ARTICOLO (relazione identificante HA_FOTO).
- **Contenuti del tema D** → utenti venditori/acquirenti, articoli con foto, categorie e taglie, offerte, ordini, pagamenti, spedizioni, recensioni, preferiti.
- **App PWA con almeno 3 pagine** → 11 pagine, installabile, funziona offline: https://h3do.github.io/rewear/
- **App pubblicata su GitHub con codice, diagramma E/R e README** → https://github.com/h3do/rewear (cartella `docs` con E/R, buildER, drawio e SQL).
- **Video tutorial 3–5 minuti** → **da registrare tu** con il copione.
- **Documento PDF** con spiegazione, E/R, entità e attributi, relazioni e cardinalità, schermate dell'app → `ReWear_Documento_finale.pdf`.

## Come modificare ogni file
- **Schema E/R in buildER** (`ReWear_ER_definitivo.erschema`): apri https://signortynam.github.io/buildER/ → il tuo progetto → **File › Importa schema .erschema**. Puoi spostare, rinominare e cambiare le cardinalità; poi **File › Esporta schema corrente .erschema**. Il file `.ers` contiene lo stesso schema scritto come testo: puoi incollarlo nel pannello **Code** di buildER.
- **Schema E/R in draw.io** (`.drawio`): apri https://app.diagrams.net → File › Apri da › Dispositivo.
- **Documenti (PDF)**: nella cartella `MODIFICABILI_Word` c'è un `.docx` per ogni documento. Aprilo con Word, modifica e poi **File › Salva con nome › PDF**. (I PDF originali hanno un'impaginazione più curata; in Word alcune parti possono apparire impaginate in modo leggermente diverso.)
- **Database** (`rewear.sql`): è un file di testo, si apre con Blocco note o Visual Studio Code.
- **App**: i file sono in `05_2026-12-09_PWA/rewear` (HTML, `css/style.css`, `js/`). Dopo una modifica esegui `node _strumenti/crea_sw.js` e ricarica i file su GitHub.

## Rigenerare tutto in automatico (se cambi il modello)
Dalla cartella `ReWear_progetto`, in ordine:
1. `node _strumenti/documenti.js` (testi dei documenti) e `bash _strumenti/stampa_pdf.sh` (PDF);
2. `node _strumenti/genera_erschema.js` e `node _strumenti/genera_ers.js` (schema per buildER da `modello.js`);
3. `powershell -ExecutionPolicy Bypass -File _strumenti\prepara_consegna.ps1` (rifà questa cartella e i file Word).
