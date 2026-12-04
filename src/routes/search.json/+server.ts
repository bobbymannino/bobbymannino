import { json } from "@sveltejs/kit";
import { listPosts } from "#lib/posts/index.js";
import { toPlainText, type SearchEntry } from "#lib/search.js";

export const prerender = true;

/** Every post's text, fetched by search the first time something is typed */
export function GET() {
  const entries: SearchEntry[] = listPosts().map((post) => ({
    slug: post.meta.slug,
    text: toPlainText(post.content),
  }));

  return json(entries);
}
