# Log settimanale – ReWear
*Da consegnare ogni venerdì su Classroom (vale 0,5 punti). Breve: 4–6 righe. Scrivilo con parole tue.*

---

## Modello da copiare
**Settimana:** dal __/__ al __/__  
**Cosa ho fatto:**
- …
**Cosa ho imparato / deciso:**
- …
**Problemi incontrati e come li ho risolti:**
- …
**Cosa farò la prossima settimana:**
- …
**Ore dedicate:** circa __

---

## Spunti per i tuoi log (da riscrivere con parole tue)

### Venerdì 27/11
- Ho scelto il tema D (vendita dell'usato) e scritto la descrizione e le entità candidate.
- Ho completato le tabelle di entità e attributi con tipi, chiavi e vincoli.
- Ho disegnato l'E/R versione 1 (14 entità) con la generalizzazione UTENTE → VENDITORE/ACQUIRENTE e l'entità debole FOTO.
- Decisione: OFFERTA è un'entità e non una relazione, perché lo stesso acquirente può fare più offerte.
- Prossima settimana: E/R definitivo, schema logico e SQL.

### Venerdì 04/12
- Ho completato l'E/R definitivo (16 entità) aggiungendo la chat (CONVERSAZIONE, MESSAGGIO).
- Ho tradotto l'E/R nello schema logico (tabelle ponte per le N:M, FK UNIQUE per le 1:1) e scritto lo script SQL con i dati di prova.
- Mi sono allenato sul mini-E/R del mercatino dei libri.
- Ho iniziato la PWA: catalogo con filtri e scheda articolo.
- Prossima settimana: pubblicazione su GitHub Pages, video e documento finale.

### (Lunedì 07/12 – opzionale, l'8/12 è festivo)
- App completata: vendi, offerte, pagamento simulato, spedizione, recensioni; provata offline e su telefono.

### Venerdì 04/12 – aggiunta (nuova grafica)
- Ho dato all'app il nome e il logo **ReWear** e una grafica da marketplace: menu delle categorie a tendina su 3 livelli, home con immagine di apertura, schede con il numero di preferiti, pagina Iscriviti | Accedi.
- Il catalogo ora ha 7 reparti con gruppi e sottocategorie: nel database sono tutte righe di CATEGORIA collegate dalla relazione ricorsiva SOTTOCATEGORIA (l'E/R non è cambiato).
- L'iscrizione crea una riga in UTENTE e una in ACQUIRENTE; quando un acquirente pubblica il primo annuncio diventa anche VENDITORE (generalizzazione sovrapposta).
