import type { Video } from '../../../../shared/types'
import { videoService } from '../services'

export function getVideoByIdQuery({ q: { id } }: { q: { id: number } }): Video | null {
  return videoService.getVideoById(id)
}