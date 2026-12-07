import type { RequestHandler } from "./$types";

export const GET: RequestHandler = () => {
  return new Response(JSON.stringify(Temporal.Now.instant().epochMilliseconds), {
    headers: {
      "Content-Type": "text/plain",
      "Cache-Control": "no-cache, no-store, must-revalidate",
    },
  });
};
