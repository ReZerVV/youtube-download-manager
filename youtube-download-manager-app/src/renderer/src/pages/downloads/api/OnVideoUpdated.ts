import type { Video } from '@shared/types'

export function onVideoUpdated(callback: (video: Video) => void): () => void {
  return window.api.downloads.onVideoUpdated(callback)
}