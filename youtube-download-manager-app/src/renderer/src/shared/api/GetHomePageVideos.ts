import type { HomePageVideos } from '@shared/types'

export function getHomePageVideos(): Promise<HomePageVideos> {
  return window.api.videos.getHome()
}