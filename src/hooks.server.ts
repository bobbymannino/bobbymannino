import { building } from "$app/env";
import * as Sentry from "@sentry/sveltekit";
import { sequence, type Handle, type HandleServerError, type ServerInit } from "@sveltejs/kit/hooks";
import { paraglideMiddleware } from "#lib/paraglide/server.js";
import { requireLikeSecret } from "#lib/server/anonymous-likes.js";

// Refuse to start without the like secret; builds don't need it, so skip the check while building
export const init: ServerInit = () => {
  if (!building) requireLikeSecret();
};

const paraglideHandle: Handle = ({ event, resolve }) =>
  paraglideMiddleware(event.request, ({ request, locale }) => {
    // `request` is typed readonly in SvelteKit 3, but swapping in paraglide's de-localized request still works
    (event as { request: Request }).request = request;

    return resolve(event, {
      transformPageChunk: ({ html }) => html.replace("%paraglide.lang%", locale),
    });
  });

export const handle: Handle = sequence(Sentry.sentryHandle(), paraglideHandle);
export const handleError: HandleServerError = Sentry.handleErrorWithSentry();
