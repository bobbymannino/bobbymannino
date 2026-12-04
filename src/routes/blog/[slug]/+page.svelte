<script lang="ts">
  import { URL as URLS } from "$app/env/public";
  import { page } from "$app/state";
  import type { Picture } from "@sveltejs/enhanced-img";
  import JsonLd from "#components/json-ld.svelte";
  import Markdown from "#components/markdown.svelte";
  import Meta from "#components/meta.svelte";
  import { textToId } from "#lib/headings.js";
  import { blogPosting } from "#lib/json-ld.js";
  import { m } from "#lib/paraglide/messages.js";
  import { lastModified } from "#lib/posts/index.js";
  import type { PageProps } from "./$types";
  import Comments from "./comments.svelte";
  import Info from "./info.svelte";
  import NextPrev from "./next-prev.svelte";
  import RelatedPosts from "./related-posts.svelte";
  import SeriesNav from "./series-nav.svelte";
  import Timeline from "./timeline.svelte";
  import Toc from "./toc.svelte";

  let { data }: PageProps = $props();

  // The title heading's id, as listed first in the table of contents
  const titleId = $derived(data.headings[0]?.id ?? textToId(data.post.meta.title));

  const URL = URLS.split(",")[0];

  const url = $derived(URL + page.url.pathname);

  const thumbnails = import.meta.glob<{ default: Picture }>(
    "/src/lib/images/blog/*.{avif,gif,heif,jpeg,jpg,png,tiff,webp}",
    { eager: true, query: { enhanced: true, w: "640;1280" } },
  );

  const thumbnailUrls = import.meta.glob<string>("/src/lib/images/blog/*.{avif,gif,heif,jpeg,jpg,png,tiff,webp}", {
    eager: true,
    import: "default",
  });

  const thumbnailPlaceholders = import.meta.glob<string>(
    "/src/lib/images/blog/*.{avif,gif,heif,jpeg,jpg,png,tiff,webp}",
    {
      eager: true,
      query: { w: "60", blur: "2", format: "webp", inline: true },
      import: "default",
    },
  );

  const thumbnail = $derived.by(() => {
    const src = data.post.meta.thumbnailSrc;
    if (!src) return null;
    const key = Object.keys(thumbnails).find((k) => k.endsWith(`/${src}`));
    if (!key) return null;
    return {
      picture: thumbnails[key].default,
      url: thumbnailUrls[key],
      placeholder: thumbnailPlaceholders[key],
    };
  });
</script>

<svelte:head>
  <meta property="article:author" content="Bobby Mannino" />
  <meta property="article:published_time" content={data.post.meta.publishedOn.toISOString()} />
  <meta property="article:modified_time" content={lastModified(data.post.meta).toISOString()} />
  {#each data.post.meta.tags as tag (tag)}
    <meta property="article:tag" content={tag} />
  {/each}
</svelte:head>

<Meta
  title="{data.post.meta.title} | Bobby Mannino"
  description={data.post.meta.tagline}
  type="article"
  img="{url}/og"
  imgDark="{url}/og?dark"
  tags={data.post.meta.tags}
/>

<JsonLd data={blogPosting(data.post)} />

<Timeline />
<div class="container grid-cols-[17rem_minmax(0,1fr)] gap-6 lg:grid">
  <aside class="top-22 h-fit lg:sticky">
    <Toc headings={data.headings} showRelatedPostsLink={data.relatedPosts.length > 0} />
  </aside>

  <div class="min-w-0 space-y-6">
    <div class="card">
      <Info post={data.post} series={data.seriesNav} />

      <hr />

      <article class="space-y-4 md:space-y-6">
        {#if thumbnail}
          <a
            href={thumbnail.url}
            target="_blank"
            rel="noopener noreferrer"
            class="block"
            title={m.open_image_in_new_tab()}
          >
            <enhanced:img
              src={thumbnail.picture}
              alt={data.post.meta.thumbnailAlt}
              sizes="(max-width: 768px) 100vw, 1280px"
              style="background-image:url({thumbnail.placeholder});background-size:cover;background-position:center;"
              class="aspect-blog-img w-full object-cover"
              fetchpriority="high"
            />
          </a>
        {/if}
        <!-- Posts are only written in English, whatever the interface language -->
        <h1 lang="en" id={titleId} style:--vtn="post-title-{titleId}">
          <a
            href="#{titleId}"
            tabindex="0"
            class="ring-on-focus-visible relative before:absolute before:right-[calc(100%+.25rem)] before:opacity-50 hover:underline hover:before:content-['#']"
            >{data.post.meta.title}</a
          >
        </h1>
        <div lang="en">
          <Markdown html={data.html} />
        </div>
        {#if data.seriesNav && data.seriesNav.total > 1}
          <SeriesNav series={data.seriesNav} />
        {/if}
        <NextPrev nextPost={data.nextPost} prevPost={data.prevPost} />
      </article>
    </div>

    <RelatedPosts posts={data.relatedPosts} />

    <Comments />
  </div>
</div>
