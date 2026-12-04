import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { dev } from "$app/env";
import { ANONYMOUS_LIKE_SECRET } from "$app/env/private";
import type { Cookies } from "@sveltejs/kit";

const COOKIE_NAME = "anonymous_like_id";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;
const ID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * Throws when the like secret is missing
 *
 * A random fallback would change on every restart, silently dropping everyone's likes, so the
 * server refuses to start without it (see `init` in hooks.server.ts)
 *
 * @returns The secret used to sign anonymous like ids
 */
export function requireLikeSecret(): string {
  if (!ANONYMOUS_LIKE_SECRET) throw new Error("ANONYMOUS_LIKE_SECRET must be set (at least 32 characters)");

  return ANONYMOUS_LIKE_SECRET;
}

function sign(id: string): string {
  return createHmac("sha256", requireLikeSecret()).update(id).digest("hex");
}

/**
 * Turns a client IP into an opaque id, so rate limiting never stores raw addresses
 *
 * @param address The client's IP address
 * @returns A keyed hash of the address
 */
export function hashAddress(address: string): string {
  return sign(`address:${address}`);
}

function readSignedId(value: string | undefined): string | null {
  if (!value) return null;

  const separator = value.lastIndexOf(".");
  if (separator < 0) return null;

  const id = value.slice(0, separator);
  const signature = value.slice(separator + 1);
  if (!ID_PATTERN.test(id)) return null;

  const expected = sign(id);
  if (signature.length !== expected.length) return null;

  return timingSafeEqual(Buffer.from(signature), Buffer.from(expected)) ? id : null;
}

export function getAnonymousLikeId(cookies: Cookies) {
  return readSignedId(cookies.get(COOKIE_NAME));
}

export function getOrCreateAnonymousLikeId(cookies: Cookies) {
  const existingId = getAnonymousLikeId(cookies);
  if (existingId) return existingId;

  const id = randomUUID();
  cookies.set(COOKIE_NAME, `${id}.${sign(id)}`, {
    path: "/",
    httpOnly: true,
    maxAge: COOKIE_MAX_AGE,
    sameSite: "strict",
    secure: !dev,
  });

  return id;
}
