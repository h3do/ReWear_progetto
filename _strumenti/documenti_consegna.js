// Documenti PDF da consegnare: 01 descrizione, 02 entità e attributi, 03 E/R v1, 04 E/R definitivo, 08 modello logico, 06 documento finale.
const fs = require('fs'), path = require('path');
const { ENTITA, RELAZIONI, LOGICO, V1_REL_ESCLUSE } = require('./modello.js');
const { tabelle: T } = require('./seed.js');
const OUT = path.join(__dirname, 'doc_html'); fs.mkdirSync(OUT, { recursive: true });
const ER_DEF = '../../04_2026-12-04_ER_definitivo_e_SQL/ReWear_ER_definitivo.png', ER_V1 = '../../03_2026-11-27_ER_v1/ReWear_ER_v1.png';
const LOGO = '../../05_2026-12-09_PWA/rewear/img/brand/rewear-logo.webp';
const APP = 'https://h3do.github.io/rewear/', REPO = 'https://github.com/h3do/rewear';
const DATI = [['Nome e cognome', 'Valishta Hedijan'], ['Classe', '5G Informatica'], ['Anno scolastico', '2026/2027'], ['Progetto', 'ReWear'], ['Docente', 'Prof. Buccino']];

const CSS = `
@page{size:A4;margin:15mm 15mm 17mm;@bottom-left{content:"ReWear  ·  Valishta Hedijan  ·  5G Informatica";font:8pt 'Segoe UI';color:#6B6A75}@bottom-right{content:"Pagina " counter(page) " di " counter(pages);font:8pt 'Segoe UI';color:#6B6A75}}
@page cop{size:A4;margin:0;@bottom-left{content:none}@bottom-right{content:none}}
@page er{size:A4 landscape;margin:8mm 8mm 13mm}
*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font-family:'Segoe UI',Arial,sans-serif;color:#1D1D24;font-size:10.3pt;line-height:1.5;margin:0}
a{color:#5B21B6;text-decoration:none}
.eroe{background:linear-gradient(120deg,#4C1D95,#6D28D9 70%,#8B5CF6);color:#fff;border-radius:14px;padding:16px 20px 14px;margin-bottom:16px}
.eroe .su{display:flex;align-items:center;gap:18px}
.eroe .su span{background:#fff;border-radius:10px;padding:7px 14px;display:flex}.eroe .su img{height:44px}
.eroe h1{font-size:22pt;margin:0;line-height:1.15;font-weight:700}.eroe .so{font-size:10pt;color:#E9DDFB;margin-top:2px}
.dati{display:grid;grid-template-columns:1.3fr 1.2fr 1fr .8fr 1.1fr;gap:10px;border-top:1px solid #ffffff45;margin-top:13px;padding-top:9px}
.dati small{display:block;font-size:7.4pt;color:#DCCBFA}.dati b{font-size:9.3pt;font-weight:600;white-space:nowrap}
h2{font-size:14.5pt;color:#4C1D95;margin:20px 0 7px;line-height:1.2;break-after:avoid;break-inside:avoid}h2:before{content:"";display:inline-block;width:5px;height:15pt;background:#8B5CF6;margin-right:9px;vertical-align:-2.5pt}
h3{font-size:11.3pt;color:#4C1D95;margin:13px 0 4px;break-after:avoid}
p{margin:0 0 8px;orphans:3;widows:3}ul,ol{margin:4px 0 10px;padding-left:20px}li{margin-bottom:4px;break-inside:avoid}
table{width:100%;border-collapse:collapse;margin:6px 0 12px;font-size:9.1pt;line-height:1.38}
thead{display:table-header-group}th{background:#4C1D95;color:#fff;text-align:left;padding:5px 8px;font-weight:600}
td{padding:4px 8px;border-bottom:1px solid #E3DFEC;vertical-align:top}tr{break-inside:avoid}tbody tr:nth-child(even) td{background:#F8F6FC}
.ent{break-inside:avoid;margin-bottom:9px}.ent p{font-size:9.2pt;color:#55535F;margin:0 0 3px}
.box{background:#F3EEFC;border-left:4px solid #6D28D9;padding:9px 13px;margin:10px 0;border-radius:0 8px 8px 0;break-inside:avoid}
.pk{font-weight:700;text-decoration:underline;text-underline-offset:2px}
.tag{display:inline-block;background:#E9DDFB;color:#4C1D95;border-radius:5px;padding:0 6px;font-size:8.2pt;font-weight:700}
figure{margin:10px 0 12px;break-inside:avoid;text-align:center}figure img{max-width:100%;border:1px solid #DAD4E6;border-radius:8px;display:block;margin:0 auto}
figcaption{font-size:9pt;color:#4A4853;margin-top:5px;text-align:left;line-height:1.4}figcaption b{color:#4C1D95}
.due{display:grid;grid-template-columns:1fr 1fr;gap:14px;align-items:start}.tre{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.tre figure,.due figure{margin:4px 0}
.erpag{page:er;break-before:page;break-after:page}.erpag img{width:100%;height:178mm;object-fit:contain;display:block}.erpag div{font-size:9pt;color:#4A4853}
.pag{break-before:page;margin-top:0}
code,pre{font-family:Consolas,monospace;font-size:8.8pt}pre{background:#F7F5FB;border:1px solid #DAD4E6;padding:10px 13px;border-radius:8px;white-space:pre-wrap;break-inside:avoid;line-height:1.42}
.logico{font-family:Consolas,monospace;font-size:9.1pt;line-height:1.75;background:#F7F5FB;border:1px solid #DAD4E6;border-radius:8px;padding:10px 14px;margin:8px 0 12px}.logico div{padding-left:22px;text-indent:-22px}
.flusso{display:grid;grid-template-columns:repeat(6,1fr);gap:15px;margin:12px 0;break-inside:avoid}.flusso div{background:#F3EEFC;border-radius:10px;padding:9px 6px;text-align:center;font-size:8.6pt;line-height:1.3;position:relative}.flusso b{display:block;color:#4C1D95;font-size:9.6pt}.flusso div:not(:last-child):after{content:"";position:absolute;right:-12px;top:50%;margin-top:-5px;border:5px solid transparent;border-left:8px solid #6D28D9;border-right:0}
.gr{display:grid;grid-template-columns:1fr 1fr;gap:10px}.gr>div{border:1px solid #DAD4E6;border-radius:10px;padding:8px 12px;font-size:9pt;break-inside:avoid;line-height:1.45}.gr h3{margin:0 0 3px}
.note{position:relative;display:block;width:100%}.note i{position:absolute;width:19px;height:19px;border-radius:50%;background:#C2410C;color:#fff;font:700 8.5pt/19px 'Segoe UI';text-align:center;transform:translate(-50%,-50%);box-shadow:0 0 0 2px #fff}
.leg{columns:2;font-size:9pt;padding:0;list-style:none;text-align:left;margin:7px 0 0}.leg b.n{display:inline-block;width:17px;height:17px;border-radius:50%;background:#C2410C;color:#fff;text-align:center;font-size:8pt;line-height:17px;margin-right:5px}
.cop{page:cop;height:296.9mm;break-after:page;background:linear-gradient(160deg,#4C1D95,#6D28D9 60%,#8B5CF6);color:#fff;padding:22mm 20mm 16mm;display:flex;flex-direction:column}
.cop .l{background:#fff;border-radius:16px;padding:14px 26px;align-self:flex-start}.cop .l img{height:78px;display:block}
.cop h1{font-size:35pt;line-height:1.1;margin:12mm 0 3mm}.cop .s{font-size:14pt;color:#E9DDFB;margin-bottom:9mm}.cop .f{border-radius:12px;width:100%;box-shadow:0 10px 34px #1e0a4a88;display:block}
.cop dl{display:grid;grid-template-columns:42mm 1fr;gap:3px 0;margin:auto 0 0;font-size:11.5pt}.cop dt{color:#DCCBFA}.cop dd{margin:0;font-weight:600}.cop a{color:#fff}
.ind{list-style:none;padding:0;columns:2;font-size:10.3pt}.ind li{padding:4px 0;border-bottom:1px solid #E3DFEC}.ind b{color:#6D28D9;display:inline-block;width:22px}
`;
const doc = (nome, titolo, sotto, corpo, cop = '') => fs.writeFileSync(path.join(OUT, nome + '.html'), `<!doctype html><html lang="it"><head><meta charset="utf-8"><title>${titolo} – ReWear – Valishta Hedijan</title><style>${CSS}</style></head><body>${cop || `<div class="eroe"><div class="su"><span><img src="${LOGO}" alt="ReWear"></span><div><h1>${titolo}</h1><div class="so">${sotto}</div></div></div><div class="dati">${DATI.map(d => `<div><small>${d[0]}</small><b>${d[1]}</b></div>`).join('')}</div></div>`}${((n) => corpo.replace(/Figura #/g, () => 'Figura ' + ++n))(0)}</body></html>`);
const tab = (testa, righe, w = []) => `<table><thead><tr>${testa.map((h, i) => `<th${w[i] ? ` style="width:${w[i]}%"` : ''}>${h}</th>`).join('')}</tr></thead><tbody>${righe.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
module.exports = { doc, tab };

/* ---------- blocchi ---------- */
const foto = (n, cap, st = '') => `<figure><img src="../schermate_online/${n}.jpg"${st ? ` style="${st}"` : ''}><figcaption>${cap}</figcaption></figure>`;
const rit = (n, cap, st = '') => `<figure><img src="../ritagli/${n}.png"${st ? ` style="${st}"` : ''}><figcaption>${cap}</figcaption></figure>`;
const er = (src, cap) => `<div class="erpag"><img src="${src}"><div>${cap}</div></div>`;
const ent = (n, v1) => (v1 && n === 'FOTO_ARTICOLO') ? 'FOTO' : n;
const entita = () => ENTITA.map(e => `<div class="ent"><h3>${e.nome}</h3><p>${e.desc}</p>${tab(['Attributo', 'Tipo', 'Chiave', 'Obbligatorio', 'Vincoli e note'], e.attr.map(a => [/^PK/.test(a[2]) ? `<span class="pk">${a[0]}</span>` : a[0], a[1], a[2] ? `<span class="tag">${a[2]}</span>` : '', a[3] ? 'sì' : 'no (0,1)', a[4] === '—' ? '' : a[4]]), [22, 16, 13, 13])}</div>`).join('');
const attrRel = `<div class="ent"><h3>Attributi delle relazioni</h3>${tab(['Relazione', 'Attributo', 'Tipo', 'Obbligatorio', 'Vincoli e note'], [['SEGUE', 'DataInizio', 'DATE', 'sì', 'giorno in cui un utente ha iniziato a seguirne un altro'], ['PREFERITO', 'DataAggiunta', 'DATE', 'sì', 'serve a ordinare i preferiti dal più recente']], [22, 16, 13, 13])}</div>`;
const relazioni = (v1 = false) => tab(['Relazione', 'Cardinalità nello schema', 'Tipo', 'Come si legge nei due sensi'], RELAZIONI.filter(r => !v1 || !V1_REL_ESCLUSE.includes(r[0])).map(r => [`<b>${r[0]}</b>${r[6] ? `<br><small>${r[6]}</small>` : ''}`, `${ent(r[1], v1)} <b>${r[2]}</b><br>${ent(r[3], v1)} <b>${r[4]}</b>`, r[5], `${r[7]}<br>${r[8]}`]), [15, 24, 10]);
const lettura = `<div class="box"><b>Come si legge una cardinalità (min,max).</b> Uso la convenzione vista in classe: i due numeri scritti <b>vicino a un'entità</b> dicono quante istanze di quella entità sono collegate a <b>una</b> istanza dell'entità dall'altra parte del rombo. Esempio: VENDITORE <b>(1,1)</b> – PUBBLICA – <b>(0,N)</b> ARTICOLO significa che ogni articolo ha un solo venditore e che un venditore può avere da zero a molti articoli. Minimo 0 vuol dire facoltativo, minimo 1 obbligatorio.</div>`;
const requisiti = tab(['Richiesto dalla traccia', 'Nel mio schema'], [['Almeno 10 entità', `<b>${ENTITA.length}</b>: ${ENTITA.map(e => e.nome).join(', ')}`], ['2 relazioni N:M', '<b>4</b>: PREFERITO, HA_COLORE, SEGUE, PARTECIPA'], ['1 generalizzazione', 'UTENTE → VENDITORE, ACQUIRENTE, totale e sovrapposta <b>(t,s)</b>'], ['1 entità debole', '<b>FOTO_ARTICOLO</b>, identificata da IdArticolo + NumFoto con la relazione HA_FOTO'], ['Contenuti del tema D', 'venditori e acquirenti, articoli con foto, categorie e taglie, offerte, ordini, pagamenti, spedizioni, recensioni, preferiti']], [26]);
const notazione = `<p>Nel diagramma i <b>rettangoli</b> sono le entità, i <b>rombi</b> le relazioni e i <b>cerchi</b> gli attributi: il cerchio pieno è l'identificatore, la scritta (0,1) accanto al nome indica un attributo opzionale. Il <b>doppio rettangolo</b> è l'entità debole, il <b>doppio rombo</b> la sua relazione identificante e la <b>freccia</b> verso UTENTE è la generalizzazione.</p>`;
const fl = `<div class="flusso">${[['Pubblica', 'il venditore crea l\'annuncio'], ['Cerca', 'filtri e preferiti'], ['Offre', 'proposta di prezzo in chat'], ['Compra', 'ordine e pagamento'], ['Riceve', 'spedizione tracciata'], ['Recensisce', 'voto al venditore']].map(x => `<div><b>${x[0]}</b>${x[1]}</div>`).join('')}</div>`;
const col = c => c.split(', ').map(x => { const pk = /^_.*_/.test(x); x = x.replace(/_/g, ''); return pk ? `<span class="pk">${x}</span>` : x; }).join(', ');
const testuale = `<div class="logico">${LOGICO.map(([t, c]) => `<div><b>${t}</b> (${col(c)})</div>`).join('')}</div>`;
const regoleTrad = tab(['Nello schema E/R', 'Nel modello logico', 'Esempio'], [
  ['Entità', 'una tabella; l\'identificatore diventa chiave primaria', 'MARCA'],
  ['Attributo opzionale (0,1)', 'colonna che può valere NULL', 'ARTICOLO.Descrizione'],
  ['Generalizzazione (t,s)', 'una tabella per il padre e una per ogni figlia, con la stessa chiave', 'VENDITORE.IdUtente → UTENTE'],
  ['Entità debole', 'chiave primaria composta: chiave dell\'entità forte + chiave parziale', 'FOTO_ARTICOLO (IdArticolo, NumFoto)'],
  ['Relazione 1:N', 'la chiave del lato «uno» diventa chiave esterna nella tabella del lato «molti»', 'ARTICOLO.IdVenditore'],
  ['Relazione 1:1', 'chiave esterna con vincolo UNIQUE', 'ORDINE.IdArticolo'],
  ['Relazione N:M', 'tabella ponte con chiave composta dalle due chiavi esterne', 'PREFERITO'],
  ['Relazione ricorsiva', 'chiavi esterne verso la stessa tabella, con i nomi dei ruoli', 'CATEGORIA.IdPadre']], [25, 46]);
