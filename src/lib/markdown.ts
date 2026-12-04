import hljs from "highlight.js";
import { Marked, Renderer, type Tokens } from "marked";
import { textToId, type Heading } from "#lib/headings.js";
import { CheckIcon, DuplicateIcon, renderIcon } from "#lib/icons.js";

function escapeHtml(raw: string) {
  return raw
    .replace(/&(?!#?\w+;)/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** A heading token, carrying the unique id assigned in `renderMarkdown` */
type HeadingToken = Tokens.Heading & { id?: string };

// "raw" draws the shapes directly: the default mask has a fixed id, which would repeat in every code block
const CHECK_ICON = renderIcon(CheckIcon, { class: "size-4", mode: "raw" });
const DUPLICATE_ICON = renderIcon(DuplicateIcon, { class: "size-4", mode: "raw" });

/**
 * Reads a code fence's info string, e.g. `ts title=src/foo.ts {2,4-6}`
 *
 * @param info Everything after the opening backticks
 * @returns The language, an optional file name (`title=`) and the 1-based lines to highlight (`{...}`)
 */
export function parseCodeInfo(info: string) {
  const first = info.trim().match(/^[^\s{]+/)?.[0] ?? "";
  const language = first.includes("=") ? "" : first;

  const titleMatch = info.match(/(?:^|\s)title=(?:"([^"]*)"|'([^']*)'|(\S+))/);
  const title = titleMatch ? (titleMatch[1] ?? titleMatch[2] ?? titleMatch[3]) : null;

  const highlightedLines = new Set<number>();
  const ranges = info.match(/\{([\d\s,-]+)\}/)?.[1] ?? "";

  for (const range of ranges.split(",")) {
    const [start, end = start] = range.split("-").map((n) => Number.parseInt(n, 10));
    if (!Number.isInteger(start) || !Number.isInteger(end)) continue;
    for (let line = start; line <= end; line++) highlightedLines.add(line);
  }

  return { language, title, highlightedLines };
}

/**
 * Splits highlight.js output into lines, each with balanced tags
 *
 * A token can span lines (e.g. a block comment), so spans still open at a line's end are closed
 * there and reopened at the start of the next line
 *
 * @param html highlight.js output (text and `<span>`s only)
 * @returns One self-contained HTML string per line
 */
export function splitHighlightedLines(html: string) {
  const open: string[] = [];

  return html.split("\n").map((line) => {
    const reopened = open.join("") + line;

    for (const [tag] of line.matchAll(/<span[^>]*>|<\/span>/g)) {
      if (tag.startsWith("</")) open.pop();
      else open.push(tag);
    }

    return reopened + "</span>".repeat(open.length);
  });
}

/** Whether the renderer is currently rendering the content of a link */
let insideLink = false;

const md = new Marked({ gfm: true }).use({
  renderer: {
    heading(token) {
      const { tokens, depth, text: raw } = token;
      const text = this.parser.parseInline(tokens);
      const id = (token as HeadingToken).id ?? textToId(raw);
      const style = depth === 1 ? ` style="--vtn: post-title-${id}"` : "";

      return `<h${depth} id="${id}"${style}><a href="#${id}" data-heading-link tabindex="0" class="ring-on-focus-visible relative before:absolute before:right-[calc(100%+.25rem)] before:opacity-50 hover:underline hover:before:content-['#']">${text}</a></h${depth}>`;
    },

    code({ text, lang }) {
      const { language, title, highlightedLines } = parseCodeInfo(lang ?? "");
      const highlighted = hljs.getLanguage(language)
        ? hljs.highlight(text, { language }).value
        : hljs.highlightAuto(text).value;

      const body = highlightedLines.size
        ? splitHighlightedLines(highlighted)
            .map((line, i) => (highlightedLines.has(i + 1) ? `<span data-highlighted-line>${line}</span>` : line))
            .join("\n")
        : highlighted;

      const label = title
        ? `<span class="flex items-baseline gap-2"><span class="font-mono">${escapeHtml(title)}</span>${language ? `<span class="uppercase opacity-60">${escapeHtml(language)}</span>` : ""}</span>`
        : `<span class="uppercase">${escapeHtml(language)}</span>`;

      return `<div data-code-block class="max-w-full overflow-x-auto"><div class="flex items-center justify-between border-b border-zinc-300 bg-zinc-200 p-2 text-xs font-medium text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">${label}<button type="button" data-copy title="Copy code to the clipboard" class="ring-on-focus-visible hover:text-accent-600 active:text-accent-700 flex cursor-pointer items-center gap-1 active:scale-95"><span data-copy-state="idle" class="flex items-center gap-1">${DUPLICATE_ICON}<span>Copy</span></span><span data-copy-state="done" class="flex items-center gap-1">${CHECK_ICON}<span>Copied</span></span></button></div><pre><code class="hljs">${body}</code></pre></div>`;
    },

    link({ href, title, tokens }) {
      insideLink = true;
      const text = this.parser.parseInline(tokens);
      insideLink = false;
      const titleAttr = title ? ` title="${escapeHtml(title)}"` : "";

      return `<a href="${escapeHtml(href)}"${titleAttr} target="_blank" rel="noopener noreferrer" tabindex="0" class="ring-on-focus-visible hover:underline">${text}</a>`;
    },

    image(token) {
      const img = Renderer.prototype.image.call(this, token);
      // An image that is already a link's content must not be wrapped in a second anchor
      if (insideLink) return img;

      return `<a href="${escapeHtml(token.href)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(token.text)}" class="ring-on-focus-visible">${img}</a>`;
    },

    table(token) {
      return `<div class="overflow-x-auto">${Renderer.prototype.table.call(this, token)}</div>`;
    },
  },
});

/** Element ids the blog post page uses outside the post body (layout, search, related posts, comments) */
const PAGE_IDS = [
  "main-content",
  "search-modal",
  "query",
  "search-modal-results",
  "related-posts",
  "comments",
  "giscus-comments",
  "svelte-announcer",
];

/**
 * Renders a post's markdown to HTML, collecting its headings on the way
 *
 * @param markdown The markdown body of a post
 * @param title The post's title, rendered by the page as its h1 and listed first in the headings
 * @returns The rendered HTML and a flat list of its headings
 */
export function renderMarkdown(markdown: string, title?: string): { html: string; headings: Heading[] } {
  const tokens = md.lexer(markdown);

  // Repeated headings (e.g. two "Example"s) get "-1", "-2"... so every id, and ToC link, is unique.
  // Ids the post page itself uses count as taken, so a "## Comments" heading can't hijack #comments
  const seen = new Map<string, number>(PAGE_IDS.map((id) => [id, 1]));

  // The page renders the title (from frontmatter) as the h1, so it leads the headings and claims its id first
  const titleHeading = title ? { text: title, level: 1, id: textToId(title) } : null;
  if (titleHeading) seen.set(titleHeading.id, 1);

  const headings = tokens
    .filter((token): token is HeadingToken => token.type === "heading")
    .map((token) => {
      const base = textToId(token.text);
      const count = seen.get(base) ?? 0;
      seen.set(base, count + 1);
      token.id = count ? `${base}-${count}` : base;

      return { text: token.text.replace(/[`*]/g, ""), level: token.depth, id: token.id };
    });

  return { html: md.parser(tokens), headings: titleHeading ? [titleHeading, ...headings] : headings };
}
