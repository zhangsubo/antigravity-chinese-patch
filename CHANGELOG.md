# 更新日志

## [3.0.14] - 2026-12-23

- 新增 Antigravity Desktop **2.43.0**（Build `2.43.0-5263520628080640`）macOS、Linux、Windows 三平台精确指纹（跨平台 `resources/app.asar` `8,688,903` 字节，SHA-256 `817d08c3ddaf271b6f024dab73c15f6f2b05b65a6e88f840603c5c2a3b3b850f`）：
  - 核验 `dist/preload.js`、`dist/main.js`、`dist/tray.js`、`dist/cablev2.js`、`dist/computer/desktopTrayController.js`、`dist/menu.js`、`dist/updater.js` 共 31 条规则（12 核心 + 19 可选）全部精确唯一命中，零跳过；内置 `swarm_board.html`（`17,577` 字节）与 `2.39.0`–`2.42.0` 逐字节一致。
- 全面适配 Desktop `2.43.0` 新增 Web 界面与防误译边界保护（主界面精确词条由 3,361 条增至 **3,559 条**，动态规则由 235 条增至 **272 条**；Swarm 面板保持 **156 条**精确词条 + **11 条**规则）：
  - **设置中心与外观切换**：适配设置中心新增的 `Usage`（用量）、`Devices`（设备）、`Memory`（记忆）、`Response Language`（回复语言）与 `Notification badge`（通知角标）等设置项，并补齐浅色/深色主题切换词条（`Switch to Light Mode` / `Switch to Dark Mode`），使全量漂移扫描保持零误报；
  - **节日点缀、语音控件与对话目录导航器**：适配 `holiday-hat-*` 节日重置提示卡片、`voice-speed-*` / `voice-live-pill` / `voice-mute-button` 语音倍速与静音控件，以及 `conversation-navigator-*` 对话导航器（严格保护 `.line-clamp-3` 轮次内容预览与章节标题原文）；
  - **声明式权限弹窗、内置浏览器提示与市场管理**：适配 `declared-permissions-dialog` / `declared-permissions-modal` 声明式权限弹窗（严格保护用户选择的目录路径 `declared-permissions-arg-folder` 与输入框）、`webview-device-chooser-bubble` / `webview-prompt-card` 内置 WebView 设备选择与弹窗提示卡（跳过 `webview-prompt-input` 属性翻译）、`add-marketplace-*` / `marketplace-switcher*` 插件市场管理与切换浮层（保护 `add-marketplace-preview` 预览区），以及媒体音视频播放器控件与云端对话删除/归档提示；
  - 补充 `2.43.0` JSDOM 自动化回归测试（JS 测试 **55 / 55** 通过、Rust 测试 **34 / 34** 通过，`drift-detector` 全量扫描 `app.asar` / `/i18n/en.json` / `/main.js` 零误报）。
- Linux x64（Instabox `box-57bcb3`，Debian GNU/Linux 13 x86_64 · XFCE · `DISPLAY=:1`）与 macOS arm64（隔离 APFS CoW 克隆副本，未改动或中断运行中的 `/Applications/Antigravity.app`）均已完成 `2.43.0` 静态补丁全生命周期（`doctor` / 权限与签名确认护栏拦截 / `install` / UI 中英文双向切换 / 运行期 `restore` 拦截 / 重启保持中文 / `restore` 逐字节无损还原及 macOS `codesign` 与 `spctl` Google LLC 公证恢复）与 `agy-zh run` 动态守护模式（`run` / 幂等 `already_running` / `doctor` / 中英文双向实时切换 / `stop` / 客户端退出后自动退出）实测，Linux 与 macOS 静态补丁产物 `app.asar` SHA-256 逐字节一致（`8676b66ef393d018275d609cac21e035f656a03b4714e9ddf7d04a6a0b998a94`）。
- `2.43.0` 已启用 `native_ui_tested_platforms: ["darwin", "linux"]`（`native_ui_tested: false`）；Windows 已核验官方包指纹与离线 `doctor`，真机桌面实测待手工验收。
- 本次发版同时汇总包含此前未单独发布 GitHub Release 的 `3.0.12` / `3.0.13` 更新（涵盖 Antigravity Desktop **2.41.0 / 2.41.1 / 2.41.2 / 2.42.0** 精确指纹、Linux `2.42.0+` 主程序更名 `antigravity-app` 兼容、Chrome `i18n` 漂移检测与对应界面汉化，详见 `CHANGELOG.md` 中 `[3.0.13]` 与 `[3.0.12]` 记录）。

## [3.0.13] - 2026-12-19

- 收录 Antigravity Desktop **2.41.1**（Build `2.41.1-6030960702128128`，跨平台 `resources/app.asar` `7,675,748` 字节，SHA-256 `e9b27e4583b0809d7a9b209b09553bb65b31beb0e8b9ebc1857ca0a85fe1f123`）与 **2.41.2**（Build `2.41.2-6477684595884032`，跨平台 `resources/app.asar` `7,675,748` 字节，SHA-256 `e15441600d9bcd1e4237c83eed0981a77425f7ff1a51335685e08fb82e8bfe63`）macOS、Linux、Windows 三平台精确指纹（7 个目标脚本 31 条规则全命中，macOS arm64 与 Linux x64 均已完成静态与动态实测，启用 `native_ui_tested_platforms: ["darwin", "linux"]`）。
- 新增 Antigravity Desktop **2.42.0**（Build `2.42.0-6194469217894400`）macOS、Linux、Windows 三平台精确指纹（跨平台 `resources/app.asar` `8,260,069` 字节，SHA-256 `bbf8e02cfd449ce29ea0f3276dfc536150321ea5c385bf1d95a436a464961d05`）：
  - 核验 `dist/preload.js`、`dist/main.js`、`dist/tray.js`、`dist/cablev2.js`、`dist/computer/desktopTrayController.js`、`dist/menu.js`、`dist/updater.js` 共 31 条规则（12 核心 + 19 可选）全部精确唯一命中，零跳过；内置 `swarm_board.html`（`17,577` 字节）与 `2.41.0` / `2.39.0` 逐字节一致。
- **Linux `2.42.0` 主程序更名兼容（`antigravity-app` / `antigravity`）**：
  - 上游 Linux `2.42.0` 将主可执行文件由 `antigravity` 更名为 `antigravity-app`；更新 `rust-src/platform.rs`、`rust-src/daemon.rs`、`rust-src/patcher.rs` 及 `tools/compatibility.json`（新增 `linux_executables: ["antigravity-app", "antigravity"]`），全面兼容新旧 Linux 目录自动探测、路径校验、静态安装/备份校验/无损还原、CDP 启动与运行态进程拦截（补齐 Rust 单测至 **34 / 34** 通过）。
