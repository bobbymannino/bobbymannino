import { dev } from "$app/env";
import * as v from "valibot";
import { parseFrontmatter } from "./frontmatter.js";

/** Posts parsed on first use; the markdown is bundled, so it can't change while the server runs */
let posts: Post[] | undefined;
let postsBySlug: Map<string, Post> | undefined;

/**
 * Returns an array of posts, newest first
 *
 * @returns An array of posts
 */
export function listPosts(): Post[] {
  posts ??= parsePosts();

  // A copy, so a caller sorting or filtering in place can't reorder the cache
  return [...posts];
}

/**
 * Parses every markdown post, keeping only published ones outside dev
 *
 * @returns An array of posts, newest first
 */
function parsePosts() {
  const rawPosts = Object.entries(
    import.meta.glob<string>("./*.md", { eager: true, query: "?raw", import: "default" }),
  );

  // A bad post throws (naming its file) rather than silently emptying the blog
  const allPosts = rawPosts.map(([path, content]) => parsePost(content, path));

  // Unpublished posts are dated tomorrow (UTC) in dev, so they can be previewed (and stand out); elsewhere they're dropped
  const tomorrow = Temporal.Now.plainDateISO("UTC").add({ days: 1 });

  const publishedPosts = allPosts.flatMap((post): Post[] => {
    const publishedOn = post.meta.publishedOn ?? (dev ? tomorrow : undefined);

    return publishedOn ? [{ ...post, meta: { ...post.meta, publishedOn } }] : [];
  });

  return publishedPosts.sort((a, b) => Temporal.PlainDate.compare(b.meta.publishedOn, a.meta.publishedOn));
}

/**
 * When a post last changed: its update date if it has one after publishing, else its publish date
 *
 * @param meta The post's metadata
 * @returns The date the post last changed
 */
export function lastModified(meta: PostMeta["meta"]): Temporal.PlainDate {
  return meta.updatedOn && Temporal.PlainDate.compare(meta.updatedOn, meta.publishedOn) > 0
    ? meta.updatedOn
    : meta.publishedOn;
}

/**
 * Returns an array of post metadata (no content), newest first
 *
 * @returns An array of post metadata
 */
export function listPostMetas(): PostMeta[] {
  return listPosts().map(({ meta }) => ({ meta }));
}

/**
 * Returns a single post (including content) by its slug
 *
 * @param slug The slug of the post to find
 * @returns The matching post, or undefined if none exists
 */
export function getPost(slug: string) {
  postsBySlug ??= new Map(listPosts().map((post) => [post.meta.slug, post]));

  return postsBySlug.get(slug) ?? null;
}

/**
 * Calculates the reading time based on words per minute
 *
 * @param content The content to calculate reading time for
 * @param wordsPerMinute Words per minute reading speed @default 100
 * @returns Reading time in minutes
 */
function calculateReadingTime(content: string, wordsPerMinute = 100): number {
  const words = content.trim().split(/\s+/).length;
  const minutes = words / wordsPerMinute;
  return Math.max(1, Math.round(minutes));
}

/**
 * Given a path to a post, will return the content of the file
 *
 * @param content The path to the file
 * @returns A string containing the contents of the file
 */
function parsePost(content: string, path: string) {
  const slug = path.slice(2, -3);
  const raw = parseFrontmatter(content);
  const readingTime = calculateReadingTime(raw.content);

  const parsed = v.safeParse(postSchema, {
    content: raw.content,
    meta: { ...raw.data, slug, readingTime },
  });

  if (!parsed.success) {
    const issues = parsed.issues.map((issue) => `${v.getDotPath(issue) ?? "post"}: ${issue.message}`).join("; ");
    throw new Error(`Cannot parse post '${path}': ${issues}`);
  }

  return parsed.output;
}

const stringSchema = v.pipe(v.string(), v.trim(), v.minLength(1));

const postMetaSchema = v.object({
  meta: v.object({
    title: stringSchema,
    publishedOn: v.optional(v.instance(Temporal.PlainDate)),
    /** When the post last changed meaningfully, if after it was published */
    updatedOn: v.optional(v.instance(Temporal.PlainDate)),
    tagline: stringSchema,
    slug: stringSchema,
    series: v.optional(stringSchema),
    tags: v.fallback(v.array(stringSchema), []),
    thumbnailSrc: v.optional(stringSchema),
    thumbnailAlt: v.optional(stringSchema),
    readingTime: v.number(),
  }),
});

const postSchema = v.object({
  ...postMetaSchema.entries,
  content: stringSchema,
});

/** A post as written: drafts may have no `publishedOn` yet */
type RawPost = v.InferOutput<typeof postSchema>;

/** Every post `listPosts` returns has a date: drafts are dropped, or dated tomorrow in dev */
type Dated<T extends { meta: { publishedOn?: Temporal.PlainDate } }> = Omit<T, "meta"> & {
  meta: Omit<T["meta"], "publishedOn"> & { publishedOn: Temporal.PlainDate };
};

export type Post = Dated<RawPost>;
export type PostMeta = Dated<v.InferOutput<typeof postMetaSchema>>;
