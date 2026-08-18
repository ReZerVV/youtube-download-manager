const BTN_CLASS = "ydm-marinatube-btn";
const TITLE_ROW_SELECTOR = "#title-row";
const TITLE_BLOCK_SELECTOR = "#title-row > #title";

let currentVideoUrl = "";

function isWatchPage(): boolean {
  return window.location.pathname === "/watch";
}

function getVideoIdFromUrl(url: string): string | null {
  try {
    const u = new URL(url);
    return u.searchParams.get("v");
  } catch {
    return null;
  }
}

function getVideoUrl(): string {
  return window.location.href;
}

async function handleClick(button: HTMLButtonElement): Promise<void> {
  button.disabled = true;

  const url = getVideoUrl();
  const videoId = getVideoIdFromUrl(url);

  if (!videoId) {
    button.textContent = "Ошибка";
    button.disabled = false;
    return;
  }

  chrome.runtime.sendMessage(
    {
      type: "DOWNLOAD_TO_MARINATUBE",
      url,
    },
    (response: { ok: boolean; error?: string } | undefined) => {
      if (response?.ok) {
        button.textContent = "Добавлено";
      } else {
        button.textContent = "Ошибка добавления";
        button.disabled = false;
      }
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
  const TITLE_TEXT_SELECTOR = "#title-row > #title h1 yt-formatted-string";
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
  if (!isWatchPage()) {
    removeButton();
    currentVideoUrl = "";
    return;
  }

  const videoUrl = getVideoUrl();
  const videoId = getVideoIdFromUrl(videoUrl);

  if (videoId && currentVideoUrl !== videoUrl) {
    removeButton();
    currentVideoUrl = videoUrl;
  }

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

function removeButton(): void {
  const existing = document.querySelector<HTMLElement>(`#${BTN_CLASS}, .${BTN_CLASS}`);
  if (existing) {
    existing.remove();
  }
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

  window.addEventListener("yt-navigate-finish", () => {
    currentVideoUrl = "";
    injectButton();
  });

  window.addEventListener("popstate", () => {
    currentVideoUrl = "";
    injectButton();
  });

  let lastUrl = location.href;
  setInterval(() => {
    if (location.href !== lastUrl) {
      lastUrl = location.href;
      currentVideoUrl = "";
      injectButton();
    }
  }, 500);
}

function main(): void {
  injectStyles();
  injectButton();
  observeYouTube();
}

main();
