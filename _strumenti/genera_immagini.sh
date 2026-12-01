#!/bin/bash
# ATTENZIONE: ora img/articoli contiene FOTO VERE (Pexels, vedi docs/CREDITI_FOTO.md). Rilanciare questo script le sostituisce con le illustrazioni.
# Genera le foto segnaposto degli articoli e le icone della PWA con Edge headless.
E="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
S=$(cygpath -m "$(cd "$(dirname "$0")" && pwd)"); OUT="$S/../05_2026-12-09_PWA/rewear"
while read nome hash; do
  "$E" --headless=new --disable-gpu --hide-scrollbars --window-size=600,750 --screenshot="$OUT/img/articoli/$nome.jpg" "file:///$S/foto.html#$hash" >/dev/null 2>&1
done < "$S/lista_foto.txt"
for spec in "icon-192 192 0" "icon-512 512 0" "icon-maskable-512 512 1" "apple-touch-icon 180 0"; do set -- $spec
  "$E" --headless=new --disable-gpu --hide-scrollbars --window-size=$2,$2 --screenshot="$OUT/icons/$1.png" "file:///$S/icona.html#$2|$3" >/dev/null 2>&1
done
ls "$OUT/img/articoli" | wc -l; ls "$OUT/icons"
