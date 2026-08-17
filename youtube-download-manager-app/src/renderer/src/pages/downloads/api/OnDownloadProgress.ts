import type { DownloadProgress } from '@shared/types'

export function onDownloadProgress(callback: (progress: DownloadProgress) => void): () => void {
  return window.api.downloads.onProgress(callback)
}