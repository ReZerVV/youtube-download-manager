import { useCallback, useEffect, useRef, useState, type JSX } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ChevronRight, Home } from "lucide-react";
import type { Video } from "@shared/types";
import { getVideoById } from "../api/GetVideoById";
import { getHomePageVideos } from "@/shared/api/GetHomePageVideos";
import { VideoCard } from "@/shared/ui/components/VideoCard";
import { VideoPlayer } from "./VideoPlayer";

const PROGRESS_SAVE_INTERVAL_SECONDS = 5;

export function VideoPage(): JSX.Element {
  const { id } = useParams<{ id: string }>();
  const [video, setVideo] = useState<Video | null>(null);
  const [mediaUrl, setMediaUrl] = useState<string | null>(null);
  const [recommendations, setRecommendations] = useState<Video[]>([]);
  const [notFound, setNotFound] = useState(false);
  const lastSavedAtRef = useRef(0);
  const currentVideoRef = useRef<Video | null>(null);
  const latestProgressRef = useRef(0);

  useEffect(() => {
    currentVideoRef.current = video;
  }, [video]);

  useEffect(() => {
    let active = true;
    const videoId = Number(id);
    void getVideoById(videoId).then((item) => {
      if (!active) return;
      if (item === null) {
        setNotFound(true);
        return;
      }
      setVideo(item);
    });
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    let active = true;
    setMediaUrl(null);
    if (video === null || video.filePath === null) return;
    void window.api.media.getUrl(video.filePath).then((url) => {
      if (active) setMediaUrl(url);
    });
    return () => {
      active = false;
    };
  }, [video]);

  useEffect(() => {
    let active = true;
    const videoId = Number(id);
    void getHomePageVideos().then((homeData) => {
      if (!active) return;
      setRecommendations(
        homeData.recommendations.filter((item) => item.id !== videoId),
      );
    });
    return () => {
      active = false;
    };
  }, [id]);

  const saveProgress = useCallback((currentTime: number): void => {
    latestProgressRef.current = currentTime;
    const current = currentVideoRef.current;
    if (current === null) return;
    const now = Math.floor(Date.now() / 1000);
    if (now - lastSavedAtRef.current < PROGRESS_SAVE_INTERVAL_SECONDS) return;
    lastSavedAtRef.current = now;
    void window.api.videos.update(current.id, {
      watchedSeconds: Math.floor(currentTime),
      lastWatchedAt: now,
    });
  }, []);

  useEffect(() => {
    return () => {
      const current = currentVideoRef.current;
      if (current === null || latestProgressRef.current <= 0) return;
      void window.api.videos.update(current.id, {
        watchedSeconds: Math.floor(latestProgressRef.current),
        lastWatchedAt: Math.floor(Date.now() / 1000),
      });
    };
  }, []);

  const handleEnded = useCallback((finalDuration: number): void => {
    const current = currentVideoRef.current;
    if (current === null) return;
    void window.api.videos.update(current.id, {
      durationSeconds: Math.floor(finalDuration),
      watchedSeconds: Math.floor(finalDuration),
      lastWatchedAt: Math.floor(Date.now() / 1000),
    });
  }, []);

  if (notFound) {
    return (
      <div className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center gap-4 px-6">
        <p className="text-sm text-muted-foreground">Видео не найдено</p>
        <Link
          to="/"
          className="text-sm text-muted-foreground underline-offset-4 hover:underline"
        >
          На главную
        </Link>
      </div>
    );
  }

  if (video === null) {
    return <p className="p-8 text-sm text-muted-foreground">Загрузка…</p>;
  }

  return (
    <div className="mx-auto min-h-screen max-w-6xl px-6 py-8">
      <nav
        aria-label="Хлебные крошки"
        className="mb-4 flex items-center gap-1.5 text-sm text-muted-foreground"
      >
        <Link
          to="/"
          className="flex items-center gap-1 rounded transition-colors hover:text-foreground"
        >
          <Home className="h-3.5 w-3.5" />
          <span>Главная</span>
        </Link>
        <ChevronRight className="h-3.5 w-3.5 shrink-0" />
        <span className="truncate text-foreground">Видео</span>
      </nav>

      <header className="mb-6 flex items-center gap-3">
        <Link
          to="/"
          aria-label="Назад"
          className="shrink-0 rounded-full p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="line-clamp-2 text-xl font-semibold">{video.title}</h1>
      </header>

      <div className="mx-auto max-w-4xl">
        {mediaUrl === null ? (
          <div className="flex aspect-video items-center justify-center rounded-lg border bg-card">
            <p className="text-sm text-muted-foreground">
              {video.filePath === null ? "Видео ещё не скачано" : "Загрузка…"}
            </p>
          </div>
        ) : (
          <VideoPlayer
            url={mediaUrl}
            startTime={video.watchedSeconds}
            onProgress={saveProgress}
            onPause={saveProgress}
            onEnded={handleEnded}
          />
        )}
      </div>

      {recommendations.length > 0 && (
        <section className="mt-10 space-y-3">
          <h2 className="text-lg font-semibold">Рекомендации</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {recommendations.map((item) => (
              <VideoCard key={item.id} video={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
