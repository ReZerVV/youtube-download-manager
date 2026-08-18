import { useCallback, useEffect, useRef, useState, type JSX } from "react";
import type { SettingsInfo } from "@shared/types";
import { Button } from "@/shared/ui/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/ui/components/ui/card";
import { Upload, Trash2, CheckCircle, FileText } from "lucide-react";

export function SettingsPage(): JSX.Element {
  const [settings, setSettings] = useState<SettingsInfo | null>(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    void window.api.settings.getInfo().then(setSettings);
  }, []);

  const handleUpload = useCallback(async (file: File) => {
    setUploading(true);
    setMessage(null);
    try {
      const content = await file.text();
      await window.api.settings.uploadCookies(content);
      const info = await window.api.settings.getInfo();
      setSettings(info);
      setMessage({ type: "success", text: "Файл cookies.txt успешно загружен" });
    } catch {
      setMessage({ type: "error", text: "Ошибка при загрузке файла" });
    } finally {
      setUploading(false);
    }
  }, []);

  const handleFileChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (file) {
        void handleUpload(file);
      }
      event.target.value = "";
    },
    [handleUpload],
  );

  const handleDelete = useCallback(async () => {
    setMessage(null);
    try {
      await window.api.settings.deleteCookies();
      const info = await window.api.settings.getInfo();
      setSettings(info);
      setMessage({ type: "success", text: "Файл cookies.txt удален" });
    } catch {
      setMessage({ type: "error", text: "Ошибка при удалении файла" });
    }
  }, []);

  const handleDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      const file = event.dataTransfer.files[0];
      if (file && file.name === "cookies.txt") {
        void handleUpload(file);
      } else {
        setMessage({ type: "error", text: "Пожалуйста, выберите файл cookies.txt" });
      }
    },
    [handleUpload],
  );

  const handleDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Настройки</h1>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="size-5" />
            Cookies файл для yt-dlp
          </CardTitle>
          <CardDescription>
            Загрузите файл cookies.txt для аутентификации при загрузке видео.
            Файл можно получить из расширения браузера (например, "Get cookies.txt
            LOCALLY").
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            className="flex flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed p-8 text-center transition-colors hover:border-primary/50 hover:bg-muted/50"
          >
            <Upload className="size-8 text-muted-foreground" />
            <div className="flex flex-col gap-1">
              <p className="text-sm font-medium">
                Перетащите файл cookies.txt сюда
              </p>
              <p className="text-xs text-muted-foreground">или</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
            >
              {uploading ? "Загрузка..." : "Выберите файл"}
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".txt"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>

          {settings?.hasCookiesFile && (
            <div className="flex items-center justify-between rounded-lg border bg-muted/30 p-4">
              <div className="flex items-center gap-2">
                <CheckCircle className="size-4 text-green-500" />
                <span className="text-sm">cookies.txt загружен</span>
              </div>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => void handleDelete()}
              >
                <Trash2 className="size-4" />
                Удалить
              </Button>
            </div>
          )}

          {message && (
            <div
              className={`rounded-lg border p-3 text-sm ${
                message.type === "success"
                  ? "border-green-200 bg-green-50 text-green-800 dark:border-green-800 dark:bg-green-950 dark:text-green-200"
                  : "border-red-200 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-200"
              }`}
            >
              {message.text}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
