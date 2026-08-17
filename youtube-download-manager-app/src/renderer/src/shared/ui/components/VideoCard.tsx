import type { JSX } from 'react'
import { Link } from 'react-router-dom'
import type { Video } from '@shared/types'
import { videoStatusLabel } from '@/entities/video'
import { cn } from '@/shared/ui/lib/utils'

interface VideoCardProps {
  video: Video
}

function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
}

export function VideoCard({ video }: VideoCardProps): JSX.Element {
  const isAvailable = video.status === 'downloaded' && video.filePath !== null;
  const watchedPercent =
    video.durationSeconds && video.durationSeconds > 0
      ? Math.min(100, Math.round((video.watchedSeconds / video.durationSeconds) * 100))
      : video.watchedSeconds > 0
        ? 100
        : 0;

  const content = (
    <article className="group flex h-full flex-col overflow-hidden rounded-lg border bg-card shadow-xs transition-shadow hover:shadow-md">
      <div className="relative aspect-video w-full overflow-hidden bg-muted">
        {video.thumbnailUrl ? (
          <img
            src={video.thumbnailUrl}
            alt={video.title}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="h-full w-full" />
        )}

        {video.durationSeconds ? (
          <span className="absolute bottom-1.5 right-1.5 rounded bg-black/70 px-1.5 py-0.5 text-xs tabular-nums text-white">
            {formatDuration(video.durationSeconds)}
          </span>
        ) : null}

        {watchedPercent > 0 && (
          <div className="absolute inset-x-0 bottom-0 h-1 bg-black/30">
            <div
              className="h-full bg-red-600"
              style={{ width: `${watchedPercent}%` }}
            />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3">
        <h3 className="line-clamp-2 text-sm font-medium leading-snug">{video.title}</h3>
        <p className="mt-auto border-t pt-2 text-xs text-muted-foreground">
          {videoStatusLabel(video.status)}
        </p>
      </div>
    </article>
  );

  if (!isAvailable) {
    return (
      <div
        className={cn('cursor-default', !isAvailable && 'opacity-70')}
        title={videoStatusLabel(video.status)}
      >
        {content}
      </div>
    );
  }

  return (
    <Link
      to={`/video/${video.id}`}
      className="block h-full"
      title={videoStatusLabel(video.status)}
    >
      {content}
    </Link>
  );
}