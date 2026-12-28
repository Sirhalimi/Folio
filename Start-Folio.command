#!/bin/zsh
cd "${0:A:h}"
export PATH="/opt/homebrew/opt/node@22/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
if curl -sf --max-time 2 http://127.0.0.1:4196/ | grep -q 'فولیو'; then
  open http://127.0.0.1:4196/
else
  (sleep 1;open http://127.0.0.1:4196/) &
  exec node server.mjs
fi
