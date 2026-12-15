// Crea le due cartelle definitive in C:\Progetto VALISHTA:
//   REWEAR_VALISHTA_HEDIJAN_CONSEGNA_PROF       = solo i file da caricare su Classroom (uno per compito)
//   REWEAR_VALISHTA_HEDIJAN_MATERIALE_PERSONALE = discorso, copione, guida, file modificabili, SQL, test, backup
// Uso (dalla cartella ReWear_progetto): node _strumenti/documenti.js && bash _strumenti/stampa_pdf.sh && node _strumenti/prepara_consegna_definitiva.js
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'), BASE = path.join(R, '..');
const PROF = path.join(BASE, 'REWEAR_VALISHTA_HEDIJAN_CONSEGNA_PROF'), PERS = path.join(BASE, 'REWEAR_VALISHTA_HEDIJAN_MATERIALE_PERSONALE');
const PRE = 'AS2627.5G.ValishtaHedijan.';
const S03 = '03_2026-11-27_ER_v1', S04 = '04_2026-12-04_ER_definitivo_e_SQL', S06 = '06_2026-12-10_consegna_finale', S07 = '07_2026-12-10_11_presentazione';
const APP = 'https://h3do.github.io/rewear/', REPO = 'https://github.com/h3do/rewear';
const SEGNAPOSTO = '>>> DA INSERIRE: il video non è ancora stato registrato. Incolla qui il link (Google Drive o YouTube «non in elenco») <<<';
const cp = (src, dir, nome) => { const d = path.join(dir); fs.mkdirSync(d, { recursive: true }); const s = path.join(R, src); if (!fs.existsSync(s)) throw new Error('manca ' + src); fs.copyFileSync(s, path.join(d, nome)); };
const txt = (dir, nome, t) => { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, nome), t.replace(/\n/g, '\r\n')); };
for (const d of [PROF, PERS]) fs.rmSync(d, { recursive: true, force: true });

/* ---------- cartella per la prof ---------- */
const P = n => path.join(PROF, n);
cp('01_2026-11-20_descrizione_tema/ReWear_Descrizione_tema_ed_entita_candidate.pdf', P('01_Descrizione_del_tema_20-11'), PRE + 'Descrizione_tema.pdf');
cp('02_2026-11-25_entita_e_attributi/ReWear_Tabelle_entita_attributi.pdf', P('02_Entita_e_attributi_25-11'), PRE + 'Entita_e_attributi.pdf');
cp(`${S03}/ReWear_ER_v1.pdf`, P('03_ER_versione_1_27-11'), PRE + 'ER_v1_diagramma.pdf');
cp(`${S03}/ReWear_ER_v1.erschema`, P('03_ER_versione_1_27-11'), PRE + 'ER_v1_buildER.erschema');
cp(`${S03}/ReWear_ER_v1_spiegazione.pdf`, P('03_ER_versione_1_27-11'), PRE + 'ER_v1_spiegazione.pdf');
cp(`${S04}/ReWear_ER_definitivo.pdf`, P('04_ER_definitivo_04-12'), PRE + 'ER_definitivo_diagramma.pdf');
cp(`${S04}/ReWear_ER_definitivo.erschema`, P('04_ER_definitivo_04-12'), PRE + 'ER_definitivo_buildER.erschema');
cp(`${S04}/ReWear_ER_definitivo_e_schema_logico.pdf`, P('04_ER_definitivo_04-12'), PRE + 'ER_definitivo_spiegazione_e_schema_logico.pdf');
txt(P('05_App_online_09-12'), PRE + 'Link_app_e_GitHub.txt',
`ReWear - Hedijan Valishta - Classe 5G Informatica - prof. Buccino - a.s. 2026/2027
Tema D: vendita dell'usato

App PWA online (GitHub Pages): ${APP}
Repository GitHub:             ${REPO}
`);
cp(`${S06}/ReWear_Documento_finale.pdf`, P('06_Prodotto_finale_10-12'), PRE + 'Documento_finale.pdf');
txt(P('06_Prodotto_finale_10-12'), PRE + 'Link_prodotto_finale.txt',
`ReWear - Hedijan Valishta - Classe 5G Informatica - prof. Buccino - a.s. 2026/2027
Tema D: vendita dell'usato

1. App PWA online:      ${APP}
2. Repository GitHub:   ${REPO}   (codice, diagramma E/R nella cartella docs, README)
3. Video tutorial:      ${SEGNAPOSTO}
4. Documento PDF:       ${PRE}Documento_finale.pdf (allegato)
`);
cp('08_log_settimanale/ReWear_Log_settimanale.pdf', P('07_Log_settimanale'), PRE + 'Log_settimanale.pdf');

/* ---------- cartella personale ---------- */
const Q = n => path.join(PERS, n);
cp(`${S07}/ReWear_Presentazione_orale.pdf`, Q('01_Presentazione_e_domande'), 'Discorso_5_minuti_e_domande_con_risposte.pdf');
cp(`${S06}/ReWear_Copione_video.pdf`, Q('02_Video_tutorial'), 'Copione_video_3-5_minuti.pdf');
cp(`${S07}/ReWear_Guida_personale.pdf`, Q('03_Guida_di_studio'), 'Guida_entita_relazioni_buildER_SQL.pdf');
cp(`${S04}/ReWear_Modello_Logico.pdf`, Q('03_Guida_di_studio'), 'Schema_logico_spiegato.pdf');
cp(`${S04}/ReWear_ER_definitivo.drawio`, Q('04_ER_modificabili'), 'ER_definitivo.drawio');
cp(`${S03}/ReWear_ER_v1.drawio`, Q('04_ER_modificabili'), 'ER_v1.drawio');
cp(`${S04}/ReWear_ER_definitivo_convenzione_buildER.erschema`, Q('04_ER_modificabili'), 'ER_definitivo_per_Traduci_buildER.erschema');
cp(`${S04}/ReWear_ER_definitivo.png`, Q('04_ER_modificabili'), 'ER_definitivo.png');
cp(`${S03}/ReWear_ER_v1.png`, Q('04_ER_modificabili'), 'ER_v1.png');
cp(`${S04}/VERIFICA_buildER.txt`, Q('04_ER_modificabili'), 'Verifica_buildER.txt');
cp(`${S04}/rewear.sql`, Q('05_Database_SQL'), 'Database_rewear.sql');
cp(`${S04}/test_vincoli.sql`, Q('05_Database_SQL'), 'Test_vincoli.sql');
cp(`${S04}/risultato_test_sql.txt`, Q('05_Database_SQL'), 'Risultato_test_sql.txt');
cp('05_2026-12-09_PWA/risultato_test_app.txt', Q('06_Test_app'), 'Esito_test_app.txt');
cp(`${S04}/mini_ER_di_prova/MiniER_esercizio.pdf`, Q('07_Ripasso_mini_ER'), 'MiniER_esercizio.pdf');
cp(`${S04}/mini_ER_di_prova/MiniER_soluzione.pdf`, Q('07_Ripasso_mini_ER'), 'MiniER_soluzione.pdf');
cp('05_2026-12-09_PWA/Istruzioni_pubblicazione_GitHub.pdf', Q('08_GitHub'), 'Istruzioni_pubblicazione_GitHub.pdf');
const conta = d => fs.readdirSync(d, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? conta(path.join(d, e.name)) : 1), 0);
console.log(`prof: ${conta(PROF)} file; personale: ${conta(PERS)} file (backup e ISTRUZIONI_CONSEGNA.md si aggiungono a parte)`);
