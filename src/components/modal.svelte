<script lang="ts">
  import type { Snippet } from "svelte";

  let dialog: HTMLDialogElement;

  function handleKeyDown(event: KeyboardEvent) {
    // Read modifiers off the event: tracking Meta via keyup sticks when focus leaves mid-press (e.g. ⌘+Tab)
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      open();

      onopen?.();
    }
  }

  export function close() {
    dialog.close();
  }

  export function open() {
    dialog.showModal();
  }

  /** Whether the current press started on the background, so a drag out of the content doesn't close it */
  let pressedBackground = false;
  /** Whether the current press ended on the background, so a drag into the content doesn't close it */
  let releasedBackground = false;

  // The backdrop, and the transparent dialog around the content box, both report the dialog as the target
  function handlePointerDown(event: PointerEvent) {
    pressedBackground = event.target === dialog;
  }

  function handlePointerUp(event: PointerEvent) {
    releasedBackground = event.target === dialog;
  }

  function handleClick(event: MouseEvent) {
    if (pressedBackground && releasedBackground && event.target === dialog) close();
    pressedBackground = releasedBackground = false;
  }

  type Props = {
    /** Stays put above the body */
    header?: Snippet;
    /** The scrolling body */
    children: Snippet;
    /** Stays put below the body */
    footer?: Snippet;
    onopen?: () => void;
    onclose?: () => void;
    id?: string;
  };

  let { id, header, children, footer, onopen, onclose }: Props = $props();
</script>

<svelte:window onkeydown={handleKeyDown} />

<dialog
  {id}
  {onclose}
  onpointerdown={handlePointerDown}
  onpointerup={handlePointerUp}
  onclick={handleClick}
  bind:this={dialog}
  class="w-full max-w-full overflow-hidden bg-transparent pt-6 backdrop:bg-black/50"
>
  <!-- Only the body scrolls; the header and footer stay in view -->
  <div class="mx-auto flex max-h-[calc(100dvh-4rem)] w-full max-w-prose flex-col bg-zinc-50 dark:bg-zinc-800">
    {#if header}
      <div class="shrink-0 px-6 pt-6 pb-3">
        {@render header()}
      </div>
    {/if}
    <div class={["min-h-0 flex-1 overflow-y-auto overscroll-contain px-6", !header && "pt-6", !footer && "pb-6"]}>
      {@render children()}
    </div>
    {#if footer}
      <div class="shrink-0 px-6 pt-3 pb-6">
        {@render footer()}
      </div>
    {/if}
  </div>
</dialog>

<!-- <style>
  dialog {
    z-index: 50;
    opacity: 0;
    translate: 0 -1rem;
    transition:
      display 200ms,
      opacity 200ms,
      translate 200ms;
    transition-behavior: allow-discrete;

    &::backdrop {
      display: none;
    }

    &[open] {
      opacity: 1;
      translate: 0 0;

      @starting-style {
        opacity: 0;
        translate: 0 1rem;
      }
    }
  }
</style> -->

<style>
  /* Lock the page behind an open modal so scrolling only ever moves the modal */
  :global(html:has(dialog[open])) {
    overflow: hidden;
  }
</style>
