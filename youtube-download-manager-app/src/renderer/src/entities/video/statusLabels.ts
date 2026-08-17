import type { VideoStatus } from '@shared/types'

export const VIDEO_STATUS_LABELS: Record<VideoStatus, string> = {
  wait_to_download: 'Ожидание загрузки',
  downloading: 'Загрузка',
  downloaded: 'Доступно для просмотра',
  failed: 'Ошибка загрузки',
}

export function videoStatusLabel(status: VideoStatus): string {
  return VIDEO_STATUS_LABELS[status]
}