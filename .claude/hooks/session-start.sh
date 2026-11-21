#!/usr/bin/env bash
# Inyecta en el contexto de la sesión el estado verificado y el próximo paso
# de claude-progress.md (todo lo que hay antes del primer separador '---').
set -euo pipefail

progress="${CLAUDE_PROJECT_DIR:-.}/claude-progress.md"

if [[ ! -f "$progress" ]]; then
  echo "AVISO: no existe claude-progress.md; la sesión arranca sin estado previo."
  exit 0
fi

echo "== Contexto de continuidad (claude-progress.md) =="
awk '/^## Estado verificado actual/{p=1} /^---$/{exit} p' "$progress"
echo "Siguiente lectura obligatoria: EXECUTION-PLAN.md"
