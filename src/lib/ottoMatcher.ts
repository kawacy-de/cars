import { fold } from "./carName";

const COLORS: Record<string, string> = {
  rouge: "red", rosso: "red", rot: "red", hellrot: "red", brilliantrot: "red",
  bleu: "blue", jaune: "yellow", dakargelb: "yellow", vert: "green", verde: "green",
  blanc: "white", blanche: "white", blanco: "white", bianco: "white", alpinweiss: "white",
  noir: "black", noire: "black", glanzschwarz: "black",
  gris: "grey", grise: "grey", gray: "grey", argent: "silver",
};
const COLOR_NAMES = new Set([...Object.values(COLORS), "orange", "violet", "beige"]);

const ROMAN: Record<string, string> = { ii: "2", iii: "3", iv: "4", vi: "6", vii: "7", viii: "8" };
const SYNONYMS: Record<string, string> = {
  ...COLORS, ...ROMAN, cab: "convertible", cabrio: "convertible", cabriolet: "convertible",
  saphir: "saphire", saphirre: "saphire", metallise: "metallic", metal: "metallic",
};

const MIN_COVERAGE = 0.75;
const YEAR = /^(19|20)\d\d$/;

function tokenize(name: string, brand: string): string[] {
  const brandWords = new Set(fold(brand).split(/[^a-z0-9]+/));
  return fold(name)
    .replace(/1\/12/g, " ")
    .replace(/\b([a-z])\.([a-z])\b\.?/g, "$1$2") // R.S. -> RS
    .replace(/(\d)[.,](\d)/g, "$1$2") // 1,4 and 1.4 -> 14
    .replace(/\be-(\d{3})\b|\b(\d{3}) e\b/g, "e$1$2") // the electric e-208 is not a 208
    .replace(/\b(yellow|white|silver|silverstone|dakargelb) i+\b/g, "$1") // paint names, not generations
    .replace(/\bgolf v\b/g, "golf 5")
    .replace(/\b(?:phase|ph)[ .]*(\d|ii?)\b/g, (_, n: string) => `ph${n.replace("ii", "2").replace("i", "1")}`)
    .replace(/\bmk[ .]*(\d)/g, "$1")
    .split(/[^a-z0-9]+/)
    .filter((token) => token && !brandWords.has(token))
    .map((token) => SYNONYMS[token] ?? token);
}

const pairs = (tokens: string[]) => tokens.slice(1).map((token, i) => tokens[i] + token);

/** Tokens of `from` also found in `to`, tolerating spacing ("RS 6" / "RS6") and "328" / "328i". */
function matchedTokens(from: string[], to: string[]): Set<string> {
  const target = new Set([...to, ...pairs(to)]);
  const matched = new Set(
    from.filter((token) => target.has(token) || (/^\d{3}$/.test(token) && target.has(`${token}i`)))
  );
  pairs(from).forEach((pair, i) => {
    if (to.includes(pair)) matched.add(from[i]).add(from[i + 1]);
  });
  return matched;
}

interface Product {
  name: string;
  reference: string;
}

export interface OttoMatch<P> {
  product: P;
  /** False when the name is too vague to be sure of the exact version or colour. */
  exact: boolean;
}

/** Otto's "G" references are the 1/12 range. */
const isOttoLargeScale = (reference: string) => /^G\d/.test(reference);

export function createOttoMatcher<P extends Product>(
  productsByBrand: Record<string, P[]>,
  isLargeScaleRef: (reference: string) => boolean = isOttoLargeScale
) {
  const catalogue = new Map(
    Object.entries(productsByBrand).map(([brand, products]) => {
      const entries = products
        .filter((product) => !/^pack\b/i.test(product.name))
        .map((product) => ({ product, tokens: [...new Set(tokenize(product.name, brand))] }));
      const frequency = new Map<string, number>();
      for (const { tokens } of entries)
        for (const token of tokens) frequency.set(token, (frequency.get(token) ?? 0) + 1);
      // Rare words (model, version) weigh more than common ones (metallic, blue).
      const weigh = (tokens: Iterable<string>) => {
        let sum = 0;
        for (const token of tokens) sum += Math.log(1 + entries.length / (frequency.get(token) ?? 1));
        return sum;
      };
      return [fold(brand), { entries, weigh }] as const;
    })
  );

  return function match(name: string, brand: string): OttoMatch<P> | undefined {
    const brandCatalogue = catalogue.get(fold(brand));
    const car = [...new Set(tokenize(name, brand))];
    if (!brandCatalogue || car.length === 0) return undefined;

    const { entries, weigh } = brandCatalogue;
    const isLargeScale = name.includes("1/12");
    const carColors = car.filter((token) => COLOR_NAMES.has(token));
    let best: (OttoMatch<P> & { score: number }) | undefined;

    for (const { product, tokens } of entries) {
      // The model comes first in both names: "Onyx" must not match a 306 painted "Noir Onyx".
      if (!matchedTokens(car.slice(0, 2), tokens.slice(0, 3)).has(car[0])) continue;

      const matched = matchedTokens(car, tokens);
      // Model codes (C63, 208, E46) must all be there.
      if (car.some((token) => /\d/.test(token) && !YEAR.test(token) && !matched.has(token))) continue;
      const productColors = tokens.filter((token) => COLOR_NAMES.has(token));
      if (carColors.length && productColors.length && !carColors.some((c) => productColors.includes(c))) continue;

      const coverage = weigh(matched) / weigh(car);
      if (coverage < MIN_COVERAGE) continue;

      const productCoverage = weigh(matchedTokens(tokens, car)) / weigh(tokens);
      const exact = matched.size === car.length && productCoverage === 1;
      // Notion does not always note the scale, so a full name is enough.
      if (!exact && isLargeScaleRef(product.reference) !== isLargeScale) continue;

      const score = coverage + productCoverage;
      if (score > (best?.score ?? 0)) best = { product, score, exact };
    }

    return best && { product: best.product, exact: best.exact };
  };
}
