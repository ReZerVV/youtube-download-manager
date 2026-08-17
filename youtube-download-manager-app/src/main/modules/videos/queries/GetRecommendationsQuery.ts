import type { Video } from '../../../../shared/types'
import { videoService } from '../services'

export function getRecommendationsQuery(): Video[] {
  return videoService.getRecommendations()
}