#!/usr/bin/env node
import { randomUUID } from "node:crypto";
import { lstat, mkdir, open, rename, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { prepareSkinMenu } from "../src/injector.mjs";
import { loadTheme, nativePalette } from "../src/theme-schema.mjs";
import { listThemes } from "../src/theme-store.mjs";
import { readCurrentPackageVersion } from "../src/update-check.mjs";

const scriptPath = fileURLToPath(import.meta.url);
const root = dirname(dirname(scriptPath));
const marker = "<!doctype html><!-- HeiGe Skin Studio offline preview -->";

async function bundledThemes() {
  const items = await listThemes({ roots: [join(root, "themes")] });
  return Promise.all(items.map((item) => loadTheme(item.path)));
}

// The preview is a temporary session, even on file:// origins. No browser
// storage, broadcast channel, Electron bridge or local server is required.
function previewStorage() {
  const values = new Map();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: (key) => values.delete(key),
  };
}

function connectPreview(palette) {
  const byId = (id) => document.getElementById(id);
  const role = (name) => document.querySelector('[data-heige-role="' + name + '"]');
  const studio = window.__heigeCodexSkin;
  const cards = [...document.querySelectorAll('[data-heige-role="theme-option"]')];
  const shortcuts = cards.map((card) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = card.title;
    button.style.setProperty("--swatch", card.querySelector('[data-heige-role="theme-color-dots"] i').style.background);
    button.onclick = () => { card.click(); refresh(); };
    byId("preview-themes").appendChild(button);
    return button;
  });
  const openMenu = () => {
    studio.setHidden(false);
    if (role("theme-center-backdrop").hidden) role("menu-trigger").click();
  };
  const step = (delta) => {
    const current = cards.findIndex((card) => card.getAttribute("aria-pressed") === "true");
    cards[current < 0 ? 0 : (current + delta + cards.length) % cards.length].click();
    refresh();
  };
  const refresh = () => {
    const title = role("current-theme-hero").querySelector("strong").textContent;
    byId("theme-name").textContent = title;
    byId("palette-open").disabled = !document.documentElement.dataset.heigeCodexSkin;
    shortcuts.forEach((button, index) => {
      const selected = cards[index].getAttribute("aria-pressed");
      button.setAttribute("aria-pressed", selected);
      button.dataset.appActionSidebarThreadActive = selected;
    });
  };
  const dialog = byId("palette-dialog");
  const code = byId("palette-code");
  const selectCode = () => {
    code.focus();
    code.select();
    code.scrollTop = 0;
  };
  byId("palette-open").onclick = () => {
    const css = getComputedStyle(document.documentElement);
    const value = (name) => css.getPropertyValue("--heige-" + name).trim();
    const { variant, code: text } = palette({
      appearance: css.colorScheme,
      colors: { accent: value("accent"), surface: value("surface"), text: value("text") },
    });
    byId("palette-title").textContent = byId("theme-name").textContent;
    byId("palette-mode").textContent = variant === "dark" ? "深色" : "浅色";
    code.value = text;
    dialog.showModal();
    selectCode();
  };
  byId("palette-close").onclick = () => dialog.close();
  byId("select-code").onclick = selectCode;
  code.onclick = selectCode;
  byId("open-menu").onclick = openMenu;
  byId("prev").onclick = () => step(-1);
  byId("next").onclick = () => step(1);
  // Only observe the little preview title, never the conversation area.
  new MutationObserver(refresh).observe(role("current-theme-hero").querySelector("strong"), { childList: true });
  refresh();
  openMenu();
}

