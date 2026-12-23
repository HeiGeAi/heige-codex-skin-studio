import assert from "node:assert/strict";
import test from "node:test";

import { buildSkinCss } from "../src/skin-css.mjs";

test("narrow windows center the wallpaper and reserve the polaroid for wide, tall windows", () => {
  const css = buildSkinCss({
    theme: { id: "miku-488137", previewFocus: { x: 52, y: 33 } },
    heroDataUrl: "data:image/webp;base64,AAAA",
    polaroidDataUrl: "data:image/webp;base64,BBBB",
  });
  assert.match(css, /@media \(max-width: 780px\)[^{]*\{\s*#root\s*\{[^}]*background-position: center, center, 52% 33% !important/s);
  assert.match(css, /@media \(min-width: 1360px\) and \(min-height: 640px\)\s*\{\s*body::after\s*\{/);
  assert.equal(css.match(/body::after\s*\{/g).length, 1);
  assert.match(css, /pointer-events: none/);
  const invalid = buildSkinCss({
    theme: { previewFocus: { x: "0; bad", y: 200 } }, heroDataUrl: "data:image/webp;base64,AAAA",
  });
  assert.match(invalid, /background-position: center, center, 50% 50% !important/);
  assert.doesNotMatch(invalid, /bad|body::after/);
});

test("builds one fast generic skin from a theme and image data URL", () => {
  const css = buildSkinCss({
    theme: {
      id: "miku-488137",
      colors: { accent: "#19c9e5", secondary: "#ed6ec1", surface: "#f5f6fc", text: "#122c60" },
      copy: { brand: "Miku Codex", headline: "一起创造吧" },
    },
    heroDataUrl: "data:image/webp;base64,AAAA",
  });

  assert.match(css, /HEIGE_CODEX_SKIN:miku-488137/);
  assert.match(css, /data:image\/webp;base64,AAAA/);
  assert.match(css, /\.app-shell-left-panel/);
  assert.match(css, /\.composer-surface-chrome/);
  assert.match(
    css,
    /\[data-local-conversation-final-assistant\],\s*\[data-response-annotation-conversation\]\s*\{[^}]*background:\s*transparent[^}]*box-shadow:\s*none/s,
  );
  assert.match(
    css,
    /:root\[data-heige-readability="on"\]\s+\[data-response-annotation-conversation\]\s*\{[^}]*var\(--heige-surface\) var\(--heige-readability-opacity, 90%\)/s,
  );
  assert.doesNotMatch(
    css,
    /:root\[data-heige-readability="on"\]\s+\[data-local-conversation-final-assistant\]\s*\{/,
  );
  assert.match(
    css,
    /:root\[data-heige-readability="on"\]\s+\[data-response-annotation-conversation\]\s*\{[^}]*box-sizing:\s*border-box[^}]*border-radius:\s*22px[^}]*padding:\s*14px 16px 12px/s,
  );
  assert.match(
    css,
    /:root\[data-heige-readability="on"\]\s+\[data-response-annotation-conversation\]\s*\{[^}]*box-shadow:\s*none[^}]*backdrop-filter:\s*none/s,
  );
  assert.doesNotMatch(
    css,
    /:root\[data-heige-readability="on"\]\s+\[data-response-annotation-conversation\]\s*\{[^}]*backdrop-filter:\s*blur/s,
  );
  assert.match(
    css,
    /\.composer-surface-chrome,[\s\S]*background:\s*color-mix\(in srgb, var\(--heige-surface\) var\(--heige-composer-opacity, 80%\), transparent\)/,
  );
  assert.match(
    css,
    /\.browser-main-surface,\s*\[data-app-shell-main-surface="default"\]\s*\{[^}]*var\(--heige-surface\) var\(--heige-main-opacity, 74%\)/s,
    "新版 Codex 主内容容器必须保留旧版背景透明渐变",
  );
  assert.match(
    css,
    /\.composer-surface-chrome,[\s\S]*backdrop-filter:\s*none\s*!important/,
    "气泡和输入框不得持续采样动态背景",
  );
  assert.match(
    css,
    /\.app-shell-left-panel\s*\{[^}]*backdrop-filter:\s*none\s*!important/s,
    "常驻侧栏不得持续采样动态背景",
  );
  assert.doesNotMatch(
    css,
    /backdrop-filter:\s*blur\(/,
    "聊天主界面的皮肤样式不得引入持续模糊合成",
  );
  assert.doesNotMatch(
    css,
    /background-attachment:\s*fixed|no-repeat\s+fixed/,
    "皮肤背景禁用 fixed 附着：滚动/流式 relayout 会强制整视口逐帧重绘",
  );
  assert.doesNotMatch(
    css,
    /\.composer-surface-chrome,[\s\S]*\[data-local-conversation-final-assistant\],[\s\S]*var\(--heige-surface\) 88%/,
  );
  assert.match(css, /pointer-events:\s*none/);
  assert.match(
    css,
    /\[data-app-action-sidebar-thread-active="false"\]\s+svg\[class\*="pr-status-dot-color"\]\s*\{[^}]*opacity:\s*0/s,
  );
  assert.match(
    css,
    /\[data-app-action-sidebar-thread-active="false"\]:hover\s+svg\[class\*="pr-status-dot-color"\]\s*\{[^}]*opacity:\s*1/s,
  );
  assert.doesNotMatch(
    css,
    /:has\(/,
    "皮肤样式禁用 :has()，流式输出高频 DOM 变更下反向失效扫描代价过高",
  );
  assert.match(css, /--heige-native-light-ink:\s*#172033/);
  assert.match(
    css,
    /\[data-pip-obstacle="thread-summary-panel"\]\s+button,[\s\S]*\[data-pip-obstacle="thread-summary-panel"\]\s+\.text-fade-truncate,[\s\S]*\[data-pip-obstacle="thread-summary-panel"\]\s+\.text-token-foreground\s*\{[^}]*color:\s*var\(--heige-native-light-ink\)\s*!important/s,
  );
  assert.match(
    css,
    /div\.no-drag\.pointer-events-auto\s+button\.bg-token-bg-fog\s*\{[^}]*color:\s*var\(--heige-native-light-ink\)\s*!important/s,
  );
  assert.doesNotMatch(
    css,
    /\[data-pip-obstacle="thread-summary-panel"\]\s+\*\s*\{/,
    "原生浅色面板不得用通配规则覆盖增删统计等语义颜色",
  );
  assert.match(
    css,
    /#root::before\s*\{[^}]*z-index:\s*0/s,
    "品牌文字必须处于底层装饰层，避免滚动时悬浮遮挡会话内容",
  );
  assert.match(
    css,
    /\[data-response-annotation-conversation\]\s+pre,[\s\S]*\[data-local-conversation-final-assistant\]\s+pre\s*\{[^}]*border-radius:\s*8px/s,
    "代码块必须具备明确边界容器，防止命令与正文混淆",
  );
  assert.match(
    css,
    /\[data-response-annotation-conversation\]\s+pre\s+button,[\s\S]*\[data-local-conversation-final-assistant\]\s+pre\s+button\s*\{[^}]*color:\s*var\(--heige-text\)/s,
    "代码块操作按钮必须具备足够的对比度",
  );
  assert.doesNotMatch(css, /https?:\/\//);
});

test("code actions and native controls follow the theme, including dark presets", () => {
  for (const [appearance, expected] of [["dark", "dark"], ["light", "light"], ["system", "light dark"]]) {
    const css = buildSkinCss({
      theme: { id: "demo", appearance, colors: { surface: "#171a2e", text: "#f0e6c8" } },
      heroDataUrl: "data:image/png;base64,AAAA",
    });
    assert.ok(css.includes("color-scheme: " + expected + " !important"));
    const buttons = /pre button\s*\{([^}]+)\}/.exec(css)[1];
    assert.match(buttons, /color:\s*var\(--heige-text\)/);
    assert.match(buttons, /background-color:\s*var\(--heige-surface\)/);
  }
});

test("rejects invalid colors instead of emitting arbitrary CSS", () => {
  assert.throws(
    () => buildSkinCss({ theme: { id: "bad", colors: { accent: "red;display:none" } }, heroDataUrl: "data:image/png;base64,AA" }),
    /颜色/,
  );
});

test("rejects 5 and 7 digit hex colors that CSS cannot parse", () => {
  const hero = "data:image/png;base64,iVBORw0KGgo=";
  for (const bad of ["#12345", "#1234567"]) {
    assert.throws(
      () => buildSkinCss({ theme: { id: "t", colors: { accent: bad } }, heroDataUrl: hero }),
      /无效主题颜色/,
      `${bad} 应被拒绝`,
    );
  }
  for (const good of ["#123", "#1234", "#123456", "#12345678"]) {
    assert.doesNotThrow(
      () => buildSkinCss({ theme: { id: "t", colors: { accent: good } }, heroDataUrl: hero }),
      `${good} 应通过`,
    );
  }
});


test("generic opacity fallbacks preserve every pre-slider surface percentage", () => {
  const css = buildSkinCss({ theme: { id: "baseline" }, heroDataUrl: "data:image/png;base64,AAAA" });
  const expected = {
    surface: 90, panel: 94, "root-side": 96, "root-bottom": 78,
    sidebar: 88, main: 74, readability: 90, composer: 80,
  };
  const matches = [...css.matchAll(/var\(--heige-([a-z-]+)-opacity, (\d+)%\)/g)];
  assert.deepEqual(Object.fromEntries(matches.map(([, name, value]) => [name, Number(value)])), expected);
  assert.equal(matches.length, 8);
  assert.doesNotMatch(css, /var\(--heige-surface\) \d+%/);
});
