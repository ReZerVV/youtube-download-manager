import type { Video } from '@shared/types'

export function getVideoRecommendations(): Promise<Video[]> {
  return window.api.videos.getRecommendations()
}