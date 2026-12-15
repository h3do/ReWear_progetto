#!/bin/sh
# Esegue davvero rewear.sql e test_vincoli.sql su MariaDB/MySQL e salva l'esito in 04_.../risultato_test_sql.txt
# Uso (Git Bash):  sh _strumenti/esegui_test_sql.sh [porta]     (porta di default 3306 = XAMPP)
# ATTENZIONE: cancella e ricrea il database "rewear".
cd "$(dirname "$0")/.."
P=${1:-3306}; M=/c/xampp/mysql/bin/mysql.exe; SQL=04_2026-12-04_ER_definitivo_e_SQL
OUT=$SQL/risultato_test_sql.txt
{
  echo "ReWear – esito dei test SQL ($(date '+%d/%m/%Y %H:%M'))"; "$M" -u root -P "$P" -N -e "SELECT CONCAT('Server: ', VERSION())"
  echo; echo "=== 1) rewear.sql (struttura, dati, trigger, vista, query di esempio e di coerenza) ==="
  "$M" -u root -P "$P" --default-character-set=utf8mb4 -t < "$SQL/rewear.sql" 2>&1; echo "codice di uscita: $?"
  echo; echo "=== 2) test_vincoli.sql (ogni istruzione 1-15 DEVE dare errore; poi il flusso corretto deve riuscire) ==="
  "$M" -u root -P "$P" --default-character-set=utf8mb4 --force -t rewear < "$SQL/test_vincoli.sql" 2>&1
  echo; echo "Errori attesi: 15. Errori ottenuti: (conta le righe che iniziano con ERROR qui sopra)"
} > "$OUT"
echo "Scritto $OUT"; grep -c '^ERROR' "$OUT"