- 全面适配 Desktop `2.42.0` 新增 Web 界面与防误译边界保护（主界面精确词条由 3,163 条增至 **3,361 条**，动态规则由 148 条增至 **235 条**；Swarm 面板保持 **156 条**精确词条 + **11 条**规则）：
  - **新版设置中心布局与语音/语言项**：适配 `2.42.0` 设置中心精简侧边栏（`Preferences` / `Agent` / `System` 分组、`Application` 并入 `General`、`Shortcuts` 标题更新为 `Keyboard Shortcuts`、新增 `Voice` / `Permissions` / `Agent Access` / `Plugins` / `Language` 显示语言与 `Native audio dictation` 原生音频听写设置），保持向后兼容旧版设置页；
  - **自定义 MCP 服务器与插件自动更新**：适配自定义 MCP 服务器向导（`add-custom-mcp-server-button`、`custom-mcp-server-form`，严格保护 `custom-mcp-server-url-readonly`）及插件更新与自动更新审核浮层（`plugin-updates-*`、`plugin-auto-updates-*`、`customization-needs-review-badge`，严格保护插件原名）；
  - **远程控制设备配对与状态胶囊**：适配 `rc-pairing-modal`、`rc-status-pill`、`rc-status-popover`、`rc-settings-pair-device-*`（严格保护一次性 10 位配对码 `rc-pairing-code`）；
  - **电脑操控、上传详情与媒体查看器**：适配浏览器操控建议卡片（`computer-browser-use-prompt`）、电脑操控实时窗口清理与签名信息（`computer-app-policy-signer`，保护应用路径 `computer-app-policy-path`）、对话自动化卡片（`chat-automation-card`，保护自定义自动化名称 `chat-automation-card-open`）、上传文件权限详情（`permission-upload-details`，保护文件名/路径/大小 `permission-upload-file-*`）、分支配置弹窗（`configure-branches-dialog`，保护文件夹名）、环境暂停恢复与媒体查看器缩放控制（`media-zoom-controls`、`media-modal-side-panel`，保护标题 `compact-media-caption`）、内置浏览器元素拾取浮条与分叉前回退提示（`revert-prefork-note`）；补充 2.42.0 自动化回归测试（JS 测试 **54 / 54** 通过，`drift-detector` 全量扫描 `app.asar` / `/i18n/en.json` / `/main.js` 零误报）。
- macOS arm64（本机 `/Applications/Antigravity.app`）与 Linux x64（Instabox `box-57bcb3`，Debian GNU/Linux 13 x86_64 · XFCE · `DISPLAY=:1`）均已完成 `2.42.0` 静态补丁全生命周期（`doctor` / 权限与签名确认护栏拦截 / `install` / UI 中英文双向切换 / 运行期 `restore` 拦截 / 重启保持中文 / `restore` 逐字节无损还原及 macOS `codesign` 与 `spctl` Google LLC 公证恢复）、`agy-zh run` 动态守护模式（`run` / `doctor` / 中英文双向实时切换 / `stop` / 客户端退出后 `~2s` 自动退出）与快捷方式实测；
  - 并在 macOS 真机实测中修复设置侧边栏 `System` 分组标题误译（由「跟随系统」修正为上下文限定的「系统」，主题下拉选项保留「跟随系统」）、补齐 `Input Box` / `Search Settings` / `Side Question Selection` / `Device name` / `Environments` 与代理说明文案，以及兼容侧边栏 `Show N More` 大小写规则。
  - `2.42.0` 已启用 `native_ui_tested_platforms: ["darwin", "linux"]`（`native_ui_tested: false`）；Windows 已核验发行包指纹与离线 `doctor`，真机桌面实测待手工验收。

## [3.0.12] - 2026-12-15

- 新增 Antigravity Desktop **2.41.0**（Build `2.41.0-4809739280973824`）macOS、Linux、Windows 三平台精确指纹（跨平台 `resources/app.asar` `7,675,748` 字节，SHA-256 `e74906a27ee3569ae9f6fc53dcbc7582edc030c72e53d7ee37a9a9835c388e0f`）：
  - 核验 `dist/preload.js`、`dist/main.js`、`dist/tray.js`、`dist/cablev2.js`、`dist/computer/desktopTrayController.js`、`dist/menu.js`、`dist/updater.js` 共 31 条规则（12 核心 + 19 可选）全部精确唯一命中，零跳过；内置 `swarm_board.html`（`17,577` 字节）与 `2.39.0` 逐字节一致。
- 全面适配 Desktop `2.40.0`–`2.41.0` 新增 Web 界面与防误译边界保护（主界面精确词条由 2,899 条增至 **3,163 条**，动态规则由 121 条增至 **148 条**；Swarm 面板保持 **156 条**精确词条 + **11 条**规则）：
  - **套餐与配额刷新、设置导入与首页迁移**：适配套餐选择页、Account 设置、模型选择器与配额通知卡片手动刷新控件（`select-plan-refresh`、`settings-account-refresh-button`、`model-selector-header-refresh`、`input-box-notification-card-refresh`）及套餐更新提示；新增设置中心「导入（Import）」页（`settings-import-*`）与首页迁移提示卡（`home-migrate-card`）；同步修复 `2.41.0` 登录页标题去掉感叹号后的 `Welcome to Antigravity` 译文漂移；
  - **Overview 面板、长对话与内置浏览器**：适配 Overview 面板内置浏览器启动器（`Browser` / `Workspace Browser` / `Local Chrome`）、长对话悬浮「回到顶部 / 回到底部（N 条未读）」按钮、内置浏览器标签静音按钮与右键菜单（`side-panel-tab-audio-toggle`、`Mute Tab` / `Unmute Tab`）、实时浏览器元素拾取提示（`live-browser-point-to-prompt*`）、分屏退出按钮（`fg-stage-exit-split-button`）、文件重连横幅（`file-viewer-reconnecting-banner`）及不可预览二进制/Office 文件视图的 `Reveal` 按钮（`artifact-no-preview` / `binary-file-no-preview` / `artifact-pdf-fallback`，严格保护纯文件名节点）；
  - **对话流、上传超限与企业管控**：适配聊天内联交互组件选中浮条（`.agy-selection-pill`：`Comment` / `Add to Chat`）、产物审阅弹窗与表格展开弹窗（`artifact-review-*`、`markdown-table-*`）、Composer 文件/文件夹上传超限与 Google Drive 引导弹窗（`upload-limit-modal-*`，完整保留用户文件夹名）、MCP Store 组织白名单徽章（`mcp-store-row`：`Approved` / `by Organization` / `Blocked by Organization Policy`，严格保护 MCP 名称与描述）、侧边栏插件内联折叠与环境切换/离线状态（`plugins-nav-collapse-button`、`customizations-add-*`、`customizations-environment-*`、`customizations-offline-*`）、Hooks 安装审阅、共享项目/智能体邀请浮层（`project-invites-*`，严格保护被邀请实体名称）与更新确认弹窗（`update-confirm-modal-*`）；
  - **边界保护加固**：将 `2.41.0` 新增的思考正文容器 `[data-testid="thinking-collapsible-content"]` 纳入 `CONTENT` 强保护，将 `automation-raw-args-text`、`permission-mcp-server-header`、`permission-tool-summary`、`mobile-deployment-name`、`live-browser-ime-preedit` 纳入 `SKIP_TESTIDS`，并继续保护合作插件名称与用户动态数据。
