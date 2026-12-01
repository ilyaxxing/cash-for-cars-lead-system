<script lang="ts">
  import { onDestroy } from 'svelte'

  let { value, label, confirmation, link = false, onBlocked }: {
    value: string
    label: string
    confirmation: string
    link?: boolean
    onBlocked: () => void
  } = $props()

  let copied = $state(false)
  let timer: ReturnType<typeof setTimeout> | undefined
  let attempt = 0

  onDestroy(() => {
    attempt++
    clearTimeout(timer)
  })

  async function copy() {
    const current = ++attempt
    clearTimeout(timer)
    try {
      await navigator.clipboard.writeText(value)
    } catch {
      if (current === attempt) {
        copied = false
        onBlocked()
      }
      return
    }
    if (current !== attempt) return
    copied = true
    timer = setTimeout(() => { copied = false }, 1800)
  }
</script>

<button type="button" class:copied class:link aria-label={label} title={label} onclick={copy}>
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    {#if copied}
      <path class="check" d="m4.5 12 5 5L20 6.5" />
    {:else if link}
      <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7.1l-1.8 1.8M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7.1l1.8-1.8" />
    {:else}
      <rect x="8" y="8" width="12" height="13" rx="2.5" />
      <path d="M15.5 5.5V5A2 2 0 0 0 13.5 3H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h.5" />
    {/if}
  </svg>
  {#if link}<span>{label}</span>{/if}
</button>
<span class="sr-only" role="status">{copied ? confirmation : ''}</span>

<style>
  button { display: inline-flex; flex: none; align-items: center; justify-content: center; gap: 7px; min-width: 44px; min-height: 44px; padding: 0; border: 0; border-radius: 10px; background: transparent; color: var(--text-muted); font: 600 14px/1.15 var(--font-sans); cursor: pointer; }
  button.link { padding: 9px 13px; border: 1px solid var(--line-strong); background: var(--surface); color: var(--text); }
  button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
  @media (hover: hover) { button:hover { color: var(--text); background: var(--surface-2); } }
  svg { flex: none; }
  .copied svg { color: var(--accent); }
  .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  @media (prefers-reduced-motion: no-preference) {
    .check { stroke-dasharray: 24; animation: draw .16s ease-out; }
    @keyframes draw { from { stroke-dashoffset: 24; } to { stroke-dashoffset: 0; } }
  }
</style>
