#!/bin/bash
# Schermate reali di ReWear (server locale acceso su :8765). Le pagine private passano da _login.html (solo per le foto).
E="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
R=$(cd "$(dirname "$0")" && pwd); O=$(cygpath -m "$R/schermate"); mkdir -p "$R/schermate"; rm -f "$R"/schermate/*.png
A="$R/../05_2026-12-09_PWA/rewear"; cp "$R/_login.html" "$A/_login.html"; trap 'rm -f "$A/_login.html"' EXIT
enc(){ node -e "process.stdout.write(encodeURIComponent(process.argv[1]))" "$1"; }
pc(){ "$E" --headless=new --disable-gpu --hide-scrollbars --virtual-time-budget=6000 --window-size=1440,1000 --screenshot="$O/$1.png" "http://localhost:8765/_login.html?u=$2&chiudi=1&p=$(enc "$3")" >/dev/null 2>&1; echo "$1"; }
tel(){ "$E" --headless=new --disable-gpu --hide-scrollbars --virtual-time-budget=6000 --window-size=500,940 --screenshot="$O/$1.png" "http://localhost:8765/_login.html?u=$2&chiudi=1&p=$(enc "$3")" >/dev/null 2>&1; echo "$1"; }
pc pc_01_home "" index.html
pc pc_02_catalogo 2 "catalogo.html?cat=2&max=40&ord=prezzo-cresc"
pc pc_03_articolo 2 "articolo.html?id=1"
pc pc_04_vendi 1 vendi.html
pc pc_05_pagamento 2 "pagamento.html?id=6"
pc pc_06_messaggi 2 "messaggi.html?c=1"
pc pc_07_ordine 2 "ordine.html?id=1"
pc pc_08_profilo 2 "profilo.html?id=1#recensioni"
pc pc_09_preferiti 2 preferiti.html
pc pc_10_accedi "" accedi.html
tel tel_01_home "" index.html
tel tel_02_catalogo 2 "catalogo.html?cat=1"
tel tel_03_articolo 2 "articolo.html?id=2"
tel tel_04_vendi 1 vendi.html
tel tel_06_messaggi 2 "messaggi.html?c=1"
tel tel_07_ordine 2 "ordine.html?id=1"
ls "$R/schermate" | wc -l
