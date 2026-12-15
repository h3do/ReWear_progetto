// Dati di esempio di ReWear: UNA sola fonte per i JSON dell'app e per l'SQL.
// Ogni chiave è una tabella dello schema logico; i nomi dei campi sono quelli dell'E/R.

const utenti = [
  { idUtente: 1, username: 'giulia.m', email: 'giulia.m@esempio.it', citta: 'Milano', dataIscrizione: '2025-03-12' },
  { idUtente: 2, username: 'marco_99', email: 'marco99@esempio.it', citta: 'Torino', dataIscrizione: '2025-09-02' },
  { idUtente: 3, username: 'sara.v', email: 'sara.v@esempio.it', citta: 'Bologna', dataIscrizione: '2024-11-20' },
  { idUtente: 4, username: 'luca_b', email: 'luca.b@esempio.it', citta: 'Roma', dataIscrizione: '2025-01-08' },
  { idUtente: 5, username: 'anna.vintage', email: 'anna.vintage@esempio.it', citta: null, dataIscrizione: '2024-06-30' },
];
// Generalizzazione totale e sovrapposta: ogni utente è venditore e/o acquirente.
const venditori = [
  { idUtente: 1, bio: 'Svuoto l\'armadio: capi tenuti bene, spedisco in 24 ore.' },
  { idUtente: 3, bio: null },
  { idUtente: 4, bio: 'Streetwear e accessori.' },
  { idUtente: 5, bio: 'Amo il vintage anni \'80 e \'90.' },
];
const acquirenti = [
  { idUtente: 1, indirizzoSpedizione: 'Via Torino 14, 20123 Milano' },
  { idUtente: 2, indirizzoSpedizione: 'Corso Francia 88, 10143 Torino' },
  { idUtente: 3, indirizzoSpedizione: 'Via Zamboni 5, 40126 Bologna' },
];

const categorie = [
  // livello 1: reparti
  ...[[1, 'Donna'], [2, 'Uomo'], [3, 'Bambini'], [4, 'Casa'], [5, 'Elettronica'], [6, 'Libri e media'], [7, 'Sport']]
    .map(([id, nome]) => ({ idCategoria: id, nome, idPadre: null })),
  // livello 2: gruppi  [id, nome, padre]
  ...[[11, 'Abbigliamento', 1], [12, 'Scarpe', 1], [13, 'Borse', 1], [14, 'Accessori', 1],
    [21, 'Abbigliamento', 2], [22, 'Scarpe', 2], [23, 'Accessori', 2],
    [31, 'Giocattoli', 3], [32, 'Abbigliamento bambini', 3],
    [41, 'Arredamento e decorazioni', 4], [42, 'Cucina', 4],
    [51, 'Videogiochi e console', 5], [52, 'Telefoni', 5], [53, 'Audio e cuffie', 5],
    [61, 'Libri', 6], [62, 'Musica', 6],
    [71, 'Skate e monopattini', 7], [72, 'Sport di squadra', 7]].map(([id, nome, p]) => ({ idCategoria: id, nome, idPadre: p })),
  // livello 3: sottocategorie
  ...[[111, 'Abiti', 11], [112, 'Maglie e top', 11], [113, 'Maglioni e pullover', 11], [114, 'Jeans', 11],
    [121, 'Décolleté', 12], [122, 'Stivali', 12], [123, 'Sneakers', 12],
    [131, 'Borse a tracolla', 13], [132, 'Zaini', 13],
    [141, 'Sciarpe e guanti', 14], [142, 'Occhiali da sole', 14],
    [211, 'Giacche e cappotti', 21], [212, 'Jeans', 21], [213, 'T-shirt', 21], [214, 'Camicie', 21],
    [221, 'Sneakers', 22], [222, 'Stivali', 22], [231, 'Cappelli', 23], [232, 'Occhiali da sole', 23],
    [311, 'Peluche', 31], [312, 'Puzzle e giochi da tavolo', 31], [321, 'Felpe e maglie', 32],
    [411, 'Piante e vasi', 41], [412, 'Lampade', 41], [421, 'Tazze e stoviglie', 42],
    [511, 'Console', 51], [512, 'Giochi', 51], [521, 'Smartphone', 52], [531, 'Cuffie', 53],
    [611, 'Narrativa', 61], [612, 'Fumetti e manga', 61], [621, 'Vinili e CD', 62],
    [711, 'Skateboard', 71], [721, 'Palloni', 72]].map(([id, nome, p]) => ({ idCategoria: id, nome, idPadre: p })),
];
const taglie = [
  ['XS', 'IT'], ['S', 'IT'], ['M', 'IT'], ['L', 'IT'], ['XL', 'IT'],
  ['38', 'EU'], ['39', 'EU'], ['40', 'EU'], ['41', 'EU'], ['42', 'EU'], ['43', 'EU'],
  ['W30', 'US'], ['W32', 'US'], ['W34', 'US'],
].map(([etichetta, sistema], i) => ({ idTaglia: i + 1, etichetta, sistema }));
const T = e => taglie.find(t => t.etichetta === e).idTaglia;

