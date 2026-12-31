import { toEnglishDigits } from "@/lib/format";
import type { LocalizedText, Product } from "@/types/catalog";

export const MAX_SEARCH_LENGTH = 80;
const MAX_TOKENS = 8;

/** Every product is an IKEA product, and people type these words out of habit from Google. */
const IGNORED_WORDS = new Set(["ایکیا", "ikea", "خرید", "قیمت"]);
const PLURAL_WORDS = new Set(["ها", "های", "هایی"]);
const PLURAL_ENDING = /(?:ها|های|هایی)$/;
const MIN_STEM_LENGTH = 3;

const EXACT_WORD_BONUS = 1.5;

/**
 * One spelling for text that people type in many ways: Arabic ي and ك, آ and ا, digits, capitals,
 * accents (POÄNG and poang) and the half space.
 */
export function normalizeSearchText(text: string): string {
  return toEnglishDigits(text)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\p{M}\u0640]/gu, "")
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[ةە]/g, "ه")
    .replace(/[^\p{L}\p{N}+]+/gu, " ")
    .trim();
}

function toWords(text: string): string[] {
  const normalized = normalizeSearchText(text);
  return normalized ? normalized.split(" ") : [];
}

/** The words to look for. Empty when they fit every product, null when there is nothing to look for. */
export function searchTokens(search: string): string[] | null {
  const words = toWords(search.slice(0, MAX_SEARCH_LENGTH));
  if (words.length === 0) return null;
  return words
    .filter(
      (word, index) =>
        !IGNORED_WORDS.has(word) && !(index > 0 && PLURAL_WORDS.has(word)),
    )
    .slice(0, MAX_TOKENS);
}

type SearchField = {
  words: string[];
  weight: number;
  /** For general words: "مبل" must not find everything in "مبلمان". */
  wholeWordsOnly?: boolean;
};

export type SearchIndex = SearchField[];

export function buildSearchIndex(
  product: Pick<
    Product,
    "name" | "productType" | "color" | "variants" | "materials" | "source"
  >,
  categoryName: LocalizedText | null,
): SearchIndex {
  const colors = [product.color, ...product.variants.map(({ color }) => color)]
    .filter((color) => color !== null)
    .flatMap(({ fa, en }) => [fa, en]);
  const materials = product.materials.flatMap(({ material }) => [
    material.fa,
    material.en,
  ]);

  return [
    { words: toWords(product.name.fa), weight: 10 },
    { words: toWords(product.name.en), weight: 10 },
    { words: toWords(product.source?.articleNumber ?? ""), weight: 10 },
    { words: toWords(product.productType.fa), weight: 6 },
    { words: toWords(product.productType.en), weight: 6 },
    { words: colors.flatMap(toWords), weight: 3 },
    {
      words: [categoryName?.fa ?? "", categoryName?.en ?? ""].flatMap(toWords),
      weight: 2,
      wholeWordsOnly: true,
    },
    {
      words: materials.flatMap(toWords).filter((word) => !/^\d+$/.test(word)),
      weight: 1,
      wholeWordsOnly: true,
    },
  ];
}

/** Words may be joined or apart: "تکنفره" finds "تک‌نفره", so a token can run over several words. */
function scoreInField(field: SearchField, token: string): number {
  let score = 0;
  for (let start = 0; start < field.words.length; start++) {
    let joined = "";
    for (let end = start; end < field.words.length; end++) {
      joined += field.words[end];
      if (joined.length >= token.length) break;
    }
    if (joined === token) return field.weight * EXACT_WORD_BONUS;
    if (!field.wholeWordsOnly && joined.startsWith(token)) score = field.weight;
  }
  return score;
}

function scoreToken(index: SearchIndex, token: string): number {
  const stem = token.replace(PLURAL_ENDING, "");
  const spellings =
    stem !== token && stem.length >= MIN_STEM_LENGTH ? [token, stem] : [token];
  return Math.max(
    ...index.flatMap((field) =>
      spellings.map((spelling) => scoreInField(field, spelling)),
    ),
  );
}

/**
 * How well a product fits the search; 0 when a word is missing. Neighbouring words may also be one
 * word in the product ("ماهی تابه" and "ماهیتابه").
 */
export function scoreSearch(index: SearchIndex, tokens: string[]): number {
  const best: number[] = Array(tokens.length + 1).fill(0);
  for (let start = tokens.length - 1; start >= 0; start--) {
    let joined = "";
    for (let end = start; end < tokens.length; end++) {
      joined += tokens[end];
      const isRestFound = end + 1 === tokens.length || best[end + 1] > 0;
      const score = isRestFound ? scoreToken(index, joined) : 0;
      if (score > 0) {
        best[start] = Math.max(best[start], score + best[end + 1]);
      }
    }
  }
  return best[0];
}

/** For names of categories, where part of a word is enough. */
export function matchesName(name: LocalizedText, tokens: string[]): boolean {
  return (
    tokens.length > 0 &&
    scoreSearch(
      [
        { words: toWords(name.fa), weight: 1 },
        { words: toWords(name.en), weight: 1 },
      ],
      tokens,
    ) > 0
  );
}