- **工具链增强**：因上游 `2.41.0` 将 6,957 条 Web UI 英文文案从 `main.js` 抽离为受 `enable-i18n` 开关控制的 `/i18n/<locale>.json`（`chrome.i18n.getMessage`），扩展 `tools/drift-detector.mjs` 原生支持 `.json` Chrome `i18n` 目录及单层 ICU 复数展开扫描（并补充 `tests/build-and-drift.test.mjs` 单测），确保 `2.41.0+` 持续具备零误报漂移门禁。
- Linux x64 已在 Instabox `box-57bcb3`（Debian GNU/Linux 13 x86_64 · XFCE · `DISPLAY=:1`）完成 `2.41.0` 静态补丁全生命周期（`doctor` / 非 root 权限拦截 / `install` / 登录页与企业 SSO 中英文双向切换 / 运行期 `restore` 拦截 / 重启保持中文 / `restore` 逐字节还原）、`agy-zh run` 动态守护模式（`run` / `doctor` / 中英文双向切换 / `stop` / 客户端关闭后自动退出）与 `.desktop` 快捷方式实测；`2.41.0` 当前设置 `native_ui_tested: false`、`native_ui_tested_platforms: ["linux"]`，macOS 与 Windows 已核验发行包指纹与离线 `doctor`，真机桌面实测待手工验收。

## [3.0.11] - 2026-12-09

- 新增 Antigravity Desktop **2.39.0**（Build `2.39.0-6460267027103744`）macOS、Linux、Windows 三平台精确指纹（跨平台 `resources/app.asar` `7,337,891` 字节，SHA-256 `5648860bfb7c4ed5fca02c94a1f5bc3b373efd906c9b91f11eeab5b605610677`）：
  - 适配上游 `dist/tray.js` 重构为 `formatRunningAgentsLabel(count)` 后的 8 空格缩进新锚点（同步更新通用 `anchor_rules` 回退规则）；
  - 新增 `dist/computer/desktopTrayController.js`（电脑操控托盘区块 `Needs confirmation` / `Needs permission` / `You're in control` / `Working` / `Review in Hub` / `Deny && Stop` / `Stop all desktop agents`）7 条可选锚点，连同 `dist/preload.js`、`dist/main.js`、`dist/tray.js`、`dist/cablev2.js`、`dist/menu.js`、`dist/updater.js` 共 31 条规则（12 核心 + 19 可选）全部精确唯一命中。
- 全面适配 Desktop 2.39.0 新增 Web 界面与防误译边界保护（主界面精确词条由 2,799 条增至 **2,899 条**，动态规则由 108 条增至 **121 条**；Swarm 面板保持 **156 条**精确词条 + **11 条**规则）：
  - **登录引导与套餐选择**：新增统一登录与企业 SSO 展开表单（`onboarding-unified-sign-in`、`onboarding-enterprise-sso-toggle`、`onboarding-sso-input`、`onboarding-sso-submit`）及套餐选择页（`select-plan-screen`、`select-plan-other-options`、`select-plan-empty`、`select-plan-other-billing`）；
  - **设置中心与自定义配置**：新增「电脑操控（Computer Use）」设置标题与身份校验状态、外观「智能体表情动画（Agent emotes）」（`agent-emotes-setting-row`）、账户「隐藏姓名和邮箱（Hide name and email）」、API 密钥「重新启动（Relaunch）」按钮（`gemini-api-key-relaunch-button`）、修复「信任此项目中的文件夹？（Trust folders in this project?）」正则漂移残留，以及自定义配置「你的 MCP 服务器（Your MCP servers）」添加弹窗与连接状态（`add-user-mcp-server-form`、`user-mcp-server-*`，严格保护服务器名称与 URL）；
  - **工作区、侧边栏与实时面板**：新增电脑实时画面面板与子智能体步骤（`computer-live-pane`、`computer-live-state-*`、`computer-subagent-open-live`、`computer-subagent-steps-earlier`、`remote-stream-take-control-button`，严格保护窗口标题）、侧边栏「稍后提醒（Snooze）」预设与「新团队智能体浮层（`new-team-agents-popover`）」（保护智能体原名与悬浮卡主机名）、分叉会话删除提示（`fork-banner-deleted-parent`、`forked-parent-deleted`）、会话状态折叠组（`session-status-group-toggle`，严格保护内部动态状态正文）、话题路由条（`topic-route-strip-*`，严格保护推理摘要与会话标题）、修复首页「隐藏雪花特效（`hide snow`）」小写词条漏译、访问受限屏保护（`jetbox-access-blocked-message`）、权限工作流来源保护（`permission-workflow-header`）与图像生成模型胶囊保护（`image-gen-delight-pill`）。
- macOS arm64（本机 `/Applications/Antigravity.app`）、Linux x64（Instabox `box-57bcb3`，Debian GNU/Linux 13 x86_64 · XFCE · `DISPLAY=:1`）与 Windows 11 x64（`bobo` / `10.0.26300.0`，`C:\Users\zhang\AppData\Local\Programs\Antigravity`）均已完成 `2.39.0` 静态补丁全生命周期（`doctor` / 权限与确认参数拦截 / `install` / UI 与内置 Swarm iframe 中英文双向切换 / 运行期 `restore` 拦截 / 重启保持中文 / `restore` 无损还原及 macOS `codesign` 与 `spctl` 公证恢复、Windows `.lnk` 与 `agy-zh-manage.cmd` 验证）与 `agy-zh run` 动态守护模式（`run` / `doctor` / 中英文双向实时切换 / `stop` / 客户端退出后自动退出）真实桌面实测；`2.39.0` 的 `native_ui_tested_platforms` 启用全三平台 `["darwin", "linux", "win32"]`（`native_ui_tested: true`）。

## [3.0.10] - 2026-12-08

- 新增 Antigravity Desktop **2.38.0**（Build `2.38.0-4725664708952064`）macOS、Linux、Windows 三平台精确指纹（跨平台 `resources/app.asar` `7,237,899` 字节，SHA-256 `2c503f76478789fdb3eb6d50fbcaa679ce3ad953fe7ac2c08a93d368981ef192`；适配 `dist/preload.js`、`dist/main.js`、`dist/tray.js`、`dist/cablev2.js`、`dist/menu.js`、`dist/updater.js` 共 24 条精确替换规则，移除 Windows 回退标记；通用 `anchor_rules` 同步纳入 `dist/cablev2.js` Passkey 弹窗可选锚点）。
- 全面适配 Desktop 2.38.0 新增 Web 界面与防误译边界保护（主界面精确词条由 2,585 条增至 **2,799 条**，动态规则由 87 条增至 **108 条**；Swarm 面板保持 **156 条**精确词条 + **11 条**规则）：
  - **设置中心**：新增「API 密钥（API Keys）」（`api-keys-settings-*`、`create-api-key-modal`、`delete-api-key-modal`、`key-created-modal`，严格保护密钥名称与密钥值）、「储备重置（Banked Resets）」（`banked-resets-*`、`use-banked-reset-modal`）、「已批准网站（Approved Sites）」与 Chrome Cookie 导入（`url-security-*`、`url-security-chrome-import-*`，严格保护域名与来源地址）、「电脑操作：应用权限（Computer use: app permissions）」（`computer-use-permissions-section`，保护 macOS 应用原名）与「节日点缀（Seasonal touches）」（`seasonal-touches-toggle`）；
  - **工作区与面板**：新增「文件夹信任（Workspace Trust）」（`folder-trust-control`）、「实时浏览器（Live Browser）」（`live-browser-panel-*`，保护会话标题与 URL）、动态 OAuth 客户端注册弹窗（`oauth-client-registration-modal`，保护服务与客户端标识）、技能上传/替换冲突弹窗（`skills-upload-dropzone`、`skill-conflict-modal`，保护技能名称）、上下文窗口进度条（`ctx-tok`）、已归档对话横幅（`archived-chat-banner`）、语音通话反馈卡片（`voice-feedback-card`）、电脑操作内联确认卡（`computer-use-confirmation-card`，保护应用原名）、自动化命令标识（`automation-command`）以及 `/onboarding` 启动错误屏（严格保护后端原始错误诊断文本）；
  - 保留并补全消息等待投递、已送达状态、行内评论与工具栏「更多」提示词条。