const scelta = (t, x) => `<li><b>${t}</b> ${x}</li>`;
const scelteBase = v1 => [
  scelta('Generalizzazione totale e sovrapposta.', 'Ogni utente è almeno venditore o acquirente (totale) e può essere tutti e due (sovrapposta). Gli attributi comuni stanno in UTENTE; Bio è solo del venditore e IndirizzoSpedizione solo dell\'acquirente.'),
  scelta(`${v1 ? 'FOTO' : 'FOTO_ARTICOLO'} è un'entità debole.`, '«Foto numero 2» da sola non identifica niente: bisogna sapere di quale articolo. La chiave è IdArticolo + NumFoto. Se si cancella un articolo si cancellano anche le sue foto.'),
  scelta('HA_COLORE è N:M, HA_TAGLIA no.', 'Un articolo usato è un pezzo unico: ha una sola categoria e al massimo una taglia. I colori invece possono essere più di uno, per esempio una giacca blu e bianca.'),
  scelta('OFFERTA è un\'entità e non una relazione.', 'Lo stesso acquirente può fare più offerte sullo stesso articolo, per esempio una nuova dopo un rifiuto. Ogni offerta ha importo, data e stato propri.'),
  scelta('INCLUDE è 1:1.', 'Un articolo usato si vende una volta sola, quindi sta al massimo in un ordine; ogni ordine contiene un solo articolo.'),
  scelta('PUBBLICA ha minimo 0 dal lato ARTICOLO.', 'Un venditore può eliminare tutti i suoi annunci e restare senza articoli.'),
  scelta('RECENSIONE è collegata all\'ordine.', 'In questo modo recensisce solo chi ha comprato davvero, e una volta sola.'),
  scelta('Pagamento e spedizione nascono con l\'ordine.', 'Si scelgono nella pagina di pagamento: per questo ogni ordine ne ha sempre uno.'),
  scelta('Nessun dato ripetuto.', 'Numero di vendite e valutazione media del venditore non sono attributi salvati: si calcolano dagli ordini e dalle recensioni.'),
  scelta('Relazioni ricorsive.', 'SEGUE collega un utente a un altro utente; SOTTOCATEGORIA costruisce l\'albero delle categorie, per esempio Uomo › Abbigliamento › Jeans.')];
