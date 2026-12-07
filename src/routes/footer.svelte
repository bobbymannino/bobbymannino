<script lang="ts">
  import { browser } from "$app/env";
  import { formatDateRelative, formatRfc822 } from "#lib/date-utils.js";
  import { m } from "#lib/paraglide/messages.js";
  import { getLocale } from "#lib/paraglide/runtime.js";
  import { socials } from "#lib/socials.js";
  import LocaleSwitcher from "./locale-switcher.svelte";
  import ThemeButtonGroup from "./theme-button-group.svelte";

  const cmdOrCtrl = $derived(browser && navigator.platform.startsWith("Mac") ? "⌘" : "Ctrl");
  const builtAt = Temporal.Instant.from(__BUILD_DATE__);
</script>

<footer class="bg-white dark:bg-zinc-900">
  <div class="wrap container flex flex-wrap items-center justify-between gap-4">
    <div class="flex items-center gap-2">
      {#each socials as { href, icon: Icon, title }}
        <a
          tabindex="0"
          target="_blank"
          rel="noopener noreferrer"
          class="ring-on-focus-visible hover:text-accent-600 text-zinc-800 dark:text-zinc-100"
          {href}
          {title}
        >
          <Icon class="size-6" />
        </a>
      {/each}
      <p>
        <small>&copy; bobman.dev {Temporal.Now.plainDateISO().year}</small>
      </p>
    </div>
    <div class="flex flex-wrap items-center gap-2">
      <ThemeButtonGroup />
      <LocaleSwitcher />
    </div>
    <div class="flex items-center gap-4">
      <small class="text-zinc-500 dark:text-zinc-400" title="{formatRfc822(builtAt)} ({formatDateRelative(builtAt)})">
        {m.built_at({
          date: `${builtAt.toLocaleString(getLocale(), { dateStyle: "short" })} ${builtAt.toLocaleString(getLocale(), { timeStyle: "medium" })}`,
        })}
      </small>
      <div class="not-hoverable:hidden">
        <kbd>{cmdOrCtrl}</kbd>
        <kbd>K</kbd>
      </div>
    </div>
  </div>
</footer>
