const YOUTUBE_API_BASE = "https://www.googleapis.com/youtube/v3";

type YouTubeVideoResponse = {
  items: Array<{
    snippet: {
      title: string;
      description: string;
      thumbnails: {
        high: { url: string };
        medium: { url: string };
        default: { url: string };
      };
    };
    contentDetails: {
      duration: string;
    };
  }>;
};

export type YouTubeVideoMetadata = {
  title: string;
  description: string;
  thumbnailUrl: string;
  durationSeconds: number;
};

function getApiKey(): string {
  // const key = process.env.YOUTUBE_API_KEY;
  // if (!key) {
  //   throw new Error("YOUTUBE_API_KEY environment variable is not set");
  // }
  // return key;
  return "AIzaSyDYzzrqs3UKwmyGdUoxxl6_ZSVIzl6lieg";
}

function parseDuration(iso8601: string): number {
  const match = iso8601.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
  if (!match) return 0;
  const hours = Number(match[1] ?? 0);
  const minutes = Number(match[2] ?? 0);
  const seconds = Number(match[3] ?? 0);
  return hours * 3600 + minutes * 60 + seconds;
}

export async function getVideoMetadata(
  youtubeId: string,
): Promise<YouTubeVideoMetadata> {
  const apiKey = getApiKey();
  const url = new URL(`${YOUTUBE_API_BASE}/videos`);
  url.searchParams.set("id", youtubeId);
  url.searchParams.set("part", "snippet,contentDetails");
  url.searchParams.set("key", apiKey);

  const response = await fetch(url.toString());

  if (!response.ok) {
    throw new Error(
      `YouTube API error: ${response.status} ${response.statusText}`,
    );
  }

  const data = (await response.json()) as YouTubeVideoResponse;

  if (!data.items || data.items.length === 0) {
    throw new Error(`Video not found: ${youtubeId}`);
  }

  const item = data.items[0];
  const { snippet, contentDetails } = item;

  return {
    title: snippet.title,
    description: snippet.description,
    thumbnailUrl:
      snippet.thumbnails.high?.url ??
      snippet.thumbnails.medium?.url ??
      snippet.thumbnails.default?.url,
    durationSeconds: parseDuration(contentDetails.duration),
  };
}
