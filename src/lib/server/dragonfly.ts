import { DRAGONFLY_URL } from "$app/env/private";

/** Shared Dragonfly (Redis-compatible) client */
export const dragonfly = new Bun.RedisClient(DRAGONFLY_URL);
