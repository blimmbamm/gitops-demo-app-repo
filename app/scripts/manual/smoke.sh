#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=_base-url.sh
source "${SCRIPT_DIR}/_base-url.sh"
export BASE_URL

echo "==> CREATE"
CREATE_RESPONSE="$("${SCRIPT_DIR}/01-create-product.sh")"
echo "${CREATE_RESPONSE}"

PRODUCT_ID="$(printf '%s' "${CREATE_RESPONSE}" | sed -n 's/.*"id"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' | head -n 1)"

if [[ -z "${PRODUCT_ID}" ]]; then
  echo "Failed to parse product id from create response" >&2
  exit 1
fi

echo
echo "==> LIST"
"${SCRIPT_DIR}/02-list-products.sh"

echo
echo "==> GET ${PRODUCT_ID}"
"${SCRIPT_DIR}/03-get-product.sh" "${PRODUCT_ID}"

echo
echo "==> UPDATE ${PRODUCT_ID}"
"${SCRIPT_DIR}/04-update-product.sh" "${PRODUCT_ID}"

echo
echo "==> DELETE ${PRODUCT_ID}"
"${SCRIPT_DIR}/05-delete-product.sh" "${PRODUCT_ID}"

echo
echo "Smoke sequence completed."
