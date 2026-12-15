// Genera lo schema E/R di ReWear per buildER (https://signortynam.github.io/buildER/) come file .erschema,
// già disposto in modo ordinato (nessun incrocio tra le linee delle relazioni).
// Fonte dei dati: modello.js (la stessa dei PDF e di rewear.sql).
// Uso: node _strumenti/genera_erschema.js → crea 04_2026-12-04_ER_definitivo_e_SQL/ReWear_ER_definitivo.erschema
// Le posizioni vengono da er_pos_def.json / er_pos_v1.json (scritti da er_nanni.js), così buildER mostra lo stesso disegno del PDF.
// In buildER: «Importa schema .erschema». Poi puoi spostare e modificare tutto a mano e riesportarlo.

/* ---------- disposizione (angolo in alto a sinistra di entità e relazioni) ---------- */
const POSIZIONI = {
  CONVERSAZIONE: [200, 250], PARTECIPA: [650, 243], UTENTE: [1125, 250], SEGUE: [1600, 243],
  CONTIENE: [215, 560], MESSAGGIO: [215, 870], INVIA: [650, 553],
  VENDITORE: [900, 640], ACQUIRENTE: [1350, 640],
  PUBBLICA: [905, 1000], PREFERITO: [1350, 1000],
  FA: [1580, 853], OFFERTA: [1800, 1110], RIGUARDA: [1520, 1353], EFFETTUA: [2245, 1100],
  ARTICOLO: [1125, 1600], INCLUDE: [1700, 1593], ORDINE: [2250, 1600],
  PAGATO_CON: [2690, 1593], PAGAMENTO: [3150, 1600], SPEDITO_CON: [2245, 2000], SPEDIZIONE: [2250, 2400], RICEVE: [2700, 2000], RECENSIONE: [3150, 2400],
  HA_FOTO: [650, 1150], FOTO_ARTICOLO: [185, 1157],
  APPARTIENE: [640, 1420], CATEGORIA: [200, 1427], SOTTOCATEGORIA: [-300, 1420],
  HA_TAGLIA: [650, 1690], TAGLIA: [200, 1697],
  DI_MARCA: [650, 1960], MARCA: [200, 1967],
  HA_COLORE: [650, 2230], COLORE: [200, 2237],
};
/* arco (gradi: 0 = destra, 90 = giù) in cui stanno gli attributi di ogni elemento */
const ARCHI = {
  UTENTE: [195, 318], CONVERSAZIONE: [235, 305], MESSAGGIO: [150, 215], VENDITORE: [120, 165], ACQUIRENTE: [300, 330],
  FOTO_ARTICOLO: [160, 200], CATEGORIA: [250, 290], TAGLIA: [155, 205], MARCA: [160, 200], COLORE: [155, 205],
  OFFERTA: [-35, 75], ORDINE: [195, 252], PAGAMENTO: [300, 420], SPEDIZIONE: [30, 150], RECENSIONE: [0, 110],
  SEGUE: [330, 330], PREFERITO: [0, 0],
};
/* dimensioni come le calcola buildER */
const DIMENSIONI = { CONVERSAZIONE: 170, FOTO_ARTICOLO: 170, APPARTIENE: 150, PAGATO_CON: 150, SPEDITO_CON: 160, SOTTOCATEGORIA: 180,
  DI_MARCA: 140, HA_COLORE: 140, HA_TAGLIA: 140, PARTECIPA: 140, PREFERITO: 140 };

