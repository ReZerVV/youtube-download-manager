import type { Video } from "../../../../shared/types";

export type VideoAddedEvent = Video;
export type VideoUpdatedEvent = Video;
export type VideoDeletedEvent = { id: number };

type VideoEventName = "video-added" | "video-updated" | "video-deleted";
type VideoEventListener =
  | ((video: Video) => void)
  | ((data: { id: number }) => void);

class VideoEventBus {
  private readonly listeners: Map<VideoEventName, VideoEventListener[]> =
    new Map();

  onVideoAdded(listener: (video: Video) => void): () => void {
    return this.addListener("video-added", listener);
  }

  onVideoUpdated(listener: (video: Video) => void): () => void {
    return this.addListener("video-updated", listener);
  }

  onVideoDeleted(listener: (data: { id: number }) => void): () => void {
    return this.addListener("video-deleted", listener);
  }

  emitVideoAdded(video: Video): void {
    this.emit("video-added", video);
  }

  emitVideoUpdated(video: Video): void {
    this.emit("video-updated", video);
  }

  emitVideoDeleted(id: number): void {
    this.emit("video-deleted", { id });
  }

  private addListener(
    event: VideoEventName,
    listener: VideoEventListener,
  ): () => void {
    const list = this.listeners.get(event) ?? [];
    list.push(listener);
    this.listeners.set(event, list);
    return () => {
      const current = this.listeners.get(event);
      if (!current) return;
      const index = current.indexOf(listener);
      if (index >= 0) current.splice(index, 1);
    };
  }

  private emit(event: VideoEventName, data: unknown): void {
    const list = this.listeners.get(event);
    if (!list) return;
    for (const listener of list) {
      (listener as (data: unknown) => void)(data);
    }
  }
}

export const videoEventBus = new VideoEventBus();
