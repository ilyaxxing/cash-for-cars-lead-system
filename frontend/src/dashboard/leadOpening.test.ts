import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { AppConfig } from '../shared/config'
import * as api from './api'
import { DashboardState } from './state.svelte'

const config: AppConfig = {
  brand: { name: 'Car Buyout', phone: '', logo: null, photo: null },
  operator: 'Car Buyout',
  locale: 'en',
  currency: 'USD',
  timezone: 'UTC',
  preset: { id: 'test', version: 1, distance_unit: 'mi', phone_region: 'US', steps: [] },
  messages: {},
  privacyUrl: '/privacy',
  retentionDays: 90,
}

function detail(id: number): api.Detail {
  return {
    id, status: 'new', createdAt: '', statusChangedAt: '', source: 'direct', sourceLabel: '',
    answers: {}, photos: [], photoCount: 0, hasPhotos: false, purgedAt: null,
    submittedAt: null, closedAt: null, notes: [], events: [],
  }
}

function delayedLead(id: number) {
  let release!: () => void
  const result = new Promise<api.Detail>((resolve) => (release = () => resolve(detail(id))))
  return { result, release }
}

describe('opening a lead', () => {
  let dash: DashboardState

  beforeEach(() => {
    vi.stubGlobal('document', { getElementById: () => null })
    vi.stubGlobal('localStorage', { getItem: () => null })
    vi.stubGlobal('window', { isSecureContext: false })
    vi.stubGlobal('location', { pathname: '/app/' })
    dash = new DashboardState(config)
    dash.auth = 'signed_in'
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('keeps the previous screen until the requested lead is ready', async () => {
    const first = delayedLead(1)
    const second = delayedLead(2)
    vi.spyOn(api, 'getLead').mockReturnValueOnce(first.result).mockReturnValueOnce(second.result)
    const opening = dash.open(1, false)
    expect(dash.pendingLeadId).toBe(1)
    expect(dash.openId).toBeNull()
    first.release()
    await opening

    const moving = dash.open(2, false)
    expect(dash.openId).toBe(1)
    expect(dash.detail?.id).toBe(1)
    second.release()
    await moving
    expect(dash.openId).toBe(2)
    expect(dash.detail?.id).toBe(2)
    expect(dash.pendingLeadId).toBeNull()
  })

  it('ignores a superseded response and a response after closing', async () => {
    const old = delayedLead(1)
    const cancelled = delayedLead(3)
    vi.spyOn(api, 'getLead').mockReturnValueOnce(old.result).mockResolvedValueOnce(detail(2)).mockReturnValueOnce(cancelled.result)
    const older = dash.open(1, false)
    await dash.open(2, false)
    old.release()
    await older
    expect(dash.detail?.id).toBe(2)

    const pending = dash.open(3, false)
    dash.close()
    cancelled.release()
    await pending
    expect(dash.openId).toBeNull()
    expect(dash.detail).toBeNull()
    expect(dash.pendingLeadId).toBeNull()
  })
})
