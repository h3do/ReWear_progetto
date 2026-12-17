// Schema E/R di ReWear nella notazione usata a scuola (stile buildER):
// rettangolo = entità, rombo = associazione, cerchio vuoto = attributo, cerchio pieno = identificatore,
// doppio rettangolo / doppio rombo = entità debole / associazione identificante,
// freccia verso il padre = generalizzazione con (t,s) = totale e sovrapposta.
// Cardinalità (convenzione della prof.ssa Nanni): quella scritta vicino a un'entità dice quante istanze di
// QUELL'entità sono legate a UNA istanza dell'altra. Es. VENDITORE (1,1) — PUBBLICA — (0,N) ARTICOLO.
// Le cardinalità vengono da modello.js (stessa fonte di documenti, SQL e buildER).
// Disposizione: tutte le linee delle associazioni sono orizzontali/verticali (ad angolo retto) e non si incrociano.
// Uso: node _strumenti/er_nanni.js def   → definitivo: er_def.html (per PNG/PDF) + ReWear_ER_definitivo.drawio
//      node _strumenti/er_nanni.js v1    → versione 1:  er_v1.html + ReWear_ER_v1.drawio
const fs = require('fs'), path = require('path');
const { ENTITA, RELAZIONI } = require('./modello.js');
const VER = process.argv[2] === 'v1' ? 'v1' : 'def';
const V1 = VER === 'v1';
const OUT_DRAWIO = V1 ? path.join(__dirname, '..', '03_2026-11-27_ER_v1', 'ReWear_ER_v1.drawio')
  : path.join(__dirname, '..', '04_2026-12-04_ER_definitivo_e_SQL', 'ReWear_ER_definitivo.drawio');
const PW = 3300, PH = 2260;                          // pagina orizzontale
const EW = 240, EH = 80, RH = 110, AR = 10;          // dimensioni uniformi
const K = '#000000', FONT = 'Segoe UI, Arial, sans-serif';
const FS = { ent: 24, rel: 19, att: 20, card: 22 };

const svg = { lines: [], shapes: [], text: [] }, X = []; let nid = 10;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const r1 = v => Math.round(v * 10) / 10;
const N = {}; // nodi disegnati
const nomeEnt = n => (V1 && n === 'FOTO_ARTICOLO') ? 'FOTO' : n;

/* ---------- forme ---------- */
function ent(n, x, y, o = {}) {
  const w = o.w || EW, label = nomeEnt(n);
  N[n] = { n, x, y, hw: w / 2, hh: EH / 2, t: 'e', id: 'E_' + n };
  svg.shapes.push(`<rect x="${x - w / 2}" y="${y - EH / 2}" width="${w}" height="${EH}" fill="#fff" stroke="${K}" stroke-width="2.4"/>`);
  if (o.weak) svg.shapes.push(`<rect x="${x - w / 2 + 7}" y="${y - EH / 2 + 7}" width="${w - 14}" height="${EH - 14}" fill="none" stroke="${K}" stroke-width="1.8"/>`);
  svg.text.push(`<text x="${x}" y="${y + 8}" text-anchor="middle" font-size="${FS.ent}" font-weight="700">${esc(label)}</text>`);
  X.push(`<mxCell id="E_${n}" value="${esc(label)}" style="${o.weak ? 'shape=ext;margin=7;double=1;' : ''}rounded=0;whiteSpace=wrap;html=1;fillColor=#FFFFFF;strokeColor=#000000;strokeWidth=2;fontStyle=1;fontSize=${FS.ent};fontColor=#000000;fontFamily=Segoe UI;" vertex="1" parent="1"><mxGeometry x="${x - w / 2}" y="${y - EH / 2}" width="${w}" height="${EH}" as="geometry"/></mxCell>`);
}
function rel(n, x, y, o = {}) {
  const RW = Math.max(210, n.length * 12.5 + 60);
  N[n] = { n, x, y, hw: RW / 2, hh: RH / 2, t: 'r', id: 'R_' + n };
  const p = k => `${x},${y - RH / 2 * k} ${x + RW / 2 * k},${y} ${x},${y + RH / 2 * k} ${x - RW / 2 * k},${y}`;
  svg.shapes.push(`<polygon points="${p(1)}" fill="#fff" stroke="${K}" stroke-width="2.4"/>`);
  if (o.ident) svg.shapes.push(`<polygon points="${p(0.84)}" fill="none" stroke="${K}" stroke-width="1.8"/>`);
  svg.text.push(`<text x="${x}" y="${y + 7}" text-anchor="middle" font-size="${FS.rel}" font-weight="700">${esc(n)}</text>`);
  X.push(`<mxCell id="R_${n}" value="${esc(n)}" style="${o.ident ? 'shape=rhombus;double=1;perimeter=rhombusPerimeter;' : 'rhombus;'}whiteSpace=wrap;html=1;fillColor=#FFFFFF;strokeColor=#000000;strokeWidth=2;fontStyle=1;fontSize=${FS.rel};fontColor=#000000;fontFamily=Segoe UI;" vertex="1" parent="1"><mxGeometry x="${x - RW / 2}" y="${y - RH / 2}" width="${RW}" height="${RH}" as="geometry"/></mxCell>`);
}
/* punto del bordo di O nella direzione di (tx,ty) */
function bordo(O, tx, ty) {
  const dx = tx - O.x, dy = ty - O.y;
  if (O.t === 'e') { const t = Math.min(dx ? O.hw / Math.abs(dx) : 1e9, dy ? O.hh / Math.abs(dy) : 1e9); return [O.x + dx * t, O.y + dy * t]; }
  const t = 1 / (Math.abs(dx) / O.hw + Math.abs(dy) / O.hh); return [O.x + dx * t, O.y + dy * t];
}
/* punto del bordo del rombo O alla quota y (lato sinistro -1 o destro +1) */
const rombo = (O, lato, y) => [O.x + lato * O.hw * (1 - Math.abs(y - O.y) / O.hh), y];
const frac = (O, p) => [r1((p[0] - (O.x - O.hw)) / (2 * O.hw) * 1000) / 1000, r1((p[1] - (O.y - O.hh)) / (2 * O.hh) * 1000) / 1000];
const pts = a => a.map(p => `${r1(p[0])},${r1(p[1])}`).join(' ');

