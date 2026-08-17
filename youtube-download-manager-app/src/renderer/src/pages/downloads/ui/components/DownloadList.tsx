import { useState, type JSX } from "react";
import { MoreVertical, Trash2 } from "lucide-react";
import type { Video } from "@shared/types";
import { videoStatusLabel } from "@/entities/video";
import { Badge } from "@/shared/ui/components/ui/badge";
import { Button } from "@/shared/ui/components/ui/button";
import { Card } from "@/shared/ui/components/ui/card";
import { Progress } from "@/shared/ui/components/ui/progress";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/ui/components/ui/dropdown-menu";

interface DownloadListProps {
  videos: Video[];
  progress: Record<number, number>;
  onDeleted?: (id: number) => void;
}

export function DownloadList({
  videos,
  progress,
  onDeleted,
}: DownloadListProps): JSX.Element {
  if (videos.length === 0) {
    return (
      <div className="w-full mt-20 flex flex-col items-center gap-2 text-center justify-center">
        <p className="font-medium">Видео для загрузки нет</p>
        <p className="text-sm text-muted-foreground">
          Добавте видео на загрузку в браузере.
        </p>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {videos.map((video) => {
        const percent = progress[video.id];

        return (
          <DownloadItem
            key={video.id}
            video={video}
            percent={percent}
            onDeleted={onDeleted}
          />
        );
      })}
    </ul>
  );
}

function DownloadItem({
  video,
  percent,
  onDeleted,
}: {
  video: Video;
  percent: number | undefined;
  onDeleted?: (id: number) => void;
}): JSX.Element {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async (): Promise<void> => {
    setIsDeleting(true);
    try {
      await window.api.videos.delete(video.id);
      onDeleted?.(video.id);
    } catch {
      setIsDeleting(false);
    }
  };

  return (
    <li>
      <Card className="flex-row items-center gap-4 p-4">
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
          <div className="flex items-center justify-between gap-2">
            <h3 className="truncate text-sm font-medium">{video.title}</h3>
            <div className="flex items-center gap-2 shrink-0">
              <Badge variant="secondary" className="text-xs">
                {videoStatusLabel(video.status)}
              </Badge>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    size="icon-xs"
                    disabled={isDeleting}
                    variant={"ghost"}
                  >
                    <MoreVertical className="size-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    onClick={handleDelete}
                    disabled={isDeleting}
                    className="text-destructive focus:text-destructive"
                  >
                    <Trash2 className="size-4" />
                    {isDeleting ? "Удаление..." : "Удалить видео"}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          {video.status === "downloading" && (
            <div className="mt-3 flex items-center gap-3">
              <Progress value={percent ?? 0} className="flex-1" />
              <span className="w-14 shrink-0 text-right text-xs tabular-nums text-muted-foreground">
                {Math.round(percent ?? 0)}%
              </span>
            </div>
          )}
        </div>
      </Card>
    </li>
  );
}
