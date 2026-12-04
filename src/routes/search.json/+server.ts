import { version } from "$app/env";
import { listPosts } from "#lib/posts/index.js";
import { toPlainText, type SearchEntry } from "#lib/search.js";

// Served, not prerendered: the adapter sends prerendered files without Cache-Control, so they can't be cached
export const prerender = false;

/** Built on first request; the posts are bundled, so it can't change while the server runs */
let body: string | undefined;

/** Every post's text, fetched by search the first time something is typed */
export function GET({ url }) {
  body ??= JSON.stringify(
    listPosts().map((post): SearchEntry => ({ slug: post.meta.slug, text: toPlainText(post.content) })),
  );

  // Search asks for `?v=<version>`, a URL that changes with every deploy, so this build's index can be kept
  // for good. Any other version (e.g. a tab open since the last deploy) gets the current index, briefly
  const cacheControl =
    url.searchParams.get("v") === version ? "public, max-age=31536000, immutable" : "public, max-age=600";

  return new Response(body, { headers: { "Content-Type": "application/json", "Cache-Control": cacheControl } });
}