/* ---------- testo di una cardinalità (sfondo bianco) ---------- */
function cardSvg(x, y, txt, size = FS.card) {
  const w = txt.length * size * 0.58 + 10;
  svg.text.push(`<rect x="${r1(x - w / 2)}" y="${r1(y - size * 0.8)}" width="${r1(w)}" height="${size + 6}" fill="#fff"/>`);
  svg.text.push(`<text x="${r1(x)}" y="${r1(y + size * 0.36)}" text-anchor="middle" font-size="${size}" font-weight="700">${esc(txt)}</text>`);
}

/* ---------- collegamento entità — associazione, con la cardinalità vicino all'entità ----------
   o.ea / o.ra: punto di aggancio su entità / rombo; o.via: punti intermedi (dall'entità verso il rombo)
   o.d: distanza dell'etichetta dall'entità lungo la linea; o.off: spostamento [dx,dy] dell'etichetta */
function link(en, rn, card, o = {}) {
  const e = N[en], r = N[rn], via = o.via || [];
  const first = via[0] || o.ra || [r.x, r.y], last = via[via.length - 1] || o.ea || [e.x, e.y];
  const a = o.ea || bordo(e, first[0], first[1]);
  const b = o.ra || bordo(r, last[0], last[1]);
  const path = [a, ...via, b];
  svg.lines.push(`<polyline points="${pts(path)}" fill="none" stroke="${K}" stroke-width="2"/>`);
  let L = 0; const seg = []; for (let i = 0; i < path.length - 1; i++) { const l = Math.hypot(path[i + 1][0] - path[i][0], path[i + 1][1] - path[i][1]); seg.push(l); L += l; }
  const d = Math.min(o.d != null ? o.d : 50, L * 0.45);
  let rest = d, i = 0; while (i < seg.length - 1 && rest > seg[i]) { rest -= seg[i]; i++; }
  const ux = (path[i + 1][0] - path[i][0]) / seg[i], uy = (path[i + 1][1] - path[i][1]) / seg[i];
  const lx = path[i][0] + ux * rest, ly = path[i][1] + uy * rest, off = o.off || [0, 0];
  if (card) cardSvg(lx + off[0], ly + off[1], card);
  // draw.io: linea collegata alle due forme (si sposta con loro) e cardinalità come etichetta della linea
  const id = 'L' + (nid++), fe = frac(e, a), fr = frac(r, b);
  const st = `endArrow=none;html=1;rounded=0;strokeColor=#000000;strokeWidth=2;exitX=${fe[0]};exitY=${fe[1]};exitDx=0;exitDy=0;exitPerimeter=0;entryX=${fr[0]};entryY=${fr[1]};entryDx=0;entryDy=0;entryPerimeter=0;`;
  X.push(`<mxCell id="${id}" value="" style="${st}" edge="1" parent="1" source="${e.id}" target="${r.id}"><mxGeometry relative="1" as="geometry">${via.length ? `<Array as="points">${via.map(p => `<mxPoint x="${r1(p[0])}" y="${r1(p[1])}"/>`).join('')}</Array>` : ''}</mxGeometry></mxCell>`);
  if (card) {
    const rx = r1((-1 + 2 * d / L) * 1000) / 1000;
    X.push(`<mxCell id="${id}c" value="${esc(card)}" style="edgeLabel;html=1;align=center;verticalAlign=middle;resizable=0;points=[];fontSize=${FS.card};fontStyle=1;fontColor=#000000;fontFamily=Segoe UI;labelBackgroundColor=#FFFFFF;" vertex="1" connectable="0" parent="${id}"><mxGeometry x="${rx}" relative="1" as="geometry"><mxPoint x="${off[0]}" y="${off[1]}" as="offset"/></mxGeometry></mxCell>`);
  }
}

