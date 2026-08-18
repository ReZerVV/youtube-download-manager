import { contextBridge, ipcRenderer } from 'electron'
import type { AppApi } from '../shared/api'
import type {
  AddVideoRequest,
  DownloadProgress,
  GetVideosQueryInput,
  HomePageVideos,
  SearchQueryInput,
  UpdateVideoRequest,
  Video
} from '../shared/types'

const api: AppApi = {
  videos: {
    getAll: (query: GetVideosQueryInput) => ipcRenderer.invoke('videos:get-all', query),
    getById: (id: number) => ipcRenderer.invoke('videos:get-by-id', id),
    getHome: () => ipcRenderer.invoke('videos:get-home') as Promise<HomePageVideos>,
    getRecommendations: () => ipcRenderer.invoke('videos:get-recommendations') as Promise<Video[]>,
    search: (query: SearchQueryInput) => ipcRenderer.invoke('videos:search', query),
    add: (request: AddVideoRequest) => ipcRenderer.invoke('videos:add', request),
    update: (id: number, request: UpdateVideoRequest) =>
      ipcRenderer.invoke('videos:update', id, request),
    delete: (id: number) => ipcRenderer.invoke('videos:delete', id),
    onAdded: (callback: (video: Video) => void) => {
      const listener = (_event: Electron.IpcRendererEvent, video: Video) => callback(video)
      ipcRenderer.on('videos:added', listener)
      return () => ipcRenderer.removeListener('videos:added', listener)
    },
    onUpdated: (callback: (video: Video) => void) => {
      const listener = (_event: Electron.IpcRendererEvent, video: Video) => callback(video)
      ipcRenderer.on('videos:updated', listener)
      return () => ipcRenderer.removeListener('videos:updated', listener)
    },
    onDeleted: (callback: (data: { id: number }) => void) => {
      const listener = (_event: Electron.IpcRendererEvent, data: { id: number }) => callback(data)
      ipcRenderer.on('videos:deleted', listener)
      return () => ipcRenderer.removeListener('videos:deleted', listener)
    }
  },
  downloads: {
    getAll: () => ipcRenderer.invoke('downloads:get-all'),
    onProgress: (callback: (progress: DownloadProgress) => void) => {
      const listener = (_event: Electron.IpcRendererEvent, progress: DownloadProgress) =>
        callback(progress)
      ipcRenderer.on('downloads:progress', listener)
      return () => ipcRenderer.removeListener('downloads:progress', listener)
    },
    onVideoUpdated: (callback: (video: Video) => void) => {
      const listener = (_event: Electron.IpcRendererEvent, video: Video) => callback(video)
      ipcRenderer.on('downloads:video-updated', listener)
      return () => ipcRenderer.removeListener('downloads:video-updated', listener)
    }
  },
  media: {
    getUrl: (filePath: string) =>
      ipcRenderer.invoke('media:get-url', filePath) as Promise<string | null>
  },
  settings: {
    getInfo: () => ipcRenderer.invoke('settings:get-info') as Promise<import('../shared/types').SettingsInfo>,
    uploadCookies: (content: string) => ipcRenderer.invoke('settings:upload-cookies', content),
    deleteCookies: () => ipcRenderer.invoke('settings:delete-cookies')
  }
}

contextBridge.exposeInMainWorld('api', api)

export type Api = AppApi