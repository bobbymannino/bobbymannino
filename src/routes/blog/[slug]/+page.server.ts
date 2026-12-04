import { error } from "@sveltejs/kit";
import { renderMarkdown } from "#lib/markdown.js";
import { getPost, listPosts, type PostMeta } from "#lib/posts/index.js";
import { getSeries } from "#lib/posts/series.js";
import type { EntryGenerator, PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params, parent }) => {
  const { posts } = await parent();

  const postIdx = posts.findIndex((p) => p.meta.slug === params.slug);
  if (postIdx < 0) error(404, "Sorry, we couldn't find that post");

  const prevPost = posts[postIdx + 1];
  const nextPost = posts[postIdx - 1];

  const post = getPost(params.slug);
  if (!post) error(404, "Sorry, we couldn't find that post");

  const relatedPosts = posts
    .filter((p, i) => i !== postIdx && p.meta.tags.some((t) => post.meta.tags.includes(t)))
    .slice(0, 2);

  const { html, headings } = renderMarkdown(post.content);

  return {
    post: { meta: post.meta },
    html,
    headings,
    prevPost,
    nextPost,
    relatedPosts,
    seriesNav: seriesNav(posts, post.meta),
  };
};

/**
 * Where a post sits in its series, numbered from the oldest part
 *
 * @param posts Every post
 * @param meta The current post's metadata
 * @returns The part number, total and neighbouring parts, or null if the post isn't in a series
 */
function seriesNav(posts: PostMeta[], meta: PostMeta["meta"]) {
  const series = meta.series ? getSeries(meta.series) : null;
  if (!series) return null;

  const parts = posts
    .filter((p) => p.meta.series === series.slug)
    .sort((a, b) => a.meta.publishedOn.getTime() - b.meta.publishedOn.getTime());
  const index = parts.findIndex((p) => p.meta.slug === meta.slug);

  return {
    series,
    part: index + 1,
    total: parts.length,
    prev: parts[index - 1] ?? null,
    next: parts[index + 1] ?? null,
  };
}

export const entries: EntryGenerator = () => {
  return listPosts().map((p) => ({ slug: p.meta.slug }));
};