/* ---------- attributo: cerchio (pieno se identificatore) con la linea verso il proprietario ----------
   lp = posizione del nome: l, r, t, b;  o.a = punto di aggancio sul proprietario */
const disegnati = {}, POS_ATT = {}; // POS_ATT: centri degli attributi, riusati da genera_erschema.js
function attr(on, name, cx, cy, o = {}) {
  const O = N[on];
  const a = o.a || bordo(O, cx, cy);
  const L = Math.hypot(cx - a[0], cy - a[1]), ex = cx - (cx - a[0]) / L * AR, ey = cy - (cy - a[1]) / L * AR;
  svg.lines.push(`<line x1="${r1(a[0])}" y1="${r1(a[1])}" x2="${r1(ex)}" y2="${r1(ey)}" stroke="${K}" stroke-width="1.6"/>`);
  svg.shapes.push(`<circle cx="${cx}" cy="${cy}" r="${AR}" fill="${o.key ? K : '#fff'}" stroke="${K}" stroke-width="2"/>`);
  const lp = o.lp || (cx < O.x - O.hw ? 'l' : cx > O.x + O.hw ? 'r' : cy < O.y ? 't' : 'b');
  const P = { r: [cx + 16, cy + 7, 'start'], l: [cx - 16, cy + 7, 'end'], t: [cx, cy - 17, 'middle'], b: [cx, cy + 33, 'middle'] }[lp];
  const label = name + (o.opt ? ' (0,1)' : '');
  svg.text.push(`<text x="${P[0]}" y="${P[1]}" text-anchor="${P[2]}" font-size="${FS.att}"${o.key ? ' font-weight="700"' : ''}>${esc(label)}</text>`);
  (disegnati[on] ||= []).push(name);
  (POS_ATT[on] ||= {})[name] = [cx, cy];
  const LS = { l: 'labelPosition=left;verticalLabelPosition=middle;align=right;verticalAlign=middle;spacingRight=4;', r: 'labelPosition=right;verticalLabelPosition=middle;align=left;verticalAlign=middle;spacingLeft=4;', t: 'labelPosition=center;verticalLabelPosition=top;align=center;verticalAlign=bottom;spacingBottom=2;', b: 'labelPosition=center;verticalLabelPosition=bottom;align=center;verticalAlign=top;spacingTop=2;' }[lp];
  const id = 'A' + (nid++), f = frac(O, a);
  X.push(`<mxCell id="${id}" value="${esc(label)}" style="ellipse;html=1;aspect=fixed;fillColor=${o.key ? '#000000' : '#FFFFFF'};strokeColor=#000000;strokeWidth=2;fontSize=${FS.att};fontColor=#000000;fontFamily=Segoe UI;${o.key ? 'fontStyle=1;' : ''}${LS}" vertex="1" parent="1"><mxGeometry x="${cx - AR}" y="${cy - AR}" width="${AR * 2}" height="${AR * 2}" as="geometry"/></mxCell>`);
  X.push(`<mxCell id="L${nid++}" value="" style="endArrow=none;html=1;rounded=0;strokeColor=#000000;strokeWidth=1.6;exitX=${f[0]};exitY=${f[1]};exitDx=0;exitDy=0;exitPerimeter=0;" edge="1" parent="1" source="${O.id}" target="${id}"><mxGeometry relative="1" as="geometry"/></mxCell>`);
}
function testo(x, y, t, size, o = {}) {
  svg.text.push(`<text x="${x}" y="${y}" text-anchor="${o.anchor || 'start'}" font-size="${size}"${o.bold ? ' font-weight="700"' : ''}${o.italic ? ' font-style="italic"' : ''}>${esc(t)}</text>`);
  X.push(`<mxCell id="T${nid++}" value="${esc(t)}" style="text;html=1;align=${o.anchor === 'middle' ? 'center' : 'left'};verticalAlign=middle;fontSize=${size};fontColor=#000000;fontFamily=Segoe UI;${o.italic ? 'fontStyle=2;' : ''}" vertex="1" parent="1"><mxGeometry x="${o.anchor === 'middle' ? x - 200 : x}" y="${y - size}" width="400" height="${size + 8}" as="geometry"/></mxCell>`);
}
const testoSvg = (x, y, t, size, o = {}) => svg.text.push(`<text x="${x}" y="${y}" text-anchor="${o.anchor || 'start'}" font-size="${size}"${o.bold ? ' font-weight="700"' : ''}${o.italic ? ' font-style="italic"' : ''}>${esc(t)}</text>`);
/* elenco verticale di attributi a destra/sinistra di un nodo */
function colonna(on, lista, x, y0, passo, lato, aggancio) {
  const O = N[on];
  lista.forEach((a, i) => {
    const cy = y0 + i * passo, ax = lato === 'r' ? O.x + O.hw : O.x - O.hw;
    const ay = Math.max(O.y - O.hh + 10, Math.min(O.y + O.hh - 10, cy));
    attr(on, a[0], x, cy, { key: a[1], opt: a[2], lp: lato, a: aggancio ? aggancio(i) : [ax, ay] });
  });
}
/* riga di attributi sotto un'entità (etichette su due altezze alternate) */
function sotto(on, lista, passo = 75) {
  const O = N[on], n = lista.length;
  lista.forEach((a, i) => attr(on, a[0], O.x + (i - (n - 1) / 2) * passo, O.y + 100 + (i % 2) * 56, { key: a[1], opt: a[2], lp: 'b' }));
}