function costruisciSchema(ENTITA, RELAZIONI, POS, convBuildER = false) {
  // convBuildER = true: cardinalità scambiate di lato, perché buildER legge (min,max) come partecipazione dell'entità vicina
  // (convenzione opposta a quella usata nel PDF della classe). Serve per far funzionare «Traduci» e la validazione di buildER.
  const ascii = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9_]/g, '_');
  const card = c => c.replace(/\s/g, '');
  const parte = s => { const m = s.match(/^(\S+)(?:\s*\(([^)]+)\))?$/); return { ent: m[1], ruolo: m[2] }; };
  const nodi = [], archi = [], usati = new Set();
  const idUnico = base => { let id = base, k = 2; while (usati.has(id)) id = `${base}_${k++}`; usati.add(id); return id; };
  const entita = {}, attributiDi = {};

  const aggiungiAttributo = (owner, a) => {
    const nome = ascii(a[0]), id = idUnico(nome);
    const n = { height: 28, id, isCompositeInternal: false, isIdentifier: a[2] === 'PK', isMultivalued: false, label: a[0], type: 'attribute', width: 150, x: 0, y: 0 };
    if (!a[3]) n.cardinality = '(0,1)';
    nodi.push(n); (attributiDi[owner] ||= []).push(n);
    archi.push({ id: `attribute-${owner}.${nome}-${owner}-1`, label: '', lineStyle: 'solid', sourceId: id, targetId: owner, type: 'attribute' });
    return n;
  };

  /* entità con i loro attributi (gli attributi derivati non si memorizzano e non si disegnano) */
  for (const e of ENTITA) {
    usati.add(e.nome);
    const n = { height: 64, id: e.nome, isWeak: false, label: e.nome, relationshipParticipations: [], type: 'entity', width: DIMENSIONI[e.nome] || 140, x: 0, y: 0 };
    nodi.push(n); entita[e.nome] = n;
    const att = e.attr.filter(a => a[2] !== 'derivato').map(a => aggiungiAttributo(e.nome, a));
    const pk = att.filter(a => a.isIdentifier).map(a => a.id);
    if (pk.length) n.internalIdentifiers = [{ id: `internalIdentifier-ers-${e.nome}-1`, attributeIds: pk }];
  }

  /* relazioni: rombo, linee verso le entità (con cardinalità e ruoli) e attributi della relazione */
  for (const [rel, a, ca, b, cb, , attributi] of RELAZIONI) {
    usati.add(rel);
    nodi.push({ height: 78, id: rel, label: rel, type: 'relationship', width: DIMENSIONI[rel] || 130, x: 0, y: 0 });
    (convBuildER ? [[parte(a), cb], [parte(b), ca]] : [[parte(a), ca], [parte(b), cb]]).forEach(([p, c], i) => {
      const pid = `participation-${rel}-${p.ent}-${i + 1}`;
      const part = { cardinality: card(c), id: pid, relationshipId: rel }; if (p.ruolo) part.role = p.ruolo;
      entita[p.ent].relationshipParticipations.push(part);
      const k = archi.filter(x => x.id.startsWith(`connector-${rel}-${p.ent}-`)).length + 1;
      archi.push({ id: `connector-${rel}-${p.ent}-${k}`, label: '', lineStyle: 'solid', participationId: pid, sourceId: rel, targetId: p.ent, type: 'connector' });
    });
    if (attributi) attributi.split(',').forEach(x => aggiungiAttributo(rel, [x.trim(), '', '', true]));
  }

  /* entità debole: FOTO_ARTICOLO è identificata da NumFoto + l'articolo (relazione identificante HA_FOTO) */
  const foto = entita.FOTO_ARTICOLO;
  foto.isWeak = true;
  foto.externalIdentifiers = [{ id: 'externalIdentifier-designer-FOTO_ARTICOLO-1', importedParts: [{ id: 'externalIdentifierPart-designer-FOTO_ARTICOLO-1-1',
    importedIdentifierId: 'internalIdentifier-ers-ARTICOLO-1', relationshipId: 'HA_FOTO', sourceEntityId: 'ARTICOLO' }], localAttributeIds: ['NumFoto'] }];
  attributiDi.FOTO_ARTICOLO.find(x => x.id === 'NumFoto').isIdentifier = false;
  delete foto.internalIdentifiers;

  /* generalizzazione totale e sovrapposta: UTENTE → VENDITORE, ACQUIRENTE */
  const gen = { id: 'UTENTE_RUOLO', isaCompleteness: 'total', isaDisjointness: 'overlap', label: 'UTENTE_RUOLO', subtypeIds: ['VENDITORE', 'ACQUIRENTE'], supertypeId: 'UTENTE' };
  gen.subtypeIds.forEach(s => archi.push({ generalizationGroupId: gen.id, id: `inheritance-${s}-UTENTE-1`, isaCompleteness: 'total', isaDisjointness: 'overlap', label: '', lineStyle: 'solid', sourceId: s, targetId: 'UTENTE', type: 'inheritance' }));

  /* posizioni */
  const perId = Object.fromEntries(nodi.map(n => [n.id, n]));
  if (POS) { // stessa disposizione del PDF (er_pos_*.json scritto da er_nanni.js): i centri diventano angoli in alto a sinistra
    nodi.filter(n => n.type !== 'attribute').forEach(n => { const p = POS.nodi[n.id]; if (!p) throw new Error('posizione mancante: ' + n.id); n.x = Math.round(p[0] - n.width / 2); n.y = Math.round(p[1] - n.height / 2); });
    Object.entries(attributiDi).forEach(([owner, att]) => att.forEach(a => { const p = (POS.attributi[owner] || {})[a.label]; if (!p) throw new Error('posizione mancante: ' + owner + '.' + a.label); a.x = Math.round(p[0] - a.width / 2); a.y = Math.round(p[1] - a.height / 2); }));
  } else {
  nodi.filter(n => n.type !== 'attribute').forEach(n => { const p = POSIZIONI[n.id]; if (p) { n.x = p[0]; n.y = p[1]; } });
  Object.entries(attributiDi).forEach(([owner, att]) => {
    const p = perId[owner], cx = p.x + p.width / 2, cy = p.y + p.height / 2;
    att.forEach((a, i) => {
      let x, y;
      if (owner === 'ARTICOLO') { // 7 attributi su un arco ampio a destra, nella zona libera
        const ang = (10 + i * 6.5) * Math.PI / 180; x = cx + Math.cos(ang) * 330; y = cy + Math.sin(ang) * 300;
      } else {
        const arco = ARCHI[owner] || [200, 340];
        const t = att.length === 1 ? (arco[0] + arco[1]) / 2 : arco[0] + (arco[1] - arco[0]) * i / (att.length - 1);
        const r = i % 2 ? 1.5 : 1.05, ang = t * Math.PI / 180; // attributi alternati su due distanze per non sovrapporsi
        x = cx + Math.cos(ang) * 150 * r; y = cy + Math.sin(ang) * 95 * r;
      }
      a.x = Math.round(x - a.width / 2); a.y = Math.round(y - a.height / 2);
    });
  });
  }

  return { version: 1, kind: 'er-studio-schema', savedAt: new Date().toISOString(),
    diagram: { meta: { name: 'ReWear_ER_definitivo', version: 1 }, notes: 'ReWear – schema E/R definitivo. Generato da _strumenti/genera_erschema.js a partire da modello.js.', nodes: nodi, edges: archi, generalizationGroups: [gen] } };
}