const scelteDef = `<ul>${[...scelteBase(false),
  scelta('PrezzoVendita è un attributo di ORDINE.', 'Se il venditore accetta un\'offerta, il prezzo pagato è diverso da quello dell\'annuncio. L\'ordine conserva il prezzo reale, così il totale resta corretto anche se l\'annuncio cambia.'),
  scelta('Alla chat partecipano esattamente due utenti.', 'Per questo vicino a UTENTE, nella relazione PARTECIPA, c\'è (2,2).')].join('')}</ul>`;
const vincoli = tab(['Regola', 'Come la controlla il database'], [
  ['L\'offerta è maggiore di 0, minore del prezzo e mai sui propri articoli', 'trigger OFFERTA_controlli'],
  ['Si può accettare una sola offerta per articolo, che diventa «riservato»', 'trigger OFFERTA_risposta e OFFERTA_accettata'],
  ['Non si comprano i propri articoli; il prezzo è quello dell\'annuncio o dell\'offerta accettata; la protezione è 0,70 € + 5%', 'trigger ORDINE_controlli; poi ORDINE_venduto segna l\'articolo come venduto'],
  ['L\'ordine va solo avanti: pagato, spedito, consegnato, completato', 'trigger ORDINE_stati e RECENSIONE_completa'],
  ['Totale = PrezzoVendita + CostoProtezione + costo della spedizione', 'trigger SPEDIZIONE_totale'],
  ['Si recensisce solo un ordine consegnato', 'trigger RECENSIONE_dopo_consegna'],
  ['Una conversazione ha al massimo due partecipanti', 'trigger PARTECIPA_max2'],
  ['Scrive un messaggio solo chi partecipa alla conversazione', 'chiave esterna composta (IdConversazione, IdMittente) → PARTECIPA'],
  ['Voto da 1 a 5, e-mail valida, nessuno segue se stesso', 'vincoli CHECK'],
  ['Username ed e-mail non si ripetono; un ordine ha un solo pagamento, una spedizione e una recensione', 'vincoli UNIQUE']], [56]);