/* =================== DISPOSIZIONE =================== */
// in alto: UTENTE con la relazione ricorsiva SEGUE e (solo nel definitivo) la chat
ent('UTENTE', 1500, 460); rel('SEGUE', 950, 460);
if (!V1) {
  rel('PARTECIPA', 2150, 460); ent('CONVERSAZIONE', 2800, 460);
  rel('CONTIENE', 2800, 300); ent('MESSAGGIO', 2800, 140); rel('INVIA', 2150, 140);
}
// generalizzazione
ent('VENDITORE', 1150, 760); ent('ACQUIRENTE', 1850, 760);
// centro
rel('PUBBLICA', 1150, 980); rel('PREFERITO', 1500, 980); rel('FA', 1850, 980); rel('EFFETTUA', 2550, 760);
ent('ARTICOLO', 1150, 1220, { w: 300 }); rel('RIGUARDA', 1500, 1220); ent('OFFERTA', 1850, 1220);
// sinistra: classificazione e foto
const XE = 390, XR = 780;
rel('SOTTOCATEGORIA', XE, 980); ent('CATEGORIA', XE, 1220); rel('APPARTIENE', XR, 1220);
ent('TAGLIA', XE, 1460); rel('HA_TAGLIA', XR, 1460);
ent('MARCA', XE, 1680); rel('DI_MARCA', XR, 1680);
ent('COLORE', XE, 1900); rel('HA_COLORE', XR, 1900);
ent('FOTO_ARTICOLO', XE, 2120, { weak: 1, w: 270 }); rel('HA_FOTO', XR, 2120, { ident: 1 });
// destra: ordine e ciò che lo riguarda
rel('INCLUDE', 1850, 1480); ent('ORDINE', 2550, 1480);
rel('PAGATO_CON', 2130, 1760); rel('SPEDITO_CON', 2550, 1760); rel('RICEVE', 2990, 1760);
ent('PAGAMENTO', 2130, 2000); ent('SPEDIZIONE', 2550, 2000); ent('RECENSIONE', 2990, 2000);

/* =================== GENERALIZZAZIONE =================== */
(function () {
  const jy = 620, U = N.UTENTE, ub = U.y + EH / 2;
  svg.lines.push(`<polyline points="1150,${760 - EH / 2} 1150,${jy} 1850,${jy} 1850,${760 - EH / 2}" fill="none" stroke="${K}" stroke-width="2.4"/>`);
  svg.lines.push(`<line x1="1500" y1="${jy}" x2="1500" y2="${ub + 20}" stroke="${K}" stroke-width="2.4"/>`);
  svg.shapes.push(`<polygon points="1500,${ub} 1489,${ub + 22} 1511,${ub + 22}" fill="${K}"/>`);
  cardSvg(1556, 566, '(t,s)');
  const gs = 'edgeStyle=orthogonalEdgeStyle;rounded=0;html=1;endArrow=block;endFill=1;endSize=14;strokeColor=#000000;strokeWidth=2.4;exitX=0.5;exitY=0;exitDx=0;exitDy=0;entryX=0.5;entryY=1;entryDx=0;entryDy=0;';
  X.push(`<mxCell id="G1" value="" style="${gs}" edge="1" parent="1" source="E_VENDITORE" target="E_UTENTE"><mxGeometry relative="1" as="geometry"><Array as="points"><mxPoint x="1150" y="${jy}"/><mxPoint x="1500" y="${jy}"/></Array></mxGeometry></mxCell>`);
  X.push(`<mxCell id="G2" value="" style="${gs}" edge="1" parent="1" source="E_ACQUIRENTE" target="E_UTENTE"><mxGeometry relative="1" as="geometry"><Array as="points"><mxPoint x="1850" y="${jy}"/><mxPoint x="1500" y="${jy}"/></Array></mxGeometry></mxCell>`);
  X.push(`<mxCell id="G3" value="(t,s)" style="text;html=1;fontSize=22;fontStyle=1;fontColor=#000000;fontFamily=Segoe UI;align=left;verticalAlign=middle;" vertex="1" parent="1"><mxGeometry x="1526" y="550" width="70" height="32" as="geometry"/></mxCell>`);
})();

