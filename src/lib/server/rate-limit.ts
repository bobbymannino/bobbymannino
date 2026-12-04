import { dragonfly } from "#lib/server/dragonfly.js";

type Limit = {
  /** Most requests allowed per window */
  max: number;
  /** Length of the window, in seconds */
  windowSeconds: number;
};

/**
 * Counts a request against a fixed-window limit
 *
 * @param bucket What is being limited, e.g. "post-likes"
 * @param id Who is being limited; pass something opaque, never a raw IP
 * @param limit How many requests are allowed per window
 * @returns Whether this request is over the limit
 */
export async function isRateLimited(bucket: string, id: string, { max, windowSeconds }: Limit) {
  const key = `ratelimit:${bucket}:${id}`;

  // Start the window (with its expiry) only if it isn't running, so the count can never outlive it
  await dragonfly.set(key, "0", "EX", String(windowSeconds), "NX");

  return (await dragonfly.incr(key)) > max;
}
