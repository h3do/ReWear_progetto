// Ricostruisce C:\Progetto VALISHTA\CONSEGNA_PROF_FINALE: i file da caricare su Classroom, uno per compito,
// tutti con il prefisso AS2627.5G.ValishtaHedijan. — e PER_TE_non_mandare (copione, presentazione).
// Uso: node _strumenti/prepara_consegna_finale.js   (prima: node _strumenti/documenti.js e bash _strumenti/stampa_pdf.sh)
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'), BASE = path.join(R, '..');
const C = path.join(BASE, 'CONSEGNA_PROF_FINALE'), P = path.join(BASE, 'PER_TE_non_mandare');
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

NON si caricano: copione del video e presentazione orale (sono in PER_TE_non_mandare), il mini-E/R (si fa in classe).
Log del venerdì: scrivilo tu con PER_TE_non_mandare/Modello_log_del_venerdi.md e caricalo dove lo chiede la prof.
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

fs.mkdirSync(P, { recursive: true });
for (const [src, dst] of [['06_2026-12-10_consegna_finale/ReWear_Copione_video.pdf', 'ReWear_Copione_video.pdf'],
  ['07_2026-12-10_11_presentazione/ReWear_Presentazione_orale.pdf', 'ReWear_Presentazione_orale.pdf']])
  fs.copyFileSync(path.join(R, src), path.join(P, dst));
console.log(`CONSEGNA_PROF_FINALE: ${n} file + COSA_CONSEGNARE.txt; PER_TE_non_mandare aggiornata`);
