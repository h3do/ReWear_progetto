// Genera i documenti HTML (poi stampati in PDF) di tutte le scadenze, a partire da modello.js e seed.js.
const fs = require('fs'), path = require('path');
const { ENTITA, RELAZIONI, LOGICO, V1_ESCLUSE, V1_REL_ESCLUSE } = require('./modello.js');
const { tabelle: T } = require('./seed.js');
const OUT = path.join(__dirname, 'doc_html'); fs.mkdirSync(OUT, { recursive: true });
const R = '../..'; // radice del progetto vista da _strumenti/doc_html
const SCH = '../schermate';
const ER_V1 = `${R}/03_2026-11-27_ER_v1/ReWear_ER_v1.png`, ER_DEF = `${R}/04_2026-12-04_ER_definitivo_e_SQL/ReWear_ER_definitivo.png`;
const MINI = `${R}/04_2026-12-04_ER_definitivo_e_SQL/mini_ER_di_prova/MiniER_soluzione_diagramma.png`;
const LINK_APP = 'https://h3do.github.io/rewear/', LINK_REPO = 'https://github.com/h3do/rewear';
const INTEST = 'Hedijan Valishta · Classe 5G · Informatica · prof. Buccino · a.s. 2026/2027';

const CSS = `
@page{size:A4;margin:16mm 15mm 16mm}
*{box-sizing:border-box}
body{font-family:'Segoe UI',Arial,sans-serif;color:#1D1D24;font-size:10.5pt;line-height:1.45;margin:0}
h1{font-size:22pt;color:#5B21B6;letter-spacing:2px;text-transform:uppercase;margin:0 0 4px}
h2{font-size:13pt;color:#5B21B6;letter-spacing:1.3px;text-transform:uppercase;margin:20px 0 8px;border-bottom:2px solid #8B5CF6;padding-bottom:3px;break-after:avoid}
h3{font-size:11pt;color:#5B21B6;letter-spacing:1px;text-transform:uppercase;margin:14px 0 6px;break-after:avoid}
p{margin:0 0 8px}
.sub{color:#6B6A75;margin-bottom:14px}
.testata{display:flex;align-items:center;gap:12px;border-bottom:3px solid #5B21B6;padding-bottom:10px;margin-bottom:16px}
.testata svg{width:46px;height:46px}
.testata .m{font-weight:800;letter-spacing:4px;color:#5B21B6;font-size:18pt}
.testata .i{margin-left:auto;text-align:right;font-size:9pt;color:#6B6A75}
table{width:100%;border-collapse:collapse;margin:6px 0 12px;font-size:9.3pt;break-inside:auto}
th{background:#5B21B6;color:#F5F4F8;text-align:left;padding:5px 7px;font-weight:600;letter-spacing:.5px}
td{padding:4px 7px;border-bottom:1px solid #E6E5EB;vertical-align:top}
tr{break-inside:avoid}
tr:nth-child(even) td{background:#FAF9FC}
.ent{break-inside:avoid;margin-bottom:10px}
.ent h3{margin:10px 0 2px}
.ent .d{font-size:9.3pt;color:#6B6A75;margin-bottom:3px}
.box{background:#F5F4F8;border-left:4px solid #8B5CF6;padding:8px 12px;margin:10px 0;border-radius:0 8px 8px 0;break-inside:avoid}
.box.v{border-color:#5B21B6;background:#F2ECFD}
.pk{font-weight:700;text-decoration:underline}
.fk{font-style:italic}
.tag{display:inline-block;background:#F2ECFD;color:#5B21B6;border-radius:6px;padding:1px 7px;font-size:8.5pt;font-weight:700}
img.er{width:100%;border:1px solid #E6E5EB;border-radius:6px}
@page er{size:A4 landscape;margin:7mm}
.erpag{page:er;break-before:page;break-after:page;text-align:center}
.erpag img{width:100%;height:183mm;object-fit:contain;display:block}
.erpag .cap{text-align:left}
.shot{break-inside:avoid;margin:10px 0 14px}
.shot img{width:100%;border:1px solid #E6E5EB;border-radius:6px}
.due{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.tre{display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px}
.cap{font-size:9pt;color:#6B6A75;margin-top:3px}
code,pre{font-family:Consolas,monospace;font-size:8.8pt}
pre{background:#1D1D24;color:#F5F4F8;padding:10px 12px;border-radius:8px;white-space:pre-wrap;break-inside:avoid}
.pag{break-before:page}
.cop{height:250mm;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;background:#5B21B6;color:#F5F4F8;border-radius:14px;margin-bottom:0}
.cop h1{color:#F5F4F8;font-size:40pt;letter-spacing:10px}
.cop .s{font-size:13pt;color:#E9DDFB;margin:6px 0 30px}
.cop .d{font-size:11pt;color:#E9DDFB}
ol li,ul li{margin-bottom:3px}
.t{white-space:nowrap;font-weight:700;color:#8B5CF6}
.firma{margin-top:30px;color:#6B6A75;font-size:9pt}
`;
const LOGO_SRC = `${R}/05_2026-12-09_PWA/rewear/img/brand/rewear-logo.webp`;
const LOGO = `<img src="${LOGO_SRC}" alt="ReWear" style="height:50px">`;
const pagina = (titolo, sottotitolo, corpo, cop = '') => `<!doctype html><html lang="it"><head><meta charset="utf-8"><title>${titolo}</title><style>${CSS}</style></head><body>
${cop}<div class="testata">${LOGO}<span class="i">${INTEST}<br>Progetto ReWear – Tema D: vendita dell'usato</span></div>
<h1>${titolo}</h1><div class="sub">${sottotitolo}</div>${corpo}</body></html>`;
const scrivi = (nome, html) => fs.writeFileSync(path.join(OUT, nome + '.html'), html);

