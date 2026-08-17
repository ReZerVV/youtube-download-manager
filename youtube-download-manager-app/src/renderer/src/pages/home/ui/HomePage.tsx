import { useEffect, useState, type JSX } from "react";
import { Link } from "react-router-dom";
import type { HomePageVideos } from "@shared/types";
import { getHomePageVideos } from "@/shared/api/GetHomePageVideos";
import { VideoSection } from "./VideoSection";

export function HomePage(): JSX.Element {
  const [data, setData] = useState<HomePageVideos | null>(null);

  useEffect(() => {
    let active = true;
    void getHomePageVideos().then((homeData) => {
      if (active) setData(homeData);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="mx-auto min-h-screen max-w-6xl px-6 py-8">
      <header className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">YouTube Download Manager</h1>
        <Link
          to="/downloads"
          className="text-sm text-muted-foreground underline-offset-4 hover:underline"
        >
          Очередь загрузки
        </Link>
      </header>

      {data === null ? (
        <p className="text-sm text-muted-foreground">Загрузка…</p>
      ) : data.allVideos.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          В системе пока нет видео. Добавьте видео через расширение браузера.
        </p>
      ) : (
        <div className="space-y-10">
          <VideoSection title="Рекомендации" videos={data.recommendations} />
          <VideoSection
            title="Продолжить просмотр"
            videos={data.continueWatching}
          />
          <VideoSection title="Все видео" videos={data.allVideos} />
        </div>
      )}
    </div>
  );
}
