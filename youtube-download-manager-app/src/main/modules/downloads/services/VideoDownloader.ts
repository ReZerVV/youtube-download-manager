import { spawn, execSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { app } from "electron";
import { getCookiesFilePathIfAvailable } from "../../settings/services/SettingsService";

type DownloadVideoInput = {
  youtubeId: string;
  filePath: string;
  onProgress: (percent: number) => void;
};

const PROGRESS_LINE_PATTERN = /\[download\]\s+(\d+(?:\.\d+)?)%/;

export function downloadVideo({
  youtubeId,
  filePath,
  onProgress,
}: DownloadVideoInput): Promise<void> {
  ensureVideosDirectory(filePath);

  return new Promise((resolve, reject) => {
    const url = `https://www.youtube.com/watch?v=${youtubeId}`;
    const args = [
      "--no-playlist",
      "--newline",
      "--merge-output-format",
      "mp4",
      "--extractor-args",
      "youtube:player_client=web_embedded,default",
      "-f",
      "bestvideo[height<=1080]+bestaudio/best[height<=1080]",
      "-o",
      filePath,
      url,
    ];

    const cookiesPath = getCookiesFilePathIfAvailable();
    if (cookiesPath) {
      args.push("--cookies", cookiesPath);
    }

    const child = spawn(getYoutubeDownloaderBinaryPath(), args, {
      env: process.env,
    });

    let errorOutput = "";

    child.on("error", (error) => reject(error));

    child.stdout?.on("data", (chunk: Buffer) => {
      for (const line of chunk.toString().split("\n")) {
        const match = line.match(PROGRESS_LINE_PATTERN);
        if (match) onProgress(Number(match[1]));
      }
    });

    child.stderr?.on("data", (chunk: Buffer) => {
      errorOutput += chunk.toString();
    });

    child.on("close", (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(
          new Error(errorOutput.trim() || `yt-dlp exited with code ${code}`),
        );
      }
    });
  });
}

function ensureVideosDirectory(filePath: string): void {
  mkdirSync(dirname(filePath), { recursive: true });
}

function getYoutubeDownloaderBinaryPath(): string {
  const systemPath = getSystemYtDlpPath();
  if (systemPath) return systemPath;

  const binariesRoot = app.isPackaged
    ? join(process.resourcesPath, "binaries")
    : join(process.cwd(), "resources", "binaries");

  const platformFolder = process.platform === "win32" ? "win" : "mac";
  const archFolder = process.arch === "arm64" ? "arm64" : "x64";
  const binaryName = process.platform === "win32" ? "yt-dlp.exe" : "yt-dlp";

  return join(binariesRoot, platformFolder, archFolder, binaryName);
}

function getSystemYtDlpPath(): string | null {
  try {
    const cmd = process.platform === "win32" ? "where yt-dlp" : "which yt-dlp";
    return execSync(cmd, { encoding: "utf-8" }).trim().split("\n")[0];
  } catch {
    return null;
  }
}
