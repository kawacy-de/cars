#!/usr/bin/env node
'use strict';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const fs = require("fs");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const path = require("path");

try {
  process.loadEnvFile(path.join(__dirname, '..', '.env'));
} catch {
  // No .env file found, assume NOTION_TOKEN/NOTION_PAGE_ID are already in the environment
}

const NOTION_TOKEN = process.env.NOTION_TOKEN;
const NOTION_PAGE_ID = process.env.NOTION_PAGE_ID;
const NOTION_VERSION = '2022-06-28';
const OUTPUT_PATH = path.join(__dirname, '..', 'src', 'data', 'cars.json');
const HEADING_TYPES = new Set(['heading_1', 'heading_2', 'heading_3']);

if (!NOTION_TOKEN || !NOTION_PAGE_ID) {
  console.error(
    'Missing NOTION_TOKEN or NOTION_PAGE_ID. Set them in cars/.env (see scripts/fetch-notion.js).'
  );
  process.exit(1);
}

async function notionFetch(url) {
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${NOTION_TOKEN}`,
      'Notion-Version': NOTION_VERSION,
    },
  });

  if (res.status === 429) {
    const retryAfter = Number(res.headers.get('retry-after') || '1');
    await new Promise((resolve) => setTimeout(resolve, retryAfter * 1000));
    return notionFetch(url);
  }

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Notion API error ${res.status} on ${url}: ${body}`);
  }

  return res.json();
}

async function fetchAllChildren(blockId) {
  const results = [];
  let cursor;

  do {
    const url = new URL(`https://api.notion.com/v1/blocks/${blockId}/children`);
    url.searchParams.set('page_size', '100');
    if (cursor) url.searchParams.set('start_cursor', cursor);

    const data = await notionFetch(url.toString());
    results.push(...data.results);
    cursor = data.has_more ? data.next_cursor : undefined;
  } while (cursor);

  return results;
}

function plainText(richTextArray = []) {
  return richTextArray.map((rt) => rt.plain_text).join('');
}

function richTextToInline(richTextArray = []) {
  return richTextArray.map((rt) => ({
    text: rt.plain_text,
    bold: rt.annotations?.bold || false,
    italic: rt.annotations?.italic || false,
    strikethrough: rt.annotations?.strikethrough || false,
    code: rt.annotations?.code || false,
    color: rt.annotations?.color !== 'default' ? rt.annotations?.color : undefined,
    href: rt.href || undefined,
  }));
}

function mediaUrl(payload) {
  if (payload.type === 'external') return payload.external?.url;
  if (payload.type === 'file') return payload.file?.url;
  return undefined;
}

// Returns either { unwrap: true, children } for pass-through containers
// (synced blocks) or { unwrap: false, node } for a regular serialized block.
async function serializeBlock(block) {
  const type = block.type;
  const payload = block[type] || {};

  const node = { id: block.id, type };

  if (payload.rich_text) {
    node.text = plainText(payload.rich_text);
    node.richText = richTextToInline(payload.rich_text);
  }

  switch (type) {
    case 'to_do':
      node.checked = !!payload.checked;
      break;
    case 'code':
      node.language = payload.language;
      break;
    case 'callout':
      node.icon = payload.icon?.emoji || payload.icon?.external?.url || payload.icon?.file?.url;
      break;
    case 'image':
    case 'file':
    case 'pdf':
    case 'video':
      node.url = mediaUrl(payload);
      node.caption = plainText(payload.caption);
      break;
    case 'bookmark':
    case 'embed':
    case 'link_preview':
      node.url = payload.url;
      break;
    case 'equation':
      node.expression = payload.expression;
      break;
    case 'child_page':
      node.title = payload.title;
      break;
    case 'table':
      node.tableWidth = payload.table_width;
      node.hasColumnHeader = payload.has_column_header;
      node.hasRowHeader = payload.has_row_header;
      break;
    case 'table_row':
      node.cells = (payload.cells || []).map((cell) => plainText(cell));
      break;
    default:
      break;
  }

  let childBlocks = null;
  if (block.has_children) {
    childBlocks = await fetchAllChildren(block.id);
  }

  // synced_block is a transparent container in the Notion UI: fold its
  // children into the surrounding list instead of keeping the wrapper.
  if (type === 'synced_block' && childBlocks) {
    return { unwrap: true, children: await serializeBlocks(childBlocks) };
  }

  if (childBlocks && childBlocks.length) {
    node.children = await serializeBlocks(childBlocks);
  }

  return { unwrap: false, node };
}

async function serializeBlocks(blocks) {
  const out = [];
  for (const block of blocks) {
    const result = await serializeBlock(block);
    if (result.unwrap) {
      out.push(...result.children);
    } else {
      out.push(result.node);
    }
  }
  return out;
}

// Groups the flat, top-level block list into sections, one per heading.
// Anything before the first heading is collected into an "intro" section.
function splitIntoSections(blocks) {
  const sections = [];
  let current = null;

  for (const block of blocks) {
    if (HEADING_TYPES.has(block.type)) {
      current = {
        id: block.id,
        level: Number(block.type.split('_')[1]),
        title: block.text || '',
        blocks: [],
      };
      sections.push(current);
    } else {
      if (!current) {
        current = { id: 'intro', level: 0, title: '', blocks: [] };
        sections.push(current);
      }
      current.blocks.push(block);
    }
  }

  return sections;
}

async function main() {
  console.log(`Fetching Notion page ${NOTION_PAGE_ID}...`);

  const pageMeta = await notionFetch(`https://api.notion.com/v1/blocks/${NOTION_PAGE_ID}`);
  const title = pageMeta.child_page?.title || 'Cars';

  const topLevelBlocks = await fetchAllChildren(NOTION_PAGE_ID);
  const serialized = await serializeBlocks(topLevelBlocks);
  const sections = splitIntoSections(serialized);

  const output = {
    title,
    fetchedAt: new Date().toISOString(),
    sections,
  };

  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(output, null, 2));

  console.log(`Wrote ${sections.length} sections to ${path.relative(process.cwd(), OUTPUT_PATH)}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
