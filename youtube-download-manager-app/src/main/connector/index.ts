import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { addVideoQuery } from "../modules/downloads/queries/AddVideoQuery";
import { videoEventBus } from "../modules/videos/services/VideoEventBus";
import { getVideoMetadata } from "../services/YouTubeApiService";

export const CONNECTOR_HOST = "127.0.0.1";
export const CONNECTOR_PORT = 4567;

type AddVideoBody = {
  url: string;
};

export function startConnector(): void {
  const server = createServer((request, response) => {
    handleRequest(request, response).catch((error) => {
      console.error("[connector] failed to handle request:", error);
      sendJson(response, 500, { ok: false, error: "internal error" });
    });
  });

  server.listen(CONNECTOR_PORT, CONNECTOR_HOST, () => {
    console.log(`[connector] listening on http://${CONNECTOR_HOST}:${CONNECTOR_PORT}`);
  });
}

async function handleRequest(
  request: IncomingMessage,
  response: ServerResponse,
): Promise<void> {
  if (request.method === "OPTIONS") {
    writeCorsHeaders(response);
    response.writeHead(204);
    response.end();
    return;
  }

  if (request.method !== "POST" || request.url !== "/videos") {
    sendJson(response, 404, { ok: false, error: "not found" });
    return;
  }

  const rawBody = await readJsonBody<AddVideoBody>(request);
  const body: Partial<AddVideoBody> = rawBody ?? {};
  const youtubeId = extractYoutubeId(body.url ?? "");

  if (!youtubeId) {
    sendJson(response, 400, { ok: false, error: "invalid youtube url" });
    return;
  }

  try {
    const metadata = await getVideoMetadata(youtubeId);

    const video = addVideoQuery({
      youtubeId,
      title: metadata.title,
      description: metadata.description,
      thumbnailUrl: metadata.thumbnailUrl,
      durationSeconds: metadata.durationSeconds,
    });
    videoEventBus.emitVideoAdded(video);
    sendJson(response, 200, { ok: true, video });
  } catch (error) {
    sendJson(response, 502, {
      ok: false,
      error: error instanceof Error ? error.message : "failed to fetch video metadata",
    });
  }
}

function extractYoutubeId(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname === "youtu.be") {
      const id = parsed.pathname.split("/")[1];
      return id || null;
    }
    return parsed.searchParams.get("v");
  } catch {
    return null;
  }
}

function readJsonBody<Body>(request: IncomingMessage): Promise<Body | null> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    request.on("data", (chunk: Buffer) => chunks.push(chunk));
    request.on("end", () => {
      if (chunks.length === 0) {
        resolve(null);
        return;
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")) as Body);
      } catch {
        reject(new Error("invalid json body"));
      }
    });
    request.on("error", reject);
  });
}

function writeCorsHeaders(response: ServerResponse): void {
  response.setHeader("Access-Control-Allow-Origin", "*");
  response.setHeader("Access-Control-Allow-Methods", "POST, GET, OPTIONS");
  response.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

function sendJson(response: ServerResponse, status: number, data: unknown): void {
  writeCorsHeaders(response);
  response.setHeader("Content-Type", "application/json");
  response.writeHead(status);
  response.end(JSON.stringify(data));
}
