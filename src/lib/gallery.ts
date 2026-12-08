import rawData from "@/data/cars.json";
import { fold, parseCarName } from "@/lib/carName";
import { matchOtto } from "@/lib/otto";
import type { CarStatus, GalleryCar } from "@/types/gallery";
import type { NotionNode, NotionPageData } from "@/types/notion";

const SECTION_STATUS: [RegExp, CarStatus][] = [
  [/garder/i, "À garder"],
  [/en cours/i, "En cours"],
  [/vendues/i, "Vendues"],
];

function listCars(blocks: NotionNode[], year?: string): { node: NotionNode; year?: string }[] {
  return blocks.flatMap((node) =>
    node.type === "numbered_list_item"
      ? [{ node, year }]
      : listCars(node.children ?? [], node.text?.match(/^Année (\d{4})/)?.[1] ?? year)
  );
}

/** Every car of the Notion page, identical entries merged, with its Otto photo when one matches. */
export function getGalleryCars(): GalleryCar[] {
  const cars = new Map<string, GalleryCar>();

  for (const section of (rawData as NotionPageData).sections) {
    const status = SECTION_STATUS.find(([pattern]) => pattern.test(section.title))?.[1];
    if (!status) continue;

    for (const { node, year } of listCars(section.blocks)) {
      const { name, brand, bodyTypes } = parseCarName(node.text ?? "");
      if (!name) continue;

      const key = [status, year, fold(name)].join("|");
      const existing = cars.get(key);
      if (existing) {
        existing.count++;
        continue;
      }

      const match = matchOtto(name, brand);
      cars.set(key, {
        id: node.id,
        name,
        brand,
        bodyTypes,
        status,
        soldYear: year,
        count: 1,
        otto: match && {
          url: match.product.url,
          image: match.product.cover?.bySize.home_default.url,
          price: match.product.price,
          exact: match.exact,
        },
      });
    }
  }

  return [...cars.values()];
}
