import type { AppConfig } from '../shared/config'
import { createTranslator } from '../shared/i18n'

const FONT_WAIT_MS = 2500

export function preloadDashboardFonts(config: AppConfig) {
  if (!document.fonts) return Promise.resolve()

  const t = createTranslator(config.messages)
  const sample = [
    config.brand.name,
    t('dashboard.leads.title'),
    t('dashboard.leads.subtitle'),
    t('dashboard.login.title'),
    'KIA 0123456789',
  ].join(' ')
  const faces = ['800 32px "Sofia Sans Extra Condensed"', '400 14px Geist', '500 14px Geist', '500 12px "Geist Mono"']
  return Promise.allSettled(faces.map((face) => document.fonts.load(face, sample)))
}

export async function fontsReadyBeforeDeadline(ready: Promise<unknown>, wait = FONT_WAIT_MS): Promise<boolean> {
  let timer: ReturnType<typeof setTimeout> | undefined
  const timeout = new Promise<boolean>((resolve) => (timer = setTimeout(() => resolve(false), wait)))
  try {
    return await Promise.race([ready.then(() => true, () => false), timeout])
  } finally {
    clearTimeout(timer)
  }
}

export async function revealDashboard(preloading: Promise<unknown>) {
  const root = document.getElementById('root')
  // Lay out the first screen under the loader so the browser requests every
  // font subset it uses, including characters in names and vehicle models.
  root?.getBoundingClientRect()
  const ready = await fontsReadyBeforeDeadline(Promise.all([preloading, document.fonts?.ready]))
  if (!ready) root?.classList.add('launch-system-fonts')
  root?.removeAttribute('inert')
  root?.removeAttribute('aria-busy')
  document.getElementById('dashboard-launch')?.classList.add('ready')
}
