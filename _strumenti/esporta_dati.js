// Scrive i dati di esempio di seed.js nei file dell'app: data/<tabella>.json (uno per tabella) e data/dati.js.
// Uso: node _strumenti/esporta_dati.js   (da rilanciare se modifichi seed.js)
const fs = require('fs'), path = require('path');
const { tabelle } = require('./seed.js');
const dir = path.join(__dirname, '..', '05_2026-12-09_PWA', 'rewear', 'data');
for (const [t, righe] of Object.entries(tabelle)) fs.writeFileSync(path.join(dir, t + '.json'), JSON.stringify(righe, null, 1) + '\n');
console.log(Object.keys(tabelle).length, 'file JSON scritti');
require('./crea_dati_js.js');
