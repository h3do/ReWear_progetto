// Ricostruisce C:\Progetto VALISHTA\CONSEGNA_FINALE_REWEAR:
//   1_DA_CONSEGNARE_ALLA_PROF = i file da caricare su Classroom, una cartella per compito, prefisso AS2627.5G.ValishtaHedijan.
//   2_SOLO_PER_ME = copione, presentazione, log, mini-E/R, esiti dei test (non si caricano). LEGGIMI_PRIMA.md non viene toccato.
// Uso: node _strumenti/prepara_consegna_finale.js   (prima: node _strumenti/documenti.js e bash _strumenti/stampa_pdf.sh)
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'), BASE = path.join(R, '..');
const F = path.join(BASE, 'CONSEGNA_FINALE_REWEAR');
const C = path.join(F, '1_DA_CONSEGNARE_ALLA_PROF'), P = path.join(F, '2_SOLO_PER_ME');
const PRE = 'AS2627.5G.ValishtaHedijan.';
const S04 = '04_2026-12-04_ER_definitivo_e_SQL';

const LISTA = {
  '1_Descrizione_tema': [['01_2026-11-20_descrizione_tema/ReWear_Descrizione_tema_ed_entita_candidate.pdf', 'Descrizione_tema.pdf']],
  '2_Entita_e_attributi': [['02_2026-11-25_entita_e_attributi/ReWear_Tabelle_entita_attributi.pdf', 'Entita_e_attributi.pdf']],
  '3_ER_versione_1': [
    ['03_2026-11-27_ER_v1/ReWear_ER_v1.pdf', 'ER_v1_diagramma.pdf'],
    ['03_2026-11-27_ER_v1/ReWear_ER_v1.png', 'ER_v1_diagramma.png'],
    ['03_2026-11-27_ER_v1/ReWear_ER_v1_spiegazione.pdf', 'ER_v1_spiegazione.pdf'],
    ['03_2026-11-27_ER_v1/ReWear_ER_v1.drawio', 'ER_v1_modificabile.drawio'],
    ['03_2026-11-27_ER_v1/ReWear_ER_v1.erschema', 'ER_v1_modificabile.erschema']],
  '4_ER_definitivo_e_SQL': [
    [`${S04}/ReWear_ER_definitivo.pdf`, 'ER_definitivo_diagramma.pdf'],
    [`${S04}/ReWear_ER_definitivo.png`, 'ER_definitivo_diagramma.png'],
    [`${S04}/ReWear_ER_definitivo.drawio`, 'ER_definitivo_modificabile.drawio'],
    [`${S04}/ReWear_ER_definitivo.erschema`, 'ER_definitivo_modificabile.erschema'],
    [`${S04}/ReWear_ER_definitivo_convenzione_buildER.erschema`, 'ER_definitivo_per_Traduci_buildER.erschema'],
    [`${S04}/ReWear_ER_definitivo_e_schema_logico.pdf`, 'ER_definitivo_e_schema_logico.pdf'],
    [`${S04}/ReWear_Modello_Logico.pdf`, 'Modello_logico.pdf'],
    [`${S04}/rewear.sql`, 'Database.sql'],
    [`${S04}/test_vincoli.sql`, 'Test_vincoli.sql'],
    [`${S04}/risultato_test_sql.txt`, 'Risultato_test_sql.txt'],
    [`${S04}/VERIFICA_buildER.txt`, 'Verifica_buildER.txt']],
  '6_Prodotto_finale': [['06_2026-12-10_consegna_finale/ReWear_Documento_finale.pdf', 'Documento_finale.pdf']],
};
const LINK = `Progetto individuale "Progettare un database" - Hedijan Valishta, classe 5G, a.s. 2026/27
Tema D - Vendita dell'usato: ReWear

App PWA (online, installabile su telefono e PC):
https://h3do.github.io/rewear/

Repository GitHub (codice, README, diagramma E/R, file modificabili, SQL, test):
https://github.com/h3do/rewear

Video tutorial (3-5 minuti):
INCOLLA QUI IL LINK DEL VIDEO

Utenti di prova nell'app: giulia.m (venditrice) e marco_99 (acquirente). Non servono password.
`;
const COSA = `COSA CONSEGNARE SU CLASSROOM – Hedijan Valishta, 5G (ReWear, tema D)
Ogni cartella = un compito di Classroom. Carica i file della cartella in quel compito.

1_Descrizione_tema (20/11)    → ${PRE}Descrizione_tema.pdf
2_Entita_e_attributi (25/11)  → ${PRE}Entita_e_attributi.pdf
3_ER_versione_1 (27/11)       → ${PRE}ER_v1_diagramma.pdf (+ .png), ${PRE}ER_v1_spiegazione.pdf
                                 facoltativi (modificabili): ${PRE}ER_v1_modificabile.drawio / .erschema
4_ER_definitivo_e_SQL (04/12) → ${PRE}ER_definitivo_diagramma.pdf (+ .png)
                                 ${PRE}ER_definitivo_modificabile.drawio  (draw.io: app.diagrams.net › Apri da › Dispositivo)
                                 ${PRE}ER_definitivo_modificabile.erschema (buildER: Importa/Esporta › Importa schema .erschema)
                                 ${PRE}ER_definitivo_e_schema_logico.pdf, ${PRE}Modello_logico.pdf
                                 ${PRE}Database.sql, ${PRE}Test_vincoli.sql, ${PRE}Risultato_test_sql.txt
                                 facoltativi: ${PRE}ER_definitivo_per_Traduci_buildER.erschema, ${PRE}Verifica_buildER.txt
5_App_online (09/12)          → ${PRE}Link.txt (link dell'app e del repository)
6_Prodotto_finale (10/12)     → ${PRE}Documento_finale.pdf + ${PRE}Link.txt CON IL LINK DEL VIDEO (da aggiungere)

NON si caricano: tutto quello che sta in 2_SOLO_PER_ME (copione, presentazione, mini-E/R di prova, esiti dei test dell'app).
Log del venerdì: scrivilo tu partendo da 2_SOLO_PER_ME/Modello_log_del_venerdi.md e caricalo dove lo chiede la prof.
`;

