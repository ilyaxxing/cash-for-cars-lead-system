<script lang="ts">
  import { getContext, onMount, tick } from 'svelte'
  import CopyButton from './CopyButton.svelte'
  import * as api from './api'
  import { placementQR } from './placement-qr'
  import type { DashboardState } from './state.svelte'

  const dash = getContext<DashboardState>('dashboard')
  const t = dash.t
  type Mode = 'add' | 'edit' | 'remove' | 'qr' | 'link'
  let sources = $state<api.Placement[]>([])
  let loading = $state(true)
  let loadError = $state('')
  let mode = $state<Mode | null>(null)
  let selected = $state<api.Placement | null>(null)
  let draft = $state('')
  let busy = $state(false)
  let error = $state('')
  let dialog: HTMLDialogElement
  let input = $state<HTMLInputElement>()
  let assets = $state<Awaited<ReturnType<typeof placementQR>> | null>(null)
  let qrAttempt = $state(0)
  const sorted = $derived([...sources].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, dash.config.locale)))

  function failure(e: unknown) {
    if (e instanceof api.Unauthorized) dash.auth = 'signed_out'
    if (e instanceof api.RequestFailed && e.code === 'public_domain_required') return t('dashboard.qr.domain')
    if (e instanceof api.RequestFailed && e.code === 'name_taken') return t('dashboard.qr.duplicate')
    return t('dashboard.qr.failed')
  }

  async function load() {
    loading = true
    loadError = ''
    try { sources = await api.getSources() }
    catch (e) { loadError = failure(e) }
    finally { loading = false }
  }
  onMount(() => { void load() })

  async function open(next: Mode, item: api.Placement | null = null) {
    selected = item
    draft = item?.name ?? ''
    mode = next
    error = ''
    await tick()
    if (!dialog.open) dialog.showModal()
    if (next === 'edit' || next === 'add') input?.focus()
    if (next === 'link') { input?.focus(); input?.select() }
  }

  function close() {
    if (busy) return
    dialog.close()
    mode = null
    selected = null
  }

  async function save(e: SubmitEvent) {
    e.preventDefault()
    const name = draft.trim()
    if (!name || busy) return
    busy = true
    error = ''
    try {
      const item = mode === 'edit' && selected ? await api.renameSource(selected.code, name) : await api.createSource(name)
      sources = [item, ...sources.filter((s) => s.code !== item.code)]
      busy = false
      if (mode === 'add') await open('qr', item)
      else close()
    } catch (e) { error = failure(e) }
    finally { busy = false }
  }

  async function remove() {
    if (!selected || busy) return
    const code = selected.code
    busy = true
    error = ''
    try {
      await api.deleteSource(code)
      sources = sources.filter((s) => s.code !== code)
      busy = false
      close()
    } catch (e) { error = failure(e) }
    finally { busy = false }
  }

  $effect(() => {
    const item = selected
    if (mode !== 'qr' || !item) return
    void qrAttempt
    let active = true
    let result: typeof assets = null
    assets = null
    placementQR(item.url, item.code).then((images) => {
      result = images
      if (active) assets = images
      else dispose()
    }).catch((e) => { if (active) error = failure(e) })
    function dispose() {
      if (result) { URL.revokeObjectURL(result.png); URL.revokeObjectURL(result.svg) }
    }
    return () => { active = false; dispose() }
  })

  async function share() {
    if (!assets) return
    try { await navigator.share({ files: [assets.file] }) }
    catch (e) { if (!(e instanceof DOMException && e.name === 'AbortError')) error = failure(e) }
  }
</script>

