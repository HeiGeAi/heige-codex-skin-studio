export const THEME_CENTER_STYLE = String.raw`
#heige-codex-skin-menu {
  position: fixed;
  inset: 0;
  z-index: 2147483000;
  pointer-events: none;
  color: #17344f;
  font: 500 13px/1.4 Inter, -apple-system, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
  user-select: none;
}
#heige-codex-skin-menu, #heige-codex-skin-menu * { box-sizing: border-box; }
#heige-codex-skin-menu [hidden] { display: none !important; }
#heige-codex-skin-menu :where(button, input) { font-family: inherit; }
#heige-codex-skin-menu :is(button,input):focus-visible {
  outline: 2px solid var(--gallery-accent, #087d8a);
  outline-offset: 2px;
}
[data-heige-role="menu-trigger"] {
  pointer-events: auto;
  position: fixed;
  top: 9px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 30px;
  height: 30px;
  padding: 0 10px 0 5px;
  border: 1px solid color-mix(in srgb, var(--heige-accent, #19c9e5) 25%, transparent);
  border-radius: 999px;
  background: rgba(255,255,255,.78);
  box-shadow: 0 6px 22px rgba(26,111,126,.16);
  backdrop-filter: blur(18px) saturate(1.06);
  color: #17344f;
  cursor: pointer;
  -webkit-app-region: no-drag;
}
[data-heige-role="menu-trigger"]:hover {
  border-color: color-mix(in srgb, var(--heige-accent, #19c9e5) 52%, transparent);
  box-shadow: 0 8px 26px rgba(26,111,126,.21);
}
[data-heige-role="menu-trigger"][data-hidden="true"] {
  display: block;
  border: 0;
}
[data-heige-role="menu-trigger-preview"] {
  width: 19px;
  height: 19px;
  flex: none;
  border-radius: 50%;
  background-position: center;
  background-size: cover;
  box-shadow: 0 0 0 2px rgba(255,255,255,.82);
}
[data-heige-role="theme-center-backdrop"] {
  pointer-events: auto;
  position: fixed;
  inset: 0;
  display: grid;
  grid-template: minmax(0,1fr) / minmax(0,1fr);
  place-items: center;
  padding: 48px 16px 16px;
  background: rgba(17,35,47,.22);
  backdrop-filter: blur(7px) saturate(.94);
  -webkit-app-region: no-drag;
}
[data-heige-role="theme-center"] {
  --gallery-panel: #f5f9fb;
  --gallery-card: #fff;
  --gallery-ink: #17344f;
  --gallery-muted: #54697b;
  --gallery-line: #d7e2ea;
  --gallery-accent: #087681;
  --gallery-on-accent: white;
  --gallery-soft: #e6f3f4;
  --gallery-warning: #854d0e;
  --gallery-error: #993629;
  color-scheme: light;
  color: var(--gallery-ink);
  width: min(70vw,1100px);
  min-width: min(760px,calc(100vw - 32px));
  height: min(916px,calc(100vh - 72px));
  display: grid;
  grid-template: 60px minmax(0,1fr) auto / minmax(0,1fr);
  overflow: hidden;
  border: 1px solid var(--gallery-line);
  border-radius: 20px;
  background: var(--gallery-panel);
  box-shadow: 0 28px 80px rgba(10,21,32,.3);
}
[data-heige-role="theme-center"][data-appearance="dark"] {
  --gallery-panel: #0f1319;
  --gallery-card: #191f28;
  --gallery-ink: #e9edf3;
  --gallery-muted: #a2afbf;
  --gallery-line: #303946;
  --gallery-accent: #2dd4bf;
  --gallery-on-accent: #031815;
  --gallery-soft: #153236;
  --gallery-warning: #f6b969;
  --gallery-error: #ffac9f;
  color-scheme: dark;
}
[data-heige-role="theme-center-header"],
[data-heige-role="theme-center-footer"] {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 0 24px;
}
[data-heige-role="theme-center-header"] {
  border-bottom: 1px solid var(--gallery-line);
}
[data-heige-role="theme-center-header"] h2 {
  font-family: Geist, Inter, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif;
  white-space: nowrap;
}
[data-appearance="dark"] [data-heige-role="theme-center-header"] {
  background: radial-gradient(ellipse 42% 180% at 22% -65%, #2dd4bf28, transparent),
    repeating-linear-gradient(90deg, #ffffff03 0 1px, transparent 1px 24px),
    repeating-linear-gradient(0deg, #ffffff03 0 1px, transparent 1px 24px);
}
[data-heige-role="theme-center-footer"] {
  position: relative;
  flex-wrap: wrap;
  gap: 10px 16px;
  padding-top: 10px;
  padding-bottom: 10px;
  border-top: 1px solid var(--gallery-line);
}
[data-heige-role="transparency-section"] {
  display: grid;
  grid-template-columns: auto minmax(0,1fr) 76px;
  align-items: center;
  gap: 4px 12px;
  flex: 1 0 100%;
  min-width: 0;
  color: var(--gallery-ink);
  font-weight: 750;
}
[data-heige-role="transparency-slider"] {
  width: 100%;
  min-width: 0;
  margin: 0;
  accent-color: var(--gallery-accent);
  cursor: pointer;
  -webkit-app-region: no-drag;
}
[data-heige-role="transparency-slider"]:focus-visible {
  outline: 2px solid #087d8a;
  outline-offset: 3px;
  border-radius: 4px;
}
[data-heige-role="transparency-value"] { text-align: right; font-size: 11px; }
[data-heige-role="transparency-help"] {
  grid-column: 1 / -1;
  font-size: 11px;
  font-weight: 400;
  color: var(--gallery-muted);
}
[data-heige-role="readability-section"] {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex: 0 1 260px;
  min-width: 190px;
  gap: 14px;
}
[data-heige-role="readability-section"]:has(+ [data-heige-role="persistence-section"]) {
  padding-right: 16px;
  border-right: 1px solid var(--gallery-line);
}
[data-heige-role="theme-center-scroll"] {
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 16px 24px 24px;
  scroll-padding-top: 72px;
}
[data-heige-role="current-theme-hero"] {
  min-height: 116px;
  display: flex;
  gap: 14px;
  align-items: end;
  justify-content: space-between;
  padding: 18px;
  border-radius: 14px;
  background-position: center;
  background-size: cover;
  background-color: #16263b;
  color: #fff;
  overflow-wrap: anywhere;
}
[data-heige-role="current-theme-hero"] > div {
  min-width: 0;
  max-width: 100%;
}
[data-heige-role="current-theme-hero"] strong {
  display: block;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
[data-heige-role="update-bar"] {
  min-height: 42px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin: 10px 0 0;
  padding: 7px 8px 7px 13px;
  border-top: 1px solid var(--gallery-line);
}
[data-heige-role="update-version"] {
  min-width: 0;
  color: var(--gallery-muted);
  font-size: 11px;
  font-weight: 700;
}
[data-heige-role="update-check"] {
  flex: none;
  min-height: 28px;
  padding: 4px 10px;
  border: 1px solid var(--gallery-line);
  border-radius: 9px;
  background: var(--gallery-card);
  color: var(--gallery-accent);
  cursor: pointer;
  font-size: 12px;
  font-weight: 750;
}
[data-heige-role="update-check"]:hover:not(:disabled) {
  border-color: var(--gallery-accent);
  background: var(--gallery-soft);
}
[data-heige-role="update-check"]:disabled {
  cursor: default;
  opacity: .62;
}
[data-heige-role="quick-actions"] {
  display: grid;
  grid-template-columns: auto auto;
  gap: 8px;
  flex: none;
  white-space: nowrap;
}
[data-heige-role="appearance-help"] {
  margin: 0 12px;
  color: var(--gallery-muted);
  font-size: 11px;
  line-height: 1.55;
}
[data-heige-role="theme-toolbar"] {
  position: sticky;
  top: -16px;
  z-index: 3;
  display: grid;
  grid-template-columns: minmax(0,1fr) auto 54px;
  align-items: center;
  gap: 12px;
  padding: 14px 0;
  background: var(--gallery-panel);
}
[data-heige-role="theme-search"] {
  min-width: 0;
  width: 100%;
  height: 36px;
  padding: 0 12px;
  font-size: 13px;
  color: var(--gallery-ink);
  border: 1px solid var(--gallery-line);
  border-radius: 10px;
  background: var(--gallery-card);
  user-select: text;
  -webkit-app-region: no-drag;
}
[data-heige-role="theme-search"]::placeholder { color: var(--gallery-muted); }
[data-heige-role="theme-filters"] {
  display: flex;
  gap: 2px;
  padding: 3px;
  border: 1px solid var(--gallery-line);
  border-radius: 10px;
  background: var(--gallery-card);
}
[data-heige-role="theme-filter"], [data-heige-role="theme-reset"] {
  flex: auto;
  border: 0;
  border-radius: 7px;
  min-height: 28px;
  padding: 4px 12px;
  color: var(--gallery-muted);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  background: transparent;
}
[data-heige-role="theme-filter"]:hover { color: var(--gallery-ink); }
[data-heige-role="theme-filter"][aria-pressed="true"],
[data-heige-role="theme-reset"] {
  background: var(--gallery-soft);
  color: var(--gallery-accent);
}
[data-heige-role="theme-count"] {
  font-variant-numeric: tabular-nums;
  text-align: right;
  color: var(--gallery-muted);
  font-size: 12px;
}
[data-heige-role="theme-empty"] {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 32px 0;
  color: var(--gallery-muted);
}
[data-heige-role="theme-reset"] { flex: none; }
[data-heige-role="theme-grid"] {
  display: grid;
  grid-template-columns:repeat(3,minmax(0,1fr));
  gap: 10px;
}
[data-heige-role="theme-option"],
[data-heige-role="native-option"],
[data-heige-role="upload-trigger"] {
  min-width: 0;
  border: 1px solid var(--gallery-line);
  border-radius: 12px;
  background: var(--gallery-card);
  color: var(--gallery-ink);
  font: inherit;
  cursor: pointer;
}
[data-heige-role="native-option"],
[data-heige-role="upload-trigger"] {
  justify-content: center;
  padding: 8px 13px !important;
  min-height: 36px !important;
  background: rgba(10,19,31,.83);
  color: #fff !important;
  border: 1px solid #ffffff50 !important;
  border-radius: 10px;
  font-size: 12px;
}
[data-heige-role="quick-actions"] button span:first-child { display: none; }
[data-heige-role="native-option"]:hover,
[data-heige-role="upload-trigger"]:hover { background: #111d2e; }
[data-heige-role="theme-option"]:hover {
  border-color: color-mix(in srgb, var(--gallery-accent) 65%, var(--gallery-line));
}
[data-heige-role="theme-option"] {
  position: relative;
  display: grid;
  grid-template-columns: 39% minmax(0,1fr);
  gap: 10px;
  padding: 7px;
  text-align: left;
}
[data-heige-role="theme-option"][aria-pressed="true"] {
  border-color: var(--gallery-accent);
  background: var(--gallery-soft);
  box-shadow: 0 0 0 1px var(--gallery-accent);
}
[data-heige-role="theme-option"]:disabled,
[data-heige-role="native-option"]:disabled {
  opacity: .58;
  cursor: wait;
  filter: grayscale(.12);
}
[data-heige-role="theme-preview"] {
  width: 100%;
  height: 62px;
  border-radius: 8px;
  background-position: center;
  background-repeat: no-repeat;
  background-size: cover;
  box-shadow: inset 0 0 0 1px rgba(255,255,255,.24);
}
[data-heige-role="theme-check"] {
  position: absolute;
  top: 10px;
  left: 10px;
  display: grid;
  place-items: center;
  width: 19px;
  height: 19px;
  border-radius: 50%;
  background: var(--gallery-accent);
  color: var(--gallery-on-accent);
  font-size: 11px;
  box-shadow: 0 0 0 1px var(--gallery-card);
}
[data-heige-role="custom-theme-grid"] {
  display: grid;
  grid-template-columns: repeat(auto-fit,minmax(min(280px,100%),1fr));
  column-gap: 14px;
}
[data-heige-role="custom-theme-grid"] [data-heige-role="theme-option"] {
  max-width: 350px;
}
[data-heige-role="user-theme-delete"], [data-heige-role="custom-delete"] {
  color: var(--gallery-error) !important;
  border: 1px solid var(--gallery-line) !important;
}
[data-heige-role="persistence-section"] {
  display: flex;
  align-items: center;
  flex: 1;
  min-width: 0;
}
[data-heige-role="persistence-helper"] {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
[data-heige-role="persistence-confirmation"],
[data-heige-role="persistence-alert"] {
  position: absolute;
  right: 16px;
  bottom: calc(100% + 8px);
  z-index: 2;
  width: min(360px,calc(100% - 32px));
  box-shadow: 0 16px 42px rgba(27,76,97,.22);
}
[data-heige-role="persistence-alert"] { pointer-events: none; }
:is([data-heige-role="persistence-alert"], [data-heige-role="upload-alert"]) {
  background: var(--gallery-card);
  color: var(--gallery-error);
  border: 1px solid var(--gallery-line);
}
:is([data-heige-role="persistence-alert"], [data-heige-role="upload-alert"])[data-kind="success"] {
  color: var(--gallery-accent);
}
[data-heige-role="upload-alert"][data-kind="warning"] { color: var(--gallery-warning); }
[data-heige-role="hide-trigger"] {
  flex: none;
  width: auto !important;
  min-height: 34px !important;
  padding: 6px 10px !important;
  border: 1px solid var(--gallery-line) !important;
  border-radius: 10px;
  background: var(--gallery-card);
}
[data-heige-role="hide-trigger"] span:first-child {
  display: none;
}
[data-heige-role="save-state"] {
  border-radius: 999px;
  padding: 6px 9px;
  font-size: 11px;
  font-weight: 750;
}
[data-heige-role="save-state"][data-state="saved"] {
  background: var(--gallery-soft);
  color: var(--gallery-accent);
}
[data-heige-role="save-state"][data-state="saving"] {
  background: rgba(224,170,62,.12);
  color: var(--gallery-warning);
}
[data-heige-role="save-state"][data-state="local"] {
  background: var(--gallery-card);
  color: var(--gallery-muted);
}
[data-heige-role="save-state"][data-state="error"] {
  background: rgba(187,72,50,.1);
  color: var(--gallery-error);
}
@media (max-width:979px) {
  [data-heige-role="theme-center"] { width: calc(100vw - 32px); min-width: 0; }
  [data-heige-role="theme-grid"] { grid-template-columns: repeat(2,minmax(0,1fr)); }
}
@media (max-width:679px) {
  [data-heige-role="theme-center-backdrop"] { padding: 42px 8px 8px; }
  [data-heige-role="theme-center"] { width: 100%; min-width: 0; height: 100%; border-radius: 18px; }
  [data-heige-role="theme-grid"] { grid-template-columns: 1fr; }
  [data-heige-role="current-theme-hero"] { flex-direction: column; align-items: start; padding: 14px; }
  [data-heige-role="theme-center-header"] { gap: 6px; }
  [data-heige-role="theme-center-header"] h2 { font-size: 16px !important; }
  [data-heige-role="save-state"] { max-width: 31vw; line-height: 1.2; }
  [data-heige-role="theme-toolbar"] { top: -14px; grid-template-columns: minmax(0,1fr) auto; gap: 8px; }
  [data-heige-role="theme-search"] { grid-column: 1 / -1; }
  [data-heige-role="theme-filter"] { padding: 4px 6px; }
  [data-heige-role="theme-center-header"],
  [data-heige-role="theme-center-footer"] { padding-right: 14px; padding-left: 14px; }
  [data-heige-role="theme-center-footer"] [data-heige-role="readability-section"] { flex: 1 0 100%; min-width: 0; padding-right: 0; border-right: 0; }
  [data-heige-role="persistence-section"] { flex: 1 1 180px; }
  [data-heige-role="theme-center-scroll"] { padding: 14px; scroll-padding-top: 112px; }
  [data-heige-role="hide-trigger"] span:last-child { font-size: 0; }
  [data-heige-role="hide-trigger"] span:last-child::after { content: "隐藏入口"; font-size: 11px; }
}
@media (max-height:560px) {
  [data-heige-role="theme-center"] {
    grid-template-rows: repeat(3,max-content);
    overflow-y: auto;
    overscroll-behavior: contain;
  }
  [data-heige-role="theme-center-header"] { min-height: 56px; }
  [data-heige-role="theme-center-scroll"] { overflow: visible; }
  [data-heige-role="theme-toolbar"] { position: static; }
}
`;
