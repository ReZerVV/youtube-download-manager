import type { GetVideosQueryInput, Video } from '../../../../shared/types'
import { videoService } from '../services'

export function getVideosQuery({ q: { home = true } }: { q: GetVideosQueryInput }): Video[] {
  return videoService.getVideos({ home })
}