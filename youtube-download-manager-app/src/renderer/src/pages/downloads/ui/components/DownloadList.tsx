import type { JSX } from "react";
import type { Video } from "@shared/types";
import { videoStatusLabel } from "@/entities/video";
import { DownloadProgressBar } from "./DownloadProgressBar";

interface DownloadListProps {
  videos: Video[];
  progress: Record<number, number>;
}

export function DownloadList({
  videos,
  progress,
}: DownloadListProps): JSX.Element {
  if (videos.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">Очередь загрузки пуста</p>
    );
  }

  return (
    <ul className="space-y-3">
      {videos.map((video) => {
        const percent = progress[video.id];

        return (
          <li
            key={video.id}
            className="flex items-center gap-4 rounded-lg border bg-card p-4 shadow-xs"
          >
            {video.thumbnailUrl ? (
              <img
                src={video.thumbnailUrl}
                alt={video.title}
                className="h-20 w-32 shrink-0 rounded-md object-cover"
              />
            ) : (
              <div className="h-20 w-32 shrink-0 rounded-md bg-muted" />
            )}

            <div className="min-w-0 flex-1">
              <h3 className="truncate text-sm font-medium">{video.title}</h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {videoStatusLabel(video.status)}
              </p>

              {video.status === "downloading" && (
                <div className="mt-3 flex items-center gap-3">
                  <DownloadProgressBar percent={percent ?? 0} />
                  <span className="w-14 shrink-0 text-right text-xs tabular-nums text-muted-foreground">
                    {Math.round(percent ?? 0)}%
                  </span>
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
