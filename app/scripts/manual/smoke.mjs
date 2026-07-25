#!/usr/bin/env node
/**
 * Cross-platform smoke sequence for the Product API.
 * Prefer this from Windows PowerShell (`npm run smoke`); the .sh scripts remain for Git Bash/Linux.
 */
const BASE_URL = process.env.BASE_URL ?? 'http://localhost:3000';

async function request(method, path, body) {
  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await response.text();
  let json;
  try {
    json = text ? JSON.parse(text) : undefined;
  } catch {
    json = undefined;
  }
  return { status: response.status, text, json };
}

async function main() {
  console.log('==> CREATE');
  const created = await request('POST', '/products', {
    name: 'Wireless Mouse',
    description: 'Ergonomic wireless mouse',
    price: 29.99,
    stock: 100,
  });
  console.log(created.text);
  const productId = created.json?.id;
  if (!productId) {
    throw new Error('Failed to parse product id from create response');
  }

  console.log('\n==> LIST');
  const list = await request('GET', '/products');
  console.log(list.text);

  console.log(`\n==> GET ${productId}`);
  const one = await request('GET', `/products/${productId}`);
  console.log(one.text);

  console.log(`\n==> UPDATE ${productId}`);
  const updated = await request('PATCH', `/products/${productId}`, {
    name: 'Wireless Mouse Pro',
    price: 34.99,
    stock: 80,
  });
  console.log(updated.text);

  console.log(`\n==> DELETE ${productId}`);
  const deleted = await request('DELETE', `/products/${productId}`);
  console.log(`HTTP ${deleted.status}`);

  console.log('\nSmoke sequence completed.');
}

main().catch((error) => {
  console.error(error.message ?? error);
  process.exit(1);
});
