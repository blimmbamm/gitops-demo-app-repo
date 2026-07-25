#!/usr/bin/env bash
# Resolve API base URL. Under WSL, localhost often is not the Windows host where Nest runs.
if [[ -z "${BASE_URL:-}" ]]; then
  if grep -qiE 'microsoft|wsl' /proc/version 2>/dev/null; then
    if curl -sS -o /dev/null -m 1 "http://127.0.0.1:3000/products" 2>/dev/null; then
      BASE_URL="http://127.0.0.1:3000"
    else
      WIN_HOST="$(grep -m1 '^nameserver' /etc/resolv.conf | awk '{print $2}')"
      BASE_URL="http://${WIN_HOST}:3000"
    fi
  else
    BASE_URL="http://localhost:3000"
  fi
fi