/* la vista viene copiata dallo script SQL, così il testo è sempre quello vero */
const SQL = fs.readFileSync(path.join(__dirname, '../04_2026-12-04_ER_definitivo_e_SQL/rewear.sql'), 'utf8').replace(/\r/g, '');
const vista = `<pre>${/CREATE VIEW[\s\S]*?;/.exec(SQL)[0].replace(/</g, '&lt;')}</pre>`;
const sqlFoto = `<pre>${/CREATE TABLE FOTO_ARTICOLO[\s\S]*?;/.exec(SQL)[0].replace(/</g, '&lt;')}</pre>`;
for (const t of 'OFFERTA_controlli OFFERTA_risposta OFFERTA_accettata ORDINE_controlli ORDINE_venduto ORDINE_stati RECENSIONE_completa SPEDIZIONE_totale RECENSIONE_dopo_consegna PARTECIPA_max2'.split(' ')) if (!new RegExp('TRIGGER\\s+`?' + t + '\\b', 'i').test(SQL)) console.log('ATTENZIONE: trigger non trovato nello script:', t);
const annotata = (st = '') => `<figure style="${st}"><span class="note"><img src="../schermate_online/art0.jpg">${[[27, 38], [56.5, 31.5], [56.5, 41.4], [56.5, 47.2], [56.5, 60], [56.5, 66], [56.5, 54], [76.6, 86], [95.6, 86]].map((p, i) => `<i style="left:${p[0]}%;top:${p[1]}%">${i + 1}</i>`).join('')}</span>
<figcaption><b>Figura # – Dalla schermata alle entità.</b> Ogni informazione della scheda articolo arriva da un'entità o da un attributo dello schema.<ul class="leg">${['FOTO_ARTICOLO (entità debole)', 'ARTICOLO.Prezzo + protezione', 'ARTICOLO.Titolo', 'ARTICOLO.Condizioni, TAGLIA, MARCA', 'TAGLIA (relazione HA_TAGLIA)', 'COLORE (relazione N:M HA_COLORE)', 'CATEGORIA (ricorsiva)', 'crea ORDINE, PAGAMENTO, SPEDIZIONE', 'crea OFFERTA'].map((t, i) => `<li><b class="n">${i + 1}</b>${t}</li>`).join('')}</ul></figcaption></figure>`;
const analisi = `<p>Chi vuole vendere un capo usato deve descriverlo bene, farlo trovare e accordarsi sul prezzo. Chi compra vuole cercare in fretta, fidarsi del venditore e sapere dov'è il pacco. Se queste informazioni stanno in messaggi e fogli sparsi si perdono o si contraddicono: serve un database unico, in cui ogni dato è scritto una volta sola.</p>
${tab(['Esigenza', 'Chi ce l\'ha', 'Come la risolvo'], [
  ['Mettere in vendita un capo', 'venditore', 'annuncio con 1–5 foto, categoria, taglia, marca, colori, condizioni e prezzo'],
  ['Trovare quello che serve', 'acquirente', 'catalogo ad albero, ricerca e filtri'],
  ['Ritrovare gli articoli interessanti', 'acquirente', 'preferiti'],
  ['Trattare sul prezzo', 'entrambi', 'offerte con stato (in attesa, accettata, rifiutata) e chat'],
  ['Comprare e seguire il pacco', 'acquirente', 'ordine, pagamento e spedizione con codice di tracking'],
  ['Fidarsi dell\'altra persona', 'entrambi', 'recensioni dopo la consegna, profilo e follower']], [30, 16])}`;

