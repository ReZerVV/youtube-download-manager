import type { HomePageVideos } from '../../../../shared/types'
import { videoService } from '../services'

export function getHomeVideosQuery(): HomePageVideos {
  return videoService.getHomeVideos()
}