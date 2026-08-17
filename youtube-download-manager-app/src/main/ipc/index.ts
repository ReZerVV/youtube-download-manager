import { BrowserWindow, ipcMain } from "electron";
import type {
  AddVideoRequest,
  GetVideosQueryInput,
  SearchQueryInput,
  UpdateVideoRequest,
} from "../../shared/types";
import { addVideoQuery } from "../modules/downloads/queries/AddVideoQuery";
import { getVideosToDownloadQuery } from "../modules/downloads/queries/GetVideosToDownloadQuery";
import { updateVideoQuery } from "../modules/downloads/queries/UpdateVideoQuery";
import { videoDownloadQueue } from "../modules/downloads/services/VideoDownloadQueue";
import { deleteVideoQuery } from "../modules/videos/queries/DeleteVideoQuery";
import { getHomeVideosQuery } from "../modules/videos/queries/GetHomeVideosQuery";
import { getVideoByIdQuery } from "../modules/videos/queries/GetVideoByIdQuery";
import { getVideosQuery } from "../modules/videos/queries/GetVideosQuery";
import { searchVideosQuery } from "../modules/videos/queries/SearchQuery";
import { mediaServer } from "../modules/media";

export function registerIpcHandlers(): void {
  ipcMain.handle("media:get-url", (_event, filePath: string) =>
    mediaServer.getUrl(filePath),
  );

  ipcMain.handle("videos:get-all", (_event, query: GetVideosQueryInput) =>
    getVideosQuery({ q: query }),
  );
  ipcMain.handle("videos:get-by-id", (_event, id: number) =>
    getVideoByIdQuery({ q: { id } }),
  );
  ipcMain.handle("videos:get-home", () => getHomeVideosQuery());
  ipcMain.handle("videos:search", (_event, query: SearchQueryInput) =>
    searchVideosQuery({ q: query }),
  );
  ipcMain.handle("videos:add", (_event, request: AddVideoRequest) =>
    addVideoQuery(request),
  );
  ipcMain.handle(
    "videos:update",
    (_event, id: number, request: UpdateVideoRequest) =>
      updateVideoQuery({ q: { id }, request }),
  );
  ipcMain.handle("videos:delete", (_event, id: number) =>
    deleteVideoQuery({ q: { id } }),
  );

  ipcMain.handle("downloads:get-all", () => getVideosToDownloadQuery());

  videoDownloadQueue.onProgress((progress) => {
    for (const window of BrowserWindow.getAllWindows()) {
      window.webContents.send("downloads:progress", progress);
    }
  });
  videoDownloadQueue.onVideoUpdated((video) => {
    for (const window of BrowserWindow.getAllWindows()) {
      window.webContents.send("downloads:video-updated", video);
    }
  });
}