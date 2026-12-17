import rawGts from "@/data/gts-products.json";
import rawOtto from "@/data/otto-products.json";
import { parseCarName } from "@/lib/carName";
import { createOttoMatcher } from "@/lib/ottoMatcher";
import type { GtsProduct, GtsProductsByBrand } from "@/types/gts";
import type { ModelMatch } from "@/types/model";
import type { NotionNode } from "@/types/notion";
import type { OttoProductsByBrand } from "@/types/otto";

const matchOttoProduct = createOttoMatcher(rawOtto as OttoProductsByBrand);

// GT Spirit files Mercedes under both "mercedes" and "mercedes-benz"; Notion uses the latter.
const { mercedes = [], ...gtsByBrand } = rawGts as GtsProductsByBrand;
gtsByBrand["mercedes-benz"] = [...(gtsByBrand["mercedes-benz"] ?? []), ...mercedes];
// GT Spirit references ("GT800") all start with G: none is Otto's 1/12 range.
const matchGtsProduct = createOttoMatcher<GtsProduct>(gtsByBrand, () => false);

/** Otto model of the car, else GT Spirit model when Otto has none. */
export function matchOtto(name: string, brand: string): ModelMatch | undefined {
  const otto = matchOttoProduct(name, brand);
  if (otto) {
    const { product, exact } = otto;
    return {
      source: "Otto",
      url: product.url,
      image: product.cover?.bySize.home_default.url,
      thumbnail: product.cover?.bySize.medium_default.url,
      price: product.price,
      exact,
    };
  }

  const gts = matchGtsProduct(name, brand);
  if (gts) {
    const { product, exact } = gts;
    return {
      source: "GT Spirit",
      url: product.url,
      image: product.images[0]?.url,
      thumbnail: product.images[0]?.thumbnail,
      price: product.price ? product.price.toLocaleString("fr-FR", { style: "currency", currency: "EUR" }) : undefined,
      exact,
    };
  }
}

// add model URL (and thumbnail when withImages) to numbered list items
export function addOttoLinks(blocks: NotionNode[], withImages = false): NotionNode[] {
  return blocks.map((block) => {
    const isCar = block.type === "numbered_list_item" && !!block.text;
    const car = isCar ? parseCarName(block.text!) : undefined;
    const model = car && matchOtto(car.name, car.brand);
    return {
      ...block,
      ottoUrl: model?.url,
      ottoSource: model?.source,
      showImage: isCar && withImages,
      ottoImage: withImages ? model?.thumbnail : undefined,
      children: block.children && addOttoLinks(block.children, withImages),
    };
  });
}
