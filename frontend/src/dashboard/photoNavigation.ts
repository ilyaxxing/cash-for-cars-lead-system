import type { Photo } from './api'

export function adjacentPhotoUrls(photos: readonly Pick<Photo, 'url'>[], index: number): string[] {
  const current = photos[index]
  const count = photos.length
  if (!current || count < 2) return []

  const previous = photos[(index + count - 1) % count]
  const next = photos[(index + 1) % count]
  return [...new Set([previous.url, next.url])].filter((url) => url !== current.url)
}
