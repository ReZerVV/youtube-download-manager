import type { Video } from '@shared/types'

export function onVideoAdded(callback: (video: Video) => void): () => void {
  return window.api.videos.onAdded(callback)
}

export function onVideoUpdated(callback: (video: Video) => void): () => void {
  return window.api.videos.onUpdated(callback)
}

export function onVideoDeleted(callback: (data: { id: number }) => void): () => void {
  return window.api.videos.onDeleted(callback)
}