- macOS arm64（本机 `/Applications/Antigravity.app`）、Linux x64（Instabox `box-57bcb3`，Debian GNU/Linux 13 x86_64 · XFCE · `DISPLAY=:1`）与 Windows 11 x64（`bobo` / `10.0.26300.0`，`C:\Users\zhang\AppData\Local\Programs\Antigravity`）均已完成 `2.38.0` 静态补丁全生命周期（`doctor` / 权限与确认参数拦截 / `install` / UI 与内置 Swarm iframe 中英文双向切换 / 运行期 `restore` 拦截 / 重启保持中文 / `restore` 无损还原及 macOS `codesign` 与 `spctl` 公证恢复、Windows `.lnk` 与 `agy-zh-manage.cmd` 验证）与 `agy-zh run` 动态守护模式（`run` / `doctor` / 中英文双向实时切换 / `stop` / 客户端退出后自动退出）真实桌面实测；`2.38.0` 的 `native_ui_tested_platforms` 启用全三平台 `["darwin", "linux", "win32"]`（`native_ui_tested: true`）。

## [3.0.9] - 2026-12-02

- 补充「删除对话（Delete Conversation）」、「重命名对话（Rename Conversation）」与「新建分组（New Group）」弹窗精确汉化及 `MutationObserver` 动态挂载支持（主界面精确词条增至 **2,580 条**，动态规则保持 **87 条**；Swarm 面板保持 **156 条**精确词条 + **11 条**规则）：
  - 在 `src/runtime/guards.js` 与 `src/runtime/scanner.js` 注册 `confirm-delete-conversation`、`rename-conversation-input`、`group-name-input` 精确白名单，翻译弹窗标题、提示文案、占位符与按钮，严格保护用户输入框已有内容不被误译，并支持切换关闭后完整还原英文原文；
  - 在 `tests/runtime.test.mjs` 补充上述三类弹窗的静态/动态挂载、输入值保护与开关还原回归测试。

## [3.0.8] - 2026-12-02

- 新增 Antigravity Desktop **2.37.0**（Build `2.37.0-6712985268387840`）三平台精确指纹（跨平台 `resources/app.asar` SHA-256 `7781b2aa00300902a2a3e2e5f6722eedc32216c290f426b47b767c7ce8c08e5f`；适配更新后的 `dist/preload.js` 与 `dist/main.js` 及原有 `dist/tray.js`、`dist/cablev2.js`、`dist/menu.js`、`dist/updater.js` 共 24 条规则）。
- 适配 Desktop 2.37.0 新增界面与防误译边界保护（主界面精确词条增至 **2,576 条**，动态规则增至 **87 条**；Swarm 面板保持 **156 条**精确词条 + **11 条**规则）：
  - 新增「在对话中设置/编辑远程自动化」（`remote-automation-chat-card`、`remote-automation-chat-setup`、`cloud-trigger-detail-edit-in-chat`）与输入框连接器入口（`composer-connectors-browse`、`composer-connectors-manage`）词条；
  - 适配对话内消息回应详情弹窗（`session-reaction-details-toggle`、`session-reaction-overflow`，严格保护 `session-reaction-reactor-row` 与 `session-reaction-tooltip` 中的成员名称）、复制对话链接（`session-copy-thread-link`）、实时思考标题（`session-live-thinking > button`，保护 `session-live-thinking-body`、`session-live-step` 与引用块 `session-message-quote-block`）；
  - 适配模型选择器新版两列套餐锁定结构（`model-selector-plan-locked-item > span:first-child` 保护模型名、右侧升级标签正常汉化）与 Starter/AI Ultra 额度提示、`permissions-default-tag`（`From settings`）、Windows/Linux 快捷键方案说明与凭据环境变量冲突提示。
- macOS arm64（本机 `/Applications/Antigravity.app`）、Linux x64（Instabox `box-57bcb3`，Debian GNU/Linux 13 x86_64 · XFCE · `DISPLAY=:1`）与 Windows 11 x64（`bobo` / `10.0.26300.0`，`C:\Users\zhang\AppData\Local\Programs\Antigravity`）均已完成 `2.37.0` 静态补丁全生命周期（`doctor` / 权限与确认参数拦截 / `install` / UI 与内置 Swarm iframe 中英文双向切换 / 运行期 `restore` 拦截 / 重启保持中文 / `restore` 无损还原及 macOS `codesign` 与 `spctl` 公证恢复、Windows `.lnk` 与 `agy-zh-manage.cmd` 验证）与 `agy-zh run` 动态守护模式（`run` / `doctor` / 中英文双向实时切换 / `stop` / 自动退出）真实桌面实测，`2.37.0` 的 `native_ui_tested_platforms` 启用全三平台 `["darwin", "linux", "win32"]`（`native_ui_tested: true`）。

## [3.0.7] - 2026-11-28

- 新增 Antigravity Desktop **2.36.0**（Build `2.36.0-5596661662220288`）三平台精确指纹（跨平台 `resources/app.asar` SHA-256 `d2bc25eab00f2ff6f14395e45f13347eef605af5a63f28db7edbfd2ab42a7571`；`dist/preload.js`、`dist/main.js`、`dist/tray.js`、`dist/cablev2.js`、`dist/menu.js`、`dist/updater.js` 共 24 条规则）。
- 适配 Desktop 2.36.0 新增界面与防误译边界保护（主界面精确词条增至 **2,553 条**，动态规则增至 **77 条**；Swarm 面板保持 **156 条**精确词条 + **11 条**规则）：
  - 侧边栏与主视图新增「动态（Feeds）」工作流（`feeds-button` / `feeds-view` / `feed-caught-up` / `feed-details` / `feed-reply`），严格保护卡片标题、正文、计划内容与回复文本；
  - 设置中心新增「凭据（Credentials）」（网络密钥与环境变量管理弹窗 `credential-modal`、`delete-credential-modal`、`chat-credential-card`）与设置搜索（`settings-search-input` / `settings-search-empty`），严格保护允许主机名与密钥值；
  - 补充左上角 `app-logo-menu` 的「文件 / 缩放」子菜单、模型选择器套餐提示与升级引导（保护锁定模型原名）、侧边栏智能体可见性筛选（保护智能体名称）、远程会话搜索（保护搜索命中消息片段）、辅助面板浮动输入框与对话分叉/附件提示词条。
