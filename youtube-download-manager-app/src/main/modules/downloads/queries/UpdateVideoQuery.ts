import type { UpdateVideoRequest, Video } from '../../../../shared/types'
import { videoDownloadService } from '../services'

export function updateVideoQuery({
  q: { id },
  request
}: {
  q: { id: number }
  request: UpdateVideoRequest
}): Video {
  return videoDownloadService.updateVideo(id, request)
}