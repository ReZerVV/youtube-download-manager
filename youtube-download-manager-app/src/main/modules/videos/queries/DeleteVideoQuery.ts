import { videoService } from "../services";

export function deleteVideoQuery({ q: { id } }: { q: { id: number } }): void {
  videoService.deleteVideo(id);
}
