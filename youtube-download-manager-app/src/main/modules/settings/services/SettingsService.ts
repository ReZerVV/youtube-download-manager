import { writeFileSync, unlinkSync, existsSync } from "node:fs";
import { join } from "node:path";
import { app } from "electron";

function getCookiesFilePath(): string {
  const userDataPath = app.getPath("userData");
  return join(userDataPath, "cookies.txt");
}

export function getSettingsInfo(): {
  hasCookiesFile: boolean;
  cookiesFilePath: string | null;
} {
  const filePath = getCookiesFilePath();
  const hasCookiesFile = existsSync(filePath);
  return {
    hasCookiesFile,
    cookiesFilePath: hasCookiesFile ? filePath : null,
  };
}

export function uploadCookiesFile(content: string): void {
  const filePath = getCookiesFilePath();
  writeFileSync(filePath, content, "utf-8");
}

export function deleteCookiesFile(): void {
  const filePath = getCookiesFilePath();
  if (existsSync(filePath)) {
    unlinkSync(filePath);
  }
}

export function getCookiesFilePathIfAvailable(): string | null {
  const filePath = getCookiesFilePath();
  return existsSync(filePath) ? filePath : null;
}
