// Safari doesn't ship Temporal yet; this uses the native one wherever it exists
import "temporal-polyfill/global";
import type { Reroute, Transport } from "@sveltejs/kit/hooks";
import { deLocalizeUrl } from "#lib/paraglide/runtime.js";

export const reroute: Reroute = (request) => deLocalizeUrl(request.url).pathname;

/** Post dates are `Temporal.PlainDate`s, which devalue can't serialize on its own */
export const transport: Transport = {
  PlainDate: {
    encode: (value) => value instanceof Temporal.PlainDate && value.toString(),
    decode: (value: string) => Temporal.PlainDate.from(value),
  },
};
