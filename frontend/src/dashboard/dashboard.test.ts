import { afterEach, describe, expect, it, vi } from 'vitest'
import { formatPhone, prepareRegion } from '../shared/region'
import { reply } from './contact'
import { createFormatter } from './format'
import { leadPanelMotion } from './leadPanelMotion'
import { fontsReadyBeforeDeadline } from './launch'
import { adjacentPhotoUrls } from './photoNavigation'
import { boundPhoto, FIT_PHOTO, movePhoto } from './photoZoom'

describe('dashboard launch fonts', () => {
  afterEach(() => vi.useRealTimers())

  it('reveals the dashboard as soon as its fonts are ready', async () => {
    vi.useFakeTimers()
    expect(await fontsReadyBeforeDeadline(Promise.resolve())).toBe(true)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('falls back after the deadline if a font stays unavailable', async () => {
    vi.useFakeTimers()
    const ready = fontsReadyBeforeDeadline(new Promise(() => {}), 2500)
    await vi.advanceTimersByTimeAsync(2500)
    await expect(ready).resolves.toBe(false)
  })
})

describe('photo zoom', () => {
  it('keeps the midpoint on the same spot when adding zoom to an existing pinch', () => {
    const start = { x: 50, y: -30 }
    const first = movePhoto(FIT_PHOTO, start, start, 2)
    const end = { x: 60, y: -10 }
    expect(first).toEqual({ scale: 2, x: -50, y: 30 })
    expect(movePhoto(first, start, end, 1.5)).toEqual({ scale: 3, x: -90, y: 80 })
  })

  it('pans at the current scale and keeps the image inside the view', () => {
    const zoom = { scale: 2, x: 0, y: 0 }
    const panned = movePhoto(zoom, { x: 0, y: 0 }, { x: 270, y: -160 }, 1)
    const view = { imageWidth: 350, imageHeight: 225, viewWidth: 390, viewHeight: 600 }
    expect(boundPhoto(panned, view)).toEqual({ scale: 2, x: 155, y: 0 })
  })

  it('allows limited edge movement while fingers are down and only adjusts position on release', () => {
    const zoom = { scale: 2, x: 180, y: -50 }
    const view = { imageWidth: 350, imageHeight: 225, viewWidth: 400, viewHeight: 600 }
    const held = boundPhoto(zoom, view, 0.3)
    expect(held).toEqual({ scale: 2, x: 159, y: -15 })
    expect(boundPhoto(held, view, 1 / 0.3)).toEqual(zoom)
    expect(boundPhoto(zoom, view)).toEqual({ scale: 2, x: 150, y: 0 })
  })

  it('fits and recenters after pinching back to 1x and caps zoom at 4x', () => {
    const at = { x: 25, y: 10 }
    expect(movePhoto({ scale: 2, x: 30, y: 40 }, at, at, 0.4)).toEqual(FIT_PHOTO)
    expect(movePhoto(FIT_PHOTO, at, at, 9)).toEqual({ scale: 4, x: -75, y: -30 })
  })
})

describe('photo preview preloading', () => {
  const photos = ['front', 'rear', 'cabin', 'dash'].map((url) => ({ url }))

  it('preloads the previous and next photo, including across the wraparound', () => {
    expect(adjacentPhotoUrls(photos, 0)).toEqual(['dash', 'rear'])
    expect(adjacentPhotoUrls(photos, 3)).toEqual(['cabin', 'front'])
  })

  it('prefetches a single neighbor only once and skips absent photos', () => {
    expect(adjacentPhotoUrls(photos.slice(0, 2), 0)).toEqual(['rear'])
    expect(adjacentPhotoUrls(photos.slice(0, 1), 0)).toEqual([])
    expect(adjacentPhotoUrls(photos, 4)).toEqual([])
  })
})

describe('lead panel motion', () => {
  it('keeps the phone frame fixed and opaque while fading only the body', () => {
    expect(leadPanelMotion('frame', false, false)).toEqual({ duration: 0 })
    const motion = leadPanelMotion('body', false, false)
    expect(motion.duration).toBeGreaterThan(0)
    expect(motion.css?.(0, 1)).toBe('opacity: 0.55')
    expect(motion.css?.(1, 0)).toBe('opacity: 1')
  })

  it('keeps the desktop slide and honors reduced motion at both widths', () => {
    const motion = leadPanelMotion('frame', true, false)
    expect(motion.css?.(0.5, 0.5)).toBe('transform: translateX(14px); opacity: 0.5')
    expect(leadPanelMotion('body', true, false).duration).toBe(0)
    expect(leadPanelMotion('body', false, true).duration).toBe(0)
    expect(leadPanelMotion('frame', true, true).duration).toBe(0)
  })
})

describe('notification setup', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
    vi.resetModules()
  })

  function mockWorker(ready: Promise<unknown>) {
    const register = vi.fn().mockResolvedValue({})
    vi.stubGlobal('navigator', { userAgent: 'test browser', serviceWorker: { register, ready } })
    vi.stubGlobal('window', { isSecureContext: true, PushManager: class {} })
    vi.stubGlobal('Notification', { permission: 'granted' })
    return register
  }

  it('fails within ten seconds instead of waiting indefinitely for a worker', async () => {
    vi.useFakeTimers()
    mockWorker(new Promise(() => {}))
    const { currentSubscription } = await import('./push')
    const result = expect(currentSubscription()).rejects.toThrow('did not become ready')
    await vi.advanceTimersByTimeAsync(10_000)
    await result
  })

  it('retries registration after a failure and reads the current device', async () => {
    const subscription = { endpoint: 'https://push.invalid/current-device' }
    const register = mockWorker(Promise.resolve({
      pushManager: { getSubscription: async () => subscription },
    }))
    register.mockRejectedValueOnce(new Error('worker could not load'))
    const { currentSubscription } = await import('./push')
    await expect(currentSubscription()).rejects.toThrow('worker could not load')
    await expect(currentSubscription()).resolves.toEqual(subscription)
    expect(register).toHaveBeenLastCalledWith('/app/sw.js', { scope: '/app/' })
    expect(register).toHaveBeenCalledTimes(2)
  })
})

