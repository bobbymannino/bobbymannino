<script lang="ts">
  import { URL as URLS } from "$app/env/public";
  import { page } from "$app/state";
  import { baseLocale, getLocale, localizeHref, locales } from "#lib/paraglide/runtime.js";

  const URL = URLS.split(",")[0];

  // Posts are only written in English, so every locale's copy points search engines at the English one
  const isPost = $derived(page.route.id === "/blog/[slug]");
  const englishPath = $derived(localizeHref(page.url.pathname, { locale: baseLocale }));
  const canonicalPath = $derived(isPost ? englishPath : page.url.pathname);

  const ogLocales: Record<(typeof locales)[number], string> = {
    en: "en_GB",
    de: "de_DE",
    fr: "fr_FR",
    it: "it_IT",
    es: "es_ES",
  };
</script>

<svelte:head>
  <link rel="icon" type="image/png" href="/favicon.png" />
  <meta name="author" content="Bobby Mannino" />
  <meta property="og:site_name" content="Bobby Mannino" />
  <meta name="robots" content="index, follow" />
  <meta property="og:url" content="{URL}{canonicalPath}" />
  {#if isPost}
    <meta property="og:locale" content={ogLocales[baseLocale]} />
  {:else}
    <meta property="og:locale" content={ogLocales[getLocale()]} />
    {#each locales as locale (locale)}
      {#if locale !== getLocale()}
        <meta property="og:locale:alternate" content={ogLocales[locale]} />
      {/if}
      <link rel="alternate" hreflang={locale} href="{URL}{localizeHref(page.url.pathname, { locale })}" />
    {/each}
    <link rel="alternate" hreflang="x-default" href="{URL}{englishPath}" />
  {/if}
  <meta name="twitter:site" content="@bobbymannin0" />
  <link rel="canonical" href="{URL}{canonicalPath}" />
</svelte:head>
