import type { Video } from '@shared/types'

export function searchVideos(title: string): Promise<Video[]> {
  return window.api.videos.search({ title })
}