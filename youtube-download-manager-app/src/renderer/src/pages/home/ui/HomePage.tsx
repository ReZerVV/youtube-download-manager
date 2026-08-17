import { useCallback, useEffect, useState, type JSX } from "react";
import { useOutletContext } from "react-router-dom";
import type { HomePageVideos, Video } from "@shared/types";
import type { LayoutContext } from "@/widgets/layout/ui/AppLayout";
import { getHomePageVideos } from "@/shared/api/GetHomePageVideos";
import { searchVideos } from "@/shared/api/SearchVideos";
import {
  onVideoAdded,
  onVideoUpdated,
  onVideoDeleted,
} from "@/shared/api/OnVideoEvent";
import { VideoSection } from "./VideoSection";
import { VideoSectionSkeleton } from "./VideoSectionSkeleton";

export function HomePage(): JSX.Element {
  const { searchQuery } = useOutletContext<LayoutContext>();
  const [data, setData] = useState<HomePageVideos | null>(null);
  const [searchResults, setSearchResults] = useState<Video[] | null>(null);

  useEffect(() => {
    let active = true;
    void getHomePageVideos().then((homeData) => {
      if (active) setData(homeData);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const offAdded = onVideoAdded(() => {
      void getHomePageVideos().then((homeData) => {
        setData(homeData);
      });
    });

    const offUpdated = onVideoUpdated((updatedVideo) => {
      setData((prev) => {
        if (prev === null) return prev;
        return {
          recommendations: prev.recommendations.map((v) =>
            v.id === updatedVideo.id ? updatedVideo : v,
          ),
          continueWatching: prev.continueWatching.map((v) =>
            v.id === updatedVideo.id ? updatedVideo : v,
          ),
          watchHistory: prev.watchHistory.map((v) =>
            v.id === updatedVideo.id ? updatedVideo : v,
          ),
          allVideos: prev.allVideos.map((v) =>
            v.id === updatedVideo.id ? updatedVideo : v,
          ),
        };
      });
      setSearchResults((prev) => {
        if (prev === null) return prev;
        return prev.map((v) =>
          v.id === updatedVideo.id ? updatedVideo : v,
        );
      });
    });

    const offDeleted = onVideoDeleted(({ id }) => {
      setData((prev) => {
        if (prev === null) return prev;
        return {
          recommendations: prev.recommendations.filter((v) => v.id !== id),
          continueWatching: prev.continueWatching.filter((v) => v.id !== id),
          watchHistory: prev.watchHistory.filter((v) => v.id !== id),
          allVideos: prev.allVideos.filter((v) => v.id !== id),
        };
      });
      setSearchResults((prev) => {
        if (prev === null) return prev;
        return prev.filter((v) => v.id !== id);
      });
    });

    return () => {
      offAdded();
      offUpdated();
      offDeleted();
    };
  }, []);

  useEffect(() => {
    const query = searchQuery.trim();
    if (query === "") {
      setSearchResults(null);
      return;
    }
    let active = true;
    const timer = window.setTimeout(() => {
      void searchVideos(query).then((results) => {
        if (active) setSearchResults(results);
      });
    }, 300);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [searchQuery]);

  const handleDeleted = useCallback((id: number) => {
    setData((prev) => {
      if (prev === null) return prev;
      return {
        recommendations: prev.recommendations.filter((v) => v.id !== id),
        continueWatching: prev.continueWatching.filter((v) => v.id !== id),
        watchHistory: prev.watchHistory.filter((v) => v.id !== id),
        allVideos: prev.allVideos.filter((v) => v.id !== id),
      };
    });
    setSearchResults((prev) => {
      if (prev === null) return prev;
      return prev.filter((v) => v.id !== id);
    });
  }, []);

  const isSearching = searchQuery.trim() !== "";

  return (
    <div className="space-y-10">
      {isSearching ? (
        searchResults === null ? (
          <VideoSectionSkeleton />
        ) : searchResults.length === 0 ? (
          <div className="w-full mt-20 flex flex-col items-center gap-2 text-center justify-center">
            <p className="font-medium">Ничего не найдено</p>
            <p className="text-sm text-muted-foreground">
              Попробуйте изменить запрос.
            </p>
          </div>
        ) : (
          <VideoSection
            title={`Результаты поиска (${searchResults.length})`}
            videos={searchResults}
            variant="default2"
            showStatus={true}
            onDeleted={handleDeleted}
          />
        )
      ) : data === null ? (
        <>
          <VideoSectionSkeleton />
          <VideoSectionSkeleton />
          <VideoSectionSkeleton />
        </>
      ) : data.allVideos.length === 0 ? (
        <div className="w-full mt-20 flex flex-col items-center gap-2 text-center">
          <p className="font-medium">Видео пока нет</p>
          <p className="text-sm text-muted-foreground">
            Добавьте видео через расширение браузера, и оно появится здесь.
          </p>
        </div>
      ) : (
        <>
          <VideoSection
            title="Рекомендации"
            videos={data.recommendations}
            onDeleted={handleDeleted}
          />
          <VideoSection
            title="Продолжить просмотр"
            videos={data.continueWatching}
            onDeleted={handleDeleted}
          />
          <VideoSection
            title="История просмотра"
            videos={data.watchHistory}
            onDeleted={handleDeleted}
          />
          <VideoSection
            title="Все видео"
            videos={data.allVideos}
            showStatus={true}
            onDeleted={handleDeleted}
          />
        </>
      )}
    </div>
  );
}
