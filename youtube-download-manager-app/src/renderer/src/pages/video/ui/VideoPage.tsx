import { useCallback, useEffect, useRef, useState, type JSX } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, MoreVertical, Trash2 } from "lucide-react";
import type { Video } from "@shared/types";
import { getVideoById } from "../api/GetVideoById";
import { getVideoRecommendations } from "@/shared/api/GetVideoRecommendations";
import { VideoCard } from "@/shared/ui/components/VideoCard";
import { VideoPlayer } from "./VideoPlayer";
import { Card, CardContent } from "@/shared/ui/components/ui/card";
import { Button } from "@/shared/ui/components/ui/button";
import { Skeleton } from "@/shared/ui/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/ui/components/ui/dropdown-menu";

const PROGRESS_SAVE_INTERVAL_SECONDS = 5;

export function VideoPage(): JSX.Element {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [video, setVideo] = useState<Video | null>(null);
  const [mediaUrl, setMediaUrl] = useState<string | null>(null);
  const [recommendations, setRecommendations] = useState<Video[]>([]);
  const [notFound, setNotFound] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const deletedRef = useRef(false);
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
    void getVideoRecommendations().then((items) => {
      if (!active) return;
      setRecommendations(items.filter((item) => item.id !== videoId));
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
      if (deletedRef.current) return;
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

  const handleDelete = async (): Promise<void> => {
    if (video === null) return;
    setIsDeleting(true);
    try {
      await window.api.videos.delete(video.id);
      deletedRef.current = true;
      navigate("/");
    } catch {
      setIsDeleting(false);
    }
  };

  if (notFound) {
    return (
      <div className="flex h-full items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="flex flex-col items-center gap-4 text-center">
            <p className="font-medium">Видео не найдено</p>
            <Button asChild variant="outline">
              <Link to="/">На главную</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (video === null) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="aspect-video w-full rounded-lg" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center gap-3">
        <Button asChild variant="ghost" size="icon" aria-label="Назад">
          <Link to="/">
            <ArrowLeft className="size-5" />
          </Link>
        </Button>
        <h1 className="line-clamp-2 flex-1 text-xl font-semibold">
          {video.title}
        </h1>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" disabled={isDeleting}>
              <MoreVertical className="size-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onClick={handleDelete}
              disabled={isDeleting}
              className="text-destructive focus:text-destructive"
            >
              <Trash2 className="size-4" />
              {isDeleting ? "Удаление..." : "Удалить видео"}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="w-full">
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

      {video.description && (
        <section className="mt-6">
          <p className="whitespace-pre-wrap text-sm text-muted-foreground">
            {video.description}
          </p>
        </section>
      )}

      {recommendations.length > 0 && (
        <section className="mt-10 space-y-3">
          <h2 className="text-lg font-semibold">Рекомендации</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {recommendations.map((item) => (
              <VideoCard
                key={item.id}
                video={item}
                onDeleted={(deletedId) =>
                  setRecommendations((prev) =>
                    prev.filter((v) => v.id !== deletedId),
                  )
                }
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
