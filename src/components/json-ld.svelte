<script lang="ts">
  type Props = {
    /** A schema.org object; `@context` is added for you */
    data: Record<string, unknown>;
  };

  let { data }: Props = $props();

  // Escape "<" so no value can close the script element early
  const json = $derived(JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c"));
</script>

<svelte:head>
  {@html `<script type="application/ld+json">${json}<` + `/script>`}
</svelte:head>
