const CONNECTOR_URL = "http://127.0.0.1:4567/videos";

type DownloadToMarinaTubeMessage = {
  type: "DOWNLOAD_TO_MARINATUBE";
  url: string;
  title: string;
  thumbnailUrl?: string | null;
  durationSeconds?: number | null;
};

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type !== "DOWNLOAD_TO_MARINATUBE") return;

  const { url, title, thumbnailUrl, durationSeconds } = message as DownloadToMarinaTubeMessage;

  void (async () => {
    const response = await fetch(CONNECTOR_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url, title, thumbnailUrl, durationSeconds }),
    });

    const body = (await response.json()) as { ok: boolean; error?: string };

    if (!response.ok || !body.ok) {
      throw new Error(body.error || `Connector responded with status ${response.status}`);
    }
  })()
    .then(() => {
      sendResponse({ ok: true });
    })
    .catch((error: unknown) => {
      console.error("[MarinaTube] failed to add video:", error);
      sendResponse({ ok: false, error: error instanceof Error ? error.message : String(error) });
    });

  return true;
});