<script lang="ts">
  // Full-screen photo viewer with arrows, keyboard navigation and zoom.
  import { getContext } from 'svelte'
  import { adjacentPhotoUrls } from './photoNavigation'
  import { boundPhoto, FIT_PHOTO, movePhoto, type PhotoBounds, type PhotoPoint, type PhotoZoom } from './photoZoom'
  import type { DashboardState } from './state.svelte'

  const dash = getContext<DashboardState>('dashboard')
  const t = dash.t

  const photos = $derived(dash.detail?.photos ?? [])
  const index = $derived(dash.lightbox ?? 0)
  const photo = $derived(photos[index])
  const preloaded = new Set<string>()

  $effect(() => {
    for (const url of adjacentPhotoUrls(photos, index)) {
      if (preloaded.has(url)) continue
      preloaded.add(url)
      const image = new Image()
      image.fetchPriority = 'low'
      image.onerror = () => preloaded.delete(url)
      image.src = url
    }
  })

  function label(i: number): string {
    const item = photos[i]
    if (item?.slot) return t(`preset.photos.${item.slot}.label`)
    return t('dashboard.lead.extra_photo', { n: photos.slice(0, i + 1).filter((p) => !p.slot).length })
  }

  function move(step: number, event?: Event) {
    event?.stopPropagation()
    dash.lightbox = (index + step + photos.length) % photos.length
  }

  function onKey(event: KeyboardEvent) {
    if (event.key === 'ArrowRight') move(1)
    if (event.key === 'ArrowLeft') move(-1)
  }

  const TAP_SCALE = 2.5
  const TAP_DURATION = 250
  const DOUBLE_TAP_INTERVAL = 320
  const TAP_MOVEMENT = 6
  const DOUBLE_TAP_MOVEMENT = 32
  const EDGE_RESISTANCE = 0.3
  type Tap = { point: PhotoPoint; time: number }
  type Grip = { start: PhotoPoint; distance: number; zoom: PhotoZoom; center: PhotoPoint; bounds: PhotoBounds }

  let frame: HTMLDivElement | undefined = $state()
  let zoom = $state(FIT_PHOTO)
  let dragging = $state(false)
  let grip: Grip | null = null
  let tapStart: Tap | null = null
  let lastTap: Tap | null = null
  let lastTouch = -Infinity

  // Every photo opens at full view.
  $effect(() => {
    void index
    zoom = FIT_PHOTO
    dragging = false
    grip = null
    tapStart = lastTap = null
  })

  function geometry() {
    if (!frame?.parentElement) return
    const { clientWidth: width, clientHeight: height } = frame
    if (!width || !height) return
    const box = frame.getBoundingClientRect()
    const view = frame.parentElement.getBoundingClientRect()
    const center = { x: box.left + box.width / 2, y: box.top + box.height / 2 }
    const image = frame.querySelector<HTMLImageElement>('img.full.loaded') ?? frame.querySelector('img')
    const ratio = image?.naturalHeight ? image.naturalWidth / image.naturalHeight : width / height
    const bounds: PhotoBounds = {
      imageWidth: Math.min(width, height * ratio),
      imageHeight: Math.min(height, width / ratio),
      viewWidth: 2 * Math.min(center.x - view.left, view.right - center.x),
      viewHeight: 2 * Math.min(center.y - view.top, view.bottom - center.y),
    }
    return { center, bounds }
  }

  function aroundCenter(point: PhotoPoint, center: PhotoPoint): PhotoPoint {
    return { x: point.x - center.x, y: point.y - center.y }
  }

  function gesture(touches: TouchList) {
    const first = touches[0]
    const second = touches[1] ?? first
    return {
      point: { x: (first.clientX + second.clientX) / 2, y: (first.clientY + second.clientY) / 2 },
      distance: Math.hypot(first.clientX - second.clientX, first.clientY - second.clientY),
    }
  }

  const point = (touch: Touch): PhotoPoint => ({ x: touch.clientX, y: touch.clientY })
  const distance = (a: PhotoPoint, b: PhotoPoint) => Math.hypot(a.x - b.x, a.y - b.y)

  // Rebasing on the current view lets a pinch turn into a drag without a jump.
  function takeHold(touches: TouchList) {
    const view = geometry()
    if (!view) return
    const start = gesture(touches)
    const current = dragging ? zoom : renderedZoom()
    grip = {
      ...view,
      start: aroundCenter(start.point, view.center),
      distance: start.distance,
      // Undo the edge resistance when rebasing so it is applied only once.
      zoom: boundPhoto(current, view.bounds, 1 / EDGE_RESISTANCE),
    }
    return current
  }

  function renderedZoom(): PhotoZoom {
    const picture = frame?.querySelector('.picture')
    if (!picture) return zoom
    const transform = new DOMMatrixReadOnly(getComputedStyle(picture).transform)
    return { scale: transform.a, x: transform.e, y: transform.f }
  }

  function onTouchStart(event: TouchEvent) {
    lastTouch = event.timeStamp
    if (event.touches.length >= 2) {
      event.preventDefault()
      tapStart = lastTap = null
      const current = takeHold(event.touches)
      if (current) zoom = current
      dragging = true
    } else {
      tapStart = { point: point(event.touches[0]), time: event.timeStamp }
      takeHold(event.touches)
    }
  }

  function onTouchMove(event: TouchEvent) {
    if (tapStart) {
      if (distance(tapStart.point, point(event.touches[0])) <= TAP_MOVEMENT) return
      tapStart = lastTap = null
    }
    if (!grip || (!grip.distance && grip.zoom.scale <= 1)) return
    event.preventDefault()
    dragging = true
    const at = gesture(event.touches)
    const factor = grip.distance ? at.distance / grip.distance : 1
    const next = movePhoto(grip.zoom, grip.start, aroundCenter(at.point, grip.center), factor)
    zoom = boundPhoto(next, grip.bounds, EDGE_RESISTANCE)
  }

  function onTouchEnd(event: TouchEvent) {
    lastTouch = event.timeStamp
    if (event.touches.length > 0) {
      tapStart = null
      takeHold(event.touches)
      return
    }
    grip = null
    if (dragging) {
      dragging = false
      settleZoom()
    }

    const tap = tapStart
    tapStart = null
    if (!tap || event.type === 'touchcancel' || event.timeStamp - tap.time > TAP_DURATION) {
      lastTap = null
      return
    }
    if (lastTap && event.timeStamp - lastTap.time <= DOUBLE_TAP_INTERVAL && distance(lastTap.point, tap.point) <= DOUBLE_TAP_MOVEMENT) {
      lastTap = null
      event.preventDefault()
      toggleZoom(tap.point)
    } else {
      lastTap = { point: tap.point, time: event.timeStamp }
    }
  }

  function toggleZoom(at: PhotoPoint) {
    if (zoom.scale > 1) {
      zoom = FIT_PHOTO
      return
    }
    const view = geometry()
    if (!view) return
    const focus = aroundCenter(at, view.center)
    zoom = boundPhoto(movePhoto(FIT_PHOTO, focus, focus, TAP_SCALE), view.bounds)
  }

  function settleZoom() {
    const view = geometry()
    if (view) zoom = boundPhoto(zoom, view.bounds)
  }

  function onDoubleClick(event: MouseEvent) {
    // Safari can synthesize a double click after our touch handler ran.
    if (event.timeStamp - lastTouch >= 600) toggleZoom({ x: event.clientX, y: event.clientY })
  }

  // Touch listeners that may cancel scrolling must not be passive.
  function zoomable(node: HTMLElement) {
    const options = { passive: false }
    node.addEventListener('touchstart', onTouchStart, options)
    node.addEventListener('touchmove', onTouchMove, options)
    node.addEventListener('touchend', onTouchEnd, options)
    node.addEventListener('touchcancel', onTouchEnd)
    return {
      destroy() {
        node.removeEventListener('touchstart', onTouchStart)
        node.removeEventListener('touchmove', onTouchMove)
        node.removeEventListener('touchend', onTouchEnd)
        node.removeEventListener('touchcancel', onTouchEnd)
      },
    }
  }