const fmt = createFormatter('en-US', 'America/New_York', {
  today: (time) => `Today, ${time}`,
  yesterday: (time) => `Yesterday, ${time}`,
})

describe('dates in the owner time zone', () => {
  afterEach(() => vi.useRealTimers())

  it('says today and yesterday by the owner calendar, not UTC', () => {
    // 01:30 UTC on Oct 21 is still Oct 20 in New York.
    vi.useFakeTimers({ now: new Date('2026-10-21T01:30:00Z') })
    expect(fmt.when('2026-10-20T22:05:00Z')).toBe('Today, 6:05 PM')
    expect(fmt.when('2026-10-19T15:00:00Z')).toBe('Yesterday, 11:00 AM')
    expect(fmt.when('2026-10-02T15:00:00Z')).toBe('Oct 2, 11:00 AM')
    expect(fmt.when('2025-12-31T15:00:00Z')).toBe('Dec 31, 2025, 10:00 AM')
  })

  it('formats plain dates without shifting the day', () => {
    expect(fmt.date('2026-10-19')).toBe('Oct 19')
  })
})

describe('phone numbers', () => {
  it('reads E.164 US numbers the American way', () => {
    expect(formatPhone('+14155550142')).toBe('(415) 555-0142')
    expect(formatPhone('4155550142')).toBe('(415) 555-0142')
    expect(formatPhone('1-415-555-0142')).toBe('(415) 555-0142')
    expect(formatPhone('415555')).toBe('415555')
    expect(formatPhone('+442079460958')).toBe('+442079460958') // pii-allow: UK drama range
  })

  it("reads another country's numbers the local way", async () => {
    await prepareRegion({ phone_region: 'RU' })
    try {
      expect(formatPhone('+79123456789')).toBe('8 (912) 345-67-89') // pii-allow: fake number
      expect(formatPhone('+442079460958')).toBe('+44 20 7946 0958') // pii-allow: UK drama range
      expect(formatPhone('not a number')).toBe('not a number')
    } finally {
      await prepareRegion({ phone_region: 'US' })
    }
  })
})

describe('the second contact button', () => {
  it('follows the way the seller asked to be reached', () => {
    expect(reply('sms', '+14155550142')).toEqual({ key: 'sms', href: 'sms:+14155550142' })
    expect(reply('email', '+14155550142', 'sam@example.com', 'Your 2019 Toyota Camry')).toEqual({
      key: 'email',
      href: 'mailto:sam@example.com?subject=Your%202019%20Toyota%20Camry',
    })
    expect(reply('telegram', '+79055550142')).toEqual({ key: 'telegram', href: 'https://t.me/+79055550142' }) // pii-allow (made-up number)
    expect(reply('telegram', '+14155550142', '', '', '@Test_Seller').href).toBe('https://t.me/Test_Seller')
    expect(reply('telegram', '+14155550142', '', '', 'https://example.com').href).toBe('https://t.me/+14155550142')
    expect(reply('whatsapp', '+14155550142').href).toBe('https://wa.me/14155550142')
  })

  it('opens WhatsApp for a call, no answer, or an email that is missing', () => {
    expect(reply('call', '+14155550142')).toEqual({ key: 'whatsapp', href: 'https://wa.me/14155550142' })
    expect(reply(undefined, '+14155550142').key).toBe('whatsapp')
    expect(reply('email', '+14155550142', '').key).toBe('whatsapp')
  })
})
