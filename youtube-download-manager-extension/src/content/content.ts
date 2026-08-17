const BTN_CLASS = "ydm-marinatube-btn";
const TITLE_ROW_SELECTOR = "#title-row";
const TITLE_BLOCK_SELECTOR = "#title-row > #title";
const TITLE_TEXT_SELECTOR = "#title-row > #title h1 yt-formatted-string";

function isWatchPage(): boolean {
  return window.location.pathname === "/watch";
}

function getVideoTitle(): string {
  return document.querySelector(TITLE_TEXT_SELECTOR)?.textContent?.trim() ?? "";
}

function getVideoUrl(): string {
  return window.location.href;
}

function getThumbnailUrl(): string | null {
  return (
    document.querySelector<HTMLMetaElement>('meta[property="og:image"]')?.content ?? null
  );
}

function getDurationSeconds(): number | null {
  const duration = document.querySelector<HTMLMetaElement>('meta[itemprop="duration"]')?.content;
  if (!duration) return null;
  const match = duration.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
  if (!match) return null;
  const hours = Number(match[1] ?? 0);
  const minutes = Number(match[2] ?? 0);
  const seconds = Number(match[3] ?? 0);
  return hours * 3600 + minutes * 60 + seconds;
}

function handleClick(button: HTMLButtonElement): void {
  const originalText = button.textContent ?? "";
  button.disabled = true;

  chrome.runtime.sendMessage(
    {
      type: "DOWNLOAD_TO_MARINATUBE",
      url: getVideoUrl(),
      title: getVideoTitle(),
      thumbnailUrl: getThumbnailUrl(),
      durationSeconds: getDurationSeconds(),
    },
    (response: { ok: boolean; error?: string } | undefined) => {
      if (response?.ok) {
        button.textContent = "Добавлено в очередь";
      } else {
        button.textContent = "Ошибка добавления";
      }

      window.setTimeout(() => {
        button.textContent = originalText;
        button.disabled = false;
      }, 2000);
    },
  );
}

function createButton(): HTMLButtonElement {
  const button = document.createElement("button");

  button.type = "button";
  button.className = BTN_CLASS;
  button.textContent = "Загрузить в MarinaTube";

  button.addEventListener("click", () => handleClick(button));

  return button;
}

function clampTitleText(): void {
  const text = document.querySelector<HTMLElement>(TITLE_TEXT_SELECTOR);

  if (!text) return;

  text.style.display = "-webkit-box";
  text.style.webkitBoxOrient = "vertical";
  text.style.webkitLineClamp = "2";
  text.style.overflow = "hidden";
  text.style.overflowWrap = "anywhere";
  text.style.minWidth = "0";
}

function injectButton(): void {
  if (!isWatchPage()) return;

  // const titleRow = document.querySelector<HTMLElement>(TITLE_ROW_SELECTOR);
  // if (!titleRow) return;

  const titleBlock = document.querySelector<HTMLElement>(TITLE_BLOCK_SELECTOR);
  if (!titleBlock) return;

  if (titleBlock.querySelector(`.${BTN_CLASS}`)) return;

  clampTitleText();

  const h1 = titleBlock.querySelector<HTMLElement>("h1");
  const button = createButton();

  if (h1?.nextSibling) {
    titleBlock.insertBefore(button, h1.nextSibling);
  } else {
    titleBlock.appendChild(button);
  }

  titleBlock.style.display = "flex";
  titleBlock.style.alignItems = "center";
}

function injectStyles(): void {
  if (document.getElementById("ydm-marinatube-styles")) return;

  const style = document.createElement("style");

  style.id = "ydm-marinatube-styles";

  style.textContent = `
    .${BTN_CLASS} {
      display: inline-flex;
      align-items: center;
      flex-shrink: 0;
      margin-left: 12px;
      padding: 8px 16px;
      border: 1px solid #3ea6ff;
      border-radius: 18px;
      background: rgba(62, 166, 255, 0.15);
      color: #3ea6ff;
      font-family: Roboto, Arial, sans-serif;
      font-size: 14px;
      font-weight: 500;
      line-height: 18px;
      white-space: nowrap;
      cursor: pointer;
      transition: background 0.2s, color 0.2s;
    }

    .${BTN_CLASS}:hover {
      background: rgba(62, 166, 255, 0.25);
      color: #5db9ff;
    }

    .${BTN_CLASS}:disabled {
      cursor: default;
      opacity: 0.6;
    }
  `;

  document.head.appendChild(style);
}

function observeYouTube(): void {
  new MutationObserver(() => injectButton()).observe(document.documentElement, {
    childList: true,
    subtree: true,
  });
}

function main(): void {
  injectStyles();
  injectButton();
  observeYouTube();
}

main();