</script>

<svelte:window onkeydown={onKey} onresize={settleZoom} />

<div role="dialog" aria-modal="true" aria-label={t('dashboard.lead.preview')} class="lightbox">
  <div class="top">
    <div class="caption" aria-live="polite" aria-atomic="true">
      <span class="label">{label(index)}</span>
      <span class="photo-index">{index + 1} / {photos.length}</span>
    </div>
    <button class="close" aria-label={t('dashboard.lead.close_preview')} onclick={() => (dash.lightbox = null)}>
      <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 3l8 8M11 3l-8 8" stroke="#F4F3EE" stroke-width="1.6" stroke-linecap="round" /></svg>
    </button>
  </div>
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
  <div class="stage" class:desktop={dash.desk} onclick={() => (dash.lightbox = null)}>
    <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
    <div
      bind:this={frame}
      class="frame"
      data-zoomable
      use:zoomable
      onclick={(event) => event.stopPropagation()}
      ondblclick={onDoubleClick}
    >
      {#if photo}
        {#key photo.url}
          <div
            class="picture"
            class:dragging
            role="img"
            aria-label={label(index)}
            style:transform="translate({zoom.x}px, {zoom.y}px) scale({zoom.scale})"
          >
            <img src={photo.thumbUrl} alt="" draggable="false" />
            <img
              class="full"
              src={photo.url}
              alt=""
              draggable="false"
              onload={(event) => event.currentTarget.classList.add('loaded')}
            />
          </div>
        {/key}
      {/if}
    </div>
    {#if photos.length > 1}
      <button class="arrow" style:left={dash.desk ? '16px' : '10px'} aria-label={t('dashboard.lead.previous_photo')} onclick={(event) => move(-1, event)}>
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M12.5 4.5L7 10l5.5 5.5" stroke="#F4F3EE" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" /></svg>
      </button>
      <button class="arrow" style:right={dash.desk ? '16px' : '10px'} aria-label={t('dashboard.lead.next_photo')} onclick={(event) => move(1, event)}>
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M7.5 4.5L13 10l-5.5 5.5" stroke="#F4F3EE" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" /></svg>
      </button>
    {/if}
  </div>
</div>

<style>
  .lightbox {
    position: absolute;
    inset: 0;
    z-index: 40;
    display: flex;
    flex-direction: column;
    /* Keep the background opaque while the photo fades in. */
    background: #000;
    padding-top: env(safe-area-inset-top);
  }

  .top {
    position: absolute;
    inset: 0 0 auto;
    z-index: 2;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: calc(env(safe-area-inset-top) + 10px) max(16px, env(safe-area-inset-right)) 24px max(20px, env(safe-area-inset-left));
    background: linear-gradient(180deg, rgb(0 0 0 / .7), rgb(0 0 0 / 0));
    pointer-events: none;
  }

  .caption {
    display: flex;
    align-items: center;
    min-width: 0;
    gap: 10px;
    color: #fff;
    text-shadow: 0 1px 8px rgb(0 0 0 / .8);
  }

  .label {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font: 600 14px/1.3 var(--font-sans);
  }

  .photo-index {
    flex: none;
    padding: 4px 7px;
    border: 1px solid rgb(255 255 255 / .2);
    border-radius: 999px;
    background: rgb(0 0 0 / .35);
    font: 500 11px/1.2 var(--font-mono);
  }

  .close {
    flex: none;
    width: 44px;
    height: 44px;
    border: 1px solid rgb(255 255 255 / .25);
    border-radius: 50%;
    background: rgb(0 0 0 / .5);
    -webkit-backdrop-filter: blur(12px);
    backdrop-filter: blur(12px);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    pointer-events: auto;
  }

  .close:hover {
    background: rgb(34 34 34 / .75);
  }

  .arrow:hover {
    background: var(--surface);
  }

  .stage {
    position: relative;
    flex: 1;
    min-height: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    isolation: isolate;
  }

  .stage.desktop {
    padding: 0 76px 28px;
  }

  .frame {
    position: relative;
    width: 100%;
    max-width: 1200px;
    height: 100%;
    animation: ui-fade 0.18s both;
    /* The photo's own gestures replace the browser's. */
    touch-action: none;
  }

  .picture {
    position: absolute;
    inset: 0;
    transition: transform 0.25s cubic-bezier(0.2, 0.8, 0.2, 1);
  }

  img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: contain;
    user-select: none;
    -webkit-user-select: none;
  }

  /* Follow the fingers directly while they move. */
  .picture.dragging {
    transition: none;
  }

  .full {
    opacity: 0;
  }

  .full:global(.loaded) {
    opacity: 1;
  }

  .arrow {
    position: absolute;
    z-index: 1;
    top: 50%;
    transform: translateY(-50%);
    width: 44px;
    height: 44px;
    border: 1px solid var(--line);
    border-radius: 12px;
    background: rgba(17, 18, 18, 0.9);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }
</style>
