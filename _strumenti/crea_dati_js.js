// Genera data/dati.js unendo i file data/*.json (una tabella per file).
// Serve per aprire l'app anche con doppio clic su index.html, senza server.
// Uso: node _strumenti/crea_dati_js.js   (da rilanciare se modifichi i file JSON)
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..', '05_2026-12-09_PWA', 'rewear', 'data');
const tabelle = {};
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort())
  tabelle[f.replace('.json', '')] = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
fs.writeFileSync(path.join(dir, 'dati.js'),
  '/* Generato da _strumenti/crea_dati_js.js: stesse tabelle dei file JSON di questa cartella. Non modificare a mano. */\n' +
  'window.DATI_INIZIALI = ' + JSON.stringify(tabelle) + ';\n');
console.log('data/dati.js:', Object.keys(tabelle).length, 'tabelle');
