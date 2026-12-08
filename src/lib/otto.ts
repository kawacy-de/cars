import rawOtto from "@/data/otto-products.json";
import { parseCarName } from "@/lib/carName";
import { createOttoMatcher } from "@/lib/ottoMatcher";
import type { NotionNode } from "@/types/notion";
import type { OttoProductsByBrand } from "@/types/otto";

export const matchOtto = createOttoMatcher(rawOtto as OttoProductsByBrand);

function findOttoUrl(rawName: string): string | undefined {
  const { name, brand } = parseCarName(rawName);
  return matchOtto(name, brand)?.product.url;
}

// add Otto URL to numbered list items
export function addOttoLinks(blocks: NotionNode[]): NotionNode[] {
  return blocks.map((block) => ({
    ...block,
    ottoUrl: block.type === "numbered_list_item" && block.text ? findOttoUrl(block.text) : undefined,
    children: block.children && addOttoLinks(block.children),
  }));
}
