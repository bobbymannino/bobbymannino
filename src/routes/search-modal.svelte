<script lang="ts">
  import { version } from "$app/env";
  import { goto } from "$app/navigation";
  import { navigating, page } from "$app/state";
  import Fuse from "fuse.js";
  import Modal from "#components/modal.svelte";
  import { XIcon } from "#lib/icons.js";
  import { m } from "#lib/paraglide/messages.js";
  import { getLocale, localizeHref } from "#lib/paraglide/runtime.js";
  import type { PostMeta } from "#lib/posts/index.js";
  import { searchContent, type ContentMatch, type SearchEntry } from "#lib/search.js";

  let query = $state("");
  let modal: { close: () => void; open: (query?: string | null) => void };

  const fuse = new Fuse(page.data.posts, {
    keys: ["meta.title", "meta.tags", "meta.tagline"],
    threshold: 0.4,
  });

  /** Every post's text, fetched the first time something is typed */
  let entries = $state.raw<SearchEntry[]>([]);
  let entriesRequested = false;

  $effect(() => {
    if (!query.trim() || entriesRequested) return;
    entriesRequested = true;

    // Versioned, so the browser keeps this build's index and a deploy fetches the new one
    fetch(`/search.json?v=${encodeURIComponent(version)}`)
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(`${response.status}`))))
      .then((json: SearchEntry[]) => (entries = json))
      .catch(() => (entriesRequested = false)); // Titles and tags still work; retry on the next keystroke
  });

  const postsBySlug = $derived(
    new Map<string, PostMeta>(page.data.posts.map((post: PostMeta) => [post.meta.slug, post])),
  );

  // Title, tag and tagline matches first, then posts that only mention the query in their text
  const filteredPosts = $derived.by(() => {
    const byMeta = fuse.search(query).map((p) => ({ ...p.item, match: null as ContentMatch | null }));
    const seen = new Set(byMeta.map((post) => post.meta.slug));

    const byContent = searchContent(entries, query).flatMap((match) => {
      const post = postsBySlug.get(match.slug);
      return post && !seen.has(match.slug) ? [{ ...post, match }] : [];
    });

    return [...byMeta, ...byContent];
  });

  export function open(q?: string | null) {
    if (q) query = q;

    modal.open();
  }

  function handleInputKeyDown(event: KeyboardEvent & { currentTarget: HTMLInputElement }) {
    if (event.key == "Escape") {
      event.preventDefault();
      modal.close();
    } else if (event.key == "Enter") {
      if (filteredPosts.length) {
        modal.close();
        goto(localizeHref(`/blog/${filteredPosts[0].meta.slug}`));
      }
    }
  }

  function handleWindowKeyDown(event: KeyboardEvent) {
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    if (!document.querySelector<HTMLDialogElement>("#search-modal")?.open) return;

    const input = document.querySelector<HTMLInputElement>("#query");
    const links = [...document.querySelectorAll<HTMLAnchorElement>("#search-modal-results li a")];
    if (!input || !links.length) return;

    // Arrows cycle through the input and the results: up from the input reaches the last result, and
    // moving past either end of the results returns to the input
    const stops: HTMLElement[] = [input, ...links];
    const index = stops.findIndex((stop) => stop === document.activeElement);
    if (index < 0) return;

    event.preventDefault();
    const step = event.key === "ArrowDown" ? 1 : -1;
    stops[(index + step + stops.length) % stops.length].focus();
  }

  $effect(() => {
    if (navigating.to) modal.close();
  });
</script>

<svelte:window onkeydown={handleWindowKeyDown} />

<Modal onclose={() => (query = "")} bind:this={modal} id="search-modal">
  {#snippet header()}
    <div class="flex flex-wrap items-center justify-between">
      <h2>
        {@html m.search_heading()}
      </h2>
      <button
        tabindex="0"
        onclick={() => modal.close()}
        aria-label={m.search_close()}
        title={m.search_close()}
        class="ring-on-focus-visible cursor-pointer bg-zinc-200 p-1 text-lg font-bold text-zinc-800 hover:bg-zinc-300 dark:bg-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-600"
      >
        <XIcon class="size-6" />
      </button>
    </div>
    <search class="pt-3">
      <label for="query" class="sr-only">{m.search_query()}</label>
      <input
        tabindex="0"
        autofocus
        onkeydown={handleInputKeyDown}
        bind:value={query}
        name="query"
        type="search"
        id="query"
        class="input ring-on-focus-visible"
        placeholder={m.search_placeholder()}
      />
    </search>
  {/snippet}

  <!-- py-1 leaves room for the focus rings at the scroll edges -->
  <ul class="grid gap-3 py-1" id="search-modal-results">
    {#each filteredPosts as post (post.meta.slug)}
      <li>
        <a
          tabindex="0"
          href={localizeHref(`/blog/${post.meta.slug}`)}
          class="group ring-on-focus-visible flex flex-wrap items-center justify-between"
        >
          <p class="group-hover:underline">
            <b>
              {post.meta.title}
            </b>
          </p>
          <p class="group-hover:underline">
            {post.meta.publishedOn.toLocaleDateString(getLocale())} • {m.min_read({ minutes: post.meta.readingTime })}
          </p>
          {#if post.match}
            {@const { before, match, after } = post.match.snippet}
            <!-- Inline-size containment: the long snippet fills the row without widening the modal -->
            <p lang="en" class="w-full truncate text-sm opacity-70 [contain:inline-size]">
              {before}<mark class="bg-accent-600/20 text-inherit">{match}</mark>{after}
            </p>
          {/if}
        </a>
      </li>
    {/each}
  </ul>

  {#snippet footer()}
    {#if filteredPosts.length}
      <div class="not-hoverable:hidden" aria-hidden="true">
        <kbd>↑</kbd>
        <kbd>↓</kbd>
        <kbd>⏎</kbd>
      </div>
    {/if}
  {/snippet}
</Modal>
