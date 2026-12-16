import rawOtto from "@/data/otto-products.json";
import { parseCarName } from "@/lib/carName";
import { createOttoMatcher } from "@/lib/ottoMatcher";
import type { NotionNode } from "@/types/notion";
import type { OttoProduct, OttoProductsByBrand } from "@/types/otto";

export const matchOtto = createOttoMatcher(rawOtto as OttoProductsByBrand);

function findOtto(rawName: string): OttoProduct | undefined {
  const { name, brand } = parseCarName(rawName);
  return matchOtto(name, brand)?.product;
}

// add Otto URL (and thumbnail when withImages) to numbered list items
export function addOttoLinks(blocks: NotionNode[], withImages = false): NotionNode[] {
  return blocks.map((block) => {
    const isCar = block.type === "numbered_list_item" && !!block.text;
    const product = isCar ? findOtto(block.text!) : undefined;
    return {
      ...block,
      ottoUrl: product?.url,
      showImage: isCar && withImages,
      ottoImage: withImages ? product?.cover?.bySize.medium_default.url : undefined,
      children: block.children && addOttoLinks(block.children, withImages),
    };
  });
}
