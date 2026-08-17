import type { DownloadProgress, Video } from "../../../../shared/types";
import { videoService } from "../../videos/services";
import { downloadVideo } from "./VideoDownloader";

type QueueItem = {
  videoId: number;
  youtubeId: string;
  filePath: string;
};

type ProgressListener = (progress: DownloadProgress) => void;
type VideoUpdatedListener = (video: Video) => void;

export class VideoDownloadQueue {
  private queue: QueueItem[] = [];
  private isProcessing = false;
  private readonly progressListeners: ProgressListener[] = [];
  private readonly videoUpdatedListeners: VideoUpdatedListener[] = [];

  enqueue(item: QueueItem): void {
    this.queue.push(item);
    void this.processNext();
  }

  onProgress(listener: ProgressListener): () => void {
    this.progressListeners.push(listener);
    return () => {
      const index = this.progressListeners.indexOf(listener);
      if (index >= 0) this.progressListeners.splice(index, 1);
    };
  }

  onVideoUpdated(listener: VideoUpdatedListener): () => void {
    this.videoUpdatedListeners.push(listener);
    return () => {
      const index = this.videoUpdatedListeners.indexOf(listener);
      if (index >= 0) this.videoUpdatedListeners.splice(index, 1);
    };
  }

  private async processNext(): Promise<void> {
    if (this.isProcessing) return;
    this.isProcessing = true;
    while (this.queue.length > 0) {
      const item = this.queue.shift();
      if (!item) continue;
      await this.downloadItem(item);
    }
    this.isProcessing = false;
  }

  private async downloadItem(item: QueueItem): Promise<void> {
    try {
      videoService.updateVideo(item.videoId, { status: "downloading" });
      await downloadVideo({
        youtubeId: item.youtubeId,
        filePath: item.filePath,
        onProgress: (percent) => this.emitProgress(item.videoId, percent),
      });
      const video = videoService.updateVideo(item.videoId, {
        status: "downloaded",
        filePath: item.filePath,
      });
      this.emitVideoUpdated(video);
      this.emitProgress(item.videoId, 100);
    } catch (error) {
      const video = videoService.updateVideo(item.videoId, { status: "failed" });
      this.emitVideoUpdated(video);
      console.error(`Failed to download video ${item.videoId}:`, error);
    }
  }

  private emitProgress(videoId: number, percent: number): void {
    for (const listener of this.progressListeners) listener({ videoId, percent });
  }

  private emitVideoUpdated(video: Video): void {
    for (const listener of this.videoUpdatedListeners) listener(video);
  }
}

export const videoDownloadQueue = new VideoDownloadQueue();