/* ===== 01 descrizione ===== */
doc('01_descrizione', 'Descrizione del progetto', 'Tema D: vendita dell\'usato · descrizione, analisi del problema ed entità candidate', `
<h2 style="margin-top:4px">Che cos'è ReWear</h2>
<p><b>ReWear</b> è un marketplace per comprare e vendere vestiti e oggetti usati. L'idea è dare una seconda vita alle cose che non usiamo più, invece di buttarle. Il progetto è formato da due parti collegate: il <b>database</b>, progettato partendo dallo schema E/R, e un'<b>app web installabile (PWA)</b> che usa gli stessi dati.</p>
${foto('home1', '<b>Figura # – La home di ReWear.</b> Da qui si cerca nel catalogo, si apre un reparto o si mette in vendita un articolo.')}
<h3>Il percorso di un articolo</h3>${fl}
<p>Il venditore pubblica l'annuncio; l'acquirente lo trova, lo salva, propone un prezzo oppure lo compra subito. Dall'acquisto nascono l'ordine, il pagamento e la spedizione. Quando il pacco arriva, l'acquirente lascia una recensione.</p>
<h2 class="pag">Analisi del problema</h2>${analisi}
<h3>Le regole da rispettare</h3>
<ul><li>Una persona può essere venditore, acquirente o tutti e due.</li><li>Ogni articolo è un pezzo unico: ha un solo venditore e si vende una volta sola.</li><li>Nessuno può comprare o fare offerte sui propri articoli.</li><li>Un'offerta deve essere più bassa del prezzo; se viene accettata, l'articolo è riservato a chi l'ha fatta.</li><li>Il totale è formato da prezzo, protezione acquisti (0,70 € + 5%) e spedizione.</li><li>La recensione si può lasciare solo dopo la consegna, una per ordine.</li></ul>
<h2>Cosa deve gestire il database</h2>
<div class="gr"><div><h3>Persone</h3>Utenti, con i ruoli di venditore e acquirente, e chi segue chi.</div><div><h3>Catalogo</h3>Articoli con foto, categorie e sottocategorie, taglie, marche, colori e preferiti.</div><div><h3>Acquisti</h3>Offerte, ordini, pagamenti, spedizioni e recensioni.</div><div><h3>Comunicazione</h3>Conversazioni e messaggi tra acquirente e venditore.</div></div>
${foto('pag2', '<b>Figura # – Una regola vista nell\'app.</b> Il totale è la somma di prezzo, protezione acquisti e spedizione.', 'width:66%')}
<h2 class="pag">Entità candidate</h2>
<p>Rileggendo la descrizione ho cercato i nomi importanti, cioè le cose di cui bisogna conservare dei dati. Ho ottenuto queste 16 entità.</p>
${tab(['Entità', 'Perché serve'], [['UTENTE', 'dati comuni di chi si iscrive'], ['VENDITORE', 'ruolo di chi pubblica articoli'], ['ACQUIRENTE', 'ruolo di chi compra, fa offerte e salva preferiti'], ['ARTICOLO', 'il capo o l\'oggetto messo in vendita'], ['FOTO_ARTICOLO', 'le foto di un articolo: non esistono senza l\'articolo'], ['CATEGORIA', 'reparti e sottocategorie, su tre livelli'], ['TAGLIA', 'taglie di vestiti e scarpe, usate nei filtri'], ['MARCA', 'marca dell\'articolo'], ['COLORE', 'colori dell\'articolo, anche più di uno'], ['OFFERTA', 'prezzo proposto da un acquirente'], ['ORDINE', 'acquisto concluso'], ['PAGAMENTO', 'metodo e data del pagamento'], ['SPEDIZIONE', 'modalità, corriere, costo e tracking'], ['RECENSIONE', 'voto e commento dopo la consegna'], ['CONVERSAZIONE', 'chat tra due utenti'], ['MESSAGGIO', 'singolo messaggio di una chat']].map(r => [`<b>${r[0]}</b>`, r[1]]), [26])}
<div class="box">Le entità candidate permettono già di rispettare la traccia: più di 10 entità, relazioni N:M (preferiti, colori, follower), una generalizzazione (utente → venditore e acquirente) e un'entità debole (la foto dell'articolo).</div>
${foto('cat2', '<b>Figura # – Le entità nell\'app.</b> Nel catalogo si riconoscono già CATEGORIA (reparto Uomo), TAGLIA (M), MARCA e ARTICOLO.', 'width:78%')}`);

/* ===== 02 entità e attributi ===== */
doc('02_entita_attributi', 'Entità e attributi', 'Tipo di dato, chiave e obbligatorietà di ogni attributo', `
<p>Lo schema ha 16 entità. Per ogni attributo indico il <b>tipo</b>, se fa parte della <b>chiave</b>, se è <b>obbligatorio</b> e i vincoli da rispettare.</p>
<div class="box"><b>Legenda.</b> <span class="pk">Sottolineato</span> = identificatore · <span class="tag">PK</span> = chiave primaria · <span class="tag">PK parziale</span> = chiave parziale dell'entità debole · no (0,1) = attributo opzionale.</div>
${annotata()}
<h2 class="pag">Le 16 entità</h2>${entita()}${attrRel}
<div class="box"><b>Chiavi ereditate.</b> VENDITORE e ACQUIRENTE non hanno una chiave propria: ereditano <b>IdUtente</b> da UTENTE. FOTO_ARTICOLO è identificata da <b>IdArticolo + NumFoto</b>.</div>
${foto('msg2', '<b>Figura # – Altre entità nell\'app.</b> In questa pagina si vedono CONVERSAZIONE, MESSAGGIO (testo, data e ora) e OFFERTA (importo e stato).', 'width:82%')}`);

/* ===== 03 E/R v1 ===== */
doc('03_er_v1', 'Schema E/R – versione 1', 'Prima versione del diagramma: 14 entità e 16 relazioni', `
<p>Questa è la prima versione dello schema. Contiene già tutto quello che chiede il tema: utenti, articoli con foto, categorie, taglie, offerte, ordini, pagamenti, spedizioni, recensioni e preferiti.</p>${notazione}
${tab(['Richiesto dalla traccia', 'Nella versione 1'], [['Almeno 10 entità', '14 entità'], ['2 relazioni N:M', 'PREFERITO, HA_COLORE e SEGUE'], ['1 generalizzazione', 'UTENTE → VENDITORE, ACQUIRENTE (t,s)'], ['1 entità debole', 'FOTO, con la relazione identificante HA_FOTO']], [30])}
${rit('v1_utenti', '<b>Figura # – Utenti e generalizzazione.</b> VENDITORE e ACQUIRENTE sono figli di UTENTE; (t,s) vuol dire totale e sovrapposta. SEGUE collega un utente a un altro utente.', 'width:84%')}
${rit('v1_foto', '<b>Figura # – L\'entità debole FOTO.</b> Il doppio bordo indica che la foto si identifica solo insieme al suo articolo.', 'width:72%')}
${er(ER_V1, '<b>Figura # – Schema E/R versione 1.</b> Il file modificabile per buildER è consegnato insieme a questo documento.')}
<h2 style="margin-top:0">Relazioni e cardinalità</h2>${lettura}${relazioni(true)}
<h2>Perché ho scelto così</h2><ul>${scelteBase(true).join('')}</ul>
<div class="box"><b>Cosa manca ancora.</b> Nella versione definitiva aggiungo la chat (CONVERSAZIONE e MESSAGGIO), il prezzo di vendita reale e il costo della protezione nell'ordine, e chiamo FOTO_ARTICOLO l'entità FOTO, per rendere più chiaro da chi dipende.</div>`);

