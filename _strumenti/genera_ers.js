// Genera lo schema E/R di ReWear nel linguaggio ERS di buildER (https://signortynam.github.io/buildER/)
// partendo da modello.js, la stessa fonte usata per i PDF e per rewear.sql.
// Uso: node _strumenti/genera_ers.js  → crea 04_2026-12-04_ER_definitivo_e_SQL/ReWear_ER_definitivo.ers
// In buildER: File › Importa ERS (.ers), oppure incolla il testo nel pannello «Code».
const fs = require('fs'), path = require('path');
const { ENTITA, RELAZIONI } = require('./modello');

/* nomi senza accenti né spazi (buildER accetta solo lettere, numeri e _) */
const nome = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9_]/g, '_');
/* (0,N) → zero..many, (1,1) → one..one, (2,2) → 2..2 */
const card = c => { const [, a, b] = c.match(/\(([^,]+),([^)]+)\)/); const p = x => x === '0' ? 'zero' : x === '1' ? 'one' : x === 'N' ? 'many' : x; return `${p(a)}..${p(b)}`; };
/* "UTENTE (follower)" → { ent: 'UTENTE', ruolo: 'follower' } */
const parte = s => { const m = s.match(/^(\S+)(?:\s*\(([^)]+)\))?$/); return { ent: m[1], ruolo: m[2] }; };

/* relazione identificante dell'entità debole: la sua chiave è NumFoto + la relazione HA_FOTO */
const IDENTIFICANTE = { FOTO_ARTICOLO: 'HA_FOTO' };
/* attributi derivati: non si memorizzano, quindi non si disegnano come attributi normali */
const derivato = a => a[2] === 'derivato';

const righe = ['/* ReWear – schema E/R definitivo (generato da _strumenti/genera_ers.js) */', '', '/* Entities */'];
for (const e of ENTITA) {
  const attr = e.attr.filter(a => !derivato(a));
  const pk = attr.filter(a => a[2] === 'PK' || a[2] === 'PK parziale').map(a => nome(a[0]));
  const corpo = attr.map(a => nome(a[0]) + (a[3] ? '' : ' (zero..one)'));
  if (pk.length) corpo.push(`identifier(${[...pk, ...(IDENTIFICANTE[e.nome] ? [IDENTIFICANTE[e.nome]] : [])].join(', ')})`);
  righe.push(`entity ${e.nome} {`, ...corpo.map((r, i) => `    ${r}${i < corpo.length - 1 ? ',' : ''}`), '}');
}

righe.push('', '/* Relationships */');
for (const [rel, a, ca, b, cb, , attributi] of RELAZIONI) {
  const A = parte(a), B = parte(b);
  const riga = (p, c) => `    ${p.ent}: ${card(c)}${p.ruolo ? ' role ' + p.ruolo : ''}`;
  const attr = attributi ? attributi.split(',').map(x => nome(x.trim())) : [];
  righe.push(`relationship ${rel} (`, riga(A, ca) + ',', riga(B, cb), attr.length ? ') {' : ')');
  if (attr.length) righe.push(...attr.map((x, i) => `    ${x}${i < attr.length - 1 ? ',' : ''}`), '}');
}

righe.push('', '/* Generalizations */',
  '/* (t, o) = totale e sovrapposta: ogni utente è almeno venditore o acquirente, e può essere entrambi */',
  'generalization UTENTE_RUOLO (t, o) UTENTE {', '    VENDITORE,', '    ACQUIRENTE', '}', '');

const out = path.join(__dirname, '..', '04_2026-12-04_ER_definitivo_e_SQL', 'ReWear_ER_definitivo.ers');
fs.writeFileSync(out, righe.join('\n'));
console.log('Creato', path.relative(path.join(__dirname, '..'), out), '-', ENTITA.length, 'entità,', RELAZIONI.length, 'relazioni');
