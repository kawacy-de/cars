// Pure helpers to read the free-form car names typed in Notion.

const stripAccents = (text: string) => text.normalize("NFD").replace(/[̀-ͯ]/g, "");
export const fold = (text: string) => stripAccents(text).toLowerCase();

const BODY_TYPES: Record<string, string> = {
  break: "Break",
  berline: "Berline",
  citadine: "Citadine",
  compacte: "Compacte",
  coupe: "Coupé",
  routiere: "Routière",
  suv: "SUV",
};

// Order/payment notes written next to the name ("novembre payée", "not ok", "-50%").
const NOTE_WORDS = new Set(
  ("ok not o payee paye payees payer recue recu gratuit gratuite gratis " +
    "janvier fevrier mars avril mai juin juillet aout septembre octobre novembre decembre").split(" ")
);

const BRANDS: [prefix: RegExp, label: string][] = [
  [/^alfa[ -]romeo/, "Alfa Romeo"],
  [/^(land|range)[ -]rover/, "Land Rover"],
  [/^mercedes([ -]benz)?/, "Mercedes-Benz"],
  [/^volks?wagen/, "Volkswagen"],
  [/^citroen/, "Citroën"],
  [/^nissant?\b/, "Nissan"],
  [/^bmw/, "BMW"],
  [/^mclaren/, "McLaren"],
];

export interface ParsedCar {
  name: string;
  brand: string;
  bodyTypes: string[];
}

export function parseCarName(raw: string): ParsedCar {
  const bodyTypes: string[] = [];
  const withoutBody = raw.replace(/\(([^)]*)\)/g, (group, content: string) => {
    const words = fold(content).split(/[ ,]+/).filter(Boolean);
    if (words.length === 0 || !words.every((word) => word in BODY_TYPES)) return group;
    bodyTypes.push(...words.map((word) => BODY_TYPES[word]));
    return " ";
  });

  const name = withoutBody
    .replace(/(\d{4})ok\b/gi, "$1")
    .replace(/\s+sav(\s.*)?$/i, "")
    .replace(/\s+pas encore\b.*$/i, "")
    .replace(/\(boite\)/gi, "")
    .replace(/-?\s?\b50\s?%/g, " ")
    .split(/\s+/)
    .filter((word) => word && !NOTE_WORDS.has(fold(word)))
    .join(" ");

  const folded = fold(name);
  const firstWord = name.split(" ")[0] ?? "";
  const brand =
    BRANDS.find(([prefix]) => prefix.test(folded))?.[1] ??
    firstWord.charAt(0).toUpperCase() + firstWord.slice(1).toLowerCase();

  return { name, brand, bodyTypes: [...new Set(bodyTypes)] };
}