/* ---------- blocchi riusabili ---------- */
const chiaveTxt = k => k === 'PK' ? '<span class="tag">PK</span>' : k === 'PK parziale' ? '<span class="tag">PK parziale</span>' : k === 'derivato' ? '<span class="tag" style="background:#FFF2D2;color:#8A5A00">derivato</span>' : '';
const tabEntita = (escl = []) => ENTITA.filter(e => !escl.includes(e.nome)).map(e => `<div class="ent"><h3>${e.nome}</h3><div class="d">${e.desc}</div>
<table><tr><th style="width:22%">Attributo</th><th style="width:16%">Tipo</th><th style="width:13%">Chiave</th><th style="width:12%">Obbligatorio</th><th>Vincoli / note</th></tr>
${e.attr.map(a => `<tr><td>${a[2] === 'PK' || a[2] === 'PK parziale' ? `<span class="pk">${a[0]}</span>` : a[0]}</td><td>${a[1]}</td><td>${chiaveTxt(a[2])}</td><td>${a[2] === 'derivato' ? 'calcolato' : a[3] ? 'sì' : 'no (0,1)'}</td><td>${a[4]}</td></tr>`).join('')}</table></div>`).join('');
const tabRelazioni = (escl = [], conLettura = true) => `<table><tr><th>Relazione</th><th>Come è scritta nello schema</th><th>Tipo</th><th>Attributi</th>${conLettura ? '<th style="width:42%">Come si legge (nei due sensi)</th>' : ''}</tr>
${RELAZIONI.filter(r => !escl.includes(r[0])).map(r => `<tr><td><b>${r[0]}</b></td><td>${r[1]} <b>${r[2]}</b> — ${r[0]} — <b>${r[4]}</b> ${r[3]}</td><td>${r[5]}</td><td>${r[6] || '—'}</td>${conLettura ? `<td>• ${r[7]}<br>• ${r[8]}</td>` : ''}</tr>`).join('')}</table>`;
const schemaLogico = () => `<table><tr><th style="width:20%">Tabella</th><th>Colonne (<span class="pk">PK</span>, <span class="fk">FK*</span>)</th><th style="width:34%">Note</th></tr>
${LOGICO.map(([t, c, n]) => `<tr><td><b>${t}</b></td><td>${c.split(', ').map(x => { const pk = /^_.*_$/.test(x); x = x.replace(/_/g, ''); const fk = x.endsWith('*'); return `<span class="${pk ? 'pk' : ''} ${fk ? 'fk' : ''}">${x}</span>`; }).join(', ')}</td><td>${n}</td></tr>`).join('')}</table>`;
const legendaCard = `<div class="box v"><b>Come leggere una cardinalità (min,max)</b> (convenzione usata in classe). La cardinalità scritta <b>vicino a un'entità</b> dice <i>quante istanze di quell'entità</i> sono associate a <b>una</b> istanza dell'entità che sta dall'altra parte del rombo. <br>Esempio: <b>VENDITORE (1,1) — PUBBLICA — (0,N) ARTICOLO</b>. Vicino a VENDITORE c'è (1,1) → <i>ogni articolo è pubblicato da uno e un solo venditore</i>; vicino ad ARTICOLO c'è (0,N) → <i>un venditore ha da 0 a N articoli</i> (0 perché può eliminare tutti i suoi annunci). I due massimi (1 e N) danno una relazione <b>1:N</b>. Minimo 0 = facoltativo, minimo 1 = obbligatorio.</div>`;
const erPagina = (src, cap) => `<div class="erpag"><img src="${src}"><div class="cap">${cap}</div></div>`;
const scelte = `<ul>
<li><b>Generalizzazione UTENTE → VENDITORE, ACQUIRENTE (totale, sovrapposta).</b> Totale: ogni utente è almeno uno dei due. Sovrapposta: la stessa persona può comprare e vendere (nei dati di prova giulia.m è entrambe). Gli attributi comuni stanno nel padre, quelli specifici nelle figlie (Bio nel venditore, IndirizzoSpedizione nell'acquirente); le figlie non ripetono gli attributi ereditati da UTENTE.</li>
<li><b>Entità debole FOTO_ARTICOLO.</b> «Foto numero 2» non identifica nulla da sola: serve sapere di quale articolo. La chiave è IdArticolo (presa da ARTICOLO tramite la relazione identificante HA_FOTO) + NumFoto (chiave parziale). Se si cancella l'articolo, spariscono anche le sue foto.</li>
<li><b>N:M scelte: PREFERITO, HA_COLORE, SEGUE, PARTECIPA.</b> Per la seconda N:M ho preferito HA_COLORE ad Articolo–Categoria e Articolo–Taglia perché nel mio catalogo, come nei marketplace reali, un articolo usato è un pezzo unico: sta in <i>una</i> categoria (APPARTIENE è N:1) e ha <i>una</i> taglia (HA_TAGLIA è N:1). I colori invece sono davvero più di uno (una giacca blu e bianca), quindi la N:M è naturale.</li>
<li><b>OFFERTA è un'entità e non una relazione</b> tra ACQUIRENTE e ARTICOLO: lo stesso acquirente può fare più offerte sullo stesso articolo (dopo un rifiuto ne fa una nuova), ognuna con stato e data propri. Una relazione permetterebbe una sola coppia acquirente-articolo.</li>
<li><b>INCLUDE è 1:1</b>: un articolo usato si vende una volta sola, quindi è incluso al massimo in un ordine (0,1); nell'app si compra un articolo alla volta, quindi ogni ordine include esattamente un articolo (1,1). Nel logico la chiave esterna va nel lato obbligatorio: <b>ORDINE.IdArticolo NOT NULL UNIQUE</b> (così non servono valori NULL in ARTICOLO).</li>
<li><b>PrezzoVendita in ORDINE</b>: il prezzo pagato non è sempre quello di listino, perché se il venditore accetta un'offerta si paga l'importo dell'offerta. PrezzoVendita «fotografa» il prezzo effettivo al momento dell'acquisto; la protezione (0,70 € + 5%) e il Totale si calcolano da lì. Un trigger controlla che sia uguale all'offerta accettata oppure al listino.</li>
<li><b>PUBBLICA è (0,N) dal lato ARTICOLO</b>: un utente diventa venditore pubblicando il primo annuncio, ma poi può eliminarlo; non è giusto obbligarlo ad avere sempre almeno un articolo.</li>
<li><b>PAGAMENTO e SPEDIZIONE nascono insieme all'ordine</b> (al momento del pagamento si scelgono metodo, modalità di spedizione e corriere): per questo ORDINE partecipa con (1,1) a PAGATO_CON e SPEDITO_CON. La RECENSIONE invece è facoltativa (0,1).</li>
<li><b>RECENSIONE è legata all'ORDINE</b> e non direttamente al venditore: così si può recensire solo chi ha comprato davvero, una volta per ordine (cardinalità (0,1)).</li>
<li><b>Nessun dato ridondante</b>: la valutazione media e il numero di vendite di un venditore sono <b>attributi derivati</b>: non li salvo, li calcola la vista <b>STATISTICHE_VENDITORE</b> (AVG dei voti delle recensioni, COUNT degli ordini). Anche l'importo del PAGAMENTO non è ripetuto, perché coincide con il Totale dell'ORDINE. Salvarli due volte creerebbe dati che possono diventare incoerenti. PrezzoVendita, CostoProtezione e Totale restano in ORDINE perché fotografano gli importi al momento dell'acquisto (il prezzo dell'articolo può cambiare dopo).</li>
<li><b>Regole controllate dal DBMS con i trigger</b>: niente offerte né acquisti sui propri articoli; offerta minore del prezzo e solo su articoli disponibili; una sola offerta accettata (l'articolo diventa «riservato», poi «venduto» con l'ordine); stati dell'ordine solo in avanti (pagato → spedito → consegnato → completato); recensione solo dopo la consegna; massimo 2 partecipanti per conversazione. Il mittente di un messaggio deve partecipare alla conversazione: lo garantisce una <b>chiave esterna composta</b> (IdConversazione, IdMittente) → PARTECIPA.</li>
<li><b>Relazioni ricorsive</b>: SEGUE (un utente segue altri utenti) e SOTTOCATEGORIA (Uomo › Abbigliamento › Jeans), con i <i>ruoli</i> indicati sui due rami.</li></ul>`;


