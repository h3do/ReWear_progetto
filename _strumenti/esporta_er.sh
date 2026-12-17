#!/bin/bash
# Esporta i due E/R in PDF vettoriale e PNG (dopo node er_nanni.js def|v1) e ritaglia i particolari usati nei documenti.
E="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"; cd "$(dirname "$0")/.."; T=$(cygpath -m "$TEMP")/rg; mkdir -p "$T"; H=$(cygpath -m "$PWD/_strumenti")
for v in def:04_2026-12-04_ER_definitivo_e_SQL/ReWear_ER_definitivo v1:03_2026-11-27_ER_v1/ReWear_ER_v1; do k=${v%%:*}; d=${v#*:}
"$E" --headless=new --disable-gpu --no-pdf-header-footer --print-to-pdf="$T/er.pdf" "file:///$H/er_$k.html" >/dev/null 2>&1; mv "$T/er.pdf" "$d.pdf"
"$E" --headless=new --disable-gpu --hide-scrollbars --window-size=3300,2260 --force-device-scale-factor=2 --screenshot="$T/er.png" "file:///$H/er_$k.html" >/dev/null 2>&1; mv "$T/er.png" "$d.png"; done
mkdir -p _strumenti/ritagli; py -3 -I -c "
from PIL import Image
for k,f in (('def','04_2026-12-04_ER_definitivo_e_SQL/ReWear_ER_definitivo.png'),('v1','03_2026-11-27_ER_v1/ReWear_ER_v1.png')):
    im=Image.open(f).convert('RGB')
    for n,b in dict(utenti=(415,95,1115,410),articolo=(10,425,690,1128),acquisto=(690,344,1600,1110),chat=(600,20,1600,270),foto=(15,1010,700,1128)).items():
        if k=='v1' and n=='chat': continue
        c=im.crop(tuple(x*4 for x in b)); c.thumbnail((2400,2400)); c.save('_strumenti/ritagli/%s_%s.png'%(k,n))
"
ls _strumenti/ritagli