/* =================== COLLEGAMENTI E CARDINALITÀ (da modello.js) =================== */
const C = {};
for (const r of RELAZIONI) { C[r[0] + '|' + r[1]] = r[2]; C[r[0] + '|' + r[3]] = r[4]; }
const c = (rn, en) => { const v = C[rn + '|' + en]; if (!v) throw new Error('cardinalità mancante ' + rn + ' ' + en); return v; };
const U = N.UTENTE, AR_ = N.ARTICOLO, OR = N.ORDINE;

// SEGUE: ricorsiva su UTENTE con i ruoli follower / seguito (due linee orizzontali)
link('UTENTE', 'SEGUE', 'follower ' + c('SEGUE', 'UTENTE (follower)'), { ea: [U.x - U.hw, 440], ra: rombo(N.SEGUE, 1, 440), d: 120, off: [0, -22] });
link('UTENTE', 'SEGUE', 'seguito ' + c('SEGUE', 'UTENTE (seguito)'), { ea: [U.x - U.hw, 480], ra: rombo(N.SEGUE, 1, 480), d: 120, off: [0, 24] });
if (!V1) {
  link('UTENTE', 'PARTECIPA', c('PARTECIPA', 'UTENTE'), { ea: [U.x + U.hw, 476], ra: rombo(N.PARTECIPA, -1, 476), d: 48, off: [0, 24] });
  link('CONVERSAZIONE', 'PARTECIPA', c('PARTECIPA', 'CONVERSAZIONE'), { d: 50, off: [0, -22] });
  link('UTENTE', 'INVIA', c('INVIA', 'UTENTE'), { ea: [U.x + U.hw, 440], via: [[1900, 440], [1900, 140]], d: 48, off: [0, -22] });
  link('MESSAGGIO', 'INVIA', c('INVIA', 'MESSAGGIO'), { d: 50, off: [0, -22] });
  link('CONVERSAZIONE', 'CONTIENE', c('CONTIENE', 'CONVERSAZIONE'), { d: 22, off: [-40, 0] });
  link('MESSAGGIO', 'CONTIENE', c('CONTIENE', 'MESSAGGIO'), { d: 22, off: [-40, 0] });
}
// venditore, acquirente, articolo, offerta
link('VENDITORE', 'PUBBLICA', c('PUBBLICA', 'VENDITORE'), { d: 34, off: [-40, 0] });
link('ARTICOLO', 'PUBBLICA', c('PUBBLICA', 'ARTICOLO'), { ea: [1150, AR_.y - AR_.hh], d: 34, off: [-40, 0] });
link('ACQUIRENTE', 'PREFERITO', c('PREFERITO', 'ACQUIRENTE'), { ea: [N.ACQUIRENTE.x - N.ACQUIRENTE.hw, 772], via: [[1500, 772]], d: 50, off: [0, -22] });
link('ARTICOLO', 'PREFERITO', c('PREFERITO', 'ARTICOLO'), { ea: [1240, AR_.y - AR_.hh], via: [[1240, 1100], [1500, 1100]], d: 34, off: [40, 0] });
link('ACQUIRENTE', 'FA', c('FA', 'ACQUIRENTE'), { d: 34, off: [40, 0] });
link('OFFERTA', 'FA', c('FA', 'OFFERTA'), { d: 34, off: [40, 0] });
link('ARTICOLO', 'RIGUARDA', c('RIGUARDA', 'ARTICOLO'), { d: 44, off: [0, -22] });
link('OFFERTA', 'RIGUARDA', c('RIGUARDA', 'OFFERTA'), { d: 44, off: [0, -22] });
link('ACQUIRENTE', 'EFFETTUA', c('EFFETTUA', 'ACQUIRENTE'), { d: 50, off: [0, -22] });
link('ORDINE', 'EFFETTUA', c('EFFETTUA', 'ORDINE'), { d: 40, off: [40, 0] });
// ordine
link('ARTICOLO', 'INCLUDE', c('INCLUDE', 'ARTICOLO'), { ea: [1270, AR_.y + AR_.hh], via: [[1270, 1480]], d: 40, off: [40, 0] });
link('ORDINE', 'INCLUDE', c('INCLUDE', 'ORDINE'), { d: 50, off: [0, -22] });
link('ORDINE', 'PAGATO_CON', c('PAGATO_CON', 'ORDINE'), { ea: [2460, OR.y + OR.hh], via: [[2460, 1630], [2130, 1630]], d: 36, off: [-40, 0] });
link('PAGAMENTO', 'PAGATO_CON', c('PAGATO_CON', 'PAGAMENTO'), { d: 34, off: [40, 0] });
link('ORDINE', 'SPEDITO_CON', c('SPEDITO_CON', 'ORDINE'), { ea: [2550, OR.y + OR.hh], d: 100, off: [40, 0] });
link('SPEDIZIONE', 'SPEDITO_CON', c('SPEDITO_CON', 'SPEDIZIONE'), { d: 34, off: [40, 0] });
link('ORDINE', 'RICEVE', c('RICEVE', 'ORDINE'), { ea: [2640, OR.y + OR.hh], via: [[2640, 1630], [2990, 1630]], d: 36, off: [40, 0] });
link('RECENSIONE', 'RICEVE', c('RICEVE', 'RECENSIONE'), { d: 34, off: [40, 0] });
// categoria: ricorsiva SOTTOCATEGORIA (padre / figlia)
const ySC = 980 + RH / 2 * (1 - 50 / N.SOTTOCATEGORIA.hw);
link('CATEGORIA', 'SOTTOCATEGORIA', 'padre ' + c('SOTTOCATEGORIA', 'CATEGORIA (padre)'), { ea: [XE - 50, 1180], ra: [XE - 50, ySC], d: 60, off: [-92, 0] });
link('CATEGORIA', 'SOTTOCATEGORIA', 'figlia ' + c('SOTTOCATEGORIA', 'CATEGORIA (figlia)'), { ea: [XE + 50, 1180], ra: [XE + 50, ySC], d: 60, off: [92, 0] });
link('CATEGORIA', 'APPARTIENE', c('APPARTIENE', 'CATEGORIA'), { d: 50, off: [0, -22] });
link('ARTICOLO', 'APPARTIENE', c('APPARTIENE', 'ARTICOLO'), { d: 48, off: [0, -22] });
// taglia, marca, colore, foto: "a scala" verso il lato inferiore di ARTICOLO (nessun incrocio)
[['TAGLIA', 'HA_TAGLIA', 1460, 1030], ['MARCA', 'DI_MARCA', 1680, 1090], ['COLORE', 'HA_COLORE', 1900, 1150], ['FOTO_ARTICOLO', 'HA_FOTO', 2120, 1210]].forEach(([en, rn, y, xv], i) => {
  link(en, rn, c(rn, en), { d: 50, off: [0, -22] });
  link('ARTICOLO', rn, c(rn, 'ARTICOLO'), { ea: [xv, AR_.y + AR_.hh], via: [[xv, y]], ra: [XR + N[rn].hw, y], d: 34 + i * 44, off: [0, 0] });
});

