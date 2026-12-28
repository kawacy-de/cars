import rawData from "@/data/cars.json";
import { addOttoLinks } from "@/lib/otto";
import type { NotionNode, NotionPageData, NotionSection } from "@/types/notion";

/** The ranking has its own page, so the home page leaves this section out. */
export const isRankingSection = (section: NotionSection) => /classement/i.test(section.title);

const listCars = (blocks: NotionNode[]): NotionNode[] =>
  blocks.flatMap((node) => {
    if (node.type !== "numbered_list_item") return listCars(node.children ?? []);
    return node.text?.trim() ? [node] : [];
  });

/** Cars of the ranking in the Notion order, with their model link and thumbnail. */
export function getRankingCars(): NotionNode[] {
  const sections = (rawData as NotionPageData).sections.filter(isRankingSection);
  return addOttoLinks(sections.flatMap((section) => listCars(section.blocks)), true);
}
