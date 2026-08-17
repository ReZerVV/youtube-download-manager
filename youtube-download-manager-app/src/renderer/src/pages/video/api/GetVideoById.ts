import type { Video } from '@shared/types'

export function getVideoById(id: number): Promise<Video | null> {
  return window.api.videos.getById(id)
}