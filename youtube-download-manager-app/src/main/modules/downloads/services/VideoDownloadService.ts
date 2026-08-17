import { join } from "path";
import { app } from "electron";
import type { AddVideoRequest, UpdateVideoRequest, Video } from "../../../../shared/types";
import { videoService } from "../../videos/services";
import { videoDownloadQueue } from "./VideoDownloadQueue";

export function addVideo(request: AddVideoRequest): Video {
  const video = videoService.addVideo(request);
  videoDownloadQueue.enqueue({
    videoId: video.id,
    youtubeId: video.youtubeId,
    filePath: getVideoFilePath(video.youtubeId),
  });
  return video;
}

export function updateVideo(id: number, request: UpdateVideoRequest): Video {
  return videoService.updateVideo(id, request);
}

export function getVideosToDownload(): Video[] {
  return videoService.getVideosToDownload();
}

export function enqueueVideosToDownload(): void {
  for (const video of videoService.getVideosToDownload()) {
    if (video.status === "downloading") {
      videoService.updateVideo(video.id, { status: "wait_to_download" });
    }
    videoDownloadQueue.enqueue({
      videoId: video.id,
      youtubeId: video.youtubeId,
      filePath: getVideoFilePath(video.youtubeId),
    });
  }
}

function getVideosFolder(): string {
  return join(app.getPath("userData"), "videos");
}

function getVideoFilePath(youtubeId: string): string {
  return join(getVideosFolder(), `${youtubeId}.mp4`);
}