/* =================== ATTRIBUTI =================== */
// UTENTE: ventaglio in alto
[['IdUtente', 1, 0, 235, 1, 'l'], ['Username', 0, 0, 252, 1, 't'], ['Email', 0, 0, 270, 1.35, 't'], ['Città', 0, 1, 288, 1, 't'], ['DataIscrizione', 0, 0, 305, 1, 'r']].forEach(([n, k, opt, g, rr, lp]) => {
  const a = g * Math.PI / 180; attr('UTENTE', n, Math.round(1500 + 230 * rr * Math.cos(a)), Math.round(460 + 150 * rr * Math.sin(a)), { key: k, opt, lp });
});
attr('SEGUE', 'DataInizio', 950, 330, { lp: 't' });
if (!V1) {
  colonna('CONVERSAZIONE', [['IdConversazione', 1], ['DataCreazione']], 2990, 440, 40, 'r');
  colonna('MESSAGGIO', [['IdMessaggio', 1], ['Testo'], ['DataOra'], ['Letto']], 2990, 80, 40, 'r');
}
attr('VENDITORE', 'Bio', 960, 760, { lp: 'l', opt: 1 });
attr('ACQUIRENTE', 'IndirizzoSpedizione', 2010, 668, { lp: 'r', a: [1945, 720] });
attr('PREFERITO', 'DataAggiunta', 1650, 1060, { lp: 'r', a: [1552, 1008] });
// ARTICOLO: colonna in alto a sinistra
colonna('ARTICOLO', [['IdArticolo', 1], ['Titolo'], ['Descrizione', 0, 1], ['Prezzo'], ['Condizioni'], ['Stato'], ['DataPubblicazione']], 880, 880, 40, 'l', i => [1010 + i * 16, AR_.y - AR_.hh]);
colonna('OFFERTA', [['IdOfferta', 1], ['Importo'], ['DataOra'], ['Stato']], 2060, 1160, 40, 'r');
colonna('ORDINE', V1 ? [['IdOrdine', 1], ['DataOra'], ['Totale'], ['Stato']]
  : [['IdOrdine', 1], ['DataOra'], ['PrezzoVendita'], ['CostoProtezione'], ['Totale'], ['Stato']], 2760, V1 ? 1400 : 1330, 34, 'r');
