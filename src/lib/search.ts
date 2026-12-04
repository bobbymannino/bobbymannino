import { marked } from "marked";

/** A post's searchable text, as served by `/search.json` */
export type SearchEntry = { slug: string; text: string };

/** Where a query was found in a post's text, split so the match can be highlighted */
export type ContentMatch = {
  slug: string;
  /** Whether the text contains the whole query as typed, not just each of its words */
  phrase: boolean;
  count: number;
  snippet: { before: string; match: string; after: string };
};

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'", nbsp: " " };

/**
 * Turns a post's markdown into plain text: prose, headings and code, without markup
 *
 * @param markdown A post's markdown body
 * @returns The text, with whitespace collapsed
 */
export function toPlainText(markdown: string) {
  const html = marked.parse(markdown, { async: false, gfm: true });

  return (
    html
      // Block tags separate words; inline ones (links, emphasis, code) sit inside them
      .replace(/<\/?(?:p|h[1-6]|li|ul|ol|pre|blockquote|table|thead|tbody|tr|td|th|hr|br|div|img)\b[^>]*>/g, " ")
      .replace(/<[^>]+>/g, "")
      .replace(/&(#?\w+);/g, (entity, name: string) => ENTITIES[name] ?? entity)
      .replace(/\s+/g, " ")
      .trim()
  );
}

/**
 * Splits a query into the words a post must contain
 *
 * @param query What was typed into search
 * @returns Lowercase words, without duplicates
 */
function queryWords(query: string) {
  return [...new Set(query.toLowerCase().split(/\s+/).filter(Boolean))];
}

/**
 * Finds the posts whose text contains every word of the query
 *
 * @param entries Every post's text
 * @param query What was typed into search
 * @param radius How many characters of context to keep either side of the match @default 50
 * @returns The matching posts, exact phrases then most occurrences first, each with a snippet around its first match
 */
export function searchContent(entries: SearchEntry[], query: string, radius = 50): ContentMatch[] {
  const words = queryWords(query);
  if (!words.length) return [];

  const phrase = words.length > 1 ? query.trim().toLowerCase().replace(/\s+/g, " ") : null;

  const matches: ContentMatch[] = [];

  for (const { slug, text } of entries) {
    const lower = text.toLowerCase();
    if (!words.every((word) => lower.includes(word))) continue;

    const count = words.reduce((sum, word) => sum + lower.split(word).length - 1, 0);

    const phraseIndex = phrase ? lower.indexOf(phrase) : -1;

    // The snippet centres on the phrase if it's there, else the earliest occurrence of any word
    const [index, word] =
      phrase && phraseIndex >= 0
        ? ([phraseIndex, phrase] as const)
        : words
            .map((word) => [lower.indexOf(word), word] as const)
            .reduce((first, next) => (next[0] < first[0] ? next : first));

    const start = Math.max(0, index - radius);
    const end = Math.min(text.length, index + word.length + radius);

    matches.push({
      slug,
      phrase: phraseIndex >= 0,
      count,
      snippet: {
        before: (start > 0 ? "…" : "") + text.slice(start, index).trimStart(),
        match: text.slice(index, index + word.length),
        after: text.slice(index + word.length, end).trimEnd() + (end < text.length ? "…" : ""),
      },
    });
  }

  return matches.sort((a, b) => Number(b.phrase) - Number(a.phrase) || b.count - a.count);
}
