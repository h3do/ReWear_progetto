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


const REVISIONE = `<h2>Revisione del 15/12: correzioni allo schema</h2>
<table><tr><th style="width:28%">Cosa</th><th>Prima</th><th>Dopo e perché</th></tr>
<tr><td>Convenzione delle cardinalità</td><td>cardinalità di partecipazione scritta vicino all'entità che partecipa</td><td>convenzione usata in classe: vicino a un'entità quante istanze di <i>quell'</i>entità sono legate a una istanza dell'altra (es. VENDITORE (1,1) — PUBBLICA — (0,N) ARTICOLO). Tutte le 19 associazioni sono state riscritte e ricontrollate una per una.</td></tr>
<tr><td>INCLUDE (ORDINE–ARTICOLO)</td><td>1:N (un ordine con più articoli)</td><td><b>1:1</b>: nell'app ogni ordine contiene un solo articolo; un articolo è in al massimo un ordine. Nel logico la chiave esterna sta nel lato obbligatorio: <b>ORDINE.IdArticolo NOT NULL UNIQUE</b> (prima era IdOrdine in ARTICOLO, che restava NULL per tutti gli articoli non venduti).</td></tr>
<tr><td>ORDINE: PrezzoVendita</td><td>mancava: con un'offerta accettata il totale non si spiegava</td><td><b>aggiunto</b>: prezzo effettivo (listino o offerta accettata). Totale = PrezzoVendita + CostoProtezione + costo spedizione.</td></tr>
<tr><td>PUBBLICA, lato ARTICOLO</td><td>(1,N)</td><td><b>(0,N)</b>: un venditore può eliminare i suoi annunci e restare con 0 articoli.</td></tr>
<tr><td>Stati</td><td>ordine anche «annullato», mai usato</td><td>ordine: pagato → spedito → consegnato → completato (dopo la recensione); articolo: disponibile → riservato (offerta accettata) → venduto.</td></tr>
<tr><td>Vincoli</td><td>scritti solo a parole («li garantisce l'app»)</td><td><b>10 trigger</b>, CHECK, una vista per gli attributi derivati e una FK composta per il mittente dei messaggi; provati davvero su MariaDB 10.4 con <code>test_vincoli.sql</code> (15 inserimenti sbagliati, tutti rifiutati).</td></tr>
<tr><td>SPEDITO_CON</td><td>spedizione facoltativa per l'ordine</td><td><b>obbligatoria</b>: la spedizione viene creata insieme all'ordine (modalità e corriere si scelgono al pagamento).</td></tr>
<tr><td>CONTIENE (CONVERSAZIONE–MESSAGGIO)</td><td>almeno un messaggio</td><td><b>da 0 a N</b>: la chat si apre con «Chiedi al venditore» anche prima di scrivere.</td></tr>
<tr><td>VENDITORE: NumeroVendite, ValutazioneMedia</td><td>attributo memorizzato e attributo derivato</td><td><b>tolti</b>: sono informazioni ridondanti, si calcolano con una query (COUNT e AVG).</td></tr>
<tr><td>PAGAMENTO: Importo</td><td>ripeteva il Totale dell'ordine</td><td><b>tolto</b> (dato duplicato): l'importo pagato è ORDINE.Totale.</td></tr>
<tr><td>Grafica</td><td>sfondo grigio, linee concentrate intorno ad ARTICOLO</td><td>sfondo bianco, testo e linee nere, rettangoli e rombi di dimensioni uniformi, solo linee orizzontali e verticali, nessun incrocio tra le linee delle associazioni, cardinalità grandi vicino alle entità, legenda con nome e classe; PDF orizzontale vettoriale.</td></tr></table>`;

