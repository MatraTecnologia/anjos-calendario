#!/usr/bin/env bash
# Envia a pasta material/ local para o calendário publicado (um arquivo por vez).
# Uso: bash enviar-material.sh https://anjoscolchoesesofas-calendario.zyazgb.easypanel.host
# Pula arquivos que já existem no servidor (mesmo nome e tamanho).
set -u
URL="${1:?informe a URL do calendario}"
cd "$(dirname "$0")/material" || exit 1
ok=0; pulou=0; falhou=0
while IFS= read -r -d '' f; do
  f="${f#./}"; id="${f%%/*}"; nome="${f#*/}"
  [[ "$nome" == */* || "$nome" == ".gitkeep" ]] && continue
  tam=$(stat -c %s "$f")
  enc=$(python -c 'import sys,urllib.parse;import re;n=re.sub(r"[^\w. -]","_",sys.argv[1]).lstrip(".") or "arquivo";print(urllib.parse.quote(n))' "$nome")
  remoto=$(curl -sI "$URL/api/material/$id/$enc" | tr -d '\r' | awk -F': ' 'tolower($1)=="content-length"{print $2}')
  if [[ "$remoto" == "$tam" ]]; then pulou=$((pulou+1)); continue; fi
  echo "-> $f ($((tam/1048576)) MB)"
  if curl -sf --max-time 1800 -F "arquivos=@$f" "$URL/api/material/$id" >/dev/null; then ok=$((ok+1)); else echo "   FALHOU"; falhou=$((falhou+1)); fi
done < <(find . -mindepth 2 -type f -not -path './.*' -print0)
echo "enviados: $ok | ja existiam: $pulou | falharam: $falhou"
