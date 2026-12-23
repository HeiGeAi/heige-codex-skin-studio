import { HEX_COLOR } from "./constants.mjs";

// 50 档是旧版视觉基准；数值越大，遮罩越通透。百分比下限保护文字阅读。
export const TRANSPARENCY = {
  defaultValue: 50,
  minOpacity: 60,
  factor: 0.4,
  surfaces: {
    surface: 90,
    panel: 94,
    "root-side": 96,
    "root-bottom": 78,
    sidebar: 88,
    main: 74,
    readability: 90,
    composer: 80,
  },
};

const DEFAULT_COLORS = {
  accent: "#24c9d7",
  secondary: "#ef8fd3",
  surface: "#f7fbff",
  text: "#17344f",
};

function color(value, fallback) {
  const result = value ?? fallback;
  if (!HEX_COLOR.test(result)) throw new Error(`无效主题颜色：${result}`);
  return result;
}

function copy(value, fallback = "") {
  return JSON.stringify(typeof value === "string" ? value : fallback);
}

const DATA_URL = /^data:image\/(?:png|jpeg|webp);base64,[a-z0-9+/=]+$/i;

export function buildSkinCss({ theme, heroDataUrl, logoDataUrl = null, polaroidDataUrl = null }) {
  if (!DATA_URL.test(heroDataUrl)) {
    throw new Error("hero 必须是本地 PNG、JPEG 或 WebP 数据");
  }
  if (logoDataUrl !== null && !DATA_URL.test(logoDataUrl)) {
    throw new Error("logo 必须是本地 PNG、JPEG 或 WebP 数据");
  }
  if (polaroidDataUrl !== null && !DATA_URL.test(polaroidDataUrl)) {
    throw new Error("polaroid 必须是本地 PNG、JPEG 或 WebP 数据");
  }
  const colors = {
    accent: color(theme.colors?.accent, DEFAULT_COLORS.accent),
    secondary: color(theme.colors?.secondary, DEFAULT_COLORS.secondary),
    surface: color(theme.colors?.surface, DEFAULT_COLORS.surface),
    text: color(theme.colors?.text, DEFAULT_COLORS.text),
  };
  const id = String(theme.id ?? "custom").replace(/[^a-z0-9_-]/gi, "");
  const scheme = theme.appearance === "dark" ? "dark"
    : theme.appearance === "light" ? "light" : "light dark";
  const focus = (value) => Number.isInteger(value) && value >= 0 && value <= 100 ? value : 50;

  return `/* HEIGE_CODEX_SKIN:${id} */
:root[data-codex-window-type="electron"] {
  color-scheme: ${scheme} !important;
  --heige-accent: ${colors.accent};
  --heige-secondary: ${colors.secondary};
  --heige-surface: ${colors.surface};
  --heige-text: ${colors.text};
  --heige-native-light-ink: #172033;
  --color-background-surface: color-mix(in srgb, var(--heige-surface) var(--heige-surface-opacity, 90%), transparent) !important;
  --color-background-panel: color-mix(in srgb, var(--heige-surface) var(--heige-panel-opacity, 94%), transparent) !important;
  --color-background-button-primary: var(--heige-accent) !important;
  --color-text-foreground: var(--heige-text) !important;
  --color-border: color-mix(in srgb, var(--heige-accent) 45%, transparent) !important;
}

#root {
  color: var(--heige-text) !important;
  background:
    linear-gradient(90deg, color-mix(in srgb, var(--heige-surface) var(--heige-root-side-opacity, 96%), transparent) 0 22%, transparent 46%),
    linear-gradient(180deg, transparent 0 45%, color-mix(in srgb, var(--heige-surface) var(--heige-root-bottom-opacity, 78%), transparent) 78% 100%),
    /* 不用 fixed 背景附着：流式输出/滚动时会强制整视口逐帧重绘 */
    url(${JSON.stringify(heroDataUrl)}) right center / cover no-repeat !important;
}

@media (max-width: 780px) {
  #root {
    background-position: center, center, ${focus(theme.previewFocus?.x)}% ${focus(theme.previewFocus?.y)}% !important;
  }
  #root::before, #root::after { display: none; }
}

#root::before {
  position: fixed;
  z-index: 0;
  top: 76px;
  left: max(380px, 24vw);
  content: ${copy(theme.copy?.brand)};
  color: var(--heige-accent);
  font: 800 clamp(16px, 2vw, 30px)/1.2 ui-rounded, system-ui;
  text-shadow: 0 2px 10px white;
  pointer-events: none;
}

#root::after {
  position: fixed;
  z-index: 0;
  top: 120px;
  left: max(380px, 24vw);
  max-width: 42vw;
  content: ${copy(theme.copy?.headline)};
  color: var(--heige-text);
  font: 750 clamp(18px, 2.7vw, 42px)/1.15 ui-rounded, system-ui;
  text-shadow: 0 2px 12px white;
  pointer-events: none;
}

.app-shell-left-panel {
  position: relative;
  z-index: 2;
  background: color-mix(in srgb, var(--heige-surface) var(--heige-sidebar-opacity, 88%), transparent) !important;
  border-right: 1px solid color-mix(in srgb, var(--heige-accent) 45%, transparent) !important;
  /* 常驻侧栏覆盖动态背景，禁用背景采样以避免滚动和流式输出逐帧重合成。 */
  backdrop-filter: none !important;
}

.main-surface,
.browser-main-surface,
[data-app-shell-main-surface="default"] {
  position: relative;
  z-index: 1;
  background: linear-gradient(180deg, transparent 0 40%, color-mix(in srgb, var(--heige-surface) var(--heige-main-opacity, 74%), transparent) 100%) !important;
}

[data-local-conversation-final-assistant],
[data-response-annotation-conversation] {
  background: transparent !important;
  border-color: transparent !important;
  box-shadow: none !important;
  backdrop-filter: none !important;
}

:root[data-heige-readability="on"] [data-response-annotation-conversation] {
  box-sizing: border-box;
  color: var(--heige-text) !important;
  background: color-mix(in srgb, var(--heige-surface) var(--heige-readability-opacity, 90%), transparent) !important;
  border: 1px solid color-mix(in srgb, var(--heige-accent) 18%, transparent) !important;
  border-radius: 22px;
  padding: 14px 16px 12px;
  box-shadow: none !important;
  backdrop-filter: none !important;
}

/* 保护代码块结构边界与操作按钮清晰度，防止命令与正文混成一大块 */
[data-response-annotation-conversation] pre,
[data-local-conversation-final-assistant] pre {
  box-sizing: border-box;
  background-color: color-mix(in srgb, var(--heige-surface), var(--heige-text) 5%) !important;
  border: 1px solid color-mix(in srgb, var(--heige-accent) 20%, transparent) !important;
  border-radius: 8px;
}

[data-response-annotation-conversation] pre button,
[data-local-conversation-final-assistant] pre button {
  color: var(--heige-text) !important;
  background-color: var(--heige-surface) !important;
}

.composer-surface-chrome,
[data-user-message-bubble],
[data-codex-approval-surface] {
  color: var(--heige-text) !important;
  border: 1px solid color-mix(in srgb, var(--heige-accent) 24%, transparent) !important;
  /* 半透明色保留层次，禁用 blur：气泡移动和流式输出时不能持续采样背景。 */
  background: color-mix(in srgb, var(--heige-surface) var(--heige-composer-opacity, 80%), transparent) !important;
  box-shadow: 0 8px 24px color-mix(in srgb, var(--heige-accent) 12%, transparent) !important;
  backdrop-filter: none !important;
}

[data-app-action-sidebar-thread-active="true"] {
  background: linear-gradient(90deg, color-mix(in srgb, var(--heige-accent) 22%, transparent), color-mix(in srgb, var(--heige-secondary) 16%, transparent)) !important;
}

/* 非当前任务不常驻展示共享工作区的 PR 状态，悬停时仍可检查。
 * 直接命中 svg 而不做父级反向匹配：流式输出高频改 DOM 时反向失效扫描代价最高。 */
[data-app-action-sidebar-thread-active="false"] svg[class*="pr-status-dot-color"] {
  opacity: 0 !important;
}

[data-app-action-sidebar-thread-active="false"]:hover svg[class*="pr-status-dot-color"] {
  opacity: 1 !important;
}

/*
 * Codex 的原生信息看板与顶部雾面按钮保持浅色背景。
 * 深色主题不能让这些局部表面继续继承浅色主题正文，否则会失去对比度。
 */
[data-pip-obstacle="thread-summary-panel"] button,
[data-pip-obstacle="thread-summary-panel"] .text-fade-truncate,
[data-pip-obstacle="thread-summary-panel"] .text-token-foreground {
  color: var(--heige-native-light-ink) !important;
}

div.no-drag.pointer-events-auto button.bg-token-bg-fog {
  color: var(--heige-native-light-ink) !important;
}
${logoDataUrl === null ? "" : `
/* 侧栏工作区标题换品牌 Logo，按钮仍可点开模式切换 */
.app-shell-left-panel button[aria-haspopup="menu"][aria-label*="ChatGPT"] {
  background: url(${JSON.stringify(logoDataUrl)}) left center / contain no-repeat !important;
  width: 214px;
  height: 78px !important;
  margin: 4px 0 0;
}
.app-shell-left-panel button[aria-haspopup="menu"][aria-label*="ChatGPT"] > span,
.app-shell-left-panel button[aria-haspopup="menu"][aria-label*="ChatGPT"] > svg {
  visibility: hidden;
}
`}${polaroidDataUrl === null ? "" : `
/* 只在右侧留白充足时展示挂件，避免遮住输入框和代码按钮。 */
@media (min-width: 1360px) and (min-height: 640px) {
  body::after {
    content: "";
    position: fixed;
    right: 20px;
    bottom: 24px;
    width: min(200px, calc(50vw - 550px));
    aspect-ratio: 2 / 3;
    background: url(${JSON.stringify(polaroidDataUrl)}) center / contain no-repeat;
    pointer-events: none;
    z-index: 15;
    filter: drop-shadow(0 12px 26px color-mix(in srgb, var(--heige-text) 24%, transparent));
  }
}
`}`;
}
