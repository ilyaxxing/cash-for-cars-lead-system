export interface PhotoPoint {
  x: number
  y: number
}

export interface PhotoZoom extends PhotoPoint {
  scale: number
}

export interface PhotoBounds {
  imageWidth: number
  imageHeight: number
  viewWidth: number
  viewHeight: number
}

export const FIT_PHOTO: PhotoZoom = { scale: 1, x: 0, y: 0 }

export function movePhoto(zoom: PhotoZoom, start: PhotoPoint, end: PhotoPoint, factor: number): PhotoZoom {
  const scale = Math.min(4, Math.max(1, zoom.scale * factor))
  if (scale === 1) return FIT_PHOTO

  // Keep the point in the photo under the midpoint of the gesture.
  const ratio = scale / zoom.scale
  return {
    scale,
    x: end.x - (start.x - zoom.x) * ratio,
    y: end.y - (start.y - zoom.y) * ratio,
  }
}

export function boundPhoto(zoom: PhotoZoom, bounds: PhotoBounds, resistance = 0): PhotoZoom {
  if (zoom.scale === 1) return FIT_PHOTO
  const maxX = Math.max(0, (bounds.imageWidth * zoom.scale - bounds.viewWidth) / 2)
  const maxY = Math.max(0, (bounds.imageHeight * zoom.scale - bounds.viewHeight) / 2)
  const x = maxX > 0 ? Math.max(-maxX, Math.min(zoom.x, maxX)) : 0
  const y = maxY > 0 ? Math.max(-maxY, Math.min(zoom.y, maxY)) : 0
  return {
    scale: zoom.scale,
    x: x + (zoom.x - x) * resistance,
    y: y + (zoom.y - y) * resistance,
  }
}