{#snippet copyLink(item: api.Placement)}
  <CopyButton value={item.url} label={t('dashboard.qr.copy')} confirmation={t('dashboard.lead.copied')} link onBlocked={() => open('link', item)} />
{/snippet}

<section class="library" class:desktop={dash.desk}>
  <header>
    <h1>{t('dashboard.qr.title')}</h1>
    <button class="primary" onclick={() => open('add')} disabled={loading || !!loadError}><span aria-hidden="true">＋</span> {t('dashboard.qr.add')}</button>
  </header>
  {#if loading}
    <p role="status">{t('dashboard.qr.loading')}</p>
  {:else if loadError}
    <p role="alert">{loadError}</p><button onclick={load}>{t('dashboard.qr.retry')}</button>
  {:else if !sources.length}
    <p>{t('dashboard.qr.empty')}</p>
  {:else}
    <ul>
      {#each sorted as item (item.code)}
        <li>
          <div class="info"><h2>{item.name}</h2><span>{t('dashboard.nav.leads')} <b>{item.count}</b></span></div>
          <div class="actions">
            {@render copyLink(item)}
            <button onclick={() => open('qr', item)}>{t('dashboard.qr.show')}</button>
            <button class="more" aria-label={t('dashboard.qr.manage') + ' · ' + item.name} title={t('dashboard.qr.manage')} onclick={() => open('edit', item)}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m14 5 5 5M4 20l5-1 12-12a2 2 0 0 0 0-3l-1-1a2 2 0 0 0-3 0L5 15z" /></svg>
            </button>
          </div>
        </li>
      {/each}
    </ul>
  {/if}
</section>

<dialog bind:this={dialog} aria-labelledby="source-title" oncancel={(e) => { e.preventDefault(); close() }}>
  {#if mode}
    <div class="dialog-head">
      <h2 id="source-title">{mode === 'add' ? t('dashboard.qr.add') : mode === 'edit' ? t('dashboard.qr.manage') : mode === 'remove' ? t('dashboard.qr.remove') : selected?.name}</h2>
      <button class="close" aria-label={t('dashboard.lead.cancel')} disabled={busy} onclick={close}>×</button>
    </div>
    {#if mode === 'add' || mode === 'edit'}
      <form onsubmit={save}>
        <label>{t('dashboard.qr.name')}<input bind:this={input} bind:value={draft} maxlength="80" required disabled={busy} /></label>
        <div class="foot">
          {#if mode === 'edit'}<button class="danger" type="button" disabled={busy} onclick={() => open('remove', selected)}>{t('dashboard.lead.delete_note')}</button>{/if}
          <button class="primary" disabled={busy || !draft.trim()}>{t(mode === 'add' ? 'dashboard.qr.create' : 'dashboard.qr.apply')}</button>
        </div>
      </form>
    {:else if mode === 'remove' && selected}
      <p>{t('dashboard.qr.remove_hint', { name: selected.name })}</p>
      <div class="foot"><button onclick={close} disabled={busy}>{t('dashboard.lead.cancel')}</button><button class="danger" onclick={remove} disabled={busy}>{t('dashboard.lead.delete_note')}</button></div>
    {:else if mode === 'link' && selected}
      <label>{t('dashboard.qr.link')}<input bind:this={input} readonly value={selected.url} /></label>
    {:else if mode === 'qr' && selected}
      <div class="plate" aria-busy={!assets && !error}>
        {#if assets}<img src={assets.png} width="224" height="224" alt={t('dashboard.qr.codes') + ' · ' + selected.name} />
        {:else if !error}<span>{t('dashboard.qr.loading')}</span>{/if}
      </div>
      <div class="downloads">
        {@render copyLink(selected)}
        {#if assets}
          {#if navigator.canShare?.({ files: [assets.file] })}<button onclick={share}>{t('dashboard.qr.share')}</button>{/if}
          <a href={assets.png} download={assets.file.name}>{t('dashboard.qr.save')} · PNG</a>
          <a href={assets.svg} download={'qr-' + selected.code + '.svg'}>{t('dashboard.qr.print')}</a>
        {:else if error}<button onclick={() => { error = ''; qrAttempt++ }}>{t('dashboard.qr.retry')}</button>{/if}
      </div>
    {/if}
    {#if error}<p role="alert">{error}</p>{/if}
  {/if}
</dialog>

<style>
  .library { max-width: 1040px; margin: 0 auto; padding: 24px 16px 48px; }
  .desktop { padding: 36px 40px 64px; }
  header, li, .actions, .foot, .dialog-head { display: flex; gap: 12px; align-items: center; }
  header { justify-content: space-between; flex-wrap: wrap; margin-bottom: 24px; }
  h1 { margin: 0; font: 800 clamp(40px, 5vw, 58px)/.96 var(--font-display); text-transform: uppercase; text-wrap: balance; }
  h2 { font: 600 18px/1.25 var(--font-sans); margin: 0; overflow-wrap: anywhere; }
  ul { margin: 0; padding: 0; list-style: none; border-block: 1px solid var(--line); }
  li { padding: 18px 0; justify-content: space-between; flex-wrap: wrap; }
  li + li { border-top: 1px solid var(--line); }
  .info { flex: 1 1 160px; min-width: 0; }
  .info span, p, label { color: var(--text-muted); font-size: 14px; line-height: 1.45; }
  .info span { display: block; margin-top: 4px; }
  .info b { color: var(--text); font-variant-numeric: tabular-nums; }
  button, a { display: inline-flex; align-items: center; justify-content: center; gap: 5px; min-height: 44px; padding: 9px 13px; background: var(--surface); border: 1px solid var(--line-strong); border-radius: 10px; color: var(--text); font: 600 14px/1.15 var(--font-sans); text-decoration: none; cursor: pointer; }
  button:hover, a:hover { border-color: var(--text-muted); }
  button:disabled { opacity: .55; cursor: default; }
  .actions, .downloads { gap: 6px; flex-wrap: wrap; }
  .more, .close { width: 44px; padding: 0; font-size: 22px; }
  .primary { background: var(--accent); color: var(--on-accent); border-color: transparent; }
  dialog { position: fixed; inset: 0; margin: auto; width: min(400px, calc(100% - 24px)); max-height: calc(100dvh - 24px); overflow: auto; padding: 22px; border: 1px solid var(--line-strong); border-radius: 18px; background: var(--surface); color: var(--text); }
  dialog::backdrop { background: rgb(0 0 0 / .68); }
  .dialog-head { justify-content: space-between; margin-bottom: 18px; }
  .close { background: transparent; border: 0; }
  label { display: grid; gap: 6px; }
  input { min-width: 0; width: 100%; padding: 12px; border-radius: 10px; background: var(--bg); border: 1px solid var(--line-strong); color: var(--text); font: 400 16px var(--font-sans); }
  .foot { justify-content: flex-end; flex-wrap: wrap; margin-top: 22px; }
  .foot .danger:first-child { margin-right: auto; }
  .danger { color: #ff9393; }
  .plate { display: grid; place-items: center; aspect-ratio: 1; width: min(224px, 100%); margin: 0 auto 18px; background: white; border-radius: 10px; overflow: hidden; color: #303030; }
  .plate img { display: block; width: 100%; height: auto; image-rendering: pixelated; }
  .downloads { display: flex; justify-content: center; }
  [role="alert"] { color: #ffaaaa; }
</style>