/* E/R versione 1 (27/11): 14 entità, senza la chat (CONVERSAZIONE, MESSAGGIO e le loro relazioni),
   senza CostoProtezione e PrezzoVendita in ORDINE e con l'entità debole che si chiamava ancora FOTO */
function versione1(ENTITA, RELAZIONI, V1_ESCLUSE, V1_REL_ESCLUSE, POS) {
  const ent = ENTITA.filter(e => !V1_ESCLUSE.includes(e.nome))
    .map(e => e.nome === 'ORDINE' ? { ...e, attr: e.attr.filter(a => !['CostoProtezione', 'PrezzoVendita'].includes(a[0])) } : e);
  const rel = RELAZIONI.filter(r => !V1_REL_ESCLUSE.includes(r[0]));
  const schema = costruisciSchema(ent, rel, POS);
  const d = schema.diagram;
  d.meta.name = 'ReWear_ER_v1';
  d.notes = 'ReWear – schema E/R versione 1 (27/11). Generato da _strumenti/genera_erschema.js a partire da modello.js.';
  d.nodes.forEach(n => { if (n.id === 'FOTO_ARTICOLO') n.label = 'FOTO'; });
  return schema;
}

if (typeof module !== 'undefined' && require.main === module) {
  const fs = require('fs'), path = require('path');
  const { ENTITA, RELAZIONI, V1_ESCLUSE, V1_REL_ESCLUSE } = require('./modello');
  const pos = v => { const f = path.join(__dirname, `er_pos_${v}.json`); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null; };
  const v1 = versione1(ENTITA, RELAZIONI, V1_ESCLUSE, V1_REL_ESCLUSE, pos('v1'));
  const outV1 = path.join(__dirname, '..', '03_2026-11-27_ER_v1', 'ReWear_ER_v1.erschema');
  fs.writeFileSync(outV1, JSON.stringify(v1, null, 2));
  console.log('Creato', path.relative(path.join(__dirname, '..'), outV1), '-', v1.diagram.nodes.filter(n => n.type === 'entity').length, 'entità,',
    v1.diagram.nodes.filter(n => n.type === 'relationship').length, 'relazioni');
  const schema = costruisciSchema(ENTITA, RELAZIONI, pos('def'));
  const out = path.join(__dirname, '..', '04_2026-12-04_ER_definitivo_e_SQL', 'ReWear_ER_definitivo.erschema');
  fs.writeFileSync(out, JSON.stringify(schema, null, 2));
  const sb = costruisciSchema(ENTITA, RELAZIONI, pos('def'), true);
  sb.diagram.meta.name = 'ReWear_ER_definitivo_convenzione_buildER';
  sb.diagram.notes = 'ReWear – stesso schema, con le cardinalità nella convenzione di buildER (partecipazione): per usare Traduci (schema logico).';
  const outB = path.join(__dirname, '..', '04_2026-12-04_ER_definitivo_e_SQL', 'ReWear_ER_definitivo_convenzione_buildER.erschema');
  fs.writeFileSync(outB, JSON.stringify(sb, null, 2)); console.log('Creato', path.basename(outB));
  const d = schema.diagram;
  console.log('Creato', path.relative(path.join(__dirname, '..'), out), '-', d.nodes.filter(n => n.type === 'entity').length, 'entità,',
    d.nodes.filter(n => n.type === 'relationship').length, 'relazioni,', d.nodes.filter(n => n.type === 'attribute').length, 'attributi');
}
if (typeof module !== 'undefined') module.exports = { costruisciSchema };
