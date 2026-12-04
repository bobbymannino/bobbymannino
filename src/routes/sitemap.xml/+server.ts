import { URL as URLS } from "$app/env/public";
import { baseLocale, localizeHref, locales } from "#lib/paraglide/runtime.js";
import { lastModified, listPosts } from "#lib/posts/index.js";
import { series } from "#lib/posts/series.js";

export const GET = () => {
  const URL = URLS.split(",")[0];
  const posts = listPosts();

  // `englishOnly` pages (posts) aren't translated: their localized copies point their canonical at
  // the English URL, so only that one is listed, with no alternates
  const pages: { path: string; priority: string; lastmod?: Date; englishOnly?: boolean }[] = [
    { path: "/", priority: "1.0" },
    { path: "/blog", priority: "0.8" },
    { path: "/blog/series", priority: "0.7" },
    { path: "/blog/tags", priority: "0.7" },
    ...series.map((s) => ({ path: `/blog/series/${s.slug}`, priority: "0.6" })),
    ...posts.map((p) => ({
      path: `/blog/${p.meta.slug}`,
      priority: "0.8",
      lastmod: lastModified(p.meta),
      englishOnly: true,
    })),
    // Tag routes swap "/" for "-" (e.g. "ci/cd" lives at /blog/tags/ci-cd)
    ...[...new Set(posts.flatMap((p) => p.meta.tags))].map((t) => ({
      path: `/blog/tags/${t.replace(/\//g, "-")}`,
      priority: "0.6",
    })),
  ];

  // SvelteKit redirects trailing slashes (e.g. /de/ -> /de), so list the final URL
  const href = (path: string, locale: (typeof locales)[number]) =>
    `${URL}${localizeHref(path, { locale }).replace(/(.)\/$/, "$1")}`;

  const alternates = (path: string) =>
    locales
      .map(
        (locale) => `
				<xhtml:link rel="alternate" hreflang="${locale}" href="${href(path, locale)}" />`,
      )
      .join("");

  return new Response(
    `<?xml version="1.0" encoding="UTF-8" ?>
		<urlset
			xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
			xmlns:xhtml="http://www.w3.org/1999/xhtml"
		>${pages
      .flatMap(({ path, priority, lastmod, englishOnly }) =>
        (englishOnly ? [baseLocale] : locales).map(
          (locale) => `
			<url>
				<loc>${href(path, locale)}</loc>${
          lastmod
            ? `
				<lastmod>${lastmod.toISOString().slice(0, 10)}</lastmod>`
            : ""
        }
				<priority>${priority}</priority>${englishOnly ? "" : alternates(path)}
			</url>`,
        ),
      )
      .join("")}
		</urlset>`.trim(),
    { headers: { "Content-Type": "application/xml" } },
  );
};
