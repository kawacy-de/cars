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
  otto?: { url: string; image?: string; price: string; exact: boolean };
}
