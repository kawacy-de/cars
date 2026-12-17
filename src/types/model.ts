export type ModelSource = "Otto" | "GT Spirit";

/** Scale model matched to a car, from Otto or, failing that, GT Spirit. */
export interface ModelMatch {
  source: ModelSource;
  url: string;
  image?: string;
  /** Small version of the image, for lists. */
  thumbnail?: string;
  /** Formatted price, missing when the model is not sold online. */
  price?: string;
  /** False when the name is too vague to be sure of the exact version or colour. */
  exact: boolean;
}
