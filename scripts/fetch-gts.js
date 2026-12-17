#!/usr/bin/env node
'use strict';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const fs = require('fs');
// eslint-disable-next-line @typescript-eslint/no-require-imports
const path = require('path');

// Public WooCommerce Store API of GT Spirit (no key needed).
const BASE_URL = 'https://www.gts-models.com/wp-json/wc/store/products';
const PER_PAGE = 100;
const OUTPUT_PATH = path.join(__dirname, '..', 'src', 'data', 'gts-products.json');
const DELAY_MS = 2000;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchPage(page) {
  const res = await fetch(`${BASE_URL}?per_page=${PER_PAGE}&page=${page}`, {
    headers: { Accept: 'application/json', 'User-Agent': 'Mozilla/5.0' },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} on page ${page}`);
  return { products: await res.json(), pages: Number(res.headers.get('x-wp-totalpages')) || 1 };
}

// Keep only what the site uses: the full API answer is mostly HTML descriptions.
const slim = (p) => ({
  id: p.id,
  name: p.name,
  reference: p.sku,
  url: p.permalink,
  price: Number(p.prices.price) / 10 ** p.prices.currency_minor_unit || null,
  images: p.images.map((img) => ({ url: img.src, thumbnail: img.thumbnail })),
});

async function main() {
  const result = {};
  let total = 0;

  for (let page = 1, pages = 1; page <= pages; page++) {
    const data = await fetchPage(page);
    pages = data.pages;
    console.log(`page ${page}/${pages}: ${data.products.length} products`);

    for (const p of data.products) {
      const brand = p.categories[0]?.slug ?? 'autres';
      (result[brand] ??= []).push(slim(p));
      total++;
    }
    if (page < pages) await sleep(DELAY_MS);
  }

  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(result, null, 2) + '\n');
  console.log(`Saved ${total} products (${Object.keys(result).length} brands) to ${path.relative(process.cwd(), OUTPUT_PATH)}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
