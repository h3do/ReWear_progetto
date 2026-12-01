#!/bin/bash
E="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
R=$(cd "$(dirname "$0")" && pwd); O=$(cygpath -m "$R/schermate")
shot(){ "$E" --headless=new --disable-gpu --hide-scrollbars --virtual-time-budget=5000 --window-size=470,930 --screenshot="$O/$1.png" "http://localhost:8765/_telefono.html#$2" >/dev/null 2>&1; echo "$1 ok"; }
shot tel_01_home index.html
shot tel_02_catalogo "catalogo.html%3Fcat%3D3"
shot tel_03_articolo "articolo.html%3Fid%3D2"
shot tel_04_vendi vendi.html
shot tel_06_messaggi "messaggi.html%3Fc%3D1"
shot tel_07_ordine "ordine.html%3Fid%3D1"