/* ===== 04 E/R definitivo ===== */
const zUtenti = w => rit('def_utenti', '<b>Figura # – Utenti.</b> Generalizzazione totale e sovrapposta (t,s): VENDITORE e ACQUIRENTE ereditano gli attributi di UTENTE. SEGUE è ricorsiva, con i ruoli follower e seguito.', 'width:' + w + '%');
const zChat = w => rit('def_chat', '<b>Figura # – Chat.</b> A ogni conversazione partecipano esattamente due utenti (2,2); ogni messaggio ha un solo mittente e appartiene a una sola conversazione.', 'width:' + w + '%');
const zone = rit('def_articolo', '<b>Figura # – Articolo, catalogo e foto.</b> CATEGORIA è ricorsiva. HA_COLORE è N:M. FOTO_ARTICOLO è debole: ogni articolo ha da 1 a N foto, ogni foto è di un solo articolo.', 'width:56%') + rit('def_acquisto', '<b>Figura # – Offerte e ordini.</b> Un articolo riceve da 0 a N offerte ma sta al massimo in un ordine. Ogni ordine ha un pagamento, una spedizione e al massimo una recensione.', 'width:70%');
doc('04_er_definitivo_logico', 'Schema E/R definitivo', 'Diagramma, relazioni, cardinalità e scelte di progettazione', `
<p>Lo schema definitivo ha <b>16 entità</b> e <b>19 relazioni</b>.</p>${notazione}<h2>Requisiti della traccia</h2>${requisiti}
<h2>Cosa è cambiato dalla versione 1</h2>
<ul><li>Ho aggiunto <b>CONVERSAZIONE</b> e <b>MESSAGGIO</b>, con le relazioni PARTECIPA, CONTIENE e INVIA, per gestire la chat.</li><li>In ORDINE ho aggiunto <b>PrezzoVendita</b> e <b>CostoProtezione</b>: il totale si può spiegare anche quando c'è un'offerta accettata.</li><li>FOTO ora si chiama <b>FOTO_ARTICOLO</b>.</li></ul>
${zUtenti(74)}
${er(ER_DEF, '<b>Figura # – Schema E/R definitivo di ReWear.</b> Il file modificabile per buildER è consegnato insieme a questo documento.')}
<h2 style="margin-top:0">Lo schema zona per zona</h2>${zone}
<h2 class="pag">Relazioni e cardinalità</h2>${lettura}${relazioni()}
<h2>Scelte di progettazione</h2>${scelteDef}${zChat(84)}
${foto('msg2', '<b>Figura # – La chat nell\'app.</b> Gli stessi dati visti dalla venditrice: messaggi di CONVERSAZIONE e righe di OFFERTA con il loro stato.', 'width:84%')}`);

/* ===== 08 modello logico ===== */
const FK = { FOTO_ARTICOLO: 'IdArticolo → ARTICOLO (entità debole: fa parte della chiave primaria)', ARTICOLO_COLORE: 'IdArticolo → ARTICOLO; IdColore → COLORE (tabella ponte)', PREFERITO: 'IdAcquirente → ACQUIRENTE; IdArticolo → ARTICOLO (tabella ponte)', SEGUE: 'IdFollower → UTENTE; IdSeguito → UTENTE (tabella ponte ricorsiva)', ARTICOLO: 'IdVenditore → VENDITORE; IdCategoria → CATEGORIA; IdTaglia → TAGLIA e IdMarca → MARCA (queste due possono essere NULL)', OFFERTA: 'IdAcquirente → ACQUIRENTE; IdArticolo → ARTICOLO', PAGAMENTO: 'IdOrdine → ORDINE, UNIQUE (1:1)', SPEDIZIONE: 'IdOrdine → ORDINE, UNIQUE (1:1)', RECENSIONE: 'IdOrdine → ORDINE, UNIQUE (1:1)', PARTECIPA: 'IdUtente → UTENTE; IdConversazione → CONVERSAZIONE (tabella ponte)', MESSAGGIO: 'IdConversazione → CONVERSAZIONE; IdMittente → UTENTE; (IdConversazione, IdMittente) → PARTECIPA' };
const TRAD = { SEGUE: 'tabella SEGUE (IdFollower*, IdSeguito*, DataInizio)', PUBBLICA: 'ARTICOLO.IdVenditore → VENDITORE, NOT NULL', PREFERITO: 'tabella PREFERITO (IdAcquirente*, IdArticolo*, DataAggiunta)', FA: 'OFFERTA.IdAcquirente → ACQUIRENTE, NOT NULL', RIGUARDA: 'OFFERTA.IdArticolo → ARTICOLO, NOT NULL', EFFETTUA: 'ORDINE.IdAcquirente → ACQUIRENTE, NOT NULL', INCLUDE: 'ORDINE.IdArticolo → ARTICOLO, NOT NULL UNIQUE', PAGATO_CON: 'PAGAMENTO.IdOrdine → ORDINE, NOT NULL UNIQUE', SPEDITO_CON: 'SPEDIZIONE.IdOrdine → ORDINE, NOT NULL UNIQUE', RICEVE: 'RECENSIONE.IdOrdine → ORDINE, NOT NULL UNIQUE', SOTTOCATEGORIA: 'CATEGORIA.IdPadre → CATEGORIA, può essere NULL', APPARTIENE: 'ARTICOLO.IdCategoria → CATEGORIA, NOT NULL', HA_TAGLIA: 'ARTICOLO.IdTaglia → TAGLIA, può essere NULL', DI_MARCA: 'ARTICOLO.IdMarca → MARCA, può essere NULL', HA_COLORE: 'tabella ARTICOLO_COLORE (IdArticolo*, IdColore*)', HA_FOTO: 'FOTO_ARTICOLO.IdArticolo → ARTICOLO, parte della chiave primaria', PARTECIPA: 'tabella PARTECIPA (IdUtente*, IdConversazione*)', CONTIENE: 'MESSAGGIO.IdConversazione → CONVERSAZIONE, NOT NULL', INVIA: 'MESSAGGIO.IdMittente → UTENTE e (IdConversazione, IdMittente) → PARTECIPA' };
RELAZIONI.forEach(r => { if (!TRAD[r[0]]) console.log('ATTENZIONE: manca la traduzione di', r[0]); });
doc('08_modello_logico', 'Modello logico', 'Schema relazionale ricavato dallo schema E/R definitivo', `
<p>Il modello logico ha <b>${LOGICO.length} tabelle</b>: una per ciascuna delle 16 entità, più 4 tabelle ponte per le relazioni N:M.</p>
<div class="box"><b>Notazione.</b> <span class="pk">Sottolineato</span> = chiave primaria · <b>*</b> = chiave esterna · sottolineato con * = fa parte della chiave primaria ed è anche chiave esterna.</div>
<h2>Schema relazionale</h2>${testuale}
<h2 class="pag">Dalle regole alle tabelle</h2>${regoleTrad}
${rit('def_foto', '<b>Figura # – Esempio: l\'entità debole.</b> FOTO_ARTICOLO e la relazione identificante HA_FOTO nello schema E/R; sotto, la tabella che ne deriva.', 'width:74%')}${sqlFoto}
<h2>Chiavi esterne di ogni tabella</h2>${tab(['Tabella', 'A cosa punta'], LOGICO.filter(l => l[2]).map(l => [`<b>${l[0]}</b>`, FK[l[0]] || l[2]]), [26])}
<h2>Come è tradotta ogni relazione</h2>${tab(['Relazione', 'Tipo', 'Nel modello logico'], RELAZIONI.map(r => [`<b>${r[0]}</b>`, r[5], TRAD[r[0]]]), [22, 20])}
<h2>Vincoli</h2><p>Oltre a chiavi primarie ed esterne, il database controlla le regole del marketplace.</p>${vincoli}
<h2>Dati calcolati</h2><p>Numero di vendite e valutazione media non sono salvati. Li calcola questa vista, così sono sempre aggiornati.</p>${vista}
${foto('prof', '<b>Figura # – Gli stessi dati nell\'app.</b> Nel profilo della venditrice il numero di vendite e la media delle stelle sono calcolati dagli ordini e dalle recensioni.', 'width:88%')}`);

