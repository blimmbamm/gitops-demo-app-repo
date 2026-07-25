#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=_base-url.sh
source "${SCRIPT_DIR}/_base-url.sh"

PRODUCT_ID="${1:-}"

if [[ -z "${PRODUCT_ID}" ]]; then
  echo "Usage: $0 <product-id>" >&2
  exit 1
fi

curl -sS -X PATCH "${BASE_URL}/products/${PRODUCT_ID}" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Wireless Mouse Pro",
    "price": 34.99,
    "stock": 80
  }'
echo
