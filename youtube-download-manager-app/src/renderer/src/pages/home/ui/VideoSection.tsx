import type { JSX } from "react";
import type { Video } from "@shared/types";
import { VideoCard } from "@/shared/ui/components/VideoCard";
import { cn } from "@/shared/ui/lib/utils";

interface VideoSectionProps {
  title: string;
  videos: Video[];
  variant?: "default1" | "default2";
  showStatus?: boolean;
  onDeleted?: (id: number) => void;
}

export function VideoSection({
  title,
  videos,
  variant = "default1",
  showStatus = false,
  onDeleted,
}: VideoSectionProps): JSX.Element {
  if (videos.length === 0) return <></>;

  return (
    <section className={cn("space-y-3")}>
      <h2 className="text-lg font-semibold">{title}</h2>
      <div
        className={cn(
          "flex flex-col gap-2",
          variant === "default1" && "grid grid-cols-2 gap-4 sm:grid-cols-3",
        )}
      >
        {videos.map((video) => (
          <VideoCard
            key={video.id}
            video={video}
            variant={variant}
            showStatus={showStatus}
            onDeleted={onDeleted}
          />
        ))}
      </div>
    </section>
  );
}
