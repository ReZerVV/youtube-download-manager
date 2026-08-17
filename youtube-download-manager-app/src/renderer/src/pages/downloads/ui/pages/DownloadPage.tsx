import { useCallback, useEffect, useState, type JSX } from "react";
import type { Video } from "@shared/types";
import { getVideosToDownload } from "../../api/GetVideosToDownload";
import { onDownloadProgress } from "../../api/OnDownloadProgress";
import { onVideoUpdated } from "../../api/OnVideoUpdated";
import { DownloadList } from "../components/DownloadList";

export function DownloadPage(): JSX.Element {
  const [videos, setVideos] = useState<Video[]>([]);
  const [progress, setProgress] = useState<Record<number, number>>({});

  useEffect(() => {
    let active = true;

    void getVideosToDownload().then((queue) => {
      if (active) setVideos(queue);
    });

    const offProgress = onDownloadProgress((update) => {
      setProgress((previous) => ({
        ...previous,
        [update.videoId]: update.percent,
      }));
    });

    const offVideoUpdated = onVideoUpdated((video) => {
      setProgress((previous) => {
        const next = { ...previous };
        delete next[video.id];
        return next;
      });
      setVideos((previous) => previous.filter((item) => item.id !== video.id));
    });

    return () => {
      active = false;
      offProgress();
      offVideoUpdated();
    };
  }, []);

  const handleDeleted = useCallback((id: number) => {
    setVideos((previous) => previous.filter((item) => item.id !== id));
    setProgress((previous) => {
      const next = { ...previous };
      delete next[id];
      return next;
    });
  }, []);

  return (
    <div>
      <DownloadList
        videos={videos}
        progress={progress}
        onDeleted={handleDeleted}
      />
    </div>
  );
}
