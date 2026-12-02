// Genera sw.js con l'elenco di TUTTI i file dell'app da salvare per l'uso offline.
// Uso: node _strumenti/crea_sw.js   (da rilanciare se si aggiungono file)
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', '05_2026-12-09_PWA', 'rewear');
const escludi = ['sw.js', 'README.md', '.nojekyll', 'docs', '.git', '.vscode', '_login.html', '_telefono.html'];
const files = [];
(function giro(dir) {
  for (const f of fs.readdirSync(dir)) {
    if (escludi.includes(f)) continue;
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) giro(p); else files.push(path.relative(root, p).split(path.sep).join('/'));
  }
})(root);
files.sort();
const versione = 'rewear-v' + new Date().toISOString().slice(0, 19).replace(/\D/g, '');
fs.writeFileSync(path.join(root, 'sw.js'), `/* ReWear – service worker (generato da _strumenti/crea_sw.js)
   Salva tutti i file dell'app alla prima visita: dopo, l'app si apre anche offline. */
const CACHE = '${versione}';
const FILES = ['./', ${files.map(f => `'${f}'`).join(', ')}];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
/* pagine, stile, codice e dati: prima la rete (così gli aggiornamenti arrivano subito), poi la copia salvata se sei offline.
   immagini: prima la copia salvata (più veloce). Le pagine con ?id=... usano la stessa pagina salvata. */
const salva = (req, res) => { if (res.ok) { const copia = res.clone(); caches.open(CACHE).then(c => c.put(req, copia)); } return res; };
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (/\\.(jpg|jpeg|png|webp|svg)$/i.test(url.pathname)) {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => salva(e.request, res))));
    return;
  }
  e.respondWith(fetch(e.request).then(res => salva(e.request, res))
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
`);
console.log(versione, files.length, 'file');
