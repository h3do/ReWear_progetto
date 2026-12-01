#!/bin/bash
# Apre ogni pagina (anonimo e utente 2) con Edge headless e segnala errori JS e pagine vuote. Serve il server su :8765 e _login.html.
E="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
enc(){ node -e "process.stdout.write(encodeURIComponent(process.argv[1]))" "$1"; }
for p in index.html catalogo.html "catalogo.html?cat=5" "catalogo.html?q=giacca" "articolo.html?id=1" "articolo.html?id=17" "articolo.html?id=999" vendi.html "pagamento.html?id=6" "pagamento.html?id=1" messaggi.html "messaggi.html?c=1" "ordine.html?id=1" "ordine.html?id=2" profilo.html "profilo.html?id=1" "profilo.html?id=5" preferiti.html accedi.html aiuto.html; do
 for u in "" 2; do
  out=$("$E" --headless=new --disable-gpu --enable-logging=stderr --v=0 --virtual-time-budget=4000 --dump-dom "http://localhost:8765/_login.html?u=$u&p=$(enc "$p")" 2>/tmp/err.txt)
  err=$(grep -E "Uncaught|TypeError|ReferenceError|SyntaxError" /tmp/err.txt | head -2 | tr '\n' ' ')
  tit=$(echo "$out" | grep -o '<title>[^<]*' | sed 's/<title>//')
  n=$(echo "$out" | sed -n '/<main id="contenuto">/,/<\/main>/p' | sed 's/<[^>]*>//g' | tr -s ' \n' | wc -c)
  printf "%-5s %-24s %-28s main:%5s %s\n" "${u:-anon}" "$p" "$tit" "$n" "$err"
 done
done
