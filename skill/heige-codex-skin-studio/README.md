# HeiGe Codex Skin Studio Skill

这个 Skill 支持 macOS 与 Windows，通过本机 CDP 注入完成 Codex Desktop 换肤，不修改 `app.asar`、应用签名或二进制文件。

## 只换 Codex 颜色

解压后到 Skill 根目录，用 Node.js 22 或更新版本运行下列命令。查看可用主题后，把示例 ID 换成你想用的主题。

```sh
node payload/src/cli.mjs list
node payload/src/cli.mjs export-native --theme genshin-night
```

复制第二条命令输出的完整一行。先保存原配色，再在设置 → 外观里选相应的浅色或深色主题并导入。代码会设置默认字体、不透明窗口、代码颜色和对比度，不含图片。导入入口以客户端版本为准。需要壁纸和菜单时再安装。

## 安装入口

- macOS：运行 `scripts/install.command`。Agent 安装时应使用 `HEIGE_SKIP_APPLY=1`。
- Windows PowerShell：运行 `scripts\install.ps1 -SkipApply`。
- Windows 图形入口：双击 `scripts\install.bat`。

安装后，macOS 使用 `$HOME/.codex/heige-codex-skin-studio`，并创建或升级 `$HOME/Applications/HeiGe 皮肤启动器.app`；Windows 使用 `$HOME\.codex\heige-codex-skin-studio`。

## 用户可控的常驻

顶部菜单「皮肤常驻」开关是唯一受支持的开启常驻入口。关闭后本次继续使用；下次启动恢复原生界面。macOS 本地应用「HeiGe 皮肤启动器」可打开或关闭 Codex 与 WorkBuddy 当前皮肤；关闭只暂停当前会话并保留最近主题和常驻选择。底部「一键修复」会对已安装产品执行干净重启并恢复最近皮肤。它不会自动打开常驻。需要下次启动继续使用时，先用「HeiGe 皮肤启动器」恢复当前会话，再在顶部菜单显式打开常驻开关。

macOS 每次安装都会生成或升级带 Miku 图标的 Schema 5 原生双产品 APP，内含 arm64 与 x86_64 universal 二进制，做本地 ad hoc 完整性签名并注册 LaunchServices。面板不提供主题选择，也不为 WorkBuddy 开常驻。打开、关闭和修复都经过固定产品路由，Codex 使用 9341，WorkBuddy 使用 9342。该签名不是 Apple Developer ID 或公证。启动器只对明确的静态 `LOCK_CHAIN_CORRUPT` 在安全门通过后整体备份旧状态根、严格恢复状态与用户主题，并只重试一次；其他锁错误保持失败关闭。

`apply` 只改变当前会话，不改变常驻选择。`enable-skin` 是 session-only `apply` 的兼容名，只恢复当前会话。`enable-persist.command` 是弃用的非零退出入口。启用与完整恢复可能让 Codex 正常重启，执行前要先告知用户。`status` 严格只读，不应启动、退出、重启或注入 Codex。

Windows 的生命周期操作必须从 `scripts\windows` 下对应的 `.ps1` 或 `.bat` 进入。不要直接运行 Node CLI 代替 Windows Store/MSIX 激活或重启流程；如果直接调用遇到需要启动或重启，CLI 会安全拒绝并提示正确入口。需要完整退出 Codex/GPT 桌面端并保持关闭时，使用 `scripts\windows\close-codex.bat`（仅在用户明确允许关闭时调用；用户说“不要关闭”时不得擅自执行）。商店版若报 AppContainer 回环隔离，仅当用户明确允许一次管理员权限时才运行 `scripts\windows\enable-loopback.bat`，然后重试 apply；不要复制 WindowsApps，也不要对商店包改 ACL。彻底移除使用 `scripts\windows\uninstall.ps1` 或 `scripts\windows\uninstall.bat`，它会清理当前用户计划任务、开始菜单、AppData 状态、残留控制器进程和稳定安装目录；安装目录被手动删除后，也可从源码目录运行该入口清理残留。

默认主题为 `miku-488137`，`list` 可查完整清单。主题中心可按名称、ID、深色、浅色或我的主题查找。连接控制器时，菜单新上传的图片在确认后写入本机用户主题库。旧版 `custom-upload` 是本地兼容槽，新上传不再以该快捷槽作为权威存储。若菜单显示“本次会话”或“未保存”，请保留原图。

从文件创建主题可用 `create`，再把返回的 `id` 传给系统对应的 `apply` 入口。随包的 Miku Future 桌面宠物可按需用 `install-pet` 单独安装。

macOS 若启动器仍在但无法使用，从解压目录运行 `node payload/src/cli.mjs doctor`。`launcher.status` 为 `missing-runtime` 表示缺少运行目录，需要从完整包重新安装。

阅读增强默认开启。Codex 主题中心有通透度滑杆，50 档保留默认外观，越高越通透。本地偏好可跨窗口同步，不影响常驻状态。

## WorkBuddy 支持

同一引擎支持腾讯 CodeBuddy 桌面端（WorkBuddy）：macOS 运行 `scripts/workbuddy-apply.command`（默认端口 9342，可带 `--restart` 或主题 id），还原用 `scripts/workbuddy-restore.command`，Node CLI 的等价开关是 `--app workbuddy`。WorkBuddy 只做一次性皮肤，不支持常驻：它的 renderer 是 `file://`，回调控制服务带 `Origin: null`，放行会削弱来源校验，因此 `set-persistence` 在该产品下会明确报错。macOS 真机验证（WorkBuddy 5.3.11）；Windows 侧只有结构，未在真机验证。

## Windows 证据边界

自动化门禁要求在 `windows-latest` 上同时通过 Windows PowerShell 5.1 与 PowerShell 7 测试，覆盖解析、Node.js 22、当前用户 Scheduled Task、入口语义、编码和中文空格路径。真实任务集成测试只使用 GUID 测试名，不触碰生产任务。

Microsoft Store 真机待验证。自动化测试不能替代真实 Store/MSIX 安装上的 AUMID 激活、回环豁免后的 CDP 连通与注入验收。已提供 `enable-loopback.bat` 一次性豁免入口，但端到端仍以真机记录为准。
