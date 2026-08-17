import { createReadStream } from "fs";
import { stat } from "fs/promises";
import {
  createServer,
  type IncomingMessage,
  type Server,
  type ServerResponse,
} from "http";
import { randomBytes } from "crypto";
import { extname, join } from "path";
import { app } from "electron";

const MEDIA_MIME_TYPES: Record<string, string> = {
  ".mp4": "video/mp4",
  ".m4v": "video/mp4",
  ".webm": "video/webm",
  ".mov": "video/quicktime",
  ".ogv": "video/ogg",
};

class MediaServer {
  private server: Server | null = null;
  private port: number | null = null;
  private token: string | null = null;

  private get videosFolder(): string {
    return join(app.getPath("userData"), "videos");
  }

  async start(): Promise<void> {
    const server = createServer((request, response) => {
      void this.handleRequest(request, response);
    });

    await new Promise<void>((resolve, reject) => {
      server.once("error", reject);
      server.listen(0, "127.0.0.1", () => resolve());
    });

    const address = server.address();
    if (address === null || typeof address === "string") {
      server.close();
      throw new Error("Failed to start media server");
    }

    this.server = server;
    this.port = address.port;
    this.token = randomBytes(16).toString("base64url");
  }

  close(): void {
    this.server?.close();
    this.server = null;
    this.port = null;
    this.token = null;
  }

  getUrl(filePath: string): string | null {
    if (this.port === null || this.token === null) return null;
    if (!filePath.startsWith(this.videosFolder)) return null;
    const encodedPath = Buffer.from(filePath, "utf8").toString("base64url");
    return `http://127.0.0.1:${this.port}/${this.token}/${encodedPath}`;
  }

  private parsePath(
    rawUrl: string | undefined,
  ): [string | null, string | null] {
    if (!rawUrl) return [null, null];
    const url = new URL(rawUrl, "http://127.0.0.1");
    const [, token, encodedPath] = url.pathname.split("/");
    return [token ?? null, encodedPath ?? null];
  }

  private async handleRequest(
    request: IncomingMessage,
    response: ServerResponse,
  ): Promise<void> {
    try {
      const [requestToken, encodedPath] = this.parsePath(request.url);
      if (requestToken !== this.token || encodedPath === null) {
        response.writeHead(403);
        response.end();
        return;
      }

      const filePath = Buffer.from(encodedPath, "base64url").toString("utf8");
      if (!filePath.startsWith(this.videosFolder)) {
        response.writeHead(403);
        response.end();
        return;
      }

      let size: number;
      try {
        const fileStats = await stat(filePath);
        if (!fileStats.isFile()) throw new Error("not a file");
        size = fileStats.size;
      } catch {
        response.writeHead(404);
        response.end();
        return;
      }

      const contentType =
        MEDIA_MIME_TYPES[extname(filePath).toLowerCase()] ??
        "application/octet-stream";
      const commonHeaders = {
        "Content-Type": contentType,
        "Accept-Ranges": "bytes",
      };
      const range = request.headers.range;

      if (!range) {
        response.writeHead(200, {
          ...commonHeaders,
          "Content-Length": String(size),
        });
        if (request.method === "HEAD") {
          response.end();
        } else {
          this.pipeFile(response, 0, size - 1, filePath);
        }
        return;
      }

      const match = /bytes=(\d*)-(\d*)/.exec(range);
      let start = match && match[1] !== "" ? Number(match[1]) : 0;
      let end = match && match[2] !== "" ? Number(match[2]) : size - 1;
      if (match && match[1] === "" && match[2] !== "") {
        start = Math.max(0, size - Number(match[2]));
        end = size - 1;
      }

      if (start >= size || start < 0) {
        response.writeHead(416, {
          ...commonHeaders,
          "Content-Range": `bytes */${size}`,
        });
        response.end();
        return;
      }

      end = Math.min(end, size - 1);

      response.writeHead(206, {
        ...commonHeaders,
        "Content-Range": `bytes ${start}-${end}/${size}`,
        "Content-Length": String(end - start + 1),
      });
      if (request.method === "HEAD") {
        response.end();
      } else {
        this.pipeFile(response, start, end, filePath);
      }
    } catch {
      if (!response.headersSent) response.writeHead(500);
      response.end();
    }
  }

  private pipeFile(
    response: ServerResponse,
    start: number,
    end: number,
    filePath: string,
  ): void {
    const stream = createReadStream(filePath, { start, end });
    stream.pipe(response);
    stream.on("error", () => response.destroy());
    response.on("close", () => stream.destroy());
  }
}

export const mediaServer = new MediaServer();
