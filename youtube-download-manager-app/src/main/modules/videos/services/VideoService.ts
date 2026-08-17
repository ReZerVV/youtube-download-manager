import type {
  AddVideoRequest,
  GetVideosQueryInput,
  HomePageVideos,
  SearchQueryInput,
  UpdateVideoRequest,
  Video,
} from "../../../../shared/types";
import { getDatabase } from "../../../db";
import * as videoRepository from "./VideoRepository";

export function getVideos(query: GetVideosQueryInput): Video[] {
  return videoRepository.findAll(getDatabase(), query);
}

export function getVideoById(id: number): Video | null {
  return videoRepository.findById(getDatabase(), id);
}

export function getHomeVideos(): HomePageVideos {
  const db = getDatabase();
  return {
    recommendations: videoRepository.findRecommendations(db),
    continueWatching: videoRepository.findContinueWatching(db),
    allVideos: videoRepository.findAll(db, { home: true }),
  };
}

export function search(query: SearchQueryInput): Video[] {
  return videoRepository.search(getDatabase(), query);
}

export function getVideosToDownload(): Video[] {
  return videoRepository.findAllToDownload(getDatabase());
}

export function addVideo(request: AddVideoRequest): Video {
  return videoRepository.create(getDatabase(), request);
}

export function updateVideo(id: number, request: UpdateVideoRequest): Video {
  return videoRepository.update(getDatabase(), id, request);
}

export function deleteVideo(id: number): void {
  videoRepository.remove(getDatabase(), id);
}
