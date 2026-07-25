#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=_base-url.sh
source "${SCRIPT_DIR}/_base-url.sh"

curl -sS "${BASE_URL}/products"
echo