export async function renderPreview({ themes } = {}) {
  const items = themes ?? await bundledThemes();
  const currentVersion = await readCurrentPackageVersion();
  const loadedTheme = items.find((item) => item.manifest.id === "genshin-night") ?? items[0];
  if (!loadedTheme) throw new Error("没有可预览的内置主题");
  const { expression } = await prepareSkinMenu({ loadedTheme, themes: items, currentVersion, previewOnly: true });
  if (/<\/script/i.test(expression)) throw new Error("预览脚本包含无效的结束标签");
  return `${marker}
<html lang="zh-CN" data-codex-window-type="electron"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; base-uri 'none'; connect-src 'none'; img-src data: blob:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; form-action 'none'">
<title>HeiGe 换肤工作室 · 离线预览 ${currentVersion}</title>
<style>
*{box-sizing:border-box}
:root{--heige-surface:#f8fafb;--heige-text:#1d3345;--heige-accent:#078778;--heige-secondary:#958dc3;
  --edge:color-mix(in srgb,var(--heige-text) 17%,transparent);--muted:color-mix(in srgb,var(--heige-text) 78%,var(--heige-surface))}
body{margin:0;font:15px/1.55 system-ui,"PingFang SC","Microsoft YaHei",sans-serif;background:var(--heige-surface);color:var(--heige-text)}
button{font:inherit;font-weight:650;color:inherit;cursor:pointer;border:1px solid var(--edge);background:var(--heige-surface);border-radius:10px;padding:8px 14px}
button:hover{border-color:currentColor}button:disabled{opacity:.55;cursor:default}
button:focus-visible,textarea:focus-visible{outline:3px solid var(--heige-accent);outline-offset:3px}
#root{display:grid;grid-template-columns:220px minmax(0,1fr);height:100dvh}
aside.app-shell-left-panel{display:flex;min-height:0;flex-direction:column;gap:10px;padding:24px 12px 14px;border-right:1px solid var(--edge)}
aside.app-shell-left-panel b{padding:0 10px 12px;font-size:18px;letter-spacing:-.4px}
aside.app-shell-left-panel span{padding:0 10px;color:var(--muted);font-weight:650;font-size:12px}
#preview-themes{overflow-y:auto;display:grid;grid-template-columns:minmax(0,1fr);gap:3px;padding:4px}
#preview-themes button{text-align:left;background:transparent;border:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:13px;font-weight:500;padding:9px 8px}
#preview-themes button:before{content:"";display:inline-block;vertical-align:1px;width:8px;height:8px;border-radius:50%;background:var(--swatch);margin-right:10px}
#preview-themes button[aria-pressed="true"]{font-weight:750}
#preview-themes button:hover{background:var(--edge)}
aside.app-shell-left-panel small{margin-top:auto;padding:10px;color:var(--muted);line-height:1.8}
main{min-height:0;overflow:auto;display:flex;flex-direction:column;align-items:center;gap:20px;padding:92px clamp(18px,5vw,88px) 34px}
article,.composer-surface-chrome{width:min(100%,660px)}
article{margin-top:auto}
p{margin:4px 0}
[data-user-message-bubble]{width:fit-content;margin-left:auto;margin-bottom:18px;padding:10px 16px;border-radius:18px;background:#e8edef}
[data-response-annotation-conversation]{overflow-wrap:anywhere}
pre{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:12px 16px;margin:14px 0;background:#eff3f7;border-radius:8px;font:14px/1.6 ui-monospace,monospace}
pre button{font:600 12px system-ui;padding:6px 10px}
.composer-surface-chrome{border-radius:20px;border:1px solid var(--edge);padding:18px 20px}
#theme-name,#palette-title{overflow-wrap:anywhere}
.preview-tools,.dialog-tools{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin-top:15px;font-size:13px}
.swatches{display:flex;align-items:center;margin-right:auto}
.swatches i{width:26px;height:26px;background:var(--heige-accent);border:2px solid var(--heige-surface);border-radius:50%}
.swatches i+i{background:var(--heige-secondary);margin-left:-5px}.swatches i:last-child{background:var(--heige-text)}
button.primary{background:var(--heige-text);color:var(--heige-surface)}
dialog{width:min(500px,92vw);border-radius:20px;padding:24px;background:var(--heige-surface);color:var(--heige-text);border:1px solid var(--edge)}
dialog::backdrop{background:#071521a8;backdrop-filter:blur(6px)}
h2{font-size:21px;margin:0 0 10px}dialog p{line-height:1.7;font-size:14px}
dialog textarea{display:block;width:100%;height:150px;resize:vertical;margin:16px 0 12px;padding:10px;font:13px/1.55 ui-monospace,monospace;word-break:break-all;color:inherit;background:transparent;border:1px solid var(--edge);border-radius:8px}
dialog small{color:var(--muted)}.dialog-tools{justify-content:flex-end}
@media(max-width:780px){
 #root{grid-template-columns:1fr}aside.app-shell-left-panel{display:none}
 main{padding:76px 14px 20px;font-size:14px}.composer-surface-chrome{padding:14px}
 .preview-tools button{padding:7px 10px}.swatches{display:none}
}
@media(max-height:540px){
 main{gap:12px;padding-top:56px;padding-bottom:12px}
 [data-user-message-bubble]{display:none}
 pre{padding:7px 9px;margin:8px 0;font-size:12px;gap:6px}
 .preview-tools{margin-top:8px}
 dialog{padding:15px}
 dialog h2{font-size:18px;margin-bottom:5px}
 dialog textarea{height:22dvh;margin:10px 0}
 .dialog-tools{margin-top:10px}
}
</style></head>
<body>
<div id="root">
  <aside class="app-shell-left-panel">
    <b>HeiGe Studio</b>
    <span>内置主题 · ${items.length}</span>
    <nav id="preview-themes" aria-label="快速试色"></nav>
    <small>离线演示 · v${currentVersion}<br>刷新后还原，不改客户端</small>
  </aside>
  <main data-app-shell-main-surface="default">
    <article>
      <div data-user-message-bubble>怎么试试自己的壁纸？</div>
      <div data-local-conversation-final-assistant><div data-response-annotation-conversation>
        <p>打开顶部的主题中心，点“自定义图片”。选张图，背景和配色就会一起变。</p>
        <pre><code>const mode = "preview"</code><button id="open-menu" type="button">选主题</button></pre>
        <p>只想换颜色，点下方的“原生配色”。本页的图片和选择刷新后清空。</p>
      </div></div>
    </article>
    <section class="composer-surface-chrome" aria-label="预览选项">
      <strong id="theme-name" aria-live="polite"></strong>
      <div class="preview-tools">
        <span class="swatches" aria-hidden="true"><i></i><i></i><i></i></span>
        <button type="button" id="prev">上一套</button>
        <button type="button" id="next">下一套</button>
        <button type="button" id="palette-open" class="primary">原生配色</button>
      </div>
    </section>
  </main>
</div>
<dialog id="palette-dialog" aria-labelledby="palette-title">
  <h2 id="palette-title"></h2>
  <p>复制完整的一行。在桌面端的设置 → 外观中先保存原有配色，再进入<strong id="palette-mode"></strong>主题，点导入并粘贴。</p>
  <textarea id="palette-code" readonly spellcheck="false" aria-label="原生配色代码"></textarea>
  <small>配色使用默认字体、不透明窗口和 Codex 代码主题。图片不会包含在内。导入入口以客户端版本为准。</small>
  <div class="dialog-tools">
    <button type="button" id="palette-close">关闭</button>
    <button type="button" id="select-code" class="primary">全选配色代码</button>
  </div>
</dialog>
<script>
(() => {
  const localStorage = (${previewStorage})();
  const sessionStorage = (${previewStorage})();
  const BroadcastChannel = undefined;
  const globalThis = { crypto: window.crypto, matchMedia: window.matchMedia?.bind(window) };
  ${expression};
  (${connectPreview})(${nativePalette});
})();
</script>
</body></html>
`;
}

export async function writePreview(directory, html) {
  await mkdir(directory, { recursive: true });
  if (!(await lstat(directory)).isDirectory()) throw new Error("预览输出目录必须是普通目录");
  const target = join(directory, "preview.html");
  const existing = await lstat(target).catch((error) => {
    if (error.code !== "ENOENT") throw error;
    return null;
  });
  if (existing) {
    if (!existing.isFile()) throw new Error("预览目标必须是普通文件");
    const file = await open(target, "r");
    try {
      const header = Buffer.alloc(Buffer.byteLength(marker));
      await file.read(header, 0, header.length, 0);
      if (header.toString() !== marker) throw new Error("已有同名文件，拒绝覆盖非预览内容");
    } finally {
      await file.close();
    }
  }
  const temporary = join(directory, randomUUID() + ".tmp");
  try {
    await writeFile(temporary, html, { flag: "wx" });
    await rename(temporary, target);
  } finally {
    await rm(temporary, { force: true });
  }
  return target;
}

if (process.argv[1] && resolve(process.argv[1]) === scriptPath) {
  const file = await writePreview(join(root, "output"), await renderPreview());
  console.log("离线预览已生成，双击打开 " + file);
}