- macOS arm64（本机 `/Applications/Antigravity.app`）、Linux x64（Instabox `box-856891` Debian 13 x86_64 + XFCE `DISPLAY=:1`）与 Windows 11 x64（`office-win` / Windows 11 Pro `10.0.26300`）均已完成 `2.36.0` 静态补丁生命周期（`doctor` / 权限与确认参数拦截 / `install` / UI 汉化注入 / 运行期还原拦截 / `restore` 无损还原及 macOS `codesign` 与 `spctl` 公证恢复）与 `agy-zh run` 动态守护模式（双向中英文实时切换与自动退出）、Windows `shortcut` COM 快捷方式生成/移除实机实测，`2.36.0` 的 `native_ui_tested` 全面启用为 `true`（`native_ui_tested_platforms: ["darwin", "linux", "win32"]`）。

## [3.0.6] - 2026-11-27

- **Windows 快捷方式改用原生 Win32 COM（`IShellLinkW` + `IPersistFile`）**：彻底移除对 `PowerShell + WScript.Shell` 的依赖，改用 UTF-16 Unicode 宽字符接口创建与回读 `Antigravity 中文.lnk`，解决英文 / 非中文系统代码页 Windows（如 GitHub `windows-latest` Runner）下中文字符被替换为 `??` 导致创建快捷方式失败的问题。
- **新增跨平台一键安装与维护脚本**：随 GitHub Releases 一并发布 `scripts/agy-zh-manage.sh`（macOS / Linux）、`scripts/agy-zh-manage.ps1` 与 `scripts/agy-zh-manage.cmd`（Windows，均纳入 `SHA256SUMS.txt` 强制校验）：
  - 支持在线一行安装/自动升级、自动发现并安全迁移本地 `agy-zh-*` 文件（重命名为 `agy-zh(.exe)`、自动清理 macOS `com.apple.quarantine`）、自定义安装目录与 GitHub 下载加速镜像持久化（`manager.conf` / `manager.json`）、幂等用户级 `PATH` 集成与卸载清理；
  - 支持升级前自动停止旧守护并在检测到已生成快捷方式时自动刷新内嵌稳定副本，支持一键部署 CDP 动态模式（`--mode cdp` / `-Mode cdp`）、停止 CDP 守护与移除快捷方式（`--stop --remove-shortcut` / `-Stop -RemoveShortcut`）、一键安装静态 ASAR 补丁（`--mode asar`）、状态与 `doctor` 摘要总览、守护日志查看/清空、还原官方原版及彻底卸载（含清理稳定副本与 `.cmd` 自删卸载 shim）；
  - 兼容 Windows PowerShell 5.1 与 PowerShell 7 嵌套调用（SHA-256 与 HTTP 下载改用纯 `.NET` BCL 并隔离 `PSModulePath`），将 Windows 在线安装命令调整为 `irm ... -OutFile "$env:TEMP\agy-zh-manage.ps1"; & "$env:TEMP\agy-zh-manage.ps1"` 以兼容 `application/octet-stream` 响应头，并在 `tests/manage-scripts.test.mjs` 新增覆盖三平台的沙盒自动化测试。
- **终端阻塞提示框兼容性优化**：将 `agy-zh` 在交互终端输出 `Stopped` 阻塞提示优化为纯 ASCII `*` 围框（精确计算中文全角宽度对齐右边框，无 ANSI 颜色依赖，非终端管道/日志重定向保持原样 `Stopped: ...`）。

## [3.0.5] - 2026-11-26

