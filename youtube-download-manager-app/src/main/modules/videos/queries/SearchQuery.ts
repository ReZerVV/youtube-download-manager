import type { SearchQueryInput, Video } from '../../../../shared/types'
import { videoService } from '../services'

export function searchVideosQuery({ q: { title } }: { q: SearchQueryInput }): Video[] {
  return videoService.search({ title })
}