sotto('PAGAMENTO', [['IdPagamento', 1], ['Metodo'], ['DataOra']], 90);
sotto('SPEDIZIONE', [['IdSpedizione', 1], ['Modalità'], ['Costo'], ['Corriere'], ['CodiceTracking']]);
sotto('RECENSIONE', [['IdRecensione', 1], ['Voto'], ['Testo', 0, 1], ['Data']]);
const sx = (en, list) => { const y0 = N[en].y, n = list.length; list.forEach((a, i) => attr(en, a[0], 175, y0 + (i - (n - 1) / 2) * 40, { key: a[1], lp: 'l', a: [N[en].x - N[en].hw, y0 + (i - (n - 1) / 2) * 16] })); };
sx('CATEGORIA', [['IdCategoria', 1], ['Nome']]); sx('TAGLIA', [['IdTaglia', 1], ['Etichetta'], ['Sistema']]);
sx('MARCA', [['IdMarca', 1], ['Nome']]); sx('COLORE', [['IdColore', 1], ['Nome'], ['CodiceHex']]);
// entità debole: NumFoto è la chiave parziale (cerchio pieno); la chiave completa è IdArticolo + NumFoto
attr('FOTO_ARTICOLO', 'NumFoto', 175, 2080, { key: 1, lp: 'l', a: [XE - 135, 2104] });
attr('FOTO_ARTICOLO', 'Url', 175, 2160, { lp: 'l', a: [XE - 135, 2136] });
testo(XE + 195, 2232, 'chiave = IdArticolo (da HA_FOTO) + NumFoto', 18, { anchor: 'middle', italic: 1 });

/* =================== CONTROLLO: attributi disegnati = attributi di modello.js =================== */
if (!V1) {
  for (const e of ENTITA) {
    const atteso = e.attr.map(a => a[0]).sort().join(','), trovato = (disegnati[e.nome] || []).sort().join(',');
    if (atteso !== trovato) throw new Error(`Attributi diversi per ${e.nome}: modello [${atteso}] disegno [${trovato}]`);
  }
  for (const r of RELAZIONI) if (r[6] && !(disegnati[r[0]] || []).includes(r[6])) throw new Error('attributo di relazione mancante: ' + r[0]);
  const relDisegnate = Object.values(N).filter(n => n.t === 'r').length, entDisegnate = Object.values(N).filter(n => n.t === 'e').length;
  if (relDisegnate !== RELAZIONI.length || entDisegnate !== ENTITA.length) throw new Error('numero di entità/associazioni diverso dal modello');
  console.log(`controllo: ${entDisegnate} entità e ${relDisegnate} associazioni come in modello.js, attributi uguali`);
}

