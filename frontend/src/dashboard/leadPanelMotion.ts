import { cubicOut } from 'svelte/easing'

export type LeadPanelLayer = 'frame' | 'body'

export function leadPanelMotion(layer: LeadPanelLayer, desktop: boolean, reducedMotion: boolean) {
  if (reducedMotion) return { duration: 0 }
  if (desktop && layer === 'frame') {
    return {
      duration: 280,
      easing: cubicOut,
      css: (progress: number, remaining: number) => `transform: translateX(${remaining * 28}px); opacity: ${progress}`,
    }
  }
  // On phones the frame covers the list from edge to edge, including during
  // the outro. Only the body softens; the frame and controls stay in place.
  if (!desktop && layer === 'body') {
    return {
      duration: 160,
      easing: cubicOut,
      css: (progress: number) => `opacity: ${0.55 + progress * 0.45}`,
    }
  }
  return { duration: 0 }
}