- 新增 Antigravity Desktop **2.35.2**（Build `2.35.2-4585983447007232`）三平台精确指纹（跨平台 `resources/app.asar` SHA-256 `e057115571cf5085406d20f2427a5afac272b712ec84332c7157da0113d4b2d0`；`dist/preload.js`、`dist/main.js`、`dist/tray.js`、`dist/cablev2.js`、`dist/menu.js`、`dist/updater.js` 共 24 条规则）。
- 补充 Desktop 2.35.2 模型选择器新提示词条（`Applies to /btw and messages sent after this turn`、`Applies to messages sent after this turn`，同时保留旧版词条兼容性；主界面精确词条增至 **2,337 条**，动态规则 **64 条**；Swarm 面板 **156 条**精确词条 + **11 条**规则）。
- Linux x64 已在 Instabox `box-856891`（Debian 13 x86_64 + XFCE `DISPLAY=:1`）完成 `2.35.2` 静态补丁全生命周期（`doctor` / 非特权拦截 / `install` / 实机切换 / 运行期还原拦截 / 重启保持中文 / `restore` 无损还原）与 `agy-zh run` 动态守护模式（含主界面、设置中心、Swarm 子帧中英同步）真实桌面实测；Windows 11 x64 已完成官方 `2.35.2` 静态补丁全生命周期、CDP 动态守护（含主界面、设置中心与 Swarm 子帧同步切换）、桌面 `.lnk` 快捷方式及客户端退出后守护自退零弹窗（[#1](https://github.com/zhangsubo/antigravity-chinese-patch/issues/1)）真机实测验收，`2.35.2` 的 `native_ui_tested_platforms` 启用 `["linux", "win32"]`；macOS 已核验 2.35.2 官方包指纹与离线 `doctor`，真机桌面待手工测试验收。
- 修复 Windows 上通过管道捕获 `agy-zh run` 标准输出时子进程继承标准句柄导致调用方阻塞的问题（在派生后台守护及客户端进程前清除标准句柄继承标志 `HANDLE_FLAG_INHERIT`），修复非管理员/未开启开发者模式 Windows 环境下 `cargo test` 创建测试目录链接的权限报错（回退 `mklink /J` 目录联接并规范化路径分隔符），加固 Windows 下 `leave_app_dir_if_inside` 路径大小写不敏感匹配，并补充 Windows / Linux 快捷方式沙盒单测（29 项 Rust 单测 0 warning 全通过）。

## [3.0.4] - 2026-11-25

- 新增 Antigravity Desktop **2.35.0**（Build `2.35.0-6394266482769920`）三平台精确指纹（`dist/preload.js`、`dist/main.js`、`dist/tray.js`、`dist/cablev2.js`、`dist/menu.js`、`dist/updater.js` 共 24 条规则）。
- 适配 Desktop 2.35.0 新增界面与边界保护（主界面精确词条增至 **2,335 条**，动态规则增至 **64 条**；Swarm 面板增至 **156 条**精确词条 + **11 条**规则）：
  - 自定义窗口控件与左上角应用图标菜单（`custom-window-controls`、`app-logo-menu`）、侧边栏收件箱模式与自定义菜单（`customize-sidebar-menu`、`Inbox Mode`、`Auto-Resolve`、`Working Section`、`Resolve conversation`、`Move Conversation`）、新建个人/团队智能体菜单（`new-agent-menu`）及悬浮卡片状态标签（保护标题、描述与邮箱）；
  - 新版内联权限/问答卡片（`inline-permission-card` 的 `Yes, allow for this task` / `Yes, always allow in this project` 与 `permission-trigger-command`、保护命令文本；`inline-card` 的已处理标签与自由回答输入框）、插件权限设置与撤销弹窗（`plugin-permissions-*`、`plugin-grant-card`）、语音听写语言多选设置（`voice-settings-dictation-languages`，保护语言原名）以及消息加载与排队发送状态栏；
  - 补充 2.35.0 设置项（如 `Prevent sleep`、`Keep in menu bar`、`Notification settings` 等 sentence-case 标签）与 Swarm「加载更早消息」动态提示（`swarm-load-earlier`）。
- 修复 Windows 上模式一（`agy-zh run`）退出 Antigravity 后无限弹出 PowerShell 控制台窗口的问题（[#1](https://github.com/zhangsubo/antigravity-chinese-patch/issues/1)）：`run_cmd` 与守护进程启动统一切换 `CREATE_NO_WINDOW`，存活判定收紧为仅匹配 `Antigravity.exe` 主进程（`language_server.exe` 等 `resources\` 残留不再误判客户端存活），Windows 进程探测改为原生 Toolhelp32 枚举（不再 shell 出 PowerShell）并加 5 秒冷却，`agy-zh stop` 在 Windows 上 2.5 秒后强制结束守护进程、轮询睡眠支持 100ms 级中断响应。真机验收待完成。
- Linux x64 已在 Instabox `box-856891`（Debian 13 x86_64 + XFCE `DISPLAY=:1`）完成 `2.35.0` 静态补丁全生命周期（`doctor` / 非特权拦截 / `install` / 实机切换 / 运行期还原拦截 / 重启保持中文 / `restore` 无损还原）与 `agy-zh run` 动态守护模式（含主界面、设置中心、Swarm 子帧中英同步）真实桌面实测；macOS 与 Windows 已核验 2.35.0 官方包指纹，真机桌面待手工测试验收。

## [3.0.3] - 2026-11-22

- 新增 Antigravity Desktop **2.33.1** 和 **2.34.0** 精确指纹。两个版本均已在 macOS arm64 和 Linux x64 验证静态安装、还原及动态汉化。Windows x64 已核验发行包指纹，桌面实测待完成。
- 适配 2.34.0 的侧边栏自定义、对话筛选、插件市场、主控模型选择器、内联权限卡片及终端和版本控制弹窗。主界面词库包含 2,164 条精确词条和 58 条规则。
- Swarm 看板新增「蜂巢」「提及」「导出 GIF」及预览弹窗等译文，共 153 条专用词条和 7 条规则。
- 修复 macOS 2.34.0 独立 Passkey 弹窗中的连接提示。静态补丁与动态模式均随主窗口语言开关切换。

## [3.0.2] - 2026-11-20

- 收录 macOS、Linux、Windows 三平台 Antigravity Desktop `2.33.0`（Build `2.33.0-4731201358004224`）精确指纹与 `dist/preload.js` / `dist/main.js` / `dist/tray.js` / `dist/menu.js` / `dist/updater.js` 共 23 条原生界面替换规则。
- 在 `tools/compatibility.json` 与 `rust-src/compatibility.rs` 引入分平台 `native_ui_tested_platforms` 字段：`2.33.0` 的 `darwin` 与 `linux` 为 `true`，`win32` 保持 `false`（待实机桌面验收）。
- 收紧 `rust-src/platform.rs` 中 `is_app_running` 的进程匹配为各平台可执行文件路径前缀匹配，避免调用方 CLI 参数或外壳脚本提及应用路径时触发运行状态误判。
- 适配 Desktop `2.33.0` 新增界面与文案（主界面精确词条增至 **1,977 条**，动态正则增至 **54 条**）：
  - 设置中心「浏览器」新增浏览数据清理与按站点管理 Cookie 弹窗（`browsing-data-row`、`browser-site-data-dialog`、`browser-clear-data-confirm` 及站点/Cookie 数量正则，严格保护域名与协议头）；
  - 设置中心「快捷键」新增 VS Code 键位方案与跳转快捷键说明（`Keybinding Scheme` / `VS Code Default` / `VS Code Keyboard Shortcuts`）；
  - 首次进入工作区条款确认弹窗（`post-onboarding-terms-body`）、入门指引弹窗（`post-onboarding-welcome-modal`）与首页多模板问候语（`home-greeting`，保留用户显示名称）；
  - 自定义配置「插件套装（Bundles）」页面与来源风险审查弹窗（`bundles-page`、`bundle-detail`、`plugin-source-caution-modal`）、外部链接确认弹窗（`external-link-confirm-modal`）、Jujutsu 工作树选择器（`jj-worktree-selector-trigger`）、追问插入主对话、子智能体状态提示、访问受限屏及浏览器/阅读工具栏按钮。
- Linux x64 已在 Instabox `box-856891`（Debian 13 x86_64 + XFCE `DISPLAY=:1`）完成 `2.33.0` 静态补丁（`doctor` → 非特权拦截 → `install` → 实机中英文切换 → 运行期 `restore` 拦截 → 重启保留中文 → `restore` 逐字节还原）与 `agy-zh run` 动态守护模式实机验证；macOS arm64（macOS 27.2.1）已完成 `2.33.0` 静态补丁生命周期（`doctor` / 确认参数拦截 / `install` / `codesign` 校验 / 实机中英文切换 / 运行期拦截 / 重启恢复 / `restore` 及 `spctl` 公证恢复）与 `agy-zh run` / `doctor` / `stop` 动态守护模式全闭环真机验证；Windows 已完成官方发行包 `app.asar` 指纹与规则校验，实机桌面待手工验收。

## [3.0.1] - 2026-11-18

- 收录 macOS、Linux x64 的 Antigravity Desktop 2.32.2 精确指纹，沿用 23 条原生界面替换规则。Linux x64 已验证动态汉化、静态安装、重启与还原。Windows 2.32.2 继续使用结构锚点。
- `doctor` 区分守护进程存活与客户端 CDP 端口可达。更新重启造成持续断连时，`doctor` 和 `run` 提供恢复步骤。守护进程会在连接持续中断后释放单实例锁。
- 补齐 Desktop 2.32.2 首次登录后的个性化问卷文案与职业选项。问候语保留账号显示名称，主界面精确词条增至 1,878 条。

## [3.0.0] - 2026-11-17

### 架构重构与新增特性

- **双模汉化架构（零改包动态守护 + 静态 ASAR 安全补丁）**：
  - **模式一（推荐）：零改包 CDP 动态守护（`agy-zh run` / `agy-zh shortcut` / `agy-zh stop`）**：完全不修改 `Antigravity.app` 原包，保留 Google 官方签名与 Apple 公证，客户端自动更新不掉汉化；通过 `127.0.0.1` 回环调试端口（绝不开启 `--remote-allow-origins=*`）自动发现并幂等注入主界面与内置 Swarm 子帧，支持一键生成 macOS `Antigravity 中文.app`、Windows 桌面 `.lnk` 及 Linux `.desktop` 快捷方式；
  - **模式二：静态 ASAR 安全补丁（`agy-zh install` / `agy-zh restore`）**：保留内存级 ASAR 分块哈希重写与签名校验；macOS 升级为 APFS `copyfile` 写时复制秒级克隆；全面覆盖主界面、Swarm 面板（Electron `did-frame-finish-load` 钩子）、原生托盘、退出确认框、更新提示与会话右键菜单；
  - **分层弹性版本兼容（Schema v2）**：`tools/compatibility.json` 在保留 `2.22.0`–`2.32.1` 精确指纹校验的同时引入 `anchor_rules` 结构锚点弹性注入，对未收录新版 Antigravity Desktop 自动适配（并严格拒绝一切 Antigravity IDE / VS Code 包）；
  - **100% 兼容存量 v2 备份**：统一命名空间为 `__antigravity_chinese_patch__`，兼容识别旧版 `/* TeacherXuAI Antigravity Chinese UI` 标记与 `schema: 1` 状态记录，老用户可直接 `doctor` 或 `restore` 无损还原。
- **Rust 单文件跨平台宿主 `agy-zh`**：
  - 移除运行期 `Python + Node.js` 双栈依赖，构建零外部运行时依赖的纯 Rust 单文件二进制（内嵌确定性前端载荷，采用无 TLS 本地 `tungstenite` WebSocket 与原生系统接口），支持子命令与无参交互式中文菜单；
  - CI/CD 全面升级为 Ubuntu / macOS / Windows 测试矩阵与 6 架构单文件 Release 自动分发（macOS arm64/x64、Linux x64/arm64、Windows x64/arm64）。
- **内置 Swarm 面板作用域隔离汉化**：
  - 新增 `locales/scoped/swarm.json`（**142 条**精确词条 + **7 条**正则）与 `src/swarm/` 独立运行时，仅匹配 `plugin://swarm--swarm_board-<id>/` 帧及 `[data-testid="swarm-tabs"]` / `[data-testid="swarm-empty-state"]` 结构标记，严格保护 `#ov-frame`、`#raw`、`#swarm-title`、`.msg-body`、成员名、`@all`、`/swarm` 命令及讲述者自定义文案，并通过 `postMessage` 与主窗口实时同步中英文切换。
- **三层模块化词库、6 道编译门禁与漂移扫描**：
  - 将原扁平词典拆分为 `locales/src/core/`、`locales/src/views/`、`locales/src/rules/patterns.json`（主界面 **1,873 条**精确词条 + **47 条**规则）与 `locales/scoped/swarm.json`，将原单文件运行时拆分为 `src/shared/`、`src/runtime/` 与 `src/swarm/`；
  - 新增 `tools/build-payloads.mjs`（Trim/Non-Empty、Duplicate Key、ASCII/Markup、Regex Syntax/Double-Escape、Capture-Group Invariant、Deterministic Bundle 共 6 道门禁）与 `tools/drift-detector.mjs`（官方 JS Bundle / ASAR 漂移与假阳性扫描）。
- **新一代交互与自定义词表**：
  - 升级为可拖拽记忆位置的新版悬浮控制球，支持可视区边界吸附与多窗口 `localStorage` 状态同步；
  - 右键或双击悬浮球打开配置菜单，新增**「选项名保留英文」**预设开关（支持保留 `This Conversation`、`Request Review`、`Default`、`Auto`、`Turbo`、`High`、`Medium`、`Low` 英文选项名）；
  - 新增可选 `custom-translations.txt` 用户自定义词表（支持译文覆写与置空强制保留英文，带软链、大小及权限校验）。

## [2.32.1.3] - 2026-11-16

### 新增与改进

- 新增 **Windows 版 Antigravity Desktop 2.32.1** 安装、诊断与完整还原支持：
  - `tools/patcher.py` 支持 Windows 常见安装路径自动探测（`%LOCALAPPDATA%\Programs\Antigravity`、`%LOCALAPPDATA%\Antigravity`、`%ProgramFiles%\Antigravity` 等及 `PATH` 可执行文件定位）与 `--app` 自定义路径；
  - 支持 Windows 完整目录原子备份（`<app>.zh-cn-original`）与状态记录（`<app>.zh-cn-state.json`，含 `platform: "win32"`、`original_asar`、`patched_asar` 与 `original_executable` SHA-256 校验）、`--replace-stale-backup` 升级备份替换、中断恢复、基于 PowerShell `Get-CimInstance Win32_Process` 的运行中进程（`Antigravity.exe` / `resources\`）拦截、路径大小写不敏感匹配、目录联接（Junction）与符号链接越界防护、UTF-8 编码兼容与重命名前自动脱离应用目录句柄；
  - 新增 `.gitattributes`（`* text=auto eol=lf`）统一跨平台换行符，并更新 `package.json` 跨平台 `npm test` / `npm run build` / `npm run doctor` 脚本；
  - 新增 4 项 `WindowsInstallerTests` 单元测试与跨平台联接测试辅助（累计 20 项 Python 测试 + 26 项 JS DOM 测试），并在 `.github/workflows/test.yml` 加入 `windows-latest` CI 矩阵。

## [2.32.1.2] - 2026-11-15

### 新增与改进

- 新增 **Linux 版 Antigravity Desktop 2.32.1** 安装、诊断与完整还原支持：
  - `tools/patcher.py` 支持 Linux 应用目录自动探测（`/opt/Antigravity`、`/usr/share/antigravity`、`~/.local/share/antigravity`、`~/Antigravity-x64` 及 `PATH` 可执行文件定位）与 `--app` 自定义路径；
  - 支持 Linux 完整目录原子备份（`<app>.zh-cn-original`）与状态记录（`<app>.zh-cn-state.json`，含 `original_asar`、`patched_asar` 与 `original_executable` SHA-256 校验）、`--replace-stale-backup` 升级备份替换、中断恢复、运行中进程（`antigravity` / `resources/`）拦截、防符号链接越界校验与权限不足清晰报错，同时完整保留 macOS 签名与公证校验链路。
- 适配 Linux 专属及跨平台文件管理界面文案，词库由 1,848 条扩充至 **1,873 条**简体中文词条：
  - 新增 Linux 顶部自定义菜单栏（`[data-testid="title-menu-bar"]`：`Workspace` / `View` / `Window`、`Version X.Y.Z` 动态版本号、`Check for Updates`、`Command Palette`、`Minimize`、`Maximize`、`Close`）与首次启动登录引导页（`[data-testid="onboarding-brand-shell"]`：`欢迎使用 Antigravity！`、`通过 Google 继续`、`使用企业账号`、`登录遇到问题？` 等）翻译，并严格保护首个应用标题项（`Antigravity` 及 SSH 主机 / WSL 发行版后缀）；
  - 新增项目与文件操作菜单中的跨平台文件管理器定位文案（`Show in File Manager` / `Reveal in Finder` / `Show in File Explorer` 及失败提示）。
- 新增 Linux 安装器与运行时单元测试（26 项 JS DOM 测试 + 16 项 Python 测试），并在 OVH Linux x86_64 与 Instabox `box-856891`（Debian 13 x86_64 + XFCE 桌面环境 `DISPLAY=:1`）上对官方 `Antigravity 2.32.1`（`2.32.1-6001966350991360`）完成 `doctor（默认路径 /opt/Antigravity 自动探测） -> 非特权权限拦截 -> install -> XFCE 真机桌面启动与中英文切换截图/CDP 验证 -> restore` 全闭环验证。

## [2.32.1.1] - 2026-11-14

### 新增与改进

- 新增 **Antigravity Desktop 2.32.1** 版本适配与 `dist/preload.js`、`dist/main.js`、`dist/tray.js` SHA-256 指纹校验，并在 Apple Silicon Mac 上完成安装、签名、`--replace-stale-backup` 升级、Electron 44.9.1 实机运行、中英文实时切换、重启及完整还原验证。
- 词库由 1,672 条扩充至 **1,848 条**简体中文词条。
- 适配 2.32.1 新版界面：创建项目向导弹窗全流程（`project-folder-selection-step` 本地/云端远程切换、文件夹/资源添加、云端资源挂载说明弹窗 `cloud-resource-disclosure-modal`、设置项目名称与同名/同目录重复项目提示）、分支与工作树选择器（`Work in a New Worktree` / 历史工作树 / 分支搜索与 `· 新工作树` 后缀）、模型选择器胶囊（`新` / `快速` / `提示`）与用量配额子菜单（`本周额度` / `今日额度` / `5 小时额度` / `剩余 %`）、SSH 远程连接弹窗（`ssh-connect-dialog`）、SSH 机器切换器（`ssh-machine-switcher`）与主机状态标签（`ssh-host-label`）、macOS 辅助功能与屏幕录制权限引导卡（`computer-permissions-card`）、对话级权限预设选择器与终端沙盒动态提示（`permissions-selector-trigger` / `permissions-menu` / `permissions-sandbox-hint`）、外部资源选择器（`provider-resource-filter` / `google-drive-connect-view`）、环境初始化脚本验证控件（`setup-script-*`）、侧边栏扩展分组与显示筛选（`plugins-section-header` / `plugins-visibility-trigger`）、多智能体实时画面面板（`[data-agy-agents-pane]`）、内置浏览器地址栏评论草稿胶囊（`webview-url-bar-draft-capsule`）与评论草稿编辑框/卡片（`comment-box` / `comment-card` / 下载进度提示）、侧边面板新建/固定标签页控件、文件树搜索失败提示、模型列表刷新状态及初始引导授权码切换入口。
- 边界保护加固：严格保护创建项目与项目设置中已选本地文件夹/上传文件名称、重复项目提示中的现有项目名、分支选择器中的仓库名与分支名（`branch-repo-label`、`branch-option`、`branch-pill-label`、`branch-pill-trigger`）、内置浏览器评论正文（`comment-card-text`）、SSH 主机名与自定义配置文件名（`ssh-host-project-item`、`ssh-connect-host-option` 首列、`ssh-connect-error` 主机名、`ssh-config-file-name` 自定义文件名）、WSL 发行版名称（`ssh-machine-switcher-wsl-distro`）、GitHub 仓库条目（`project-selector-github-repo-item`、`github-repo-option-*`）、侧边栏扩展项名称（`plugin-sidebar-item`、`plugin-sidebar-mcp-app-item`、`plugins-visibility-option`），以及多智能体实时面板中的窗口标题、智能体名称与光标标签（`[data-agy-chip]`、`[data-agy-pill]`、`[data-agy-window-label]` 等）。

## [2.31.2.1] - 2026-11-12

### 新增与改进

- 新增 **Antigravity Desktop 2.31.2** 版本适配与 `dist/preload.js`、`dist/main.js`、`dist/tray.js` SHA-256 指纹校验。
- 词库由 1,397 条扩充至 **1,672 条**简体中文词条。
- 适配 2.31.2 新版界面：设置中心「浏览器」独立页签与「界面布局 / 对话布局」、项目/运行环境设置导航、协调器（Coordinators）侧边栏与管理弹窗、无折叠按钮权限审批卡（可编辑权限目标、浏览器下载详情与沙盒外运行安全提示）、选中引用与追问（`/btw` / Side Question）控件、内置浏览器下载抽屉/证书拦截页/安全信息弹层、对话遥测状态按钮、文件树筛选与 VCS 状态点、CSV 查看器外围工具栏，以及原生右键菜单 `(Default)` 动态后缀。
- 边界保护与观测加固：保护对话气泡视图（`[data-bubble-side="agent"]`）、进度响应流、追问用户消息、语音转写摘要、下载目录路径与下载文件名按钮（`webview-download-open`）、GCP 项目列表、设备选择器选项、LSP 悬停卡片及 CSV 单元格；修复动态插入受控 `input` / `textarea` 时被 `SKIP` 自匹配拦截导致未触发首轮属性翻译的问题。
- 安装器增强：`doctor` 新增 `stale_backup_version` 检测，`install` 新增显式 `--replace-stale-backup` 参数，支持应用自动更新后安全替换旧版原版备份（失败自动事务回滚）。

## [0.2.0] - 2026-11-11

### 新增与扩展

- 新增 **Antigravity Desktop 2.23.0 / 2.29.1** 版本适配与多文件 SHA-256 校验支持。
- 词库由 92 条扩充至 **1,397 条**简体中文词条。
- 覆盖设置中心全部页面（通用/语音模式、应用、外观、快捷键、通知、模型与用量、对话）、主界面「自动化（Automations）」及「自定义配置（Customizations）」插件市场/已安装页。
- 覆盖对话流权限审批卡片（严格结构校验）、思考折叠头、计划审阅栏，以及右侧面板外围工具栏（终端、Diff、内置浏览器、文件树）。
- 支持 macOS 原生会话右键菜单（通过 `preload.js` 拦截转发，支持语言开关实时切换并保护用户自定义分组名）、原生退出确认弹窗及状态栏托盘菜单汉化。
- 修复多文本子节点拼接（`translateMultiTextElement`）与 JSX 行内元素两侧纯空格分隔节点（`inlineConcat`）的识别边界。
- 新增 21 项 JavaScript DOM 回归测试与 11 项 Python 安装器测试，并配置 GitHub Actions Release 自动打包发布工作流。

## [0.1.1] - 2026-10-11

### 文档修订

- 统一项目名称、章节标题及发布说明的文档格式。
- 整理兼容性、安全说明、下载、安装、验证、中英文切换及原版还原步骤。
- 补充项目结构、问题反馈要求和更新日志。
- 更新分发包中的文档与版本标识。

词库、翻译逻辑、安装和还原流程与 v0.1.0 保持一致。已安装 v0.1.0 的用户无需为本次文档修订重新安装补丁。

## [0.1.0] - 2026-10-11

### 首次发布

- 为 macOS 上的 Antigravity Desktop 2.22.0 提供 92 条简体中文译文。
- 支持主界面中英文切换，重启后默认开启中文。
- 提供版本与文件校验、完整原版备份及还原工具。
- 收录 6 张已遮挡账号的实机截图与 3 张中英文对比图。
- 完成 19 项自动化测试，以及 Apple Silicon Mac 上的安装、切换、重启和完整还原验证。

[2.32.1.3]: https://github.com/zhangsubo/antigravity-zh-cn/releases/tag/v2.32.1.3
[2.32.1.2]: https://github.com/zhangsubo/antigravity-zh-cn/releases/tag/v2.32.1.2
[2.32.1.1]: https://github.com/zhangsubo/antigravity-zh-cn/releases/tag/v2.32.1.1
[2.31.2.1]: https://github.com/zhangsubo/antigravity-zh-cn/releases/tag/v2.31.2.1
[0.2.0]: https://github.com/zhangsubo/antigravity-zh-cn/releases/tag/v0.2.0
[0.1.1]: https://github.com/zhangsubo/antigravity-zh-cn/releases/tag/v0.1.1
[0.1.0]: https://github.com/zhangsubo/antigravity-zh-cn/releases/tag/v0.1.0