fs.rmSync(C, { recursive: true, force: true });
let n = 0;
for (const [dir, files] of Object.entries(LISTA)) {
  fs.mkdirSync(path.join(C, dir), { recursive: true });
  for (const [src, dst] of files) { fs.copyFileSync(path.join(R, src), path.join(C, dir, PRE + dst)); n++; }
}
for (const dir of ['5_App_online', '6_Prodotto_finale']) {
  fs.mkdirSync(path.join(C, dir), { recursive: true });
  fs.writeFileSync(path.join(C, dir, PRE + 'Link.txt'), LINK.replace(/\n/g, '\r\n')); n++;
}
fs.writeFileSync(path.join(C, 'COSA_CONSEGNARE.txt'), COSA.replace(/\n/g, '\r\n'));

fs.rmSync(P, { recursive: true, force: true }); fs.mkdirSync(P, { recursive: true });
for (const [src, dst] of [['06_2026-12-10_consegna_finale/ReWear_Copione_video.pdf', 'ReWear_Copione_video.pdf'],
  ['07_2026-12-10_11_presentazione/ReWear_Presentazione_orale.pdf', 'ReWear_Presentazione_orale_e_domande.pdf'],
  ['08_log_settimanale/Modello_log_del_venerdi.md', 'Modello_log_del_venerdi.md'],
  [`${S04}/mini_ER_di_prova/MiniER_esercizio.pdf`, 'Ripasso_MiniER_esercizio.pdf'],
  [`${S04}/mini_ER_di_prova/MiniER_soluzione.pdf`, 'Ripasso_MiniER_soluzione.pdf'],
  ['05_2026-12-09_PWA/risultato_test_app.txt', 'Esito_test_app.txt'],
  ['05_2026-12-09_PWA/Istruzioni_pubblicazione_GitHub.pdf', 'Istruzioni_pubblicazione_GitHub.pdf']])
  fs.copyFileSync(path.join(R, src), path.join(P, dst));
console.log(`CONSEGNA_FINALE_REWEAR: ${n} file per la prof + COSA_CONSEGNARE.txt; 2_SOLO_PER_ME: ${fs.readdirSync(P).length} file`);
