// Piccolo server web locale.
//   node _strumenti/server.js             → l'app ReWear su http://localhost:8765
//   node _strumenti/server.js --progetto  → tutta la cartella del progetto su http://localhost:8766
//                                           (per esempio http://localhost:8766/_strumenti/prepara_foto.html)
const http = require('http'), fs = require('fs'), path = require('path');
const progetto = process.argv.includes('--progetto');
const root = progetto ? path.join(__dirname, '..') : path.join(__dirname, '..', '05_2026-12-09_PWA', 'rewear');
const porta = progetto ? 8766 : 8765;
const tipi = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml',
  '.pdf': 'application/pdf', '.md': 'text/plain; charset=utf-8' };
http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  const f = path.join(root, p);
  if (!f.startsWith(root)) { res.writeHead(403); return res.end(); }
  fs.readFile(f, (err, data) => {
    if (err) { res.writeHead(404); return res.end('404'); }
    res.writeHead(200, { 'Content-Type': tipi[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(data);
  });
}).listen(porta, () => console.log(progetto ? `Progetto su http://localhost:${porta}/_strumenti/prepara_foto.html` : `ReWear su http://localhost:${porta}`));