/* ===== mini E/R: esercizio e soluzione ===== */
scrivi('04_minier_esercizio', pagina('Mini-E/R di prova – esercizio', 'Allenamento per il mini-E/R in classe del 04/12 · tempo consigliato: 20 minuti, senza guardare la soluzione', `
<h2>Testo</h2>
<p>La scuola organizza un <b>mercatino dei libri usati</b>. Progetta lo schema E/R.</p>
<ul><li>Di ogni <b>libro</b> si conoscono ISBN, titolo, autore ed editore. Un libro è <b>scolastico</b> (con il numero del volume) oppure di <b>narrativa</b> (con il genere): mai entrambi.</li>
<li>Della stessa edizione possono esserci più <b>copie</b> in vendita; ogni copia si distingue solo dal suo numero progressivo per quel libro (copia 1, copia 2…). Di una copia interessano condizioni e prezzo.</li>
<li>Ogni copia è messa in vendita da uno <b>studente</b> (matricola, nome, cognome, classe) e può essere acquistata da un altro studente: in quel caso si registra la data di acquisto.</li>
<li>Un libro scolastico è adottato in una o più <b>materie</b> (codice, nome); per ogni adozione si indica l'anno di corso.</li></ul>
<h2>Cosa devi trovare</h2>
<ol><li>almeno 5 entità con i loro attributi e le chiavi;</li><li>una <b>generalizzazione</b> e la sua copertura;</li><li>un'<b>entità debole</b>;</li><li>una relazione <b>N:M</b> con un attributo;</li><li>tutte le cardinalità (min,max).</li></ol>
<div class="box">Suggerimento: rileggi il testo cercando i nomi (entità/attributi) e i verbi (relazioni). Per l'entità debole chiediti: «questa cosa si identifica da sola?».</div>
<h2>Spazio per il disegno</h2><div style="height:110mm;border:2px dashed #E6E5EB;border-radius:10px"></div>`));
scrivi('04_minier_soluzione', pagina('Mini-E/R di prova – soluzione', 'Da guardare solo dopo aver fatto l\'esercizio · file modificabile: MiniER_soluzione.drawio', `
<img class="er" src="${MINI}">
<h2>Spiegazione</h2>
<ul><li><b>Generalizzazione LIBRO → SCOLASTICO, NARRATIVA (t,e)</b>: totale (ogni libro è di uno dei due tipi) ed esclusiva (mai entrambi).</li>
<li><b>COPIA è debole</b>: «copia n. 2» non basta, serve l'ISBN del libro. Chiave = ISBN + NumCopia, relazione identificante HA_COPIA: LIBRO (0,N) – COPIA (1,1).</li>
<li><b>VENDE</b>: STUDENTE (0,N) – COPIA (1,1): ogni copia ha un solo venditore. <b>ACQUISTA</b>: STUDENTE (0,N) – COPIA (0,1) con attributo DataAcquisto: una copia può non essere ancora venduta.</li>
<li><b>ADOTTATO è la N:M</b>: SCOLASTICO (1,N) – MATERIA (0,N) con attributo AnnoCorso. Collega la <i>figlia</i> SCOLASTICO perché solo i libri scolastici si adottano.</li></ul>
<h2>Schema logico</h2>
<table><tr><th>Tabella</th><th>Colonne</th></tr>
<tr><td>LIBRO</td><td><span class="pk">ISBN</span>, Titolo, Autore, Editore</td></tr>
<tr><td>SCOLASTICO</td><td><span class="pk fk">ISBN*</span>, Volume</td></tr><tr><td>NARRATIVA</td><td><span class="pk fk">ISBN*</span>, Genere</td></tr>
<tr><td>COPIA</td><td><span class="pk fk">ISBN*</span>, <span class="pk">NumCopia</span>, Condizioni, Prezzo, <span class="fk">MatricolaVenditore*</span>, <span class="fk">MatricolaAcquirente*</span> (NULL), DataAcquisto (NULL)</td></tr>
<tr><td>STUDENTE</td><td><span class="pk">Matricola</span>, Nome, Cognome, Classe</td></tr><tr><td>MATERIA</td><td><span class="pk">IdMateria</span>, Nome</td></tr>
<tr><td>ADOZIONE</td><td><span class="pk fk">ISBN*</span>, <span class="pk fk">IdMateria*</span>, AnnoCorso</td></tr></table>
<div class="box v"><b>Errori tipici da evitare:</b> dare a COPIA una chiave propria (non sarebbe più debole); mettere DataAcquisto nell'entità STUDENTE; scrivere (1,1) invece di (0,1) sul lato COPIA di ACQUISTA.</div>`));

