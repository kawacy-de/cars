import type { NotionNode, NotionSection } from "@/types/notion";

const YEAR_TITLE = /^Année (\d{4})/;

function countCars(blocks: NotionNode[] = []): number {
  return blocks.reduce(
    (sum, node) => sum + (node.type === "numbered_list_item" ? 1 : 0) + countCars(node.children),
    0
  );
}

function withCount(text: string, count: number): string {
  return `${text.replace(/\s*\(\d+\)\s*$/, "").trim()} (${count})`;
}

/**
 * For the "Vendues" section, replaces the hand-typed totals of the section and of each
 * "Année XXXX" toggle by the real number of cars listed in it.
 */
export function withRealSoldTotals(section: NotionSection): NotionSection {
  if (!/vendues/i.test(section.title)) return section;

  let total = 0;
  const blocks = section.blocks.map((node) => {
    if (node.type !== "toggle" || !YEAR_TITLE.test(node.text ?? "")) return node;
    const count = countCars(node.children);
    total += count;
    const text = withCount(node.text!, count);
    const [first] = node.richText ?? [];
    return { ...node, text, richText: first ? [{ ...first, text }] : undefined };
  });

  return { ...section, title: withCount(section.title, total), blocks };
}
