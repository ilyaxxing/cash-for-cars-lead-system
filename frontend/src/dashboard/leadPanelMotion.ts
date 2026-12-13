import { cubicOut } from 'svelte/easing'

export function leadPanelMotion(desktop: boolean, reducedMotion: boolean) {
  return {
    duration: reducedMotion ? 0 : 280,
    easing: cubicOut,
    css: (progress: number, remaining: number) => {
      const offset = remaining * 28
      // Reveal the opaque phone sheet in place. A translated, translucent sheet
      // overlaps both screens and can push its composited edge beyond the viewport.
      return desktop
        ? `transform: translateX(${offset}px); opacity: ${progress}`
        : `clip-path: inset(0 0 0 ${offset}px)`
    },
  }
}
