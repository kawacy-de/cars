import rawOtto from "@/data/otto-products.json";
import type { NotionNode } from "@/types/notion";
import type { OttoProductsByBrand } from "@/types/otto";

const ottoProducts = rawOtto as OttoProductsByBrand;

const MIN_MATCHING_KEYWORDS = 3;

function tokenize(text: string): string[] {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\([^)]*\)/g, " ") // drop "(break)", "(citadine)"...
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

// Product keywords, plus joined neighbours so "All Road" also matches "allroad".
const ottoIndex = Object.values(ottoProducts)
  .flat()
  .map((product) => {
    const tokens = tokenize(product.name);
    const keywords = new Set(tokens);
    tokens.slice(1).forEach((token, i) => keywords.add(tokens[i] + token));
    return { url: product.url, keywords };
  });

export function findOttoUrl(carName: string): string | undefined {
  const carKeywords = new Set(tokenize(carName));
  let best: { url: string; score: number } | undefined;

  for (const product of ottoIndex) {
    let score = 0;
    for (const keyword of carKeywords) if (product.keywords.has(keyword)) score++;
    if (score >= MIN_MATCHING_KEYWORDS && score > (best?.score ?? 0)) {
      best = { url: product.url, score };
    }
  }

  return best?.url;
}

// add Otto URL to numbered list items
export function addOttoLinks(blocks: NotionNode[]): NotionNode[] {
  return blocks.map((block) => ({
    ...block,
    ottoUrl: block.type === "numbered_list_item" && block.text ? findOttoUrl(block.text) : undefined,
    children: block.children && addOttoLinks(block.children),
  }));
}
