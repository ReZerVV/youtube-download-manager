import type { Video } from '../../../../shared/types'
import { videoDownloadService } from '../services'

export function getVideosToDownloadQuery(): Video[] {
  return videoDownloadService.getVideosToDownload()
}