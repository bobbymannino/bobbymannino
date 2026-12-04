<script lang="ts">
  import { goto } from "$app/navigation";
  import { navigating, page } from "$app/state";
  import Fuse from "fuse.js";
  import Modal from "#components/modal.svelte";
  import { XIcon } from "#lib/icons.js";
  import { m } from "#lib/paraglide/messages.js";
  import { getLocale, localizeHref } from "#lib/paraglide/runtime.js";

  let query = $state("");
  let modal: { close: () => void; open: (query?: string | null) => void };

  const fuse = new Fuse(page.data.posts, {
    keys: ["meta.title", "meta.tags", "meta.tagline"],
    threshold: 0.4,
  });

  const filteredPosts = $derived(fuse.search(query).map((p) => p.item));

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
    {#each filteredPosts as post}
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
