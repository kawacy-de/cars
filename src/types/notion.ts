import type { ModelSource } from "@/types/model";

export interface NotionRichText {
  text: string;
  bold: boolean;
  italic: boolean;
  strikethrough: boolean;
  code: boolean;
  color?: string;
  href?: string;
}

export interface NotionNode {
  id: string;
  type: string;
  text?: string;
  richText?: NotionRichText[];
  checked?: boolean;
  language?: string;
  icon?: string;
  url?: string;
  caption?: string;
  expression?: string;
  title?: string;
  tableWidth?: number;
  hasColumnHeader?: boolean;
  hasRowHeader?: boolean;
  cells?: string[];
  ottoUrl?: string;
  ottoSource?: ModelSource;
  /** Set on list items that must show a thumbnail (fallback icon when ottoImage is missing). */
  showImage?: boolean;
  ottoImage?: string;
  children?: NotionNode[];
}

export interface NotionSection {
  id: string;
  level: number;
  title: string;
  blocks: NotionNode[];
}

export interface NotionPageData {
  title: string;
  fetchedAt: string;
  sections: NotionSection[];
}
