import type {
  AddVideoRequest,
  DownloadProgress,
  GetVideosQueryInput,
  HomePageVideos,
  SearchQueryInput,
  SettingsInfo,
  UpdateVideoRequest,
  Video
} from './types'

export type AppApi = {
  videos: {
    getAll: (query: GetVideosQueryInput) => Promise<Video[]>
    getById: (id: number) => Promise<Video | null>
    getHome: () => Promise<HomePageVideos>
    getRecommendations: () => Promise<Video[]>
    search: (query: SearchQueryInput) => Promise<Video[]>
    add: (request: AddVideoRequest) => Promise<Video>
    update: (id: number, request: UpdateVideoRequest) => Promise<Video>
    delete: (id: number) => Promise<void>
    onAdded: (callback: (video: Video) => void) => () => void
    onUpdated: (callback: (video: Video) => void) => () => void
    onDeleted: (callback: (data: { id: number }) => void) => () => void
  }
  downloads: {
    getAll: () => Promise<Video[]>
    onProgress: (callback: (progress: DownloadProgress) => void) => () => void
    onVideoUpdated: (callback: (video: Video) => void) => () => void
  }
  media: {
    getUrl: (filePath: string) => Promise<string | null>
  }
  settings: {
    getInfo: () => Promise<SettingsInfo>
    uploadCookies: (content: string) => Promise<void>
    deleteCookies: () => Promise<void>
  }
}