const marche = ["Levi's", 'Nike', 'Zara', 'Guess', 'Clarks', 'Benetton', 'Ray-Ban', 'Carhartt', 'New Era', 'Napapijri', 'H&M', 'Mango', 'Eastpak', 'Adidas', 'Nintendo', 'Samsung', 'Sony', 'IKEA', 'Spalding']
  .map((nome, i) => ({ idMarca: i + 1, nome }));
const M = n => marche.find(m => m.nome === n).idMarca;

const colori = [['Nero', '#222222'], ['Bianco', '#F5F5F0'], ['Blu', '#3B5B9A'], ['Rosso', '#B23A2E'], ['Marrone', '#8D6E63'],
  ['Verde', '#2E7D32'], ['Beige', '#D9C9A8'], ['Rosa', '#E8A5B5'], ['Grigio', '#9E9E9E'], ['Viola', '#7E57C2']]
  .map(([nome, codiceHex], i) => ({ idColore: i + 1, nome, codiceHex }));
const C = n => colori.find(c => c.nome === n).idColore;

// [id, emoji per la foto, titolo, descrizione, prezzo, condizioni, categoria, taglia, marca, colori, venditore, data, stato]
const A = [
  [1, '🧥', "Giacca di jeans vintage anni '90", 'Giacca in denim originale anni \'90, lavaggio medio. Indossata poche volte, nessun difetto. Spalle 46 cm, lunghezza 64 cm, maniche 62 cm.', 25, 'ottime', 211, 'M', "Levi's", ['Blu'], 1, '2026-11-22'],
  [2, '👟', 'Sneakers in pelle bianche', 'Sneakers in pelle, suola un po\' consumata ma ancora in ottimo stato. Lavate.', 40, 'buone', 221, '42', 'Nike', ['Bianco', 'Viola'], 3, '2026-11-21'],
  [3, '👗', 'Vestito midi a fiori', 'Mai indossato, ha ancora il cartellino. Tessuto leggero, perfetto per la primavera.', 18.5, 'nuovo con cartellino', 111, 'S', 'Zara', ['Blu'], 1, '2026-11-23'],
  [4, '👜', 'Borsa a tracolla', 'Borsa in ecopelle con tracolla regolabile. Interno pulito, nessun graffio.', 32, 'ottime', 131, null, 'Guess', ['Marrone', 'Beige'], 1, '2026-11-18'],
  [5, '👖', 'Jeans 501 straight', 'Modello classico 501, vestibilità dritta. Leggermente scolorito sulle ginocchia (vedi foto).', 15, 'buone', 212, 'W32', "Levi's", ['Blu'], 3, '2026-11-20'],
  [6, '🥾', 'Stivaletti in camoscio', 'Stivaletti in camoscio marrone, trattati con spray impermeabile.', 45, 'ottime', 122, '39', 'Clarks', ['Marrone'], 4, '2026-11-19'],
  [7, '🧣', 'Sciarpa in lana', 'Sciarpa morbida in misto lana, 180 cm.', 9, 'ottime', 141, null, 'Benetton', ['Rosso'], 1, '2026-11-15'],
  [8, '🕶️', 'Occhiali da sole', 'Occhiali da sole con custodia originale. Lenti senza graffi.', 35, 'buone', 232, null, 'Ray-Ban', ['Nero'], 3, '2026-11-17'],
  [9, '👕', 'T-shirt basic in cotone', 'T-shirt in cotone pesante, vestibilità regolare.', 10, 'ottime', 213, 'L', 'Carhartt', ['Verde'], 4, '2026-11-21', 'venduto'],
  [10, '🧢', 'Cappellino con visiera', 'Cappellino regolabile, mai usato.', 12, 'nuovo con cartellino', 231, null, 'New Era', ['Nero'], 4, '2026-11-16'],
  [11, '👚', 'Top in cotone', 'Top leggero in cotone, scollo a V.', 8, 'ottime', 112, 'M', 'Mango', ['Rosa'], 5, '2026-11-22'],
  [12, '🧥', 'Parka imbottito', 'Parka caldo con cappuccio, perfetto per l\'inverno. Zip funzionante.', 38, 'buone', 211, 'L', 'Napapijri', ['Verde'], 5, '2026-11-20'],
  [13, '👠', 'Décolleté rosse', 'Décolleté con tacco 8 cm, indossate una sola volta.', 20, 'ottime', 121, '38', 'Zara', ['Rosso'], 5, '2026-11-14'],
  [14, '🎒', 'Zaino da scuola', 'Zaino capiente con tasca per il PC. Qualche segno di usura.', 16, 'discrete', 132, null, 'Eastpak', ['Grigio'], 4, '2026-11-12'],
  [15, '👔', 'Camicia bianca slim', 'Camicia in cotone, colletto francese. Stirata.', 7, 'ottime', 214, 'M', 'H&M', ['Bianco'], 3, '2026-11-23'],
  [16, '🧸', 'Orsetto di peluche', 'Peluche vintage, lavato a mano. Ideale da collezione.', 6, 'buone', 311, null, null, ['Marrone'], 5, '2026-11-10'],
  [17, '🧤', 'Guanti in pelle', 'Guanti in vera pelle foderati.', 14, 'ottime', 141, null, null, ['Marrone'], 1, '2026-10-28', 'venduto'],
  [18, '👘', 'Kimono leggero', 'Kimono a fantasia, taglia unica.', 22, 'ottime', 112, 'M', 'Mango', ['Viola', 'Rosa'], 1, '2026-10-30', 'venduto'],
  [19, '🎮', 'Console portatile con 2 giochi', 'Console portatile funzionante, con caricatore e due giochi. Qualche graffio sul retro.', 120, 'buone', 511, null, 'Nintendo', ['Nero'], 4, '2026-11-29'],
  [20, '📱', 'Smartphone 128 GB', 'Batteria all\'88%, sempre usato con cover e pellicola. Sbloccato per tutti gli operatori.', 180, 'ottime', 521, null, 'Samsung', ['Nero'], 3, '2026-11-28'],
  [21, '🎧', 'Cuffie wireless', 'Cuffie senza fili con cancellazione del rumore, custodia inclusa.', 45, 'ottime', 531, null, 'Sony', ['Nero'], 1, '2026-11-30'],
  [22, '📚', 'Romanzi in edizione tascabile (3 libri)', 'Tre romanzi in edizione tascabile, letti una volta.', 9, 'buone', 611, null, null, ['Beige'], 5, '2026-11-27'],
  [23, '📕', 'Manga volume 1', 'Primo volume, copertina perfetta.', 4, 'ottime', 612, null, null, ['Rosso'], 4, '2026-11-26'],
  [24, '💿', "Vinile anni '80", 'Disco in vinile originale, copertina con piccoli segni del tempo.', 15, 'buone', 621, null, null, ['Nero'], 5, '2026-11-25'],
  [25, '🪴', 'Pianta con vaso in ceramica', 'Pianta da interno sana, con vaso in ceramica.', 12, 'ottime', 411, null, null, ['Verde'], 3, '2026-11-29'],
  [26, '💡', 'Lampada da scrivania', 'Lampada orientabile con lampadina LED inclusa.', 10, 'buone', 412, null, 'IKEA', ['Bianco'], 1, '2026-11-24'],
  [27, '☕', 'Set di 4 tazze', 'Quattro tazze in ceramica, mai usate.', 8, 'nuovo con cartellino', 421, null, null, ['Blu'], 5, '2026-11-28'],
  [28, '🏀', 'Pallone da basket', 'Pallone misura 7, gonfiato e pronto per giocare.', 9, 'buone', 721, null, 'Spalding', ['Marrone'], 4, '2026-11-27'],
  [29, '🛹', 'Skateboard completo', 'Tavola completa di ruote e cuscinetti, ottima per iniziare.', 25, 'buone', 711, null, null, ['Nero'], 4, '2026-11-30'],
  [30, '🧩', 'Puzzle da 1000 pezzi', 'Completo di tutti i pezzi (contati!).', 7, 'ottime', 312, null, null, ['Viola'], 5, '2026-11-26'],
];
const articoli = A.map(r => ({
  idArticolo: r[0], titolo: r[2], descrizione: r[3], prezzo: r[4], condizioni: r[5], stato: r[12] || 'disponibile',
  dataPubblicazione: r[11], idVenditore: r[10], idCategoria: r[6], idTaglia: r[7] ? T(r[7]) : null,
  idMarca: r[8] ? M(r[8]) : null,
}));
const emoji = Object.fromEntries(A.map(r => [r[0], r[1]]));
const foto_articolo = A.flatMap(r => [1, 2].map(n => ({ idArticolo: r[0], numFoto: n, url: `img/articoli/a${r[0]}_${n}.jpg` })));
const articolo_colore = A.flatMap(r => r[9].map(c => ({ idArticolo: r[0], idColore: C(c) })));