/* ===== 06 documento finale ===== */
const cop = `<section class="cop"><div class="l"><img src="${LOGO}" alt="ReWear"></div><h1>Documento di progetto</h1><div class="s">Progettare un database · Tema D: vendita dell'usato</div><img class="f" src="../schermate_online/home1.jpg"><dl>${DATI.map(d => `<dt>${d[0]}</dt><dd>${d[1]}</dd>`).join('')}<dt>App online</dt><dd><a href="${APP}">${APP}</a></dd><dt>Repository</dt><dd><a href="${REPO}">${REPO}</a></dd></dl></section>`;
const INDICE = ['Il progetto', 'Analisi del problema', 'Schema E/R definitivo', 'Entità e attributi', 'Relazioni e cardinalità', 'Scelte di progettazione', 'Modello logico', 'Database SQL', 'L\'app ReWear', 'Come funziona la PWA', 'Verifiche', 'Limiti', 'Link'];
doc('06_documento_finale', 'Documento di progetto', '', `
<h2 style="margin-top:0">Indice</h2><ol class="ind">${INDICE.map((x, i) => `<li><b>${i + 1}</b>${x}</li>`).join('')}</ol>
<h2>1. Il progetto</h2>
<p><b>ReWear</b> è un marketplace per comprare e vendere vestiti e oggetti usati. Chi vende pubblica un annuncio con foto, categoria, taglia, marca, colori e prezzo. Chi compra cerca con i filtri, salva i preferiti, scrive al venditore, fa un'offerta oppure compra subito. Dall'acquisto nascono un ordine, un pagamento, una spedizione e, alla fine, una recensione.</p>${fl}
<p>Sono partito dalla descrizione del problema, ho disegnato lo schema E/R, l'ho tradotto nel modello logico e nello script SQL e infine ho costruito l'app, che usa le stesse tabelle.</p>
<h2>2. Analisi del problema</h2>${analisi}
<h2 class="pag">3. Schema E/R definitivo</h2>${requisiti}${notazione}${lettura}${zUtenti(76)}${zChat(84)}
${er(ER_DEF, '<b>Figura # – Schema E/R definitivo.</b> 16 entità e 19 relazioni. Il file modificabile è nel repository, nella cartella docs.')}
<h3 style="margin-top:0">Lo schema zona per zona</h3>${zone}
<h2 class="pag">4. Entità e attributi</h2><p>Gli attributi <span class="pk">sottolineati</span> formano la chiave; «no (0,1)» indica un attributo opzionale.</p>${entita()}${attrRel}${annotata('width:86%;margin:10px auto')}
<h2 class="pag">5. Relazioni e cardinalità</h2>${relazioni()}
<h2>6. Scelte di progettazione</h2>${scelteDef}
<h2 class="pag">7. Modello logico</h2><p><span class="pk">Sottolineato</span> = chiave primaria, <b>*</b> = chiave esterna. Le tabelle sono ${LOGICO.length}: 16 entità e 4 tabelle ponte.</p>${testuale}
<h3>Regole di traduzione</h3>${regoleTrad}
<h2>8. Database SQL</h2><p>Lo script <code>rewear.sql</code> crea le 20 tabelle con chiavi e vincoli, inserisce gli stessi dati di prova dell'app (${T.utenti.length} utenti, ${T.articoli.length} articoli, ${T.foto_articolo.length} foto, ${T.ordini.length} ordini), crea 10 trigger e una vista e contiene alcune interrogazioni di esempio.</p>${vincoli}
<p>Un esempio: la vista che calcola vendite e valutazione media di ogni venditore.</p>${vista}
${foto('mega', '<b>Figura # – Menu delle categorie.</b> I tre livelli vengono dalla relazione ricorsiva SOTTOCATEGORIA.', 'width:80%')}
<h2 class="pag">9. L'app ReWear</h2><p>L'app ha 11 pagine. La traccia ne chiede almeno 3, per esempio elenco, dettaglio e ricerca. Le immagini che seguono sono schermate vere dell'app pubblicata online.</p>
${foto('home2', '<b>Figura # – Home.</b> I reparti sono le righe di CATEGORIA senza categoria padre. Sotto ci sono gli ultimi articoli pubblicati, presi da ARTICOLO con la prima foto di FOTO_ARTICOLO. Il numero accanto al cuore conta le righe di PREFERITO.')}
${foto('cat2', '<b>Figura # – Elenco con filtri.</b> Reparto Uomo, taglia M, prezzo fino a 40 €: restano due articoli. Ogni filtro usa una parte dello schema: CATEGORIA, TAGLIA, MARCA, COLORE e gli attributi Prezzo e Condizioni.')}
${foto('cerca0', '<b>Figura # – Ricerca.</b> Mentre si scrive, l\'app suggerisce gli articoli trovati. La ricerca guarda titolo, descrizione, marca e categoria; con Invio si apre il catalogo con tutti i risultati.')}
${foto('art0', '<b>Figura # – Dettaglio articolo.</b> Ci sono le foto, il prezzo con la protezione acquisti, le condizioni, la taglia, la marca, i colori e la categoria completa. Da qui si compra, si fa un\'offerta o si scrive al venditore.')}
${foto('ven1', '<b>Figura # – Vendi un articolo.</b> Si caricano da 1 a 5 foto: ognuna diventa una riga di FOTO_ARTICOLO e la numero 1 è la copertina. Se manca un campo obbligatorio l\'annuncio non viene pubblicato.')}
${foto('off1', '<b>Figura # – Fai un\'offerta.</b> marco_99 propone 22 € per una giacca che costa 25 €. Nasce una riga di OFFERTA con stato «in attesa». L\'importo deve essere più basso del prezzo.')}
${foto('msg2', '<b>Figura # – Chat e offerte.</b> La venditrice ha accettato i 22 €. L\'altra offerta in attesa è stata rifiutata in automatico e l\'articolo è diventato riservato.')}
${foto('pag2', '<b>Figura # – Pagamento simulato.</b> 22,00 € di prezzo + 1,80 € di protezione + 2,99 € di spedizione = 26,79 €. Con la conferma nascono insieme ORDINE, PAGAMENTO e SPEDIZIONE.')}
${foto('rec1', '<b>Figura # – Ordine completato.</b> Gli stati vanno da pagato a spedito, consegnato e completato. La recensione si può scrivere solo dopo la consegna.')}
${foto('prof', '<b>Figura # – Profilo della venditrice.</b> Dopo la nuova recensione ha 3 vendite e una media di 4,7, calcolate dai dati.')}
<h3 class="pag">Su telefono</h3><p>Su telefono il menu diventa una barra in basso e le pagine si adattano allo schermo.</p>
<div class="tre">${[['t_home', 'Home'], ['t_cat', 'Catalogo'], ['t_art', 'Dettaglio articolo'], ['t_ven', 'Vendi'], ['t_msg', 'Messaggi e offerte'], ['t_ord', 'Ordine']].map((x, i) => foto(x[0], `<b>Figura # – ${x[1]}.</b>`, 'height:108mm;width:auto')).join('')}</div>
<h2 class="pag">10. Come funziona la PWA</h2>
<ul><li><b>Installazione.</b> Il file <code>manifest.webmanifest</code> contiene nome, icone e colori: il browser può installare ReWear come un'app su telefono e PC.</li><li><b>Uso offline.</b> Il service worker (<code>sw.js</code>) salva i file dell'app: dopo la prima apertura il catalogo si vede anche senza internet.</li><li><b>Dati.</b> La cartella <code>data</code> contiene un file JSON per ogni tabella del modello logico, con le stesse colonne e le stesse chiavi. Al primo avvio i dati vengono copiati nel browser, dove restano salvate le modifiche.</li><li><b>Codice.</b> <code>js/db.js</code> legge e modifica le tabelle, <code>js/pagine.js</code> costruisce le pagine, <code>js/ui.js</code> contiene le parti comuni e <code>css/style.css</code> la grafica.</li><li><b>Utenti di prova.</b> Si entra come giulia.m (venditrice) o marco_99 (acquirente), oppure ci si iscrive. Non servono password.</li></ul>
<h2>11. Verifiche</h2>${tab(['Cosa ho provato', 'Risultato'], [
  ['Script SQL su MariaDB 10.4 (XAMPP)', 'nessun errore; le 11 interrogazioni di controllo danno 0 righe'],
  ['15 operazioni vietate sul database (per esempio comprare un proprio articolo o dare voto 6)', 'tutte rifiutate'],
  ['Dati dell\'app: chiavi, cardinalità, importi e stati', '860 controlli superati su 860'],
  ['Regole dell\'app: offerte, ordini, recensioni, chat', '38 prove superate su 38'],
  ['Percorso completo sull\'app online: ricerca, annuncio, offerta, acquisto, recensione', 'riuscito, nessun errore JavaScript'],
  ['11 pagine a 320, 375, 768 e 1440 pixel di larghezza', 'nessuna esce dallo schermo'],
  ['PWA: installabilità e uso offline', 'requisiti del browser rispettati; catalogo visibile senza rete'],
  ['Schema importato in buildER 7.6.1', '16 entità e 19 relazioni riconosciute']], [56])}
<h2>12. Limiti</h2><ul><li>Il pagamento e la spedizione sono <b>simulati</b>: non viene chiesto nessun dato reale.</li><li>L'app non ha un server: le modifiche restano nel browser di chi la usa. Il database completo è quello dello script SQL.</li><li>L'accesso senza password va bene per una demo scolastica, non per un servizio vero. Con più tempo aggiungerei un server con il database e un vero login.</li></ul>
<h2>13. Link</h2>${tab(['Cosa', 'Indirizzo'], [['App online', `<a href="${APP}">${APP}</a>`], ['Repository GitHub con codice, schema E/R e README', `<a href="${REPO}">${REPO}</a>`]], [44])}
<p><small>Le foto degli articoli vengono da Pexels e si possono usare liberamente; l'elenco delle fonti è nel repository, in docs/CREDITI_FOTO.md.</small></p>`, cop);
