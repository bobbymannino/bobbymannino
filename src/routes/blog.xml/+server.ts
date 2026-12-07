import { EMAIL, URL as URLS } from "$app/env/public";
import { marked } from "marked";
import { formatRfc822 } from "#lib/date-utils.js";
import { lastModified, listPosts } from "#lib/posts/index.js";
import type { Post } from "#lib/posts/index.js";

const title = escapeXml("Bobby Mannino's Blog");
const description = escapeXml("Some things I have learnt and would like to remember");
const URL = URLS.split(",")[0];

/** The feed only changes when a post does, so it was last built when a post was last published or updated */
const preXml = (lastBuildDate: Temporal.PlainDate | undefined) => `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>${title}</title>
    <description>${description}</description>
    <language>en-gb</language>
    <link>${URL}/blog</link>
    <atom:link href="${URL}/blog.xml" rel="self" type="application/rss+xml"/>
    ${lastBuildDate ? `<lastBuildDate>${formatRfc822(lastBuildDate)}</lastBuildDate>` : ""}`;

const postXml = `  </channel>
</rss>`;

const insertXml = (xml: string, lastBuildDate: Temporal.PlainDate | undefined) => preXml(lastBuildDate) + xml + postXml;

function escapeXml(raw: string) {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/** Wraps content in CDATA so readers receive it as markup, not escaped text */
function cdata(raw: string) {
  return `<![CDATA[${raw.replace(/]]>/g, "]]]]><![CDATA[>")}]]>`;
}

/** Renders a post's markdown to HTML, with root-relative URLs made absolute */
function renderContent(content: string) {
  const html = marked.parse(content, { async: false, gfm: true });

  return html.replace(/(href|src)="\/(?!\/)/g, `$1="${URL}/`);
}

function postToXml(post: Post) {
  const { title, tagline, publishedOn, slug } = post.meta;
  const url = `${URL}/blog/${slug}`;

  return `
        <item>
          <title>${escapeXml(title)}</title>
          <link>${url}</link>
          <guid isPermaLink="true">${url}</guid>
          <pubDate>${formatRfc822(publishedOn)}</pubDate>
          <description>${escapeXml(tagline)}</description>
          <author>${escapeXml(EMAIL)}</author>
          <content:encoded>${cdata(renderContent(post.content))}</content:encoded>
        </item>
      `;
}

export const GET = () => {
  const posts = listPosts();

  const lastBuildDate = posts.map((p) => lastModified(p.meta)).sort((a, b) => Temporal.PlainDate.compare(b, a))[0];

  return new Response(insertXml(posts.map(postToXml).join(""), lastBuildDate), {
    headers: {
      "Content-Type": "application/rss+xml",
      "Cache-Control": "public, max-age=600",
    },
  });
};