const preferiti = [
  { idAcquirente: 2, idArticolo: 2, dataAggiunta: '2026-11-22' },
  { idAcquirente: 2, idArticolo: 6, dataAggiunta: '2026-11-23' },
  { idAcquirente: 3, idArticolo: 1, dataAggiunta: '2026-11-23' },
  { idAcquirente: 1, idArticolo: 12, dataAggiunta: '2026-11-21' },
  { idAcquirente: 1, idArticolo: 20, dataAggiunta: '2026-11-29' }, { idAcquirente: 3, idArticolo: 19, dataAggiunta: '2026-11-30' },
  { idAcquirente: 2, idArticolo: 21, dataAggiunta: '2026-11-30' }, { idAcquirente: 3, idArticolo: 21, dataAggiunta: '2026-11-30' },
  { idAcquirente: 1, idArticolo: 29, dataAggiunta: '2026-11-30' }, { idAcquirente: 3, idArticolo: 3, dataAggiunta: '2026-11-24' },
  { idAcquirente: 2, idArticolo: 3, dataAggiunta: '2026-11-24' }, { idAcquirente: 3, idArticolo: 25, dataAggiunta: '2026-11-29' },
];
const segue = [
  { idFollower: 2, idSeguito: 1, dataInizio: '2026-10-29' }, { idFollower: 3, idSeguito: 1, dataInizio: '2026-11-01' },
  { idFollower: 1, idSeguito: 5, dataInizio: '2026-09-14' }, { idFollower: 4, idSeguito: 1, dataInizio: '2026-11-10' },
];
const offerte = [
  { idOfferta: 1, importo: 20, dataOra: '2026-11-23 18:20', stato: 'in attesa', idAcquirente: 2, idArticolo: 1 },
  { idOfferta: 2, importo: 28, dataOra: '2026-11-20 10:05', stato: 'rifiutata', idAcquirente: 3, idArticolo: 4 },
  // offerta accettata: l'ordine 3 usa questo importo come PrezzoVendita (non il prezzo di listino di 10 €)
  { idOfferta: 3, importo: 8, dataOra: '2026-11-25 10:00', stato: 'accettata', idAcquirente: 1, idArticolo: 9 },
];
// Ordini (INCLUDE 1:1: ogni ordine contiene UN articolo, indicato da idArticolo)
// Totale = PrezzoVendita + CostoProtezione (0,70 € + 5%) + costo della spedizione
const ordini = [
  { idOrdine: 1, dataOra: '2026-11-02 18:32', prezzoVendita: 14, costoProtezione: 1.40, totale: 18.39, stato: 'completato', idAcquirente: 2, idArticolo: 17 },
  { idOrdine: 2, dataOra: '2026-11-05 09:10', prezzoVendita: 22, costoProtezione: 1.80, totale: 26.79, stato: 'completato', idAcquirente: 3, idArticolo: 18 },
  // comprato con l'offerta accettata n. 3: 8,00 + 1,10 + 4,49 (domicilio) = 13,59
  { idOrdine: 3, dataOra: '2026-11-25 12:30', prezzoVendita: 8, costoProtezione: 1.10, totale: 13.59, stato: 'spedito', idAcquirente: 1, idArticolo: 9 },
];
const pagamenti = [
  { idPagamento: 1, metodo: 'carta', dataOra: '2026-11-02 18:32', idOrdine: 1 },
  { idPagamento: 2, metodo: 'paypal', dataOra: '2026-11-05 09:10', idOrdine: 2 },
  { idPagamento: 3, metodo: 'carta', dataOra: '2026-11-25 12:30', idOrdine: 3 },
];
const spedizioni = [
  { idSpedizione: 1, modalita: 'punto di ritiro', costo: 2.99, corriere: 'InPost', codiceTracking: 'IP4829301IT', idOrdine: 1 },
  { idSpedizione: 2, modalita: 'punto di ritiro', costo: 2.99, corriere: 'InPost', codiceTracking: 'IP4830552IT', idOrdine: 2 },
  { idSpedizione: 3, modalita: 'domicilio', costo: 4.49, corriere: 'BRT', codiceTracking: 'BRT0581734IT', idOrdine: 3 },
];
const recensioni = [
  { idRecensione: 1, voto: 5, testo: 'Spedizione velocissima, guanti identici alle foto!', data: '2026-11-06', idOrdine: 1 },
  { idRecensione: 2, voto: 4, testo: 'Tutto ok, pacco un po\' rovinato ma articolo perfetto.', data: '2026-11-09', idOrdine: 2 },
];
const conversazioni = [{ idConversazione: 1, dataCreazione: '2026-11-23 18:10' }, { idConversazione: 2, dataCreazione: '2026-11-25 10:00' }];
// PARTECIPA: esattamente 2 utenti per conversazione
const partecipa = [{ idUtente: 1, idConversazione: 1 }, { idUtente: 2, idConversazione: 1 }, { idUtente: 1, idConversazione: 2 }, { idUtente: 4, idConversazione: 2 }];
const messaggi = [
  { idMessaggio: 1, testo: 'Ciao! La giacca di jeans è ancora disponibile?', dataOra: '2026-11-23 18:10', letto: true, idConversazione: 1, idMittente: 2 },
  { idMessaggio: 2, testo: 'Ciao, sì! È in ottime condizioni 😊', dataOra: '2026-11-23 18:14', letto: true, idConversazione: 1, idMittente: 1 },
  { idMessaggio: 3, testo: 'Ti ho fatto un\'offerta di 20,00 €, va bene?', dataOra: '2026-11-23 18:20', letto: false, idConversazione: 1, idMittente: 2 },
  { idMessaggio: 4, testo: 'Ho fatto un\'offerta di 8,00 € per "T-shirt basic in cotone".', dataOra: '2026-11-25 10:00', letto: true, idConversazione: 2, idMittente: 1 },
  { idMessaggio: 5, testo: 'Ho accettato la tua offerta di 8,00 €! L\'articolo è riservato per te: puoi completare l\'acquisto.', dataOra: '2026-11-25 11:05', letto: true, idConversazione: 2, idMittente: 4 },
];

module.exports = {
  tabelle: { utenti, venditori, acquirenti, categorie, taglie, marche, colori, articoli, foto_articolo, articolo_colore,
    preferiti, segue, offerte, ordini, pagamenti, spedizioni, recensioni, conversazioni, partecipa, messaggi },
  emoji,
};