/* ===== 05 – 09/12: istruzioni pubblicazione ===== */
scrivi('05_pubblicazione', pagina('Pubblicazione su GitHub Pages', 'Consegna del 09/12 · come mettere online la PWA e ottenere i due link', `
<div class="box">Ti servono: un account GitHub (gratuito) e la cartella <code>rewear</code> di questo progetto. Il link finale sarà <b>pubblico</b>: chiunque lo abbia può aprire l'app (contiene solo dati inventati). Per usare GitHub Pages gratis, anche il repository deve essere <b>pubblico</b>.</div>
<h2>Metodo semplice (dal sito, senza installare nulla)</h2>
<ol><li>Accedi a <b>github.com</b> → in alto a destra <b>+</b> › <b>New repository</b>. Nome: <code>rewear</code>, visibilità <b>Public</b>, NON aggiungere README (c'è già). Premi <b>Create repository</b>.</li>
<li>Nella pagina del repository vuoto clicca <b>uploading an existing file</b>. Apri la cartella <code>05_2026-12-09_PWA/rewear</code>, seleziona <b>tutto il contenuto</b> (file e cartelle css, data, icons, img, js) e trascinalo nella pagina. Scrivi un messaggio (es. «Prima versione ReWear») e premi <b>Commit changes</b>.</li>
<li>Vai su <b>Settings</b> › <b>Pages</b>. In «Build and deployment» scegli <b>Deploy from a branch</b>, branch <b>main</b>, cartella <b>/ (root)</b>, poi <b>Save</b>.</li>
<li>Aspetta 1–2 minuti e ricarica la pagina Settings › Pages: comparirà «Your site is live at <b>https://h3do.github.io/rewear/</b>».</li>
<li>Controlla: apri il link in una finestra in incognito (senza essere collegato a GitHub), poi dal telefono. In Chrome/Edge comparirà l'icona per <b>installare</b> l'app; su iPhone usa Condividi › «Aggiungi alla schermata Home».</li></ol>
<h2>Metodo con git (da terminale)</h2>
<pre>cd percorso/del/progetto/05_2026-12-09_PWA/rewear
git init
git add .
git commit -m "Prima versione ReWear"
git branch -M main
git remote add origin https://github.com/h3do/rewear.git
git push -u origin main</pre>
<p>Poi attiva Pages come al punto 3.</p>
<h2>I due link da consegnare</h2>
<table><tr><th>Cosa</th><th>Link</th></tr><tr><td>App (PWA)</td><td>${LINK_APP}</td></tr><tr><td>Repository (codice, E/R, README)</td><td>${LINK_REPO}</td></tr></table>
<div class="box v"><b>Se modifichi l'app dopo la pubblicazione</b>: ricarica i file modificati su GitHub e, se hai cambiato file dell'app, rigenera <code>sw.js</code> (comando <code>node _strumenti/crea_sw.js</code>) così i telefoni scaricano la versione nuova. Se un telefono mostra ancora la vecchia versione, chiudi e riapri l'app due volte.</div>`));

console.log('documenti generati in', OUT, fs.readdirSync(OUT).length);

/* documenti della consegna (descrizione, entità, E/R, modello logico, documento finale) */
require('./documenti_consegna.js');

/* documenti solo locali (non pubblicati su GitHub), se presenti */
const LOCALI = path.join(__dirname, 'documenti_personali.js');
if (fs.existsSync(LOCALI)) eval(fs.readFileSync(LOCALI, 'utf8'));
