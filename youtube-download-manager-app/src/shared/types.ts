export const VIDEO_STATUSES = [
  "wait_to_download",
  "downloading",
  "downloaded",
  "failed",
] as const;

export type VideoStatus = (typeof VIDEO_STATUSES)[number];

export type Video = {
  id: number;
  youtubeId: string;
  title: string;
  description: string | null;
  thumbnailUrl: string | null;
  durationSeconds: number | null;
  status: VideoStatus;
  filePath: string | null;
  watchedSeconds: number;
  lastWatchedAt: number | null;
  createdAt: number;
  updatedAt: number;
};

export type AddVideoRequest = {
  youtubeId: string;
  title: string;
  description?: string | null;
  thumbnailUrl?: string | null;
  durationSeconds?: number | null;
};

export type UpdateVideoRequest = {
  title?: string;
  description?: string | null;
  thumbnailUrl?: string | null;
  durationSeconds?: number | null;
  status?: VideoStatus;
  filePath?: string | null;
  watchedSeconds?: number;
  lastWatchedAt?: number | null;
};

export type HomePageVideos = {
  recommendations: Video[];
  continueWatching: Video[];
  watchHistory: Video[];
  allVideos: Video[];
};

export type GetVideosQueryInput = {
  home?: boolean;
};

export type SearchQueryInput = {
  title: string;
};

export type DownloadProgress = {
  videoId: number;
  percent: number;
};

export type SettingsInfo = {
  hasCookiesFile: boolean;
  cookiesFilePath: string | null;
};
