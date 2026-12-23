# HeiGe Codex Skin Studio

<p align="center">
  <a href="./README.md">中文</a> · <strong>English</strong>
</p>

<div align="center">

**Your coding window should look the way you like.**

One image becomes one theme. After install, switching skins is a single click in the top menu, and one click restores the official UI.

[![License: MITNC-1.0](https://img.shields.io/badge/License-MITNC--1.0-red.svg)](LICENSE)
![Platform](https://img.shields.io/badge/platform-macOS%20%7C%20Windows-black)
![Codex Desktop](https://img.shields.io/badge/Codex-Desktop-10a37f)
[![Featured on Agent Skins](https://agentskins.app/badge/creator/heigeai.svg)](https://agentskins.app/creators/heigeai)

</div>

## Try it before installing

The **5.6.0 release candidate** includes an offline preview. With Node.js 22 or newer, run `npm run preview` in the source tree and open `output/preview.html`. This self-contained file uses a sample conversation and the actual theme menu. It has no connection to your desktop session. Reload to discard local changes.

Search by name or ID and filter by light, dark, or your own themes. Enter selects a single search result. Escape clears the search and filters, then closes the panel. Choose a local image, close the menu and select **原生配色** to get its color code.

For colors alone, [copy a bundled palette](docs/native-themes.md) or run `node src/cli.mjs export-native --theme genshin-night`. Save your current palette first. In Settings → Appearance, import the complete line into the matching light or dark theme if your client provides an import control. This also sets default fonts, contrast, opaque windows and code colors. To undo, reselect your old theme or import your saved palette. Wallpapers and the in-app menu require a [full installation](#quick-start).

## Native dual-product launcher for macOS
>
> Every macOS install now includes the standalone `HeiGe 皮肤启动器`. It can open or close the current Codex and WorkBuddy skins independently, repair both products in one click, and open isolated diagnostics. After a reboot, client update, or lost skin session, clicking the launcher restores the most recently used skin without rerunning terminal commands.
>
> Run `node src/cli.mjs doctor` from the source tree if a launcher stops working. A `missing-runtime` result means the launcher is still present but its installation directory is missing.

![Live screenshot: HeiGe Skin Launcher 5.5.15](docs/images/macos-launcher-5.5.15-live.webp)

*Live 5.5.15 screenshot: independent Codex and WorkBuddy controls, open and close actions, one-click repair, diagnostics, and a readable dark appearance.*

> ## 🆕 Major update: WorkBuddy (Tencent CodeBuddy Desktop) is now supported
>
> The same engine now skins WorkBuddy, a popular AI coding tool made in China. Session-only skins, instant switching, one-click restore to the native UI. See the [WorkBuddy section](#workbuddy-tencent-codebuddy-desktop).

![Live screenshot: WorkBuddy wearing the Miku 488137 theme](docs/images/workbuddy-miku-live.webp)

*Live screenshot: WorkBuddy 5.3.11 wearing the Miku 488137 theme. The same top-center menu opens the theme center.*

![Live screenshot: Miku theme with the top theme menu](docs/images/theme-switcher-live.webp)

*Live screenshot: the Miku 488137 preset. The top-center menu opens the theme center.*

![Live screenshot: theme center](docs/images/theme-center-live.webp)

*Earlier desktop theme center. Run the offline preview to try search, filters and dark mode.*

## What it is

A local skin switcher for OpenAI Codex Desktop. It injects themes at runtime through loopback Chrome DevTools Protocol (`127.0.0.1:9341`) and never modifies `app.asar`, application binaries, or signature resources. Sidebar, suggestion cards, and the composer stay fully native and interactive.

- **One-click switching**: a 🎨 menu appears at the top of Codex; every installed theme and the native UI switch instantly, with light/dark appearance synced automatically.
- **One image, one theme**: any PNG, JPG, JPEG, or WebP becomes a full skin (palette + backdrop).
- **AI-generated themes**: hand `output/heige-codex-skin-studio.skill` to Codex and say "generate a cyberpunk hero image, then turn it into a skin". No extra API key needed.
- **<!-- heige-bundled-theme-count -->13 built-in presets**: the high-detail `Miku 488137`, two lightweight themes each for Genshin Impact, Wuthering Waves, Naruto, and Love and Deepspace, two Dragon Ball themes, a public-safe `Caishen Readable` light theme, plus one easter-egg preset.
- **Optional pet**: the package ships an independent `Miku Future` animated desktop pet. Installing it is your call.
- **Native macOS launcher**: every macOS install creates or upgrades `$HOME/Applications/HeiGe 皮肤启动器.app`. Click its Miku icon after a reboot, a Codex update, or a native launch to start or safely relaunch official Codex Desktop with loopback CDP and restore the most recent non-native theme.
- **User-controlled persistence**: the top-menu switch is the only supported way to enable next-launch persistence. Turning it off keeps the current session skinned and restores the native UI on the next launch.
- **Readability by default**: at the default slider value of 50, final and in-progress assistant responses use one consistent 90% theme-aware surface with balanced inset spacing. The Theme Center switch can turn it off, and the implementation avoids live blur, shadows, observers, scroll listeners, and background requests.
- **UI transparency**: the Theme Center slider ranges from 0 to 100, with 50 preserving the original appearance; higher values reveal more background while mask opacity stays at or above 60%. Disabling readability still leaves responses fully transparent. Preferences persist locally and sync across windows. It applies to every Codex theme; the WorkBuddy skin does not show the slider.

## Quick start

macOS (requires an installed Codex Desktop):

```bash
open "<repo-path>/scripts/install.command"
```

The installer also registers the local launcher with macOS LaunchServices. To restore the skin for the current session later:

```bash
open "$HOME/Applications/HeiGe 皮肤启动器.app"
```

The launcher uses the stable installation tree, does not download code, request administrator rights, create a new login item, or change `persistenceEnabled` to `true`. Failures produce a native macOS alert and a size-limited local `launcher.log`. Its local ad hoc signature detects bundle tampering, but it is not an Apple Developer ID signature or notarization.

Windows: run `scripts\windows\install.bat`, then use `scripts/windows/apply.ps1`, the session-only compatibility entry `scripts/windows/enable-skin.bat`, `scripts/windows/pause.ps1`, `scripts/windows/resume.ps1`, `scripts/windows/restore.ps1`, and `scripts/windows/enable-loopback.bat` if a Store/MSIX session reports AppContainer loopback isolation. Microsoft Store/MSIX activation and loopback exemption are implemented but still pending live-machine validation. Windows feature status, known issues, and self-service troubleshooting (Chinese) are in [docs/windows-compat.md](docs/windows-compat.md).

Applying a skin quits Codex normally and relaunches it with a local debug port, so save your work first. A system Node runtime must be Node.js 22 or newer.

## Make your own theme

1. Select “自定义图片” to extract colors from a local image. When connected to the controller, new menu uploads are saved as durable user themes. The legacy `custom-upload` path is a local compatibility slot. Without a controller, check the save indicator before leaving the session.
2. Run `customize.command` to turn an image into a full saved theme.
3. Give the `.skill` package to Codex and let it generate the artwork and build the theme end to end.

Ready-to-copy image prompts live in the [theme prompt gallery](docs/theme-prompts.md) (Chinese). Share your results in the [showcase discussions](https://github.com/HeiGeAi/heige-codex-skin-studio/discussions).

## WorkBuddy (Tencent CodeBuddy Desktop)

The same engine reskins WorkBuddy through loopback CDP on `127.0.0.1:9342` (separate from Codex's 9341). Run `scripts/workbuddy-apply.command` (add `--restart` to relaunch into debug mode), switch themes in the injected 🎨 theme center, and run `scripts/workbuddy-restore.command` to return to the native UI. WorkBuddy support is session-only by design: its `file://` renderer would send `Origin: null` to the local control server, so persistence stays disabled instead of weakening the CSRF origin check. Requires system Node.js 22+. Verified live on macOS (WorkBuddy 5.3.11); the Windows path is implemented but pending live-machine validation.

## Honest notes

- Loopback CDP is unauthenticated; local same-user processes remain inside the threat boundary. See [SECURITY.md](SECURITY.md).
- The macOS launcher attempts one narrowly gated recovery only for a static `LOCK_CHAIN_CORRUPT` state root. It refuses recovery while related services, processes, or a foreign CDP listener are active, preserves a timestamped whole-root backup, restores only strictly validated state and user themes, and never loops indefinitely.
- macOS has dated live-machine evidence. Windows is covered by cross-PowerShell automation, while Microsoft Store/MSIX remains pending live validation.
- Future Codex Desktop changes to startup arguments, renderer structure, or selectors may require adaptation.
- Background missing or colors broken after an update? Run the [DOM compatibility canary](docs/compat-canary.md) and attach its output to your issue.
- Full manual (CLI, theme JSON schema, persistence semantics, FAQ): [docs/manual.md](docs/manual.md) (Chinese).

## License and assets

HeiGeAi’s own work is covered by [MIT + NO CLAUDE (MITNC-1.0)](LICENSE). Section 2 excludes Anthropic and the other parties defined there. Earlier MIT versions and external contributions retain the [original MIT terms and copyright notices](NOTICE.md). The license covers software code only and grants no rights to characters, trademarks, or third-party artwork. Per-file provenance lives in [ASSET_PROVENANCE.md](ASSET_PROVENANCE.md); release boundaries in [NOTICE.md](NOTICE.md).

Built by [HeiGeAi](https://github.com/HeiGeAi). More open-source projects on the org page.

---

**If you like it, star it. When your skin looks good, post a screenshot in the [showcase](https://github.com/HeiGeAi/heige-codex-skin-studio/discussions).**
