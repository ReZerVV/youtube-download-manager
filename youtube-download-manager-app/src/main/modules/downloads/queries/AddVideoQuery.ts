import type { AddVideoRequest, Video } from '../../../../shared/types'
import { videoDownloadService } from '../services'

export function addVideoQuery(request: AddVideoRequest): Video {
  return videoDownloadService.addVideo(request)
}