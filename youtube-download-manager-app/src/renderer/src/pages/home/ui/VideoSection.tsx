import type { JSX } from "react";
import type { Video } from "@shared/types";
import { VideoCard } from "@/shared/ui/components/VideoCard";

interface VideoSectionProps {
  title: string;
  videos: Video[];
}

export function VideoSection({
  title,
  videos,
}: VideoSectionProps): JSX.Element {
  if (videos.length === 0) return <></>;

  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {videos.map((video) => (
          <VideoCard key={video.id} video={video} />
        ))}
      </div>
    </section>
  );
}
