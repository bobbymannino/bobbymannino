<script lang="ts">
  import { page } from "$app/state";
  import Giscus from "@giscus/svelte";
  import { m } from "#lib/paraglide/messages.js";
  import { getLocale } from "#lib/paraglide/runtime.js";

  let theme = $state<"light" | "dark">("light");

  $effect(() => {
    const root = document.documentElement;
    const update = () => {
      theme = root.classList.contains("dark") ? "dark" : "light";
    };
    update();
    const obs = new MutationObserver(update);
    obs.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  });
</script>

<section class="card space-y-4">
  <h2 id="comments"><a href="#comments" class="hover:underline">{m.comments()}</a></h2>

  <!-- One thread per post, shared by every locale -->
  <Giscus
    id="giscus-comments"
    term="blog/{page.params.slug}"
    mapping="specific"
    repo="bobbymannino/bobbymannino"
    category="Blog"
    loading="lazy"
    strict="1"
    emitMetadata="0"
    reactionsEnabled="0"
    categoryId="DIC_kwDOMjo6Ds4C8tmA"
    repoId="R_kgDOMjo6Dg"
    {theme}
    lang={getLocale()}
  />
</section>
