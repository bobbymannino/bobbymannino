import { GITHUB_URL, LINKEDIN_URL, URL as URLS } from "$app/env/public";
import { lastModified, type PostMeta } from "#lib/posts/index.js";

const URL = URLS.split(",")[0];

/** The site's author, as schema.org structured data */
export function person() {
  return {
    "@type": "Person",
    name: "Bobby Mannino",
    url: URL,
    sameAs: [GITHUB_URL, LINKEDIN_URL],
  };
}

/**
 * A post as schema.org structured data, for rich results in search
 *
 * @param meta The post's metadata
 * @returns A `BlogPosting`, pointing at the English URL (the only language posts are written in)
 */
export function blogPosting({ meta }: PostMeta) {
  const url = `${URL}/blog/${meta.slug}`;

  return {
    "@type": "BlogPosting",
    headline: meta.title,
    description: meta.tagline,
    url,
    mainEntityOfPage: url,
    image: `${url}/og`,
    datePublished: meta.publishedOn.toISOString(),
    dateModified: lastModified(meta).toISOString(),
    inLanguage: "en",
    keywords: meta.tags,
    author: person(),
  };
}