/* ===== 01 – 20/11: descrizione del tema ed entità candidate ===== */
scrivi('01_descrizione', pagina('Descrizione del tema', 'Consegna del 20/11 · tema scelto: <b>D – Vendita dell\'usato</b> (tipo marketplace di abbigliamento)', `
<h2>L'idea</h2>
<p><b>ReWear</b> è un marketplace dove le persone vendono e comprano vestiti e accessori usati: dare una seconda vita a un capo invece di buttarlo (lo slogan è «Compra · Vendi · Ricicla la moda»). Chi vende pubblica un annuncio con alcune foto, sceglie categoria, taglia, marca, colori e condizioni e indica un prezzo. Chi compra cerca nel catalogo con i filtri, salva gli articoli nei preferiti, scrive al venditore, propone un prezzo più basso (offerta) oppure compra subito.</p>
<p>Quando un articolo viene comprato nasce un <b>ordine</b>, con un <b>pagamento</b> (nell'app è simulato), una <b>spedizione</b> tracciata (punto di ritiro o domicilio) e, dopo la consegna, una <b>recensione</b> del venditore. Chi compra paga anche una piccola <i>protezione acquisti</i>. Gli utenti possono seguirsi a vicenda e chattare.</p>
<h2>Cosa deve gestire il database</h2>
<ul><li>gli <b>utenti</b>, che possono essere venditori, acquirenti o entrambi;</li>
<li>gli <b>articoli</b> con le loro <b>foto</b>, la <b>categoria</b> (organizzata ad albero), la <b>taglia</b>, la <b>marca</b> e i <b>colori</b>;</li>
<li>i <b>preferiti</b> e i <b>follower</b>;</li><li>le <b>offerte</b> e il loro stato (in attesa, accettata, rifiutata);</li>
<li>gli <b>ordini</b> con <b>pagamento</b>, <b>spedizione</b> e <b>recensione</b>;</li><li>le <b>conversazioni</b> e i <b>messaggi</b>.</li></ul>
<h2>Entità candidate</h2>
<table><tr><th>Entità</th><th>Perché serve</th></tr>
${[['UTENTE', 'chi usa l\'app; dati comuni a tutti'], ['VENDITORE / ACQUIRENTE', 'i due ruoli dell\'utente (generalizzazione)'], ['ARTICOLO', 'il capo messo in vendita'], ['FOTO_ARTICOLO', 'le foto di un articolo (entità debole)'], ['CATEGORIA', 'catalogo ad albero su 3 livelli (Donna › Abbigliamento › Abiti)'], ['TAGLIA', 'filtro per taglia (S, M, 42, W32…)'], ['MARCA', 'filtro per marca'], ['COLORE', 'filtro per colore'], ['OFFERTA', 'proposta di prezzo dell\'acquirente'], ['ORDINE', 'acquisto concluso'], ['PAGAMENTO', 'come e quanto è stato pagato'], ['SPEDIZIONE', 'modalità, corriere, tracking'], ['RECENSIONE', 'voto e commento dopo la consegna'], ['CONVERSAZIONE / MESSAGGIO', 'chat tra acquirente e venditore']].map(r => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td></tr>`).join('')}</table>
<div class="box v">Requisiti della traccia già soddisfatti dalle entità candidate: <b>più di 10 entità</b>, almeno <b>2 relazioni N:M</b> (preferiti, colori, follower), <b>1 generalizzazione</b> (utente → venditore/acquirente) e <b>1 entità debole</b> (foto dell'articolo).</div>`));

/* ===== 02 – 25/11: tabelle entità e attributi ===== */
scrivi('02_entita_attributi', pagina('Entità e attributi', 'Consegna del 25/11 · per ogni attributo: tipo, chiave, obbligatorietà e vincoli', `
<div class="box v"><b>Legenda.</b> <span class="pk">sottolineato</span> = chiave primaria · <span class="tag">PK parziale</span> = chiave parziale dell'entità debole · <i>no (0,1)</i> = attributo opzionale · <span class="tag" style="background:#FFF2D2;color:#8A5A00">derivato</span> = calcolato, non memorizzato. I tipi sono quelli che userò nel database MySQL.</div>
${tabEntita()}
<h3>Attributi delle relazioni</h3>
<table><tr><th>Relazione</th><th>Attributo</th><th>Tipo</th><th>Obbligatorio</th><th>Note</th></tr>
<tr><td>SEGUE</td><td>DataInizio</td><td>DATE</td><td>sì</td><td>quando l'utente ha iniziato a seguire</td></tr>
<tr><td>PREFERITO</td><td>DataAggiunta</td><td>DATE</td><td>sì</td><td>serve per ordinare i preferiti dal più recente</td></tr></table>
<div class="box"><b>Chiavi delle figlie e dell'entità debole.</b> VENDITORE e ACQUIRENTE non hanno una chiave propria: ereditano <b>IdUtente</b> da UTENTE. FOTO_ARTICOLO è identificata da <b>IdArticolo + NumFoto</b>.</div>`));

/* ===== 03 – 27/11: E/R versione 1 ===== */
scrivi('03_er_v1', pagina('E/R – versione 1', 'Consegna del 27/11 · prima versione del diagramma (14 entità). File modificabile: ReWear_ER_v1.drawio', `
<p>Il diagramma è nella pagina seguente, in orizzontale. Notazione: rettangoli = entità, rombi = associazioni, cerchi = attributi (pieni = identificatori), doppio rettangolo = entità debole, doppio rombo = associazione identificante, freccia = generalizzazione.</p>
${erPagina(ER_V1, 'E/R versione 1 – consegnato anche come file modificabile per buildER (ER_v1_buildER.erschema)')}
<h2>Relazioni e cardinalità</h2>${legendaCard}${tabRelazioni(V1_REL_ESCLUSE)}
<h2>Scelte di progettazione</h2>${scelte.replace(/<li><b>PrezzoVendita[\s\S]*?<\/li>\n?/, '').replace(/<li><b>Regole controllate[\s\S]*?<\/li>/, '')}
<div class="box">Nella versione definitiva aggiungerò la <b>chat</b> (CONVERSAZIONE e MESSAGGIO), il <b>prezzo di vendita effettivo</b> e il <b>costo della protezione acquisti</b> nell'ordine, e rinominerò FOTO in FOTO_ARTICOLO.</div>`));

/* ===== 04 – 04/12: E/R definitivo + schema logico ===== */
scrivi('04_er_definitivo_logico', pagina('E/R definitivo e schema logico', 'Consegna del 04/12, rivista il 15/12 · 16 entità, 19 associazioni · file: ReWear_ER_definitivo.drawio, .pdf, .png, ReWear_ER_definitivo.erschema (buildER), rewear.sql, test_vincoli.sql', `
<p>Il diagramma è nella pagina seguente, in orizzontale (il PDF separato <code>ReWear_ER_definitivo.pdf</code> è vettoriale: si può ingrandire senza perdere qualità).</p>
${erPagina(ER_DEF, 'E/R definitivo – consegnato anche come file modificabile per buildER (ER_definitivo_buildER.erschema)')}
<h2>Cosa è cambiato dalla versione 1</h2>
<ul><li>Aggiunte <b>CONVERSAZIONE</b> e <b>MESSAGGIO</b> con le relazioni <b>PARTECIPA</b> (N:M, ogni chat ha esattamente <b>(2,2)</b> partecipanti), <b>CONTIENE</b> e <b>INVIA</b>: servono alla chat tra acquirente e venditore.</li>
<li>Aggiunti <b>PrezzoVendita</b> e <b>CostoProtezione</b> in ORDINE: il totale pagato si spiega come prezzo effettivo + protezione + spedizione.</li>
<li>FOTO rinominata <b>FOTO_ARTICOLO</b> per rendere chiaro che è un'entità debole che dipende da ARTICOLO.</li></ul>
${REVISIONE}
<h2>Riepilogo dei requisiti</h2>
<table><tr><th>Richiesto dalla traccia</th><th>Nel mio E/R</th></tr>
<tr><td>almeno 10 entità</td><td><b>16</b> entità (UTENTE, VENDITORE, ACQUIRENTE, ARTICOLO, FOTO_ARTICOLO, CATEGORIA, TAGLIA, MARCA, COLORE, OFFERTA, ORDINE, PAGAMENTO, SPEDIZIONE, RECENSIONE, CONVERSAZIONE, MESSAGGIO)</td></tr>
<tr><td>almeno 2 relazioni N:M</td><td><b>4</b>: PREFERITO, HA_COLORE, SEGUE, PARTECIPA</td></tr>
<tr><td>1 generalizzazione</td><td>UTENTE → VENDITORE, ACQUIRENTE <b>(t,s)</b></td></tr>
<tr><td>1 entità debole</td><td><b>FOTO_ARTICOLO</b> (relazione identificante HA_FOTO)</td></tr>
<tr><td>extra</td><td>2 associazioni ricorsive con ruoli, attributi opzionali, attributi sulle associazioni, nessun attributo ridondante</td></tr></table>
<h2>Relazioni e cardinalità (lettura nei due sensi)</h2>${legendaCard}${tabRelazioni()}
<h2>Scelte di progettazione</h2>${scelte}
<h2 class="pag">Schema logico</h2>
<p>Regole di traduzione usate: ogni entità diventa una tabella; nelle relazioni <b>1:N</b> la chiave del lato "1" va come chiave esterna nel lato "N"; nelle <b>1:1</b> la chiave esterna va nel lato con partecipazione obbligatoria (1,1) ed è <b>UNIQUE</b>; ogni <b>N:M</b> diventa una <b>tabella ponte</b> con chiave composta; la <b>generalizzazione</b> è tradotta con una tabella per il padre e una per ogni figlia (la chiave delle figlie è anche chiave esterna verso UTENTE: vanno bene per una gerarchia sovrapposta); l'<b>entità debole</b> ha come chiave la chiave dell'entità forte più la chiave parziale.</p>
${schemaLogico()}
<div class="box"><b>Vincoli che con il solo CREATE TABLE non si possono scrivere</b> e che ho realizzato con i <b>trigger</b> (in fondo a rewear.sql): offerta minore del prezzo e non sui propri articoli; una sola offerta accettata (articolo «riservato»); ordine solo su articoli acquistabili e non propri, con PrezzoVendita = offerta accettata o listino e protezione = 0,70 € + 5%; Totale = PrezzoVendita + CostoProtezione + costo spedizione (controllato quando si inserisce la spedizione); stati dell'ordine solo in avanti; recensione solo dopo la consegna; al massimo 2 partecipanti per conversazione. Il «mittente partecipante» invece è una semplice chiave esterna composta verso PARTECIPA.</div>
<h2>SQL</h2><p>Il file <b>rewear.sql</b> (provato su MariaDB 10.4, quella di XAMPP) crea il database, tutte le tabelle con chiavi primarie ed esterne, vincoli CHECK e UNIQUE, inserisce <b>gli stessi dati di esempio della demo</b> (${T.utenti.length} utenti, ${T.articoli.length} articoli, ${T.foto_articolo.length} foto, ${T.ordini.length} ordini…), crea i 10 trigger e la vista dei dati derivati. In fondo ci sono 10 interrogazioni di esempio e 11 query di controllo che devono restituire 0 righe. Esempio:</p>
<pre>-- Attributi derivati: numero di vendite e valutazione media (calcolati, non memorizzati)
CREATE VIEW STATISTICHE_VENDITORE AS
SELECT V.IdUtente, U.Username,
       COUNT(O.IdOrdine)     AS NumeroVendite,
       ROUND(AVG(R.Voto), 1) AS ValutazioneMedia
FROM VENDITORE V
JOIN UTENTE U          ON U.IdUtente = V.IdUtente
LEFT JOIN ARTICOLO A   ON A.IdVenditore = V.IdUtente
LEFT JOIN ORDINE O     ON O.IdArticolo = A.IdArticolo
LEFT JOIN RECENSIONE R ON R.IdOrdine = O.IdOrdine
GROUP BY V.IdUtente, U.Username;</pre>
<p>Il file <b>test_vincoli.sql</b> prova 15 inserimenti sbagliati (offerta sul proprio articolo, recensione prima della consegna, mittente estraneo alla chat, voto 6, foto duplicata…): MariaDB li rifiuta tutti. Poi esegue un acquisto corretto completo (offerta accettata → ordine da 24,69 € → spedito → consegnato → recensione). L'esito reale è nel file <code>risultato_test_sql.txt</code>.</p>
<h2>Lo stesso schema in buildER</h2>
<p>Lo schema è disponibile anche per <b>buildER</b> (signortynam.github.io/buildER). Ho provato davvero l'importazione nella versione 7.6.1 (dettagli in <code>VERIFICA_buildER.txt</code>):</p>
<ul><li><code>ReWear_ER_definitivo.erschema</code>: stesso disegno e stesse cardinalità del PDF. Si importa con tutte le 16 entità, le 19 associazioni e la generalizzazione; buildER dà <b>un solo avviso</b> sull'entità debole, perché <b>buildER legge (min,max) al contrario rispetto alla convenzione della classe</b>: per lui la cardinalità vicino a un'entità è la sua <i>partecipazione</i> (quante volte ogni istanza partecipa), quindi vuole (1,1) vicino a FOTO_ARTICOLO.</li>
<li><code>ReWear_ER_definitivo_convenzione_buildER.erschema</code>: lo stesso schema con ogni cardinalità spostata sull'altro lato. buildER risponde «Diagramma valido – nessun errore o warning» e con «Traduci» genera <b>20 tabelle e 25 chiavi esterne uguali al mio schema logico</b>: è la prova che le cardinalità sono coerenti.</li></ul>
<ol><li><b>Apri il file:</b> in buildER menu <b>Importa/Esporta › Importa schema .erschema</b> e scegli il file.</li>
<li><b>Modifica:</b> trascina entità e rombi per spostarli; doppio clic su un nome per rinominarlo; seleziona una linea per cambiarne la cardinalità.</li>
<li><b>Salva:</b> Importa/Esporta › esporta lo schema corrente in .erschema (oppure «Esporta» per l'immagine PNG/SVG).</li></ol>
<h2>Come modificare il diagramma in draw.io (3 passaggi)</h2>
<ol><li><b>Apri il file:</b> vai su <b>app.diagrams.net</b> → «Apri un diagramma esistente» (o menu File › Apri da › Dispositivo) e scegli <code>ReWear_ER_definitivo.drawio</code>.</li>
<li><b>Cambia una cardinalità:</b> fai doppio clic sulla linea (per esempio quella tra VENDITORE e PUBBLICA), cancella «(1,1)» e scrivi il nuovo valore (ogni cardinalità è un'etichetta attaccata alla sua linea). Per spostare un'entità trascinala: le linee la seguono. Per rinominare fai doppio clic sul testo.</li>
<li><b>Salva una copia:</b> File › Salva con nome (o «Esporta come › PNG/PDF» per l'immagine) e dai un nome nuovo, così l'originale resta intatto.</li></ol>`));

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

/* ===== 06 – 10/12: documento finale ===== */
const S = (img, cap, w = '') => `<div class="shot"${w ? ` style="${w}"` : ''}><img src="${SCH}/${img}.png"><div class="cap">${cap}</div></div>`;
const copertina = `<div class="cop"><div style="background:#fff;border-radius:16px;padding:20px 34px;margin-bottom:26px"><img src="${LOGO_SRC}" alt="ReWear" style="height:150px"></div><div class="s">Compra · Vendi · Ricicla la moda</div>
<div class="d">Progetto individuale: progettare un database<br>Tema D – Vendita dell'usato<br><br>${INTEST}<br><br>App: ${LINK_APP}<br>Repository: ${LINK_REPO}</div></div><div class="pag"></div>`;
scrivi('06_documento_finale', pagina('Documento di progetto', 'Consegna finale del 10/12, rivista il 15/12 · tema, E/R, entità e attributi, cardinalità, schema logico, SQL, app, test', `
<h2>Indice</h2><ol><li>Il progetto e il tema</li><li>Diagramma E/R definitivo</li><li>Entità e attributi</li><li>Relazioni e cardinalità</li><li>Scelte di progettazione (generalizzazione, entità debole, N:M)</li><li>Schema logico e SQL</li><li>L'app ReWear (PWA) e le schermate</li><li>Come è organizzata l'app</li><li>Test eseguiti</li><li>Limiti: cosa è simulato</li><li>File consegnati e link</li></ol>
<h2>1. Il progetto e il tema</h2>
<p><b>Tema D – vendita dell'usato.</b> <b>ReWear</b> è un marketplace di abbigliamento usato: chi vende pubblica un annuncio con foto, categoria, taglia, marca, colori e prezzo; chi compra cerca con i filtri, salva i preferiti, scrive al venditore, propone un prezzo più basso (offerta) oppure compra subito. Dall'acquisto nascono un <b>ordine</b>, un <b>pagamento</b>, una <b>spedizione</b> tracciata e, dopo la consegna, una <b>recensione</b> del venditore.</p>
<p>Ho progettato il database (schema E/R con 16 entità, schema logico, script SQL con vincoli e trigger) e ho realizzato un'<b>app web installabile (PWA)</b> che usa le stesse tabelle: si possono cercare articoli, salvarli tra i preferiti, pubblicare annunci con foto, fare offerte, chattare, comprare con pagamento simulato, seguire la spedizione e lasciare una recensione. Funziona su PC, tablet e telefono, anche offline dopo la prima apertura.</p>
<h2>2. Diagramma E/R definitivo</h2>
<table><tr><th>Requisito della traccia</th><th>Soluzione</th></tr><tr><td>≥ 10 entità</td><td>16 entità</td></tr><tr><td>≥ 2 N:M</td><td>PREFERITO, HA_COLORE, SEGUE, PARTECIPA</td></tr><tr><td>1 generalizzazione</td><td>UTENTE → VENDITORE, ACQUIRENTE (t,s) = totale e sovrapposta</td></tr><tr><td>1 entità debole</td><td>FOTO_ARTICOLO (IdArticolo + NumFoto), associazione identificante HA_FOTO</td></tr></table>
<p>Il diagramma è nella pagina seguente, in orizzontale. Notazione: rettangoli = entità, rombi = associazioni, cerchi = attributi (pieni = identificatori), «(0,1)» = attributo opzionale, doppio rettangolo = entità debole, doppio rombo = associazione identificante, freccia verso UTENTE = generalizzazione.</p>
${erPagina(ER_DEF, 'Schema E/R definitivo di ReWear – il file modificabile per buildER è nel repository (docs/ReWear_ER_definitivo.erschema)')}
<h2>3. Entità e attributi</h2>${tabEntita()}
<h2 class="pag">4. Relazioni e cardinalità</h2>${legendaCard}${tabRelazioni()}
<h2>5. Scelte di progettazione</h2>${scelte}
<h2 class="pag">6. Schema logico e SQL</h2>
<p>Regole usate: ogni entità → una tabella; 1:N → chiave esterna nel lato N; 1:1 → chiave esterna UNIQUE nel lato obbligatorio; N:M → tabella ponte con chiave composta; generalizzazione → una tabella per il padre e una per ogni figlia con la stessa chiave; entità debole → chiave dell'entità forte + chiave parziale.</p>
${schemaLogico()}
<p>Lo script <b>rewear.sql</b> è diviso in parti: (1) <b>CREATE TABLE</b> con PRIMARY KEY, FOREIGN KEY, UNIQUE e CHECK (per esempio Voto tra 1 e 5, Email con la @, un utente non può seguire se stesso); (2) <b>INSERT</b> degli stessi dati di esempio dell'app; (3) <b>10 trigger</b> per le regole che il CREATE TABLE non può esprimere (offerte, stati, totale, recensione dopo la consegna, 2 partecipanti per chat); (4) la <b>vista STATISTICHE_VENDITORE</b> per gli attributi derivati; (5) <b>10 interrogazioni</b> di esempio e <b>11 query di controllo</b> che devono dare 0 righe.</p>
<h2 class="pag">7. L'app ReWear e le schermate</h2>
<p>L'app ha <b>11 pagine con indirizzi diversi</b> e funziona su PC, tablet e telefono. Le schermate sono state catturate dall'app vera, con i dati di prova.</p>
${S('pc_01_home', '<b>Home</b> (index.html): immagine di apertura con «Vendi subito», articoli consigliati, categorie e brand più popolari. Il cuore con il numero aggiunge ai preferiti. In alto il menu delle categorie (3 livelli) si apre passando con il mouse.')}
${S('pc_02_catalogo', '<b>Catalogo e filtri</b> (catalogo.html): filtri per categoria e sottocategoria, taglia, prezzo, condizioni, colore e marca; i filtri attivi si tolgono con ✕; l\'indirizzo della pagina conserva i filtri.')}
${S('pc_03_articolo', '<b>Dettaglio articolo</b> (articolo.html?id=…): foto (FOTO_ARTICOLO), prezzo con protezione, dati da TAGLIA, MARCA, COLORE e CATEGORIA, venditore con valutazione media calcolata, pulsanti Compra / Offerta / Preferiti / Segui.')}
${S('pc_04_vendi', '<b>Vendi</b> (vendi.html): caricamento di 1–5 foto, campi obbligatori controllati, colori multipli (HA_COLORE).')}
${S('pc_05_pagamento', '<b>Pagamento</b> (pagamento.html?id=…): modalità di spedizione, indirizzo dell\'acquirente, metodo di pagamento simulato e riepilogo del totale.')}
${S('pc_06_messaggi', '<b>Messaggi e offerte</b> (messaggi.html?c=…): chat (CONVERSAZIONE, MESSAGGIO) con le offerte tra i due utenti; il venditore può accettare o rifiutare.')}
${S('pc_07_ordine', '<b>Ordine e spedizione</b> (ordine.html?id=…): stati pagato → spedito → consegnato → recensione, con tracking. Qui l\'ordine #3: il venditore ha accettato un\'offerta, quindi si paga 8,00 € invece di 10,00 € (PrezzoVendita) + 1,10 € di protezione + 4,49 € di spedizione = 13,59 €.')}
${S('pc_08_profilo', '<b>Profilo</b> (profilo.html?id=…): articoli, recensioni ricevute, follower, acquisti e vendite.')}
${S('pc_10_accedi', '<b>Iscriviti | Accedi</b> (accedi.html): si sceglie un utente di prova oppure ci si iscrive (nuova riga in UTENTE e in ACQUIRENTE). Le pagine private rimandano qui se non si è collegati.')}
<div style="break-inside:avoid;break-before:page"><h3>Su telefono</h3><div class="tre">${['tel_01_home', 'tel_03_articolo', 'tel_06_messaggi'].map(i => `<div class="shot" style="margin:4px 0"><img src="${SCH}/${i}.png" style="max-height:200mm;object-fit:contain"></div>`).join('')}</div>
<div class="cap">Su telefono il menu diventa una barra in basso con il pulsante «+ Vendi» al centro; i filtri si aprono a schermo intero.</div></div>
<h2 class="pag">8. Come è organizzata l'app</h2>
<ul><li><b>Dati</b>: la cartella <code>data/</code> contiene un file JSON <b>per ogni tabella dello schema logico</b> (utenti.json, venditori.json, articoli.json, foto_articolo.json, articolo_colore.json…), collegati tramite le chiavi esterne, esattamente come nel database.</li>
<li><b>Salvataggio</b>: al primo avvio i dati vengono copiati nel browser (localStorage); da lì in poi annunci, offerte, ordini e recensioni restano salvati anche dopo aver ricaricato la pagina. Dal profilo si può «azzerare la demo».</li>
<li><b>Codice</b>: <code>js/db.js</code> (lettura e scrittura delle tabelle, come delle query), <code>js/ui.js</code> (parti comuni), <code>js/pagine.js</code> (le 11 pagine), <code>css/style.css</code> (grafica per PC e telefono).</li>
<li><b>PWA</b>: <code>manifest.webmanifest</code> (nome, icone, colori: l'app si installa) e <code>sw.js</code> (service worker che salva tutti i file: l'app si apre anche offline).</li>
<li><b>Accesso</b>: dalla pagina «Iscriviti | Accedi» si sceglie un utente di prova, <b>giulia.m</b> (venditrice, ma compra anche) o <b>marco_99</b> (acquirente), oppure ci si iscrive con un nuovo account: l'iscrizione aggiunge una riga in UTENTE e una in ACQUIRENTE. Le pagine private (vendi, pagamento, messaggi, ordini, preferiti) chiedono di accedere. Non servono password: è una demo.</li><li><b>Catalogo</b>: 7 reparti (Donna, Uomo, Bambini, Casa, Elettronica, Libri e media, Sport) con gruppi e sottocategorie su 3 livelli, tutti nella sola tabella CATEGORIA grazie alla relazione ricorsiva SOTTOCATEGORIA.</li></ul>
<h2 class="pag">9. Test eseguiti</h2>
<p>Elenco solo i test che ho eseguito davvero nella revisione del 15/12/2026; gli esiti completi sono nei file indicati.</p>
<table><tr><th style="width:30%">Test</th><th>Cosa controlla</th><th style="width:20%">Esito</th></tr>
<tr><td><b>rewear.sql</b> su MariaDB 10.4.32 (XAMPP)</td><td>creazione di tabelle, dati, trigger e vista senza errori; query di esempio con i risultati attesi (ordine 3: 8,00 + 1,10 + 4,49 = 13,59 €; giulia.m 2 vendite, media 4,5); 11 query di controllo</td><td>ok, le 11 query danno 0 righe (<code>risultato_test_sql.txt</code>)</td></tr>
<tr><td><b>test_vincoli.sql</b></td><td>15 inserimenti/modifiche sbagliati (offerte vietate, acquisto del proprio articolo, prezzo o totale sbagliati, recensione prima della consegna, stato all'indietro, terzo partecipante, mittente estraneo, voto 6, seguire se stessi, foto duplicata…) e poi un acquisto completo corretto</td><td><b>15/15 rifiutati</b>; flusso corretto riuscito (ordine 24,69 €, media 4,7)</td></tr>
<tr><td><b>verifica_dati.js</b> (Node)</td><td>dati iniziali dell'app: chiavi primarie ed esterne, UNIQUE, CHECK, cardinalità minime, importi, stati, offerte, chat</td><td><b>860/860</b> controlli superati</td></tr>
<tr><td><b>test_logica_app.js</b> (Node)</td><td>le regole del file js/db.js: offerte, rifiuto automatico, riservato/venduto, PrezzoVendita, protezione e totale, doppio acquisto, stati, recensione, chat solo tra partecipanti, registrazione, generalizzazione, foto, persistenza</td><td><b>38/38</b> prove superate (<code>risultato_test_app.txt</code>)</td></tr>
<tr><td>Prova a mano nel browser (Edge)</td><td>accesso demo; ricerca «giacca»; filtri Uomo + M + max 12 €; preferiti; offerta troppo alta bloccata; offerta di 21 € → accettata dalla venditrice (l'altra offerta diventa rifiutata) → pagamento a domicilio 21,00 + 1,75 + 4,49 = 27,24 € → spedito → ricevuto → recensione 5★ → completato; pubblicazione di un annuncio con 2 foto caricate; iscrizione di un nuovo utente; chat non visibile a chi non partecipa</td><td>ok, nessun errore nella console</td></tr>
<tr><td>Schermi diversi</td><td>11-13 pagine a 320, 375, 768, 1024 e 1440 px di larghezza</td><td>nessuno scorrimento orizzontale (corretta la scheda articolo a 320 px)</td></tr>
<tr><td>PWA e offline</td><td>service worker attivo, manifest con 3 icone e «standalone»; server spento → catalogo e scheda articolo con foto si aprono lo stesso</td><td>ok</td></tr>
<tr><td>buildER 7.6.1</td><td>importazione dei file .erschema e traduzione nel logico</td><td>ok, dettagli in <code>VERIFICA_buildER.txt</code></td></tr></table>
<div class="box"><b>Non verificato:</b> l'installazione vera su un telefono (ho controllato solo che manifest e service worker siano corretti) e lo script SQL su MySQL 8 (provato solo su MariaDB 10.4).</div>
<h2>10. Limiti: cosa è simulato</h2>
<ul><li><b>Pagamento simulato</b>: nessun dato di carta viene chiesto né inviato; si sceglie solo il metodo.</li>
<li><b>Accesso senza password</b>: si sceglie un utente di prova o ci si iscrive; è una demo, non un sistema di login vero.</li>
<li><b>Dati nel browser</b>: l'app non ha un server; le tabelle stanno nel localStorage di ogni browser (circa 5 MB, le foto caricate sono salvate come testo), quindi due persone non vedono gli stessi annunci. Il database vero è quello di <code>rewear.sql</code>; l'app ne usa le stesse tabelle in JSON.</li>
<li><b>Spedizione e tracking</b>: il codice di tracking è inventato e gli stati «spedito»/«consegnato» si cambiano con un pulsante.</li>
<li>Le regole del database sono controllate due volte: dai trigger in SQL e dalle stesse regole scritte in <code>js/db.js</code> per l'app.</li></ul>
<h2>11. File consegnati e link</h2>
<table><tr><th>Cosa</th><th>Dove</th></tr>
<tr><td>App (PWA)</td><td>${LINK_APP}</td></tr><tr><td>Repository (codice, README, E/R, SQL)</td><td>${LINK_REPO}</td></tr>
<tr><td>E/R definitivo</td><td>ReWear_ER_definitivo.pdf / .png (immagine), .drawio (draw.io), .erschema (buildER)</td></tr>
<tr><td>Schema logico e SQL</td><td>ReWear_Modello_Logico.pdf, rewear.sql, test_vincoli.sql, risultato_test_sql.txt</td></tr></table>
<p class="firma">Foto degli articoli: da Pexels (pexels.com), licenza gratuita che permette l'uso anche online; l'elenco completo con i link è in docs/CREDITI_FOTO.md. Anche l'immagine di apertura viene da Pexels. Il logo ReWear è stato realizzato per il progetto.</p>`, copertina));

/* ===== 06 – copione video ===== */
const passi = [
  ['0:00–0:20', 'Home su PC', 'Ciao, questo è ReWear, il marketplace dell\'usato che ho progettato per il tema D. Si compra e si vende abbigliamento usato, e sotto c\'è un database che ho progettato con lo schema E/R.'],
  ['0:20–0:45', 'Telefono: installazione', 'È una PWA: dal telefono apro il link e la installo come un\'app. Funziona anche senza internet dopo il primo caricamento.'],
  ['0:45–1:20', 'Catalogo', 'Cerco «giacca», poi filtro per taglia M, prezzo massimo 40 euro e colore blu. I filtri attivi si vedono qui e si tolgono con la X. Ogni filtro corrisponde a un\'entità: CATEGORIA, TAGLIA, MARCA, COLORE.'],
  ['1:20–1:50', 'Dettaglio articolo', 'Apro un articolo: ci sono le foto, che nel database sono un\'entità debole, il prezzo con la protezione acquisti e il venditore con la valutazione media, calcolata dalle recensioni con una query. Lo salvo nei preferiti con il cuore.'],
  ['1:50–2:20', 'Vendi', 'Ora pubblico un annuncio: carico una foto, scelgo categoria, taglia, condizioni e colori e metto il prezzo. Ecco l\'annuncio pubblicato.'],
  ['2:20–2:55', 'Offerta → accetta', 'Come marco_99 apro la giacca di jeans, che costa 25 euro, e offro 22 euro. Dal menu del profilo cambio utente e, come giulia, la accetto dalla chat: l\'articolo diventa riservato e l\'altra offerta in attesa viene rifiutata da sola.'],
  ['2:55–3:30', 'Pagamento e ordine', 'Torno marco e compro con il punto di ritiro: pago 22 euro dell\'offerta, più 1,80 di protezione e 2,99 di spedizione, cioè 26,79 euro. Il pagamento è simulato. L\'ordine passa da pagato a spedito a consegnato, e alla fine lascio una recensione: solo adesso l\'ordine è completato.'],
  ['3:30–4:30', 'Diagramma E/R (PDF)', 'Ecco il diagramma E/R: 16 entità. La generalizzazione di UTENTE in VENDITORE e ACQUIRENTE è totale e sovrapposta. FOTO_ARTICOLO è debole, con il doppio rettangolo: la identifico con l\'articolo più il numero della foto. Le N:M sono preferiti, colori, follower e partecipanti alle chat. Leggo una cardinalità: vicino a VENDITORE c\'è (1,1), cioè ogni articolo ha un solo venditore; vicino ad ARTICOLO c\'è (0,N), cioè un venditore ha da zero a N articoli.'],
  ['4:30–4:50', 'rewear.sql e chiusura', 'Nello script SQL ci sono le tabelle, i dati e i trigger che bloccano gli errori, per esempio comprare un proprio articolo. I dati dell\'app sono gli stessi, un file JSON per ogni tabella. Grazie!'],
];
scrivi('06_copione_video', pagina('Copione del video tutorial', 'Consegna del 10/12 · durata 4–5 minuti · registra lo schermo (Win + Alt + R oppure OBS) e leggi il testo con la tua voce', `
<div class="box v"><b>Prima di registrare:</b> apri l'app dal link pubblico, dal profilo premi «Azzera la demo», tieni aperto il PNG dell'E/R definitivo, alza lo zoom del browser al 110% e chiudi le notifiche. Parla con calma: ~130 parole al minuto.</div>
<table><tr><th style="width:12%">Tempo</th><th style="width:20%">Cosa mostri</th><th>Cosa dici</th></tr>${passi.map(p => `<tr><td class="t">${p[0]}</td><td><b>${p[1]}</b></td><td>${p[2]}</td></tr>`).join('')}</table>
<h2>Schermate di riferimento</h2><div class="tre">${['pc_02_catalogo', 'pc_03_articolo', 'pc_06_messaggi', 'pc_05_pagamento', 'pc_07_ordine', 'tel_01_home'].map(i => `<div class="shot"><img src="${SCH}/${i}.png"></div>`).join('')}</div>
<div class="box">Esporta in MP4 (1080p). Caricalo su Google Drive o YouTube «non in elenco» e consegna il link.</div>`));

/* ===== 07 – presentazione orale ===== */
const domande = [
  ['Perché OFFERTA è un\'entità e non una relazione?', 'Perché lo stesso acquirente può fare più offerte sullo stesso articolo, ognuna con il suo importo, la data e lo stato. Una relazione tra ACQUIRENTE e ARTICOLO ammetterebbe una sola coppia.'],
  ['Perché FOTO_ARTICOLO è un\'entità debole?', 'Perché il numero della foto da solo non la identifica: «foto 2» di quale articolo? La chiave è IdArticolo più NumFoto, e se cancello l\'articolo cancello anche le foto.'],
  ['Com\'è la generalizzazione?', 'Totale e sovrapposta: ogni utente è almeno venditore o acquirente, e può essere entrambi. Nel logico ho fatto una tabella per UTENTE e una per ogni figlia, con la stessa chiave.'],
  ['Perché la valutazione media e il numero di vendite non sono attributi?', 'Perché si calcolano dai dati che ho già: media dei voti delle recensioni e conteggio degli ordini. Se li salvassi dovrei aggiornarli ogni volta e potrebbero diventare sbagliati (ridondanza).'],
  ['Leggimi la cardinalità di INCLUDE.', 'Vicino a ORDINE c\'è (0,1): un articolo è incluso al massimo in un ordine, perché un pezzo usato si vende una volta sola. Vicino ad ARTICOLO c\'è (1,1): ogni ordine contiene un solo articolo. Quindi è 1:1. Nel logico ho messo IdArticolo in ORDINE, NOT NULL e UNIQUE, perché è il lato obbligatorio.'],
  ['Perché in ORDINE c\'è PrezzoVendita se il prezzo è già in ARTICOLO?', 'Perché il prezzo pagato può essere diverso: se il venditore accetta un\'offerta si paga l\'offerta. E anche se il venditore cambia il prezzo dopo, l\'ordine deve ricordare quanto si è pagato davvero.'],
  ['Come fai a impedire che uno compri un suo articolo?', 'Con un trigger BEFORE INSERT su ORDINE: se l\'acquirente è il venditore dell\'articolo blocca l\'inserimento con un errore. L\'ho provato con test_vincoli.sql.'],
  ['Come garantisci che una chat abbia 2 persone e che scriva solo chi partecipa?', 'Un trigger su PARTECIPA blocca il terzo partecipante. Per il mittente ho una chiave esterna composta (IdConversazione, IdMittente) che punta a PARTECIPA: se non partecipa, l\'inserimento fallisce.'],
  ['Hai usato buildER?', 'Sì, il file .erschema si importa. buildER però legge le cardinalità al contrario rispetto a come le scriviamo in classe, quindi ho anche una versione con le cardinalità girate: con quella buildER genera lo stesso schema logico che ho fatto io.'],
  ['Come diventa una N:M nello schema logico?', 'Con una tabella ponte che ha come chiave le due chiavi esterne. Per esempio PREFERITO(IdAcquirente, IdArticolo, DataAggiunta).'],
  ['Perché la recensione è collegata all\'ordine e non al venditore?', 'Così può recensire solo chi ha comprato davvero, e una sola volta per ordine. Il venditore lo ricavo dagli articoli dell\'ordine.'],
  ['Come sono organizzati i dati nell\'app?', 'Un file JSON per ogni tabella dello schema logico, collegati con le chiavi esterne. Al primo avvio vanno nel localStorage, così le modifiche restano salvate.'],
  ['Cosa rende l\'app una PWA?', 'Il manifest con nome e icone, che permette l\'installazione, e il service worker, che salva i file e la fa funzionare offline.'],
  ['Cosa miglioreresti?', 'Un vero server con il database MySQL e un login, così i dati sarebbero condivisi tra tutti gli utenti invece che salvati nel singolo browser.'],
];
scrivi('07_presentazione', pagina('Presentazione orale', '10–11/12 · circa 5 minuti · discorso, ordine della demo e domande con risposte', `
<h2>Discorso (circa 5 minuti)</h2>
<table><tr><th style="width:12%">Tempo</th><th>Cosa dici</th></tr>
<tr><td class="t">0:00</td><td>«Il mio progetto si chiama <b>ReWear</b>: un marketplace dove si compra e si vende abbigliamento usato. Ho scelto il tema D perché è un caso reale con molti dati collegati tra loro: utenti, articoli, offerte, ordini, spedizioni.»</td></tr>
<tr><td class="t">0:30</td><td>«Il database ha <b>16 entità</b>. Al centro c'è ARTICOLO, collegato a CATEGORIA, TAGLIA, MARCA, COLORE e alle sue foto. Gli utenti sono una <b>generalizzazione</b>: UTENTE si specializza in VENDITORE e ACQUIRENTE, ed è totale e sovrapposta perché si può essere entrambi.»</td></tr>
<tr><td class="t">1:15</td><td>«FOTO_ARTICOLO è l'<b>entità debole</b>: la identifico con l'articolo più il numero della foto. Ho <b>4 relazioni N:M</b>: preferiti, colori, follower e partecipanti a una chat.»</td></tr>
<tr><td class="t">1:45</td><td>«Una scelta importante: OFFERTA è un'entità, perché lo stesso acquirente può fare più offerte. Invece la valutazione del venditore non è salvata: si calcola dalle recensioni, così non può diventare sbagliata.»</td></tr>
<tr><td class="t">2:15</td><td><b>DEMO</b> (vedi sotto, circa 2 minuti e mezzo).</td></tr>
<tr><td class="t">4:45</td><td>«Ogni pagina usa solo dati del mio E/R: i file della cartella data sono le tabelle del mio schema logico. Grazie, se volete vi mostro qualcosa nel dettaglio.»</td></tr></table>
<h2>Ordine della demo</h2>
<ol><li>Home → ricerca «giacca» → filtri taglia M e prezzo massimo.</li><li>Apro la giacca (25 €) → cuore (preferiti) → «Fai un'offerta» da 22 €.</li><li>Cambio utente in <b>giulia.m</b> → Messaggi → <b>Accetta</b>.</li><li>Torno <b>marco_99</b> → Compra → punto di ritiro → Paga (simulato): 22,00 + 1,80 + 2,99 = <b>26,79 €</b>.</li><li>Ordine: giulia «Segna come spedito», marco «Ho ricevuto il pacco» → recensione.</li><li>Profilo di giulia: la valutazione media è cambiata.</li><li>Se c'è tempo: mostro il telefono con l'app installata e il PNG dell'E/R.</li></ol>
<div class="box v"><b>Prima di iniziare:</b> dal profilo premi «Azzera la demo»; tieni aperte in due schede l'app e l'immagine dell'E/R; se la rete della scuola non va, l'app funziona offline se l'hai aperta almeno una volta.</div>
<h2 class="pag">Domande probabili e risposte semplici</h2>
<table><tr><th style="width:36%">Domanda</th><th>Risposta</th></tr>${domande.map(d => `<tr><td><b>${d[0]}</b></td><td>${d[1]}</td></tr>`).join('')}</table>`));

console.log('documenti generati in', OUT, fs.readdirSync(OUT).length);

/* ===== Modello logico (revisione del 15/12) ===== */
{
  const TRAD = {
    SEGUE: 'tabella ponte <b>SEGUE</b>(IdFollower*, IdSeguito*, DataInizio): entrambe le FK → UTENTE; CHECK IdFollower ≠ IdSeguito',
    PUBBLICA: 'FK <b>IdVenditore</b> NOT NULL in ARTICOLO → VENDITORE',
    PREFERITO: 'tabella ponte <b>PREFERITO</b>(IdAcquirente*, IdArticolo*, DataAggiunta)',
    FA: 'FK <b>IdAcquirente</b> NOT NULL in OFFERTA → ACQUIRENTE',
    RIGUARDA: 'FK <b>IdArticolo</b> NOT NULL in OFFERTA → ARTICOLO',
    EFFETTUA: 'FK <b>IdAcquirente</b> NOT NULL in ORDINE → ACQUIRENTE',
    INCLUDE: 'FK <b>IdArticolo</b> in ORDINE → ARTICOLO, <b>NOT NULL UNIQUE</b> (lato obbligatorio; UNIQUE = un articolo in un solo ordine)',
    PAGATO_CON: 'FK <b>IdOrdine</b> NOT NULL UNIQUE in PAGAMENTO → ORDINE',
    SPEDITO_CON: 'FK <b>IdOrdine</b> NOT NULL UNIQUE in SPEDIZIONE → ORDINE',
    RICEVE: 'FK <b>IdOrdine</b> NOT NULL UNIQUE in RECENSIONE → ORDINE',
    SOTTOCATEGORIA: 'FK <b>IdPadre</b> NULL in CATEGORIA → CATEGORIA (NULL per le categorie principali)',
    APPARTIENE: 'FK <b>IdCategoria</b> NOT NULL in ARTICOLO → CATEGORIA',
    HA_TAGLIA: 'FK <b>IdTaglia</b> NULL in ARTICOLO → TAGLIA',
    DI_MARCA: 'FK <b>IdMarca</b> NULL in ARTICOLO → MARCA',
    HA_COLORE: 'tabella ponte <b>ARTICOLO_COLORE</b>(IdArticolo*, IdColore*)',
    HA_FOTO: '<b>IdArticolo</b> in FOTO_ARTICOLO è FK → ARTICOLO <i>e</i> parte della chiave primaria (IdArticolo, NumFoto)',
    PARTECIPA: 'tabella ponte <b>PARTECIPA</b>(IdUtente*, IdConversazione*)',
    CONTIENE: 'FK <b>IdConversazione</b> NOT NULL in MESSAGGIO → CONVERSAZIONE',
    INVIA: 'FK <b>IdMittente</b> NOT NULL in MESSAGGIO → UTENTE, più la FK composta (IdConversazione, IdMittente) → PARTECIPA: scrive solo chi partecipa',
  };
  const testuale = LOGICO.map(([t, c]) => `<b>${t}</b>(${c.split(', ').map(x => { const pk = /^_.*_$/.test(x); x = x.replace(/_/g, ''); return pk ? `<u>${x}</u>` : x; }).join(', ')})`).join('<br>');
  scrivi('08_modello_logico', pagina('Modello logico', 'Schema relazionale ricavato dallo schema E/R definitivo (revisione del 15/12) · coerente con rewear.sql e con i dati dell\'app', `
<h2>Notazione</h2>
<p><u>sottolineato</u> = chiave primaria · nome con <b>*</b> = chiave esterna. Le tabelle sono ${LOGICO.length}: le 16 entità più 4 tabelle ponte per le associazioni N:M.</p>
<div class="box" style="font-family:Consolas,monospace;font-size:9.5pt;line-height:1.7">${testuale}</div>
<h2>Regole di traduzione usate</h2>
<ul><li><b>Entità</b> → una tabella; gli attributi diventano colonne, l'identificatore diventa chiave primaria, gli attributi opzionali (0,1) ammettono NULL.</li>
<li><b>Generalizzazione</b> UTENTE → VENDITORE, ACQUIRENTE (totale, sovrapposta) → una tabella per il padre e una per ogni figlia; la chiave delle figlie (IdUtente) è anche chiave esterna verso UTENTE. Va bene per una gerarchia <i>sovrapposta</i>: lo stesso IdUtente può stare in entrambe le figlie.</li>
<li><b>Entità debole</b> FOTO_ARTICOLO → chiave primaria composta (<u>IdArticolo</u>, <u>NumFoto</u>), dove IdArticolo è anche chiave esterna verso ARTICOLO (ON DELETE CASCADE: cancellato l'articolo, spariscono le foto).</li>
<li><b>Associazione 1:N</b> → la chiave del lato «1» va come chiave esterna nella tabella del lato «N» (NOT NULL se la partecipazione è obbligatoria).</li>
<li><b>Associazione 1:1</b> → chiave esterna <b>UNIQUE</b>.</li>
<li><b>Associazione N:M</b> → tabella ponte con chiave primaria composta dalle due chiavi esterne; gli attributi dell'associazione (DataInizio, DataAggiunta) diventano colonne della tabella ponte.</li>
<li><b>Associazioni ricorsive</b> → due chiavi esterne verso la stessa tabella con nomi che ricordano i ruoli (IdFollower / IdSeguito; IdPadre).</li></ul>
<h2 class="pag">Tabelle</h2>${schemaLogico()}
<h2>Come è tradotta ogni associazione</h2>
<table><tr><th style="width:18%">Associazione</th><th style="width:30%">Nello schema E/R</th><th style="width:9%">Tipo</th><th>Nel modello logico</th></tr>
${RELAZIONI.map(r => `<tr><td><b>${r[0]}</b></td><td>${r[1]} <b>${r[2]}</b> — <b>${r[4]}</b> ${r[3]}</td><td>${r[5]}</td><td>${TRAD[r[0]]}</td></tr>`).join('')}</table>
${legendaCard}
<h2>Vincoli oltre a chiavi e CHECK</h2>
<table><tr><th style="width:40%">Regola</th><th>Come è garantita</th></tr>
<tr><td>offerta &gt; 0 e minore del prezzo, non sui propri articoli, solo su articoli disponibili</td><td>trigger <b>OFFERTA_controlli</b> (BEFORE INSERT)</td></tr>
<tr><td>si risponde solo a un'offerta «in attesa»; accettata → articolo «riservato»</td><td>trigger <b>OFFERTA_risposta</b> e <b>OFFERTA_accettata</b></td></tr>
<tr><td>niente acquisto dei propri articoli; articolo disponibile (o riservato per chi ha l'offerta accettata); PrezzoVendita = offerta accettata o listino; protezione = 0,70 € + 5%; stato iniziale «pagato»</td><td>trigger <b>ORDINE_controlli</b>; poi <b>ORDINE_venduto</b> mette l'articolo «venduto»</td></tr>
<tr><td>stati dell'ordine solo in avanti; «completato» solo con la recensione</td><td>trigger <b>ORDINE_stati</b> e <b>RECENSIONE_completa</b></td></tr>
<tr><td>Totale = PrezzoVendita + CostoProtezione + costo della spedizione</td><td>trigger <b>SPEDIZIONE_totale</b> (+ CHECK Totale ≥ PrezzoVendita + CostoProtezione)</td></tr>
<tr><td>recensione solo di un ordine consegnato</td><td>trigger <b>RECENSIONE_dopo_consegna</b></td></tr>
<tr><td>ogni conversazione ha al massimo 2 partecipanti</td><td>trigger <b>PARTECIPA_max2</b></td></tr>
<tr><td>il mittente partecipa alla conversazione</td><td>FK composta (IdConversazione, IdMittente) → PARTECIPA</td></tr></table>
<p>Restano garantite solo dall'app (file <code>js/db.js</code>) le cardinalità minime che richiederebbero di inserire più righe nella stessa operazione: ogni ordine ha pagamento e spedizione, ogni articolo almeno una foto e un colore, ogni conversazione esattamente 2 partecipanti, ogni utente almeno in una delle due figlie. Le 11 query di controllo in fondo a rewear.sql verificano che i dati le rispettino (devono dare 0 righe).</p>
<h2>Dati calcolati (non memorizzati)</h2>
<pre>-- Attributi derivati di VENDITORE: numero di vendite e valutazione media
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

-- Importo pagato di un ordine: è il Totale dell'ordine
SELECT O.IdOrdine, O.Totale AS ImportoPagato, P.Metodo
FROM ORDINE O JOIN PAGAMENTO P ON P.IdOrdine = O.IdOrdine;</pre>
${REVISIONE}
<h2>Coerenza</h2>
<p>Lo stesso schema è usato in tre posti: questo documento, lo script <b>rewear.sql</b> (CREATE TABLE con PRIMARY KEY, FOREIGN KEY, UNIQUE e CHECK + i dati di esempio) e la cartella <code>data/</code> dell'app, che contiene un file JSON per ogni tabella (${T.utenti.length} utenti, ${T.articoli.length} articoli, ${T.foto_articolo.length} foto, ${T.ordini.length} ordini). Tabelle, colonne e chiavi sono le stesse nei tre posti, e lo script SQL inserisce gli stessi dati di esempio che usa l'app.</p>`));
}

/* documenti solo locali (non pubblicati su GitHub), se presenti */
const LOCALI = path.join(__dirname, 'documenti_personali.js');
if (fs.existsSync(LOCALI)) eval(fs.readFileSync(LOCALI, 'utf8'));
