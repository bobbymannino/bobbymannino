<script lang="ts">
  import JsonLd from "#components/json-ld.svelte";
  import Meta from "#components/meta.svelte";
  import { person } from "#lib/json-ld.js";
  import { m } from "#lib/paraglide/messages.js";
  import AboutSection from "./sections.about.svelte";
  import BlogSection from "./sections.blog.svelte";
  import ContactSection from "./sections.contact.svelte";
  import ProjectsSection from "./sections.projects.svelte";
  import TechSection from "./sections.tech.svelte";
</script>

<Meta title="Bobby Mannino" description={m.home_description()} />
<JsonLd data={person()} />

<AboutSection />
<ProjectsSection />
<TechSection />
<BlogSection />
<ContactSection />
