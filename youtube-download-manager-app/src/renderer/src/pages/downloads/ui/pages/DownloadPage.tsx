import { useEffect, useState, type JSX } from 'react'
import { Link } from 'react-router-dom'
import type { Video } from '@shared/types'
import { getVideosToDownload } from '../../api/GetVideosToDownload'
import { onDownloadProgress } from '../../api/OnDownloadProgress'
import { onVideoUpdated } from '../../api/OnVideoUpdated'
import { DownloadList } from '../components/DownloadList'

export function DownloadPage(): JSX.Element {
  const [videos, setVideos] = useState<Video[]>([])
  const [progress, setProgress] = useState<Record<number, number>>({})

  useEffect(() => {
    let active = true

    void getVideosToDownload().then((queue) => {
      if (active) setVideos(queue)
    })

    const offProgress = onDownloadProgress((update) => {
      setProgress((previous) => ({ ...previous, [update.videoId]: update.percent }))
    })

    const offVideoUpdated = onVideoUpdated((video) => {
      setProgress((previous) => {
        const next = { ...previous }
        delete next[video.id]
        return next
      })
      setVideos((previous) => previous.filter((item) => item.id !== video.id))
    })

    return () => {
      active = false
      offProgress()
      offVideoUpdated()
    }
  }, [])

  return (
    <div className="mx-auto min-h-screen max-w-3xl px-6 py-8">
      <header className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Очередь загрузки</h1>
        <Link to="/" className="text-sm text-muted-foreground underline-offset-4 hover:underline">
          На главную
        </Link>
      </header>

      <DownloadList videos={videos} progress={progress} />
    </div>
  )
}