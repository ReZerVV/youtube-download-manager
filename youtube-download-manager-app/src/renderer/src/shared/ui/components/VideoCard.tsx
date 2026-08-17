import { useState, type JSX, type MouseEvent } from "react";
import { Link } from "react-router-dom";
import { MoreVertical, Trash2 } from "lucide-react";
import type { Video } from "@shared/types";
import { videoStatusLabel } from "@/entities/video";
import { cn } from "@/shared/ui/lib/utils";
import { Badge } from "@/shared/ui/components/ui/badge";
import { Button } from "@/shared/ui/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/ui/components/ui/dropdown-menu";

interface VideoCardProps {
  video: Video;
  variant?: "default1" | "default2";
  showStatus?: boolean;
  onDeleted?: (id: number) => void;
}

function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  }
  return `${minutes}:${secs.toString().padStart(2, "0")}`;
}

function VideoThumbnail({ video, variant }: VideoCardProps): JSX.Element {
  const watchedPercent =
    video.durationSeconds && video.durationSeconds > 0
      ? Math.min(
          100,
          Math.round((video.watchedSeconds / video.durationSeconds) * 100),
        )
      : video.watchedSeconds > 0
        ? 100
        : 0;

  return (
    <div
      className={cn(
        "relative aspect-video overflow-hidden bg-muted rounded-xl",
        variant === "default1" ? "w-full" : "w-sm",
      )}
    >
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
  );
}

function VideoCardContent({
  video,
  variant,
  showStatus,
  onDeleted,
}: VideoCardProps): JSX.Element {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async (e: MouseEvent): Promise<void> => {
    e.preventDefault();
    setIsDeleting(true);
    try {
      await window.api.videos.delete(video.id);
      onDeleted?.(video.id);
    } catch {
      setIsDeleting(false);
    }
  };

  return (
    <div className="flex flex-1 min-w-0 justify-between">
      <div
        className={cn(
          "flex h-fit gap-2",
          variant === "default1" ? "flex-col" : "flex-col-reverse",
        )}
      >
        {showStatus && (
          <Badge variant={"outline"} className="max-w-full truncate text-xs">
            {videoStatusLabel(video.status)}
          </Badge>
        )}
        <h3 className="line-clamp-2 text-sm font-medium leading-snug">
          {video.title}
        </h3>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="icon-xs" disabled={isDeleting} variant={"ghost"}>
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
  );
}

export function VideoCard({
  video,
  variant = "default1",
  showStatus = false,
  onDeleted,
}: VideoCardProps): JSX.Element {
  const isAvailable = video.status === "downloaded" && video.filePath !== null;

  const content = (
    <div
      className={cn(
        "group relative h-fit gap-2 overflow-hidden hover:bg-accent p-2 rounded-2xl",
        variant === "default1" ? "flex flex-col" : "flex",
      )}
    >
      <VideoThumbnail video={video} variant={variant} />
      <VideoCardContent
        video={video}
        showStatus={showStatus}
        onDeleted={onDeleted}
      />
    </div>
  );

  if (!isAvailable) {
    return (
      <div
        className={cn("cursor-default opacity-70")}
        title={videoStatusLabel(video.status)}
      >
        {content}
      </div>
    );
  }

  return (
    <Link to={`/video/${video.id}`} className="block h-full">
      {content}
    </Link>
  );
}
