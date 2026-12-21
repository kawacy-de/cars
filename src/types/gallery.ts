import type { ModelMatch } from "@/types/model";

export const STATUSES = ["À garder", "En cours", "Vendues"] as const;
export type CarStatus = (typeof STATUSES)[number];

export interface GalleryCar {
  id: string;
  name: string;
  brand: string;
  bodyTypes: string[];
  status: CarStatus;
  soldYear?: string;
  /** Number of identical entries in Notion. */
  count: number;
  /** Otto model, else GT Spirit model, else Ty-Bolid model. */
  otto?: ModelMatch;
}
