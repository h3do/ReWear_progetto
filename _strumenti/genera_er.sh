#!/bin/bash
# Genera E/R v1 e definitivo: .drawio (modificabile), .png e .pdf
E="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
R=$(cd "$(dirname "$0")/.." && pwd); S=$(cygpath -m "$R/_strumenti")
for v in v1 def; do
  if [ $v = v1 ]; then D="$R/03_2026-11-27_ER_v1"; N="ReWear_ER_v1"; else D="$R/04_2026-12-04_ER_definitivo_e_SQL"; N="ReWear_ER_definitivo"; fi
  M=$(cygpath -m "$D")
  "$E" --headless=new --disable-gpu --hide-scrollbars --window-size=2450,1600 --screenshot="$M/$N.png" "file:///$S/er.html#$v" >/dev/null 2>&1
  "$E" --headless=new --disable-gpu --dump-dom "file:///$S/er.html#$v" 2>/dev/null | sed -n 's/.*<pre id="b64">\([^<]*\)<\/pre>.*/\1/p' | base64 -d > "$D/$N.drawio"
  "$E" --headless=new --disable-gpu --no-pdf-header-footer --print-to-pdf="$M/$N.pdf" "file:///$S/er.html#$v" >/dev/null 2>&1
done
ls -la "$R/03_2026-11-27_ER_v1" "$R/04_2026-12-04_ER_definitivo_e_SQL"
