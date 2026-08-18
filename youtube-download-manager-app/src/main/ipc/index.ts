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
import { getRecommendationsQuery } from "../modules/videos/queries/GetRecommendationsQuery";
import { getVideoByIdQuery } from "../modules/videos/queries/GetVideoByIdQuery";
import { getVideosQuery } from "../modules/videos/queries/GetVideosQuery";
import { searchVideosQuery } from "../modules/videos/queries/SearchQuery";
import { mediaServer } from "../modules/media";
import { videoEventBus } from "../modules/videos/services/VideoEventBus";
import {
  getSettingsInfo,
  uploadCookiesFile,
  deleteCookiesFile,
} from "../modules/settings/services/SettingsService";

function broadcastToWindows(channel: string, data: unknown): void {
  for (const window of BrowserWindow.getAllWindows()) {
    window.webContents.send(channel, data);
  }
}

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
  ipcMain.handle("videos:get-recommendations", () => getRecommendationsQuery());
  ipcMain.handle("videos:search", (_event, query: SearchQueryInput) =>
    searchVideosQuery({ q: query }),
  );
  ipcMain.handle("videos:add", (_event, request: AddVideoRequest) => {
    const video = addVideoQuery(request);
    videoEventBus.emitVideoAdded(video);
    return video;
  });
  ipcMain.handle(
    "videos:update",
    (_event, id: number, request: UpdateVideoRequest) => {
      const video = updateVideoQuery({ q: { id }, request });
      videoEventBus.emitVideoUpdated(video);
      return video;
    },
  );
  ipcMain.handle("videos:delete", (_event, id: number) => {
    const result = deleteVideoQuery({ q: { id } });
    videoEventBus.emitVideoDeleted(id);
    return result;
  });

  ipcMain.handle("downloads:get-all", () => getVideosToDownloadQuery());

  ipcMain.handle("settings:get-info", () => getSettingsInfo());
  ipcMain.handle("settings:upload-cookies", (_event, content: string) => {
    uploadCookiesFile(content);
  });
  ipcMain.handle("settings:delete-cookies", () => {
    deleteCookiesFile();
  });

  videoDownloadQueue.onProgress((progress) => {
    broadcastToWindows("downloads:progress", progress);
  });
  videoDownloadQueue.onVideoUpdated((video) => {
    broadcastToWindows("downloads:video-updated", video);
    videoEventBus.emitVideoUpdated(video);
  });

  videoEventBus.onVideoAdded((video) => {
    broadcastToWindows("videos:added", video);
  });
  videoEventBus.onVideoUpdated((video) => {
    broadcastToWindows("videos:updated", video);
  });
  videoEventBus.onVideoDeleted((data) => {
    broadcastToWindows("videos:deleted", data);
  });
}