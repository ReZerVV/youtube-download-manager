import type { Video } from '@shared/types'

export function getVideosToDownload(): Promise<Video[]> {
  return window.api.downloads.getAll()
}