/* =================== LEGENDA =================== */
(function () {
  const x = 60, y = 50, w = 640, rh = 46;
  const righe = [['ent', 'Entità'], ['rel', 'Associazione'], ['att', 'Attributo'], ['key', 'Identificatore (chiave primaria)'], ['opt', 'Attributo opzionale (0,1)'],
    ['weak', 'Entità debole'], ['ident', 'Associazione identificante'], ['gen', 'Generalizzazione (t,s) = totale e sovrapposta'],
    ['card', '(min,max) vicino a un\'entità = quante istanze di quell\'entità sono legate a una istanza dell\'altra']];
  const spezza = t => { const parole = t.split(' '), out = []; let cur = ''; parole.forEach(p => { if ((cur + ' ' + p).trim().length > 46) { out.push(cur.trim()); cur = p; } else cur += ' ' + p; }); out.push(cur.trim()); return out; };
  const alt = righe.map(r => Math.max(rh, spezza(r[1]).length * 22 + 14)), ys = []; let acc = y + 100;
  alt.forEach(a => { ys.push(acc + a / 2); acc += a; });
  const h = acc - y + 20 + (V1 ? 0 : 56);
  svg.shapes.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff" stroke="${K}" stroke-width="1.8"/>`);
  testoSvg(x + 24, y + 42, V1 ? 'ReWear – Schema E/R versione 1' : 'ReWear – Schema E/R definitivo', 26, { bold: 1 });
  testoSvg(x + 24, y + 70, 'Valishta Hedijan · 5G Informatica · a.s. 2026/2027 · prof. Buccino', 17, { italic: 1 });
  righe.forEach((r, i) => {
    const cy = ys[i], cx = x + 66;
    if (r[0] === 'ent') svg.shapes.push(`<rect x="${cx - 36}" y="${cy - 16}" width="72" height="32" fill="#fff" stroke="${K}" stroke-width="2"/>`);
    if (r[0] === 'weak') svg.shapes.push(`<rect x="${cx - 36}" y="${cy - 16}" width="72" height="32" fill="#fff" stroke="${K}" stroke-width="2"/><rect x="${cx - 30}" y="${cy - 10}" width="60" height="20" fill="none" stroke="${K}" stroke-width="1.5"/>`);
    if (r[0] === 'rel' || r[0] === 'ident') svg.shapes.push(`<polygon points="${cx},${cy - 20} ${cx + 38},${cy} ${cx},${cy + 20} ${cx - 38},${cy}" fill="#fff" stroke="${K}" stroke-width="2"/>` + (r[0] === 'ident' ? `<polygon points="${cx},${cy - 14} ${cx + 27},${cy} ${cx},${cy + 14} ${cx - 27},${cy}" fill="none" stroke="${K}" stroke-width="1.5"/>` : ''));
    if (r[0] === 'att' || r[0] === 'key' || r[0] === 'opt') { svg.shapes.push(`<circle cx="${cx - 20}" cy="${cy}" r="${AR}" fill="${r[0] === 'key' ? K : '#fff'}" stroke="${K}" stroke-width="2"/>`); svg.lines.push(`<line x1="${cx - 10}" y1="${cy}" x2="${cx + 34}" y2="${cy}" stroke="${K}" stroke-width="1.6"/>`); }
    if (r[0] === 'gen') { svg.lines.push(`<line x1="${cx}" y1="${cy + 20}" x2="${cx}" y2="${cy - 4}" stroke="${K}" stroke-width="2.4"/>`); svg.shapes.push(`<polygon points="${cx},${cy - 20} ${cx - 9},${cy - 2} ${cx + 9},${cy - 2}" fill="${K}"/>`); }
    if (r[0] === 'card') testoSvg(cx, cy + 7, '(1,N)', 20, { bold: 1, anchor: 'middle' });
    const righeT = spezza(r[1]);
    righeT.forEach((t, k) => testoSvg(x + 130, cy + 7 + (k - (righeT.length - 1) / 2) * 22, t, 18));
  });
  if (!V1) {
    const ny = acc + 24;
    testoSvg(x + 24, ny, 'Attributi derivati (non memorizzati, calcolati con la vista', 17, { italic: 1 });
    testoSvg(x + 24, ny + 22, 'STATISTICHE_VENDITORE): NumeroVendite, ValutazioneMedia', 17, { italic: 1 });
  }
  const html = `<b style="font-size:24px">${V1 ? 'ReWear – Schema E/R versione 1' : 'ReWear – Schema E/R definitivo'}</b><br><i>Valishta Hedijan · 5G Informatica · a.s. 2026/2027 · prof. Buccino</i><br><br>` +
    ['▭ Entità', '◇ Associazione', '○ Attributo', '● Identificatore (chiave primaria)', '○ Nome (0,1) = attributo opzionale', '▭▭ (doppio rettangolo) Entità debole', '◇◇ (doppio rombo) Associazione identificante', '▲ freccia verso il padre = Generalizzazione (t,s) totale e sovrapposta', '(min,max) vicino a un\'entità = quante istanze di quell\'entità sono legate a una istanza dell\'altra']
      .concat(V1 ? [] : ['<i>Attributi derivati (vista STATISTICHE_VENDITORE): NumeroVendite, ValutazioneMedia</i>']).join('<br>');
  X.push(`<mxCell id="LEG" value="${esc(html)}" style="text;html=1;whiteSpace=wrap;align=left;verticalAlign=top;spacing=16;fillColor=#FFFFFF;strokeColor=#000000;strokeWidth=1.5;fontSize=18;fontColor=#000000;fontFamily=Segoe UI;" vertex="1" parent="1"><mxGeometry x="${x}" y="${y}" width="${w}" height="${h}" as="geometry"/></mxCell>`);
})();

/* =================== OUTPUT =================== */
const body = `<svg xmlns="http://www.w3.org/2000/svg" width="${PW}" height="${PH}" viewBox="0 0 ${PW} ${PH}" font-family="${FONT}" fill="#000"><rect width="${PW}" height="${PH}" fill="#fff"/><g>${svg.lines.join('')}</g><g>${svg.shapes.join('')}</g><g>${svg.text.join('')}</g></svg>`;
fs.writeFileSync(path.join(__dirname, `er_${VER}.svg`), body);
fs.writeFileSync(path.join(__dirname, `er_${VER}.html`), `<!doctype html><html><head><meta charset="utf-8"><title>ReWear E/R ${VER}</title><style>@page{size:${PW}px ${PH}px;margin:0}html,body{margin:0;background:#fff}svg{display:block}</style></head><body>${body}</body></html>`);
const xml = `<mxfile host="app.diagrams.net"><diagram id="er" name="${V1 ? 'E/R ReWear versione 1' : 'E/R ReWear definitivo'}"><mxGraphModel dx="1600" dy="1000" grid="0" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="${PW}" pageHeight="${PH}" background="#FFFFFF" math="0" shadow="0"><root><mxCell id="0"/><mxCell id="1" parent="0"/>${X.join('')}</root></mxGraphModel></diagram></mxfile>`;
fs.writeFileSync(OUT_DRAWIO, xml);
/* posizioni (centri) per il file buildER: stessa disposizione del PDF */
fs.writeFileSync(path.join(__dirname, `er_pos_${VER}.json`), JSON.stringify({ nodi: Object.fromEntries(Object.values(N).map(o => [o.n, [o.x, o.y]])), attributi: POS_ATT }, null, 1));
console.log('ok:', path.basename(OUT_DRAWIO), X.length, 'oggetti draw.io;', `er_${VER}.html`);
