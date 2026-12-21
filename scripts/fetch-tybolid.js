#!/usr/bin/env node
'use strict';

// Fetches GT Spirit models sold by ty-bolid.com (PrestaShop, same JSON shape as Otto).
// Incremental: existing products in the JSON are kept, only new ones are added.

// eslint-disable-next-line @typescript-eslint/no-require-imports
const fs = require('fs');
// eslint-disable-next-line @typescript-eslint/no-require-imports
const path = require('path');

const BASE_URL = 'https://www.ty-bolid.com/fr/430-gts';
const ROOT = path.join(__dirname, '..');
const OUTPUT_PATH = path.join(ROOT, 'src', 'data', 'tybolid-products.json');
const IMG_DIR = path.join(ROOT, 'public', 'img', 'ty-bolid');
const IMG_SIZE = 'large_default';
const OTTO_SIZES = ['small_default', 'cart_default', 'medium_default', 'home_default', 'large_default', 'zoom_default'];
const DELAY_MS = 2000;
const MAX_PAGES = 200; // safety net

// Brands made of several words; otherwise the first word of the name is the brand.
const MULTI_WORD_BRANDS = [
  'alfa romeo', 'aston martin', 'land rover', 'range rover', 'rolls royce',
  'mercedes-benz', 'mercedes-amg', 'de tomaso', 'lynk & co', 'ac schnitzer',
  'fab design', 'old & new', 'koenig specials', 'koenig special', 'khyzyl saleem',
];
const BRAND_ALIASES = { 'koenig-special': 'koenig-specials', nismo: 'nissan' };

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const slugify = (s) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function brandOf(name) {
  const lower = name.toLowerCase();
  const multi = MULTI_WORD_BRANDS.find((b) => lower.startsWith(b + ' '));
  const slug = slugify(multi ?? name.split(/\s+/)[0]);
  return BRAND_ALIASES[slug] ?? slug;
}

async function fetchPage(page) {
  const res = await fetch(`${BASE_URL}?page=${page}&from-xhr`, {
    headers: { Accept: 'application/json', 'User-Agent': 'Mozilla/5.0' },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} on page ${page}`);
  return res.json();
}

// Downloads the cover once; returns true if a file was written.
async function downloadImage(product) {
  const url = product.cover?.bySize?.[IMG_SIZE]?.url ?? product.cover?.large?.url;
  if (!url) return false;
  const file = path.join(IMG_DIR, `${product.id_product}${path.extname(new URL(url).pathname) || '.jpg'}`);
  if (fs.existsSync(file)) return false;
  const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  if (!res.ok) throw new Error(`HTTP ${res.status} on image ${url}`);
  fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  return true;
}

// Points every cover size to the downloaded image (served by Next from public/).
function localize(product) {
  const cover = product.cover;
  const remote = cover?.bySize?.[IMG_SIZE] ?? cover?.large;
  if (!remote) return;
  const name = remote.url.startsWith('/')
    ? path.basename(remote.url)
    : `${product.id_product}${path.extname(new URL(remote.url).pathname) || '.jpg'}`;
  if (!fs.existsSync(path.join(IMG_DIR, name))) return;
  const local = { url: `/img/ty-bolid/${name}`, width: remote.width, height: remote.height };
  // Same sizes as Otto (OttoImageSize): ty-bolid's extra pdt_* sizes are dropped, zoom_default added.
  cover.bySize = Object.fromEntries(OTTO_SIZES.map((size) => [size, { ...local }]));
  for (const key of ['small', 'medium', 'large']) if (cover[key]) cover[key] = { ...local };
}

function loadExisting() {
  if (!fs.existsSync(OUTPUT_PATH)) return {};
  return JSON.parse(fs.readFileSync(OUTPUT_PATH, 'utf8'));
}

async function main() {
  fs.mkdirSync(IMG_DIR, { recursive: true });
  const result = loadExisting();
  const seen = new Set(Object.values(result).flat().flatMap((p) => [`id:${p.id_product}`, `ref:${p.reference}`]));
  let added = 0;
  let images = 0;

  for (let page = 1; page <= MAX_PAGES; page++) {
    const products = (await fetchPage(page)).products ?? [];
    if (products.length === 0) break;

    let pageAdded = 0;
    for (const p of products) {
      if (seen.has(`id:${p.id_product}`) || (p.reference && seen.has(`ref:${p.reference}`))) continue;
      seen.add(`id:${p.id_product}`);
      if (p.reference) seen.add(`ref:${p.reference}`);
      (result[brandOf(p.name)] ??= []).push(p);
      pageAdded++;
    }
    for (const p of products) {
      try {
        if (await downloadImage(p)) images++;
      } catch (err) {
        console.error(`Image skipped for ${p.id_product}: ${err.message}`);
      }
    }
    added += pageAdded;
    console.log(`page ${page}: ${products.length} products, ${pageAdded} new`);
    await sleep(DELAY_MS);
  }

  Object.values(result).flat().forEach(localize);
  const sorted = Object.fromEntries(Object.keys(result).sort().map((k) => [k, result[k]]));
  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(sorted, null, 2) + '\n');
  const total = Object.values(sorted).flat().length;
  console.log(`Added ${added} products, ${images} images. Total ${total} products (${Object.keys(sorted).length} brands) in ${path.relative(process.cwd(), OUTPUT_PATH)}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
