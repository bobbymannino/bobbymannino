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

const CHECK_ICON = renderIcon(CheckIcon);
const DUPLICATE_ICON = renderIcon(DuplicateIcon);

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
      const language = (lang || "").trim();
      const highlighted = hljs.getLanguage(language)
        ? hljs.highlight(text, { language }).value
        : hljs.highlightAuto(text).value;

      return `<div data-code-block class="max-w-full overflow-x-auto"><div class="flex items-center justify-between border-b border-zinc-300 bg-zinc-200 p-2 text-xs font-medium text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"><span class="uppercase">${escapeHtml(language)}</span><button type="button" data-copy title="Copy code to the clipboard" class="ring-on-focus-visible hover:text-accent-600 active:text-accent-700 flex cursor-pointer items-center gap-1 active:scale-95"><span data-copy-state="idle" class="flex items-center gap-1">${DUPLICATE_ICON}<span>Copy</span></span><span data-copy-state="done" class="flex items-center gap-1">${CHECK_ICON}<span>Copied</span></span></button></div><pre><code class="hljs">${highlighted}</code></pre></div>`;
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

/**
 * Renders a post's markdown to HTML, collecting its headings on the way
 *
 * @param markdown The markdown body of a post
 * @returns The rendered HTML and a flat list of its headings
 */
export function renderMarkdown(markdown: string): { html: string; headings: Heading[] } {
  const tokens = md.lexer(markdown);

  // Repeated headings (e.g. two "Example"s) get "-1", "-2"... so every id, and ToC link, is unique
  const seen = new Map<string, number>();

  const headings = tokens
    .filter((token): token is HeadingToken => token.type === "heading")
    .map((token) => {
      const base = textToId(token.text);
      const count = seen.get(base) ?? 0;
      seen.set(base, count + 1);
      token.id = count ? `${base}-${count}` : base;

      return { text: token.text.replace(/[`*]/g, ""), level: token.depth, id: token.id };
    });

  return { html: md.parser(tokens), headings };
}
