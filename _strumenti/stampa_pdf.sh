#!/bin/bash
# Stampa i documenti HTML in PDF (via cartella temporanea: i percorsi lunghi bloccano Edge).
E="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
R=$(cd "$(dirname "$0")/.." && pwd); H=$(cygpath -m "$R/_strumenti/doc_html"); T=$(cygpath -m "$TEMP")/rg; mkdir -p "$T"
while read src dest; do
  "$E" --headless=new --disable-gpu --no-pdf-header-footer --virtual-time-budget=3000 --print-to-pdf="$T/out.pdf" "file:///$H/$src.html" >/dev/null 2>&1
  mv "$T/out.pdf" "$R/$dest" && echo "ok  $dest"
done <<'LISTA'
01_descrizione 01_2026-11-20_descrizione_tema/ReWear_Descrizione_tema_ed_entita_candidate.pdf
02_entita_attributi 02_2026-11-25_entita_e_attributi/ReWear_Tabelle_entita_attributi.pdf
03_er_v1 03_2026-11-27_ER_v1/ReWear_ER_v1_spiegazione.pdf
04_er_definitivo_logico 04_2026-12-04_ER_definitivo_e_SQL/ReWear_ER_definitivo_e_schema_logico.pdf
04_minier_esercizio 04_2026-12-04_ER_definitivo_e_SQL/mini_ER_di_prova/MiniER_esercizio.pdf
04_minier_soluzione 04_2026-12-04_ER_definitivo_e_SQL/mini_ER_di_prova/MiniER_soluzione.pdf
05_pubblicazione 05_2026-12-09_PWA/Istruzioni_pubblicazione_GitHub.pdf
06_documento_finale 06_2026-12-10_consegna_finale/ReWear_Documento_finale.pdf
06_copione_video 06_2026-12-10_consegna_finale/ReWear_Copione_video.pdf
07_presentazione 07_2026-12-10_11_presentazione/ReWear_Presentazione_orale.pdf
08_modello_logico 04_2026-12-04_ER_definitivo_e_SQL/ReWear_Modello_Logico.pdf
09_log_settimanale 08_log_settimanale/ReWear_Log_settimanale.pdf
10_guida_personale 07_2026-12-10_11_presentazione/ReWear_Guida_personale.pdf
LISTA
