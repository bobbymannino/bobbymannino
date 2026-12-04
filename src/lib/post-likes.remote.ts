import { getRequestEvent, command, query } from "$app/server";
import { error } from "@sveltejs/kit";
import * as v from "valibot";
import { getPost } from "#lib/posts/index.js";
import { getAnonymousLikeId, getOrCreateAnonymousLikeId, hashAddress } from "#lib/server/anonymous-likes.js";
import { getPostLikeStatus as readPostLikeStatus, setPostLiked as writePostLiked } from "#lib/server/post-likes.js";
import { isRateLimited } from "#lib/server/rate-limit.js";

/** Generous for a reader (even several behind one network), but stops scripted cookie-clearing likes */
const LIKE_LIMIT = { max: 20, windowSeconds: 10 * 60 };

const slugSchema = v.pipe(v.string(), v.trim(), v.minLength(1), v.maxLength(200));
const statusInputSchema = v.object({ slug: slugSchema });
const updateInputSchema = v.object({ slug: slugSchema, liked: v.boolean() });

function ensurePostExists(slug: string) {
  if (!getPost(slug)) error(404, "Post not found");
}

export const getPostLikeCount = query(statusInputSchema, async ({ slug }) => {
  ensurePostExists(slug);

  return (await readPostLikeStatus(slug, null)).count;
});

export const getPostLikeStatus = query(statusInputSchema, async ({ slug }) => {
  const { cookies } = getRequestEvent();
  ensurePostExists(slug);

  return readPostLikeStatus(slug, getAnonymousLikeId(cookies));
});

export const updatePostLike = command(updateInputSchema, async ({ slug, liked }) => {
  const { cookies, getClientAddress } = getRequestEvent();
  ensurePostExists(slug);

  if (await isRateLimited("post-likes", hashAddress(getClientAddress()), LIKE_LIMIT)) {
    error(429, "Too many likes, try again later");
  }

  const anonymousId = liked ? getOrCreateAnonymousLikeId(cookies) : getAnonymousLikeId(cookies);

  if (!anonymousId) return readPostLikeStatus(slug, null);

  return writePostLiked(slug, anonymousId, liked);
});
