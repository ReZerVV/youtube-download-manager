import "dotenv/config";
import { join } from "path";
import { app, BrowserWindow, shell } from "electron";
import { startConnector } from "./connector";
import { initDatabase } from "./db";
import { registerIpcHandlers } from "./ipc";
import { videoDownloadService } from "./modules/downloads/services";
import { mediaServer } from "./modules/media";

function createWindow(): void {
  const mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    // show: false,
    autoHideMenuBar: true,
    title: "MarinaTube",
    icon: join(__dirname, "../../resources/icon.png"),
    backgroundColor: "#ffffff",
    webPreferences: {
      preload: join(__dirname, "../preload/index.js"),
      contextIsolation: true,
      sandbox: false,
    },
  });

  mainWindow.on("ready-to-show", () => {
    mainWindow.show();
  });

  mainWindow.webContents.on(
    "did-fail-load",
    (_, errorCode, errorDescription) => {
      console.error("Renderer load failed:", errorCode, errorDescription);
    },
  );

  mainWindow.webContents.on("did-finish-load", () => {
    console.log("Renderer loaded");
  });

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url);
    return { action: "deny" };
  });

  if (!app.isPackaged && process.env["ELECTRON_RENDERER_URL"]) {
    mainWindow.loadURL(process.env["ELECTRON_RENDERER_URL"]);
  } else {
    mainWindow.loadFile(join(__dirname, "../renderer/index.html"));
  }
}

app.whenReady().then(async () => {
  initDatabase();
  await mediaServer.start();
  registerIpcHandlers();
  startConnector();
  videoDownloadService.enqueueVideosToDownload();
  createWindow();

  app.setName("MarinaTube");

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });

  process.on("uncaughtException", console.error);
  process.on("unhandledRejection", console.error);
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
