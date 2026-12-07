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

  // Most tags in common first; ties keep the newest-first order (the sort is stable)
  const relatedPosts = posts
    .filter((_, i) => i !== postIdx)
    .map((p) => ({ post: p, shared: p.meta.tags.filter((t) => post.meta.tags.includes(t)).length }))
    .filter(({ shared }) => shared > 0)
    .sort((a, b) => b.shared - a.shared)
    .slice(0, 2)
    .map(({ post }) => post);

  const { html, headings } = renderMarkdown(post.content, post.meta.title);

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
    .sort((a, b) => Temporal.PlainDate.compare(a.meta.publishedOn, b.meta.publishedOn));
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
