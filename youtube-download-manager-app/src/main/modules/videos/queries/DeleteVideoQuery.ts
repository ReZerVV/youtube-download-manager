import { unlink } from "fs/promises";
import { videoService } from "../services";

export async function deleteVideoQuery({
  q: { id },
}: {
  q: { id: number };
}): Promise<void> {
  const { filePath } = videoService.deleteVideo(id);
  if (filePath) {
    try {
      await unlink(filePath);
    } catch {
      // File may not exist, ignore error
    }
  }
}
