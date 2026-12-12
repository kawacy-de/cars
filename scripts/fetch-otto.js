#!/usr/bin/env node
'use strict';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const fs = require("fs");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const path = require('path');

const brands = [
  "alfa-romeo",
  "alpine",
  "audi",
  "bmw",
  "citroën",
  "fiat",
  "ford",
  "honda",
  "hyundai",
  "mercedes-benz",
  "mini",
  "nissan",
  "peugeot",
  "renault",
  "seat",
  "skoda",
  "subaru",
  "suzuki",
  "toyota",
  "volkswagen",
  "volvo",
]

const BASE_URL = 'https://otto-models.com/fr/catalogue';
const OUTPUT_PATH = path.join(__dirname, '..', 'src', 'data', 'otto-products.json');
const DELAY_MS = 2000;
// Max pages: `npm run fetch:otto -- 5` or `MAX_PAGES=5 npm run fetch:otto` (default 100)
const MAX_PAGES = Number(process.argv[2] ?? process.env.MAX_PAGES ?? 100);

if (!Number.isInteger(MAX_PAGES) || MAX_PAGES < 1) {
  console.error('Max pages must be a positive integer, e.g. npm run fetch:otto -- 5');
  process.exit(1);
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchPage(brand, page) {
  const res = await fetch(`${BASE_URL}/${brand}?page=${page}&from-xhr`, {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} on ${brand} page ${page}`);
  return res.json();
}

async function fetchBrand(brand) {
  const products = [];
  let pagesCount = Infinity;

  for (let page = 1; page <= Math.min(pagesCount, MAX_PAGES); page++) {
    const data = await fetchPage(brand, page);
    const pageProducts = data.products ?? [];
    if (pageProducts.length === 0) break;

    products.push(...pageProducts);
    pagesCount = data.pagination?.pages_count ?? pagesCount;
    console.log(`${brand} page ${page}/${pagesCount}: ${pageProducts.length} products`);

    await sleep(DELAY_MS);
  }

  return products;
}

async function main() {
  const result = {};
  let total = 0;

  for (const brand of brands) {
    try {
      result[brand] = await fetchBrand(brand);
      total += result[brand].length;
    } catch (err) {
      console.error(`Skipping ${brand}: ${err.message}`);
    }
  }

  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(result, null, 2) + '\n');
  console.log(`Saved ${total} products (${Object.keys(result).length} brands) to ${path.relative(process.cwd(), OUTPUT_PATH)}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
