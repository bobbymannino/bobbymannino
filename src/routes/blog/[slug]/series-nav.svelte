<script lang="ts">
  import { resolve } from "$app/paths";
  import { ChevronLeftIcon, ChevronRightIcon } from "#lib/icons.js";
  import { m } from "#lib/paraglide/messages.js";
  import { localizeHref } from "#lib/paraglide/runtime.js";
  import type { PageData } from "./$types";

  type Props = {
    series: NonNullable<PageData["seriesNav"]>;
  };

  let { series }: Props = $props();
</script>

<!-- Previous and next part within the series, on top of the site-wide previous/next post -->
<nav aria-label={series.series.title} class="border-accent-600 space-y-2 border-l-4 bg-zinc-100 p-3 dark:bg-zinc-800">
  <a
    href={localizeHref(resolve("/blog/series/[slug]", { slug: series.series.slug }))}
    class="ring-on-focus-visible block text-sm text-zinc-600 hover:underline dark:text-zinc-400"
  >
    {m.series_part({ part: series.part, total: series.total, series: series.series.title })}
  </a>

  {#if series.prev || series.next}
    <div class="flex flex-wrap justify-between gap-2">
      {#if series.prev}
        <a
          href={localizeHref(resolve("/blog/[slug]", { slug: series.prev.meta.slug }))}
          title={m.series_previous()}
          class="group text-accent-600 ring-on-focus-visible active:text-accent-700 flex items-center gap-1"
        >
          <ChevronLeftIcon class="size-5 shrink-0" />
          <span class="group-hover:underline">{series.prev.meta.title}</span>
        </a>
      {/if}
      {#if series.next}
        <a
          href={localizeHref(resolve("/blog/[slug]", { slug: series.next.meta.slug }))}
          title={m.series_next()}
          class="group text-accent-600 ring-on-focus-visible active:text-accent-700 ml-auto flex items-center gap-1"
        >
          <span class="group-hover:underline">{series.next.meta.title}</span>
          <ChevronRightIcon class="size-5 shrink-0" />
        </a>
      {/if}
    </div>
  {/if}
</nav>
