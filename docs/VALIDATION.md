# 验证记录

## 2026-12-23 · Desktop 2.43.0 / agy-zh 3.0.14（macOS arm64 与 Linux x64 桌面实测通过；Windows 待手工测试验收）

### 1. 测试环境、包指纹与本地离线门禁
- **分支 / 工作区**：`compat/antigravity-2.43.0-auto`（已 fast-forward 合并至 `main` 并随 `v3.0.14` 发布）。
- **目标发行版**：官方 **Antigravity Desktop `2.43.0-5263520628080640`**（非 `agy` CLI、非 Antigravity IDE）。
  - 跨平台 `resources/app.asar` SHA-256（Linux x64 / Linux arm64 / macOS arm64 / macOS x64 / Windows x64 / Windows arm64 六个官方构建逐字节一致，`8,688,903` bytes）：`817d08c3ddaf271b6f024dab73c15f6f2b05b65a6e88f840603c5c2a3b3b850f`
  - Linux x64 `Antigravity.tar.gz`（`236,161,953` bytes）：`33bbb3033bc1eb97157d122200b7a6bfdf0b5fc50e0e55c5a3eca4b197f3b1f6`；主程序 `antigravity-app`（`228,826,440` bytes）：`3ba9114b7fbaafaf548f72c5d1bc86b7dc81098a85361784359c2c1199625bfc`（Electron fuses `101100011`）
  - Linux arm64 `Antigravity.tar.gz`（`227,847,739` bytes）：`0bc36375fb24025f8391bd65de7789f9c0a28c26f5f80572a5052e6cbb36a7b4`；主程序 `antigravity-app`（`220,925,320` bytes）：`cf5c8d9e1b2d6aed3fdbdfc991a119a28fb3ab89200b21dc07353fb8011fe06a`（Electron fuses `101100011`）
  - macOS arm64 `Antigravity.zip`（`241,389,207` bytes）：`33b55aaf061d48417f4c491896b35c0bdab1b53496ddb53a0382e7cef2433e09`；`Antigravity.dmg`（`262,112,035` bytes）：`a24e54fa1ba4e6ec61171ce5f3c010fd94591726ea75ab610c136b10f611098d`；macOS x64 `Antigravity.zip`（`247,151,586` bytes）：`8b40266b80019dc9c834a5a003d189a1deead60b46089e75365b607aaad46a5b`；`Antigravity.dmg`（`269,889,373` bytes）：`5677ffefbd6bf7b12f14b5904e6188111daee851783041edd24d526caf27f3d8`；`Contents/Info.plist` `ElectronAsarIntegrity`（arm64 与 x64 一致）：`46821a905622ba47d052f0f236db628fe6001009ea02a60b484a8a7522a68bdd`
  - Windows x64 `Antigravity-x64.exe`（`195,979,688` bytes）：`828623bfa7abcf536e19dfc695cc586e05b50552138cc5b2c9ea1f2bc6f5c3b8`；解包 `Antigravity.exe`（`246,746,776` bytes）：`da07a960695bceb3b8bb9aac00e02b29ac8ea9503d4ab2314bdd24af458337cd`（Electron fuses `101100011`）
  - Windows arm64 `Antigravity-arm64.exe`（`176,932,704` bytes）：`590ea802d9475ff0e2cd378b2d06689e9796cbc5732dccb8f836f207e9213880`；解包 `Antigravity.exe`（`227,053,208` bytes）：`4ac3a9d61eabd1b48b7580f4bc505b13d835829a5c38bea7b3e3a71517d94e4e`（Electron fuses `101100011`）
  - 7 个目标 Electron 脚本 SHA-256（12 条核心 + 19 条可选 = **31 条**替换规则全部精确唯一命中，零跳过）：
    - `dist/preload.js`（`97,328` bytes）：`edeae07dc42cabebfa3490673bf15c91ae2dfc2d77700895847b03595dda02de`（1 条核心）
    - `dist/main.js`（`48,121` bytes）：`e725cb857f787ff2ac97f29b7d8d14767f90b935d78d64dc64c341dc5a4702a9`（10 条核心）
    - `dist/tray.js`（`6,981` bytes，8 空格缩进）：`7bd3c220612fc9d67f545445eeb740df1a8a98c4948e14757222187b9dc8692e`（1 条核心）
    - `dist/cablev2.js`（`78,667` bytes）：`fc108fab352d23b016ccdd8f31d73f17248b437957c46e009abe0935065ab8e1`（1 条可选）
    - `dist/computer/desktopTrayController.js`（`17,126` bytes）：`30a9e270db7f8491fe5f0861a6343bb249f7b696d88468dcb5fd57af539d6aa8`（7 条可选）
    - `dist/menu.js`（`15,349` bytes）：`f3fd85a0a37228287e5e73d353b6b1c70762b86a6bcefac170c03e0a290144b9`（4 条可选）
    - `dist/updater.js`（`16,390` bytes）：`8f6caf943af19dc5531da69d124dcc173e6fc3f1d3c57b798a35a016cca8cf44`（7 条可选）
  - 内置 `swarm_board.html`（`17,577` bytes，SHA-256 `212e8efc0472ae91537c919fb503490c7bcd4a9e18a28dad80602f7a9cfd72fb`）与 `2.39.0`–`2.42.0` 逐字节一致；内嵌 Web UI `/main.js`（`15,820,699` bytes，SHA-256 `3daa6e17dce5426b6ce4672f7603f8bb2d0fb0b1e13eca01ae42e1f5e7710fa7`）对应 `/i18n/en.json`（`596,343` bytes，7,577 条，SHA-256 `1526c5bae6c99a966d43830268b3e027dc7a7fa272ea8694f429a99642326979`，相较 `2.42.0` 新增 362 条、修改 0 条、移除 96 条）。
- **产物与离线测试**（`npm run build:payloads` / `npm test` / `npm run build`）：
  - 主词库：**3,559** 条精确词条 + **272** 条动态规则；Swarm 词库：**156** 条专用精确词条 + **11** 条规则；`desktopFingerprint: "3.0.14-972768717e3e"`，`swarmFingerprint: "3.0.14-ec7d8b6badd5"`，`bundleFingerprint: "3.0.14-82a5436eb667"`；内置 `payload_sha256`：`a0d8598ef42422d59ba0fc7d6d81d84daba368c105a4f3b1939cba1b92a16f0a`。
  - **JS DOM / Swarm / 维护脚本 / 漂移测试**：**55 / 55** 通过；**Rust 单测 (`cargo test`)**：**34 / 34** 通过（涵盖 `2.43.0` 三平台精确匹配、安装与还原闭环，及 `is_native_ui_tested` 断言：`Darwin: true`、`Linux: true`、`Win32: false`）。
  - **漂移检测 (`tools/drift-detector.mjs`)**：
    - `2.43.0` `app.asar`：`212` 文件 / `719` 候选 / `3` 精确命中 / `0` 规则命中 / `falsePositiveCount: 0`；
    - `2.43.0` `/i18n/en.json`（含单层 ICU 复数展开）：`1` 文件 / `4,217` 候选 / `2,593` 精确 + `96` 规则命中（覆盖率 `63.77%`） / `falsePositiveCount: 0`；
    - `2.43.0` `/main.js`：`1` 文件 / `5,839` 候选 / `270` 精确 + `1` 规则命中 / `falsePositiveCount: 0`。
  - **六构建解包离线 `agy-zh doctor --app ...`**：Linux x64 / arm64（`native_ui_tested: true`）、macOS arm64 / x64（`native_ui_tested: true`）、Windows x64 / arm64（`native_ui_tested: false`）全部退出码 `0`，均报告 `tool_version: "3.0.14"`、`version: "2.43.0"`、`compatibility_mode: "verified"`、`main_swarm_hook: true` 与 `12 core + 19 optional = 31` 锚点全命中（零跳过）。

### 2. Linux x64 真实桌面实测结果（Instabox `box-57bcb3` · Debian GNU/Linux 13 x86_64 · XFCE · `DISPLAY=:1`）
- **环境说明与数据保护**：测试全程在 `tmpfs` 隔离目录 `/tmp/ag-2.43.0-work/` 执行（`/data` 占用率 `91%`，避免额外落盘），未触碰既有 `/data/workspace/ag-2.38.0-test/`（含 `signed-in-profile` 与运行中 `PID 585008`）。测试前核实 `/opt/Antigravity`（原 `2.42.0`，`app.asar` SHA-256 `bbf8e02cfd449ce29ea0f3276dfc536150321ea5c385bf1d95a436a464961d05`）无运行进程并原子重命名备份为 `/opt/Antigravity.pre-2.43.0-bak`，测试结束后逐字节还原并清理临时目录与编译缓存（`/tmp` 回落至 `1%` 占用，`PID 585008` 保持运行）。
- **远程构建与单测**：同步源码至 `/tmp/ag-2.43.0-work/patch`，执行 `npm ci --ignore-scripts`、`npm run test:js`（55 / 55 通过）、`cargo test`（34 / 34 通过）与 `cargo build --release`（`agy-zh 3.0.14`），全部退出码 `0`。
- **静态 ASAR 补丁全生命周期**（`/opt/Antigravity`，独立临时配置 `/tmp/ag-2.43.0-static-profile`，端口 `41243`）：
  1. `agy-zh doctor`（自动探测 `/opt/Antigravity`）：退出码 `0`，`version: "2.43.0"`，`compatibility_mode: "verified"`，`patched: false`，`native_ui_tested: true`，31 条锚点全命中。
  2. 非 root `agy-zh install`：退出码 `1`（权限保护拦截）。
  3. `sudo agy-zh install`：退出码 `0`，`patched: true`，`patch_generation: "v3"`，补丁后 `app.asar` SHA-256 `8676b66ef393d018275d609cac21e035f656a03b4714e9ddf7d04a6a0b998a94`；安装后 `doctor` 退出码 `0`。
  4. 在 `DISPLAY=:1` 启动 `/opt/Antigravity/antigravity-app`：登录引导页初始为中文（`欢迎使用 Antigravity` / `通过 Google 继续` / `使用企业 SSO` / `遇到问题？请告诉我们`、悬浮球 `中文 · 开`、`apiVersion: "3.0.14"`、`apiMode: "static"`、`apiFingerprint: "3.0.14-972768717e3e"`、`exceptionsCount: 0`）；点击悬浮球切至英文（`中文 · 关`，`Welcome to Antigravity` / `Continue with Google` / `Use enterprise SSO` / `Having trouble? Let us know`）；再次点击切回中文并展开企业 SSO 表单（`使用 SSO 登录`）渲染正常。
  5. 运行态保护：`sudo agy-zh restore`（运行中）：退出码 `1`（针对 `antigravity-app` 进程的运行态拦截）。
  6. 仅终止本次测试实例后重启 `/opt/Antigravity/antigravity-app`：重启后持续保持中文（`欢迎使用 Antigravity`、悬浮球 `中文 · 开`、`exceptionsCount: 0`）。
  7. 终止测试实例后 `sudo agy-zh restore`：退出码 `0`，`/opt/Antigravity/resources/app.asar` 逐字节恢复原版 `2.43.0` SHA-256 `817d08c3ddaf271b6f024dab73c15f6f2b05b65a6e88f840603c5c2a3b3b850f`，备份与状态文件移除，还原后 `doctor` 退出码 `0`（`patched: false`）；随后 `/opt/Antigravity` 恢复为测试前原版 `2.42.0`（`bbf8e02cfd449ce29ea0f3276dfc536150321ea5c385bf1d95a436a464961d05`）。
- **动态 CDP 模式与 `.desktop` 快捷方式**（`/tmp/ag-2.43.0-work/Antigravity-x64`，独立临时配置 `/tmp/ag-2.43.0-dynamic-profile`，端口 `41183`）：
  1. 启动原版 `2.43.0` (`antigravity-app`) 后执行 `agy-zh run --app ... --port 41183`（退出码 `0`，`status: "started"`；幂等复调返回 `status: "already_running"`）与 `agy-zh doctor --app ...`（退出码 `0`，`patched: false`，`cdp_daemon_running: true`，`cdp_endpoint_reachable: true`）。
  2. 验证 `window.__antigravity_chinese_patch__`（`apiVersion: "3.0.14"`、`apiMode: "cdp"`、`apiFingerprint: "3.0.14-972768717e3e"`、`enabled: true`、`中文 · 开`、`exceptionsCount: 0`）及中英文双向实时切换（`欢迎使用 Antigravity` ↔ `Welcome to Antigravity` ↔ `欢迎使用 Antigravity` + 企业 SSO 展开表单）。
  3. 执行 `agy-zh stop`（退出码 `0`，`cdp_daemon_running: false`）；重新 `agy-zh run --app ... --port 41183` 后终止测试客户端，守护进程在第 2 次轮询自动退出（`cdp_daemon_running: false`）。
  4. 隔离 `XDG_DATA_HOME=/tmp/ag-2.43.0-xdg` 与 `AGY_ZH_CONFIG_DIR=/tmp/ag-2.43.0-cfg` 执行 `agy-zh shortcut --app ...` 创建与 `--remove` 移除均退出码 `0`，原版 `app.asar` SHA-256 全程维持 `817d08c3ddaf271b6f024dab73c15f6f2b05b65a6e88f840603c5c2a3b3b850f`。
- **未触发项说明**：隔离测试 profile 无登录凭据，因此 Linux 已登录工作区 2.43.0 新页面（`Usage` / `Devices` 设置、对话目录导航器、声明式权限弹窗、内置 WebView 设备选择器、市场切换弹窗与 Swarm iframe）未在 Linux 实机登录态触发，已由 55 项 JSDOM 自动化回归测试覆盖。

### 3. macOS arm64 隔离副本实机实测结果（APFS CoW 克隆 `/private/tmp/ag-2.43.0-mac-verify/Antigravity.app`）
- **环境与基线签名**：从本机已安装的官方 Antigravity Desktop `2.43.0`（Build `2.43.0-5263520628080640`）创建 APFS CoW 隔离副本验证，全程未修改或中断 `/Applications/Antigravity.app`。克隆前后 `codesign --verify --deep --strict` 与 `spctl -a -vv` 均通过（`accepted`、`source=Notarized Developer ID`、`origin=Developer ID Application: Google LLC (EQHXZ8M8AV)`）；`doctor` 退出码 `0`（`tool_version: "3.0.14"`、`version: "2.43.0"`、`compatibility_mode: "verified"`、`native_ui_tested: true`、`main_swarm_hook: true`、31 条锚点全命中、`payload_sha256: "a0d8598ef42422d59ba0fc7d6d81d84daba368c105a4f3b1939cba1b92a16f0a"`）。
- **CDP 动态挂载模式（隔离 profile，端口 `53243`）**：
  - `agy-zh run --app ... --port 53243` 退出码 `0`（`status: "started"`），幂等复调返回 `status: "already_running"`；`doctor` 确认 `patched: false`、`cdp_daemon_running: true`、`cdp_endpoint_reachable: true`；
  - 主界面实测确认 `apiVersion: "3.0.14"`、`apiMode: "cdp"`、`apiFingerprint: "3.0.14-972768717e3e"`、`exceptionsCount: 0`，侧边栏与主控件中英文双向实时切换准确（`新建对话` / `自动化` / `插件（Plugins）` / `空闲` / `再显示 N 项` / `设置` / `中文 · 开` ↔ `New Conversation` / `Automations` / `Plugins` / `Idle` / `Show N More` / `Settings` / `中文 · 关`），且会话标题、工作区目录等用户数据保持原文不被误译；
  - `agy-zh stop` 退出码 `0`（`cdp_daemon_running: false`）；重新挂载后关闭隔离客户端，守护进程自动退出（`cdp_daemon_running: false`）；原版 `app.asar` 保持零修改。
- **静态 ASAR 模式与无损签名恢复（隔离 profile，端口 `53244` / `53245`）**：
  - 缺省参数 `agy-zh install --app ...` 被签名护栏拦截（退出码 `1`）；`agy-zh install --app ... --acknowledge-signature-change --allow-local-library-loading` 退出码 `0`（`patch_generation: "v3"`），补丁后 `app.asar` SHA-256 `8676b66ef393d018275d609cac21e035f656a03b4714e9ddf7d04a6a0b998a94`（与 Linux x64 静态补丁产物逐字节一致）；
  - 端口 `53244` 实测 `apiVersion: "3.0.14"`、`apiMode: "static"`、`apiFingerprint: "3.0.14-972768717e3e"`、`exceptionsCount: 0`，主导航栏双向切换（`中文 · 开` ↔ `中文 · 关` ↔ `中文 · 开`）通过；运行态 `agy-zh restore --app ...` 被安全拦截（退出码 `1`）；端口 `53245` 重启持续保持中文状态（`中文 · 开`、`exceptionsCount: 0`）；
  - 关闭隔离实例后执行 `agy-zh restore --app ...`（退出码 `0`），`app.asar` 逐字节恢复原版 SHA-256 `817d08c3ddaf271b6f024dab73c15f6f2b05b65a6e88f840603c5c2a3b3b850f`，`codesign --verify --deep --strict` 与 `spctl -a -vv` 全部恢复通过（`source=Notarized Developer ID`、`origin=Developer ID Application: Google LLC (EQHXZ8M8AV)`），`doctor` 恢复 `patched: false` / `state_present: false` / `cdp_daemon_running: false`；测试结束后自动清理隔离副本。

### 4. Windows 平台状态（未实测 · 待手工测试验收）
- **Windows（`windows-x64` / `windows-arm64`）**：已完成 `2.43.0-5263520628080640` 官方 SFX 包与解包 `Antigravity.exe` / `app.asar` 指纹及离线 `agy-zh doctor` 校验；**本次 `3.0.14` 尚未在 Windows 真机桌面实测**，`native_ui_tested` 为 `false`（`native_ui_tested_platforms` 不包含 `win32`），待手工测试验收。

## 2026-12-19 · Desktop 2.42.0 / agy-zh 3.0.13（macOS arm64 与 Linux x64 桌面实测通过；Windows 待手工测试验收）

### 1. 测试环境、包指纹与本地离线门禁
- **分支 / 工作区**：`compat/antigravity-2.42.0-auto`（已 fast-forward 合并至 `main` 并随 `v3.0.14` 一并发布）。
- **目标发行版**：官方 **Antigravity Desktop `2.42.0-6194469217894400`**（非 `agy` CLI、非 Antigravity IDE）。
  - 跨平台 `resources/app.asar` SHA-256（Linux x64 / Linux arm64 / macOS arm64 / macOS x64 / Windows x64 / Windows arm64 六个构建逐字节一致，`8,260,069` bytes）：`bbf8e02cfd449ce29ea0f3276dfc536150321ea5c385bf1d95a436a464961d05`
  - Linux x64 `Antigravity.tar.gz`（`234,426,772` bytes）：`3d676365baf5620584ddd81e14f25b62d6886f8dd75305ec06d2827cbf8987b2`；主程序自 `2.42.0` 更名为 **`antigravity-app`**（`228,826,440` bytes）：`3ba9114b7fbaafaf548f72c5d1bc86b7dc81098a85361784359c2c1199625bfc`（Electron fuses `101100011`）
  - Linux arm64 `Antigravity.tar.gz`（`226,212,103` bytes）：`0c1208bbbdaec55b5df080f0964d0ad9175d13e3d70def82fe4858d549d89175`；主程序 **`antigravity-app`**（`220,925,320` bytes）：`cf5c8d9e1b2d6aed3fdbdfc991a119a28fb3ab89200b21dc07353fb8011fe06a`（Electron fuses `101100011`）
  - macOS arm64 `Antigravity.zip`（`238,396,360` bytes）：`2c3162c30067bccf52af6ccfbb71488fadf3edb3b118576128154c57b07a4a2f`；`Antigravity.dmg`（`258,847,490` bytes）：`b09381027574fc6a62a7fe1c4ea626007212fbe8084797116469e3c7701f1f58`；macOS x64 `Antigravity.zip`（`243,812,562` bytes）：`b450eba36c6a52be2c0fbc14dbf3a901439067daa003b675bfa424f8c144ce3e`；`Antigravity.dmg`（`266,145,460` bytes）：`fce6ba76a26e2352b6da336230dc36f7cb482d564430c6422f9aa411d98337ad`；`Info.plist` `ElectronAsarIntegrity`（arm64 与 x64 一致）：`32761dc3c8fffe169b1dc5b2bc799d9863ae9dc7ef17d1cb86452da50c28349e`
  - Windows x64 `Antigravity-x64.exe`（`194,475,608` bytes）：`6f166f858139d01d7bcc1bd42a495e0279dcca3837d1bee5853347f22798e587`；解包 `Antigravity.exe`（`246,746,776` bytes）：`f9287a7e2f7e3b2f9466feaa93882bbd371579762472a4dce72ba90e037035db`（Electron fuses `101100011`）
  - Windows arm64 `Antigravity-arm64.exe`（`175,541,952` bytes）：`b8cb476611db813ead2a020ea6fedc20315ae1965c23992fff70f427e1f357cb`；解包 `Antigravity.exe`（`227,053,208` bytes）：`337a5de43157944cb40b3e1954b74ca757885b4d0bef347817178f1a79e32cb1`（Electron fuses `101100011`）
  - 7 个目标 Electron 脚本 SHA-256（12 条核心 + 19 条可选 = **31 条**替换规则全部精确唯一命中，零跳过）：
    - `dist/preload.js`（`96,266` bytes）：`dd9d29caf3b5d9c31bb5bb31101cf0909a71681519069862f82c0ae963d71cd8`（1 条核心）
    - `dist/main.js`（`48,029` bytes）：`603bb7bdfd0809d0da3e5ec282efe1de8469f9c6765c46042b5d01fa341eee09`（10 条核心）
    - `dist/tray.js`（`6,981` bytes，8 空格缩进）：`7bd3c220612fc9d67f545445eeb740df1a8a98c4948e14757222187b9dc8692e`（1 条核心）
    - `dist/cablev2.js`（`78,667` bytes）：`fc108fab352d23b016ccdd8f31d73f17248b437957c46e009abe0935065ab8e1`（1 条可选）
    - `dist/computer/desktopTrayController.js`（`17,126` bytes）：`30a9e270db7f8491fe5f0861a6343bb249f7b696d88468dcb5fd57af539d6aa8`（7 条可选）
    - `dist/menu.js`（`14,885` bytes）：`724dc8d6363560785a779a32d1347422fb141b1c06f9af9ed7cbe5e97370af4d`（4 条可选）
    - `dist/updater.js`（`16,390` bytes）：`8f6caf943af19dc5531da69d124dcc173e6fc3f1d3c57b798a35a016cca8cf44`（7 条可选）
  - 内置 `swarm_board.html`（`17,577` bytes，SHA-256 `212e8efc0472ae91537c919fb503490c7bcd4a9e18a28dad80602f7a9cfd72fb`）与 `2.41.0` / `2.39.0` 逐字节一致；内嵌 Web UI `/main.js`（`15,497,402` bytes，SHA-256 `99440909c1456a2bfd01f9c5afd20f7df7e9cef1efe98c496e40aa7a5e3990d2`）对应 `/i18n/en.json`（`572,399` bytes，7,311 条，SHA-256 `e832c4065dc232d9356ae8b9e2dee0cae61c6d1b1072f65158278449a158e0b0`）。
- **产物与离线测试**（`npm run build:payloads` / `npm test` / `cargo build --release`）：
  - 主词库：**3,361** 条精确词条 + **235** 条动态规则（macOS 真机实测期间在初始 `3,355` 条基础上修复设置侧边栏 `System` 分组标题误译并补齐 6 条可见词条与 `Show N More` 大小写规则）；Swarm 词库：**156** 条专用精确词条 + **11** 条规则；`desktopFingerprint: "3.0.13-97758b471aa5"`，`swarmFingerprint: "3.0.13-11d10cd8cae4"`，`bundleFingerprint: "3.0.13-b215cabb3195"`；最终内置 `payload_sha256`：`25a34a026247782aedb0856eb4b6dce4c52839eab2f1d33657217e565bf2ece8`。
  - **JS DOM / Swarm / 维护脚本 / 漂移测试**：**54 / 54** 通过；**Rust 单测 (`cargo test`)**：**34 / 34** 通过（涵盖 `2.42.0` 三平台精确匹配、Linux `antigravity-app` 与旧版 `antigravity` 双向目录探测/进程识别/安装与还原，及 `is_native_ui_tested` 断言：`Linux: true`、`Darwin: true`、`Win32: false`）。
  - **漂移检测 (`tools/drift-detector.mjs`)**：
    - `2.42.0` `app.asar`：`211` 文件 / `630` 候选 / `3` 精确命中 / `0` 规则命中 / `falsePositiveCount: 0`；
    - `2.42.0` `/i18n/en.json`（含单层 ICU 复数展开）：`1` 文件 / `4,088` 候选 / `2,425` 精确 + `102` 规则命中（覆盖率 `61.82%`） / `falsePositiveCount: 0`；
    - `2.42.0` `/main.js`：`1` 文件 / `6,525` 候选 / `310` 精确 + `1` 规则命中 / `falsePositiveCount: 0`。
  - **六构建解包离线 `agy-zh doctor --app ...`**：Linux x64 / arm64（`native_ui_tested: true`）、macOS arm64 / x64（`native_ui_tested: false`）、Windows x64 / arm64（`native_ui_tested: false`）均退出码 `0`，报告 `version: "2.42.0"`、`compatibility_mode: "verified"`、`main_swarm_hook: true` 与 `12 core + 19 optional = 31` 锚点全命中（零跳过）。

### 2. Linux x64 真实桌面实测结果（Instabox `box-57bcb3` · Debian GNU/Linux 13 x86_64 · XFCE · `DISPLAY=:1`）
- **环境说明与数据保护**：经 `instabox ls --json` 核实当前账号下唯一在线且获授权的目标为 `box-57bcb3`（`id: m_agqwojjpcufor6mhpejglugygq`，Debian GNU/Linux 13 x86_64、XFCE、`Xvnc :1`、`DISPLAY=:1`；历史记录中的 `box-856891` 已不存在）。测试全程在独立目录 `/data/workspace/ag-2.42.0-auto-test/` 与 `/tmp/ag-2.42.0-work/` 执行，未触碰既有 `/data/workspace/ag-2.38.0-test/`（含 `signed-in-profile` 与运行中 `PID 585008`）。测试前核实 `/opt/Antigravity`（原 `2.41.2`，`app.asar` SHA-256 `e15441600d9bcd1e4237c83eed0981a77425f7ff1a51335685e08fb82e8bfe63`）无运行进程并原子重命名备份为 `/opt/Antigravity.pre-2.42.0-bak`，测试结束后逐字节还原并清理所有临时目录、profile、测试进程及远端 Rust 构建缓存。
- **远程构建与单测**：同步源码至 `/data/workspace/ag-2.42.0-auto-test/patch`，执行 `npm ci --ignore-scripts`（退出码 `0`）、`npm run test:js`（54 / 54 通过，退出码 `0`）、`cargo test --release`（34 / 34 通过，退出码 `0`）与 `cargo build --release`（`agy-zh 3.0.13`，退出码 `0`）。
- **静态 ASAR 补丁全生命周期**（`/opt/Antigravity`，独立临时配置 `/tmp/ag-2.42.0-auto-static-profile`，端口 `41242`）：
  1. `agy-zh doctor`（免 `--app` 自动探测含 `antigravity-app` 的 `/opt/Antigravity`）：退出码 `0`，`version: "2.42.0"`，`compatibility_mode: "verified"`，`patched: false`，`native_ui_tested: true`，31 条锚点全命中。
  2. 非 root `agy-zh install`：退出码 `1`（权限保护拦截 `Insufficient permissions to modify /opt`）。
  3. `sudo agy-zh install`：退出码 `0`，`patched: true`，`patch_generation: "v3"`，补丁后 `app.asar` SHA-256 `a1978b71de0dd770b745e51a61a8e9e2cdd117398d113fce1819abbe3a316337`；安装后 `doctor` 退出码 `0`。
  4. 在 `DISPLAY=:1` 启动 `/opt/Antigravity/antigravity-app`（`xwininfo` 确认真实 X11 窗口 `0x1800004 "Antigravity": ("antigravity-app" "antigravity-app") 929x900`）：登录引导页初始为中文（`欢迎使用 Antigravity` / `通过 Google 继续` / `使用企业 SSO` / `遇到问题？请告诉我们`、悬浮球 `中文 · 开`、`apiVersion: "3.0.13"`、`apiMode: "static"`、`apiFingerprint: "3.0.13-b33f39eba01a"`、`exceptionsCount: 0`）；点击悬浮球切至英文（`中文 · 关`，`Welcome to Antigravity` / `Continue with Google` / `Use enterprise SSO` / `Having trouble? Let us know`）；再次点击切回中文并展开企业 SSO 表单（`使用 SSO 登录`）渲染正常。
  5. 运行态保护：`sudo agy-zh restore`（运行中）：退出码 `1`（针对 `antigravity-app` 进程的运行态安全拦截 `Quit Antigravity completely before patching or restoring, then retry`）。
  6. 仅终止本次测试实例后重启 `/opt/Antigravity/antigravity-app`：重启后持续保持中文状态（`欢迎使用 Antigravity`、悬浮球 `中文 · 开`、`exceptionsCount: 0`）。
  7. 终止测试实例后 `sudo agy-zh restore`：退出码 `0`，`/opt/Antigravity/resources/app.asar` 逐字节恢复原版 `2.42.0` SHA-256 `bbf8e02cfd449ce29ea0f3276dfc536150321ea5c385bf1d95a436a464961d05`，备份与状态文件移除，还原后 `doctor` 退出码 `0`（`patched: false`）；随后将 `/opt/Antigravity` 恢复为测试前原版 `2.41.2`（`e15441600d9bcd1e4237c83eed0981a77425f7ff1a51335685e08fb82e8bfe63`）。
- **动态 CDP 模式与 `.desktop` 快捷方式**（`/tmp/ag-2.42.0-work/Antigravity-x64`，独立临时配置 `/tmp/ag-2.42.0-auto-dynamic-profile`，端口 `41182`）：
  1. 启动原版 `2.42.0` (`antigravity-app`) 后执行 `agy-zh run --app ... --port 41182`（退出码 `0`，`pid: 782860`）与 `agy-zh doctor --app ...`（退出码 `0`，`patched: false`，`cdp_daemon_running: true`，`cdp_endpoint_reachable: true`）。
  2. 验证 `window.__antigravity_chinese_patch__`（`apiVersion: "3.0.13"`、`apiMode: "cdp"`、`apiFingerprint: "3.0.13-b33f39eba01a"`、`enabled: true`、`中文 · 开`、`exceptionsCount: 0`）以及中英文双向实时切换（`欢迎使用 Antigravity` ↔ `Welcome to Antigravity` ↔ `欢迎使用 Antigravity` + 企业 SSO 展开表单）。
  3. 执行 `agy-zh stop`（退出码 `0`，`doctor` 确认 `cdp_daemon_running: false`）；重新 `agy-zh run --app ... --port 41182`（退出码 `0`，`pid: 782896`）后关闭本次客户端，守护进程在 `~2s` 内自动退出（`doctor` 退出码 `0`，`cdp_daemon_running: false`）。
  4. 隔离 `XDG_DATA_HOME=/tmp/ag-2.42.0-auto-xdg` 与 `AGY_ZH_CONFIG_DIR=/tmp/ag-2.42.0-auto-cfg` 执行 `agy-zh shortcut --app ...` 创建与 `--remove` 移除均退出码 `0`，原版 `app.asar` SHA-256 全程维持 `bbf8e02cfd449ce29ea0f3276dfc536150321ea5c385bf1d95a436a464961d05`，存量 `PID 585008` 全程未受影响。
- **证据路径与未触发项说明**：
  - 远端日志与截图（`box-57bcb3:/data/workspace/ag-2.42.0-auto-test/evidence-2.42.0/`）：`npm-ci-2.42.0.log`、`tests-js-2.42.0.log`、`tests-rust-2.42.0.log`、`build-2.42.0.log`、`opt-backup-before.txt`、`official-tar-sha256.txt`、`sha256-before.txt`、`static-install.log`、`static-app.log`、`static-window-1.log`、`static-toggle-and-guard.log`、`static-app-restart.log`、`static-window-2.log`、`static-restart-and-restore.log`、`dynamic-sha256-before.txt`、`dynamic-app.log`、`dynamic-window.log`、`dynamic-run.log`、`dynamic-ui-verify.log`、`dynamic-stop-rerun.log`、`cleanup-and-restore.log`。
  - 7 张实机桌面截图：`linux-2.42.0-static-zh-1.png`、`linux-2.42.0-static-en.png`、`linux-2.42.0-static-zh-2.png`、`linux-2.42.0-static-restart-zh.png`、`linux-2.42.0-dynamic-zh-1.png`、`linux-2.42.0-dynamic-en.png`、`linux-2.42.0-dynamic-zh-2.png`（已拉取至本地 `/tmp/ag-2.42.0-screenshots/` 并逐张目视核验渲染清晰、切换准确、无排版破损）。
  - 因本次授权测试禁止新增或自动获取登录凭据，`box-57bcb3` 隔离测试 profile 无登录态，因此 **Linux 已登录工作区 2.42.0 新页面（新版设置分组、自定义 MCP 服务器向导、插件自动更新与审核浮层、远程控制配对弹窗、原生音频听写提示、浏览器操控建议、上传文件权限详情、媒体查看器缩放）及内置 Swarm iframe 未在 Linux 实机登录态触发**（已通过 54 项 JSDOM 自动化回归测试覆盖）。

### 3. macOS arm64 本机真机实测结果（`/Applications/Antigravity.app`）
- **升级与基线签名**：经 `ShipIt` 从 `2.41.2` 无损升级至官方 Antigravity Desktop `2.42.0`（Build `2.42.0-6194469217894400`），原版 `app.asar` SHA-256 `bbf8e02cfd449ce29ea0f3276dfc536150321ea5c385bf1d95a436a464961d05`，`codesign --verify --deep --strict` 与 `spctl -a -vv` 均通过（`source=Notarized Developer ID`、`origin=Developer ID Application: Google LLC (EQHXZ8M8AV)`）。
- **真机实测修复项**：首次 CDP 探测定位到 `2.42.0` 设置侧边栏 `<nav data-testid="settings-sidebar">` 的 `<h2>System</h2>` 分组标题被 `"System": "跟随系统"` 误译为「跟随系统」，以及 6 条可见英文文案（`Input Box`、`Search Settings`、`Side Question Selection`、`Device name`、`Environments` 描述及 `Never exposed inside your environment. Injected by the proxy only on requests to allowed hosts.`）与侧边栏 `Show 185 More` 大小写规则。已按上下文限定方式在 `scanner.js` + `translator.js` 修正设置侧边栏 `System` → `系统`（保留主题选项 `System` → `跟随系统`），补齐 6 条精确词条、`media-show-n-more` 大小写正则及 JSDOM 双向回归断言。
- **单测与 `doctor`**：`npm run build:payloads`、`npm test`（JS **54 / 54** + Rust **34 / 34**）与 `cargo build --release` 全部通过；`./target/release/agy-zh doctor` 退出码 `0`（`platform: "darwin"`、`version: "2.42.0"`、`compatibility_mode: "verified"`、`native_ui_tested: true`、`main_swarm_hook: true`、12 核心 + 19 可选 = **31 条**锚点全命中、`payload_sha256: "25a34a026247782aedb0856eb4b6dce4c52839eab2f1d33657217e565bf2ece8"`）。
- **CDP 动态挂载模式（隔离 profile `/tmp/ag-2.42.0-mac-test/cdp-profile`，端口 `53242`）**：
  - `agy-zh run --port 53242` 退出码 `0`（`status: "started"`），幂等复调返回 `status: "already_running"`；`doctor` 确认 `patched: false`、`cdp_daemon_running: true`、`cdp_endpoint_reachable: true`、`cdp_port: 53242`；
  - 主工作区（`apiVersion: "3.0.13"`、`apiMode: "cdp"`、`apiFingerprint: "3.0.13-97758b471aa5"`、`新建对话` / `再显示 185 项` / `中文 · 开`）、设置侧边栏（`偏好设置` / `智能体` / `系统` / `项目` / `未归入项目` ↔ `Preferences` / `Agent` / `System` / `Projects` / `Not in Project`）、`通用`（`输入框`）、`快捷键`（`搜索设置` / `针对选中内容发起追问`）、`运行环境`（`设备名称` 及两段说明文案）与 `插件（Plugins）` 市场均正常汉化且双向实时切换正常、全程 `exceptionsCount: 0`；当前隔离测试窗口未出现活跃 Swarm iframe、待更新插件触发器或自定义 MCP 向导按钮（已由 54 项 JSDOM 自动化回归测试覆盖）；
  - `agy-zh stop` 退出码 `0`（`cdp_daemon_running: false`）；重新挂载后通过 `osascript` 优雅退出客户端，守护进程在 `~2s` 内自动退出（`cdp_daemon_running: false`）；原版 `app.asar` SHA-256 保持未修改。
- **隔离 `shortcut` 实测**：通过 `--output` 与 `--bin-dir` 隔离目录执行创建与 `--remove` 均退出码 `0`（生成完整 `Antigravity 中文.app` 与稳定副本，未改动现有 `/Applications/Antigravity 中文.app`）。
- **静态 ASAR 模式与无损签名恢复（隔离 profile `/tmp/ag-2.42.0-mac-test/static-profile`，端口 `53243` / `53244`）**：
  - 缺省参数 `agy-zh install` 被签名护栏拦截（退出码 `1`）；`agy-zh install --acknowledge-signature-change --allow-local-library-loading` 退出码 `0`（`patch_generation: "v3"`），补丁后 `app.asar` SHA-256 `85cf18014e2af377575a5067fcbccf93fe7a00927be0117323cda04b501ed501`；
  - 端口 `53243`（`Electron Isolated Context`，`apiVersion: "3.0.13"`、`apiMode: "static"`、`apiFingerprint: "3.0.13-97758b471aa5"`）主界面与设置侧边栏 `系统` / `输入框` / `再显示 185 项` / `搜索设置` / `针对选中内容发起追问` / `运行环境` / `插件市场` 双向切换通过，全程 `exceptionsCount: 0`；运行态 `agy-zh restore` 被安全拦截（退出码 `1`）；端口 `53244` 重启持续保持中文（`中文 · 开`、`再显示 185 项`、`exceptionsCount: 0`）；
  - 彻底退出后执行 `agy-zh restore`（退出码 `0`）逐字节恢复原版 `app.asar`（`bbf8e02cfd449ce29ea0f3276dfc536150321ea5c385bf1d95a436a464961d05`），`codesign --verify --deep --strict` 与 `spctl -a -vv` 全部恢复通过（`source=Notarized Developer ID`、`origin=Developer ID Application: Google LLC (EQHXZ8M8AV)`），`doctor` 恢复 `patched: false` / `state_present: false` / `cdp_daemon_running: false`。

### 4. Windows 平台状态（未实测 · 待主人手工测试验收）
- **Windows（`windows-x64` / `windows-arm64`）**：已完成 `2.42.0-6194469217894400` 官方 SFX 包与解包 `Antigravity.exe` / `app.asar` 指纹及离线 `agy-zh doctor` 校验；**本次 `3.0.13` 尚未在 Windows 真机桌面实测**，`native_ui_tested` 为 `false`（`native_ui_tested_platforms` 不包含 `win32`），待主人手工测试验收。

## 2026-12-17 · Desktop 2.41.2 / agy-zh 3.0.13（macOS arm64 与 Linux x64 桌面实测通过；Windows 待主人手工测试验收）

### 1. 测试环境、包指纹与本地离线门禁
- **分支 / 工作区**：`compat/antigravity-2.41.2-auto`（已完成 macOS arm64 与 Linux x64 双端闭环验收并提 PR 等待人工审阅合并，未合并 `main`、未开启自动合并）。
- **目标发行版**：官方 **Antigravity Desktop `2.41.2-6477684595884032`**（非 `agy` CLI、非 Antigravity IDE）。
  - 跨平台 `resources/app.asar` SHA-256（Linux x64 / Linux arm64 / macOS arm64 / macOS x64 / Windows x64 / Windows arm64 六个官方构建逐字节一致，`7,675,748` bytes）：`e15441600d9bcd1e4237c83eed0981a77425f7ff1a51335685e08fb82e8bfe63`
  - Linux x64 `Antigravity.tar.gz`（`228,465,527` bytes）：`bc92064975789aae9fed305cc466351fc94b77a037eab8d7fd87d1111d75dd8e`；主程序 `antigravity`（`228,826,440` bytes）：`3ba9114b7fbaafaf548f72c5d1bc86b7dc81098a85361784359c2c1199625bfc`（Electron fuses `101100011`）；`resources/bin/language_server`（`267,981,800` bytes）：`dd2e945eb4966f6dd7892f52afd52e14bf4d277ee9846d039da84edb7204cecc`
  - Linux arm64 `Antigravity.tar.gz`（`220,435,456` bytes）：`6451ebb426dfc2abd3c6a840c1791e8af35eff35463c9322f2cf36e381ea0d31`；主程序 `antigravity`（`220,925,320` bytes）：`cf5c8d9e1b2d6aed3fdbdfc991a119a28fb3ab89200b21dc07353fb8011fe06a`（Electron fuses `101100011`）
  - macOS arm64 `Antigravity.zip`（`231,870,997` bytes）：`9bf4bc695b2990f5bd3e09121b47640f301102b69da2658f29c1a16a7899b5ea`；`Antigravity.dmg`（`259,027,038` bytes）：`60356ef7daa07e826567e5f6e6e2408c51acc0d0bdfca0e70996095739382ae4`；macOS x64 `Antigravity.zip`（`236,905,526` bytes）：`0b9a0973141abec59beafca75b500c7ccfe59ba26cb612677dfa53b55806bd15`；`Antigravity.dmg`（`265,875,758` bytes）：`18c735daf23004de439f34e839d83bebf55139a1a8c7cabcfde39b96d5ec02cf`；`Contents/Info.plist` `ElectronAsarIntegrity`（arm64 与 x64 一致）：`e654f9abd306fb1b9da8ee239191f7ee4ade41c433872857c975d291f2dd6bd1`
  - Windows x64 `Antigravity-x64.exe`（`188,743,552` bytes）：`bdb2ba1a905eb8d0bdbe0c3090e870ac64772328ada2dee5e16a51d43141e054`；解包 `Antigravity.exe`（`246,746,776` bytes）：`99ae8e4ea803b43f720fd3391f0a66e7caa783d20284a4b6439be6009f298482`（Electron fuses `101100011`）
  - Windows arm64 `Antigravity-arm64.exe`（`170,564,376` bytes）：`c527306f2e978c9ba49bc6ec5e36b600b0c443ecdaeea888491788f46553e14e`；解包 `Antigravity.exe`（`227,053,208` bytes）：`74ea2de90e6a84093535d88b93175a812413a0e1afbf87bd98f0ff1d96280eb3`（Electron fuses `101100011`）
  - 7 个目标 Electron 脚本 SHA-256（与 `2.41.0` 逐字节一致，12 条核心 + 19 条可选 = **31 条**替换规则全部精确唯一命中，零跳过）：
    - `dist/preload.js`（`78,307` bytes）：`9ebaff9404e0fb0f701f168997636849d473692326c1ba31e893a661e8566c77`（1 条核心）
    - `dist/main.js`（`48,337` bytes）：`ed9af603bbb848990bf43347ad01d7438895bccfa8a1217aa2d4c6b06f28ba6f`（10 条核心）
    - `dist/tray.js`（`6,981` bytes，8 空格缩进 `formatRunningAgentsLabel(count)`）：`7bd3c220612fc9d67f545445eeb740df1a8a98c4948e14757222187b9dc8692e`（1 条核心）
    - `dist/cablev2.js`（`78,667` bytes）：`fc108fab352d23b016ccdd8f31d73f17248b437957c46e009abe0935065ab8e1`（1 条可选）
    - `dist/computer/desktopTrayController.js`（`16,923` bytes）：`4721e72fa8d839e7fb1df37313e53e45ef706331148da9c82a0aa2f703c6fab3`（7 条可选）
    - `dist/menu.js`（`14,885` bytes）：`724dc8d6363560785a779a32d1347422fb141b1c06f9af9ed7cbe5e97370af4d`（4 条可选）
    - `dist/updater.js`（`16,059` bytes）：`6f8dbba51f45894e06903f9a030ff6c292df6563573750fc1f777bed4238a429`（7 条可选）
  - 内置 `swarm_board.html`（`17,577` bytes，SHA-256 `212e8efc0472ae91537c919fb503490c7bcd4a9e18a28dad80602f7a9cfd72fb`）、内嵌 Web UI `/main.js`（`14,952,541` bytes，SHA-256 `2247c7df07f9863acd02d892f42d6f7510dca8bd547743c2d544a5f427185565`）及 Chrome i18n 词表 `/i18n/en.json`（`541,036` bytes，SHA-256 `b1a549de4eddb7041a9c616c682123aa1a4e06954f449039acd6cc724ad622e4`）均与 `2.41.0` 逐字节一致。
- **产物与离线测试**（`npm run build:payloads` / `npm test` / `npm run build`）：
  - 主词库：**3,163** 条精确词条 + **148** 条动态规则；Swarm 词库：**156** 条专用精确词条 + **11** 条规则；`desktopFingerprint: "3.0.13-10c5eadafde8"`，`swarmFingerprint: "3.0.13-11d10cd8cae4"`，`bundleFingerprint: "3.0.13-71e07e90baa8"`；内置 `payload_sha256`：`e328193006c56a2274fdd6cc7c899ebc7dc5d238409d8598867467e2ab3fdeaf`。
  - **JS DOM / Swarm / 维护脚本 / 漂移测试**：**53 / 53** 通过；**Rust 单测 (`cargo test`)**：**32 / 32** 通过（涵盖 `2.41.0` 与 `2.41.2` 三平台精确匹配、安装与还原闭环，及 `2.41.2` 的 `is_native_ui_tested` 断言：`Darwin: true`、`Linux: true`、`Win32: false`）。
  - **漂移检测 (`tools/drift-detector.mjs`)**：
    - `2.41.2` `app.asar`：`202` 文件 / `446` 候选 / `4` 精确命中 / `0` 规则命中 / `falsePositiveCount: 0`；
    - `2.41.2` `/i18n/en.json`：`1` 文件 / `3,905` 候选 / `2,279` 精确 + `49` 规则命中（覆盖率 `59.62%`） / `falsePositiveCount: 0`；
    - `2.41.2` `/main.js`：`1` 文件 / `5,319` 候选 / `218` 精确 + `1` 规则命中 / `falsePositiveCount: 0`。
  - **三平台 6 构建解包离线 `agy-zh doctor --app ...`**：Linux x64 / arm64（`native_ui_tested: true`）、macOS arm64 / x64（`native_ui_tested: true`）、Windows x64 / arm64（`native_ui_tested: false`）全部退出码 `0`，均报告 `tool_version: "3.0.13"`、`version: "2.41.2"`、`compatibility_mode: "verified"`、`main_swarm_hook: true` 与 `12 core + 19 optional = 31` 锚点全命中（零跳过）。

### 2. Linux x64 真实桌面实测结果（Instabox `box-57bcb3` · Debian GNU/Linux 13 trixie x86_64 · XFCE · `DISPLAY=:1`）
- **环境核实与数据保护**：历史记录中的 `box-856891` 在当前账号下已不存在，经已有授权 `instabox ls --json` 核实当前唯一运行中且获授权的目标为 `box-57bcb3`（`id: m_agqwojjpcufor6mhpejglugygq`，Debian GNU/Linux 13 trixie x86_64、XFCE、`Xvnc :1`、`DISPLAY=:1`）。测试全程在独立目录 `/data/workspace/ag-2.41.2-auto-test/` 与 `/tmp/ag-2.41.2-*` 执行，未触碰既有 `/data/workspace/ag-2.38.0-test/`（含 `signed-in-profile` 与运行中 `PID 585008`）。测试前核实 `/opt/Antigravity`（原 `2.41.1`，`app.asar` SHA-256 `e9b27e4583b0809d7a9b209b09553bb65b31beb0e8b9ebc1857ca0a85fe1f123`）无运行进程并原子重命名备份至 `/opt/Antigravity.pre-2.41.2-backup`，测试结束后逐字节还原并清理全部临时目录、测试进程及远端 `node_modules` 与 Rust 编译缓存。
- **远程构建与单测**：同步当前 worktree 源码至 `/data/workspace/ag-2.41.2-auto-test/patch`，通过 `CARGO_TARGET_DIR=/tmp/ag-2.41.2-cargo-target` 隔离编译缓存执行 `npm ci --ignore-scripts`（退出码 `0`）、`npm test`（53 JS + 32 Rust 全通过，退出码 `0`）与 `npm run build`（`agy-zh 3.0.13`，退出码 `0`）。
- **静态 ASAR 补丁全生命周期**（`/opt/Antigravity`，独立临时配置 `/tmp/ag-2.41.2-auto-static-profile`，端口 `41242`）：
  1. `agy-zh doctor`（免 `--app` 自动探测 `/opt/Antigravity`）：退出码 `0`，`tool_version: "3.0.13"`，`version: "2.41.2"`，`compatibility_mode: "verified"`，`patched: false`，`native_ui_tested: true`，31 条锚点全命中。
  2. 非 root `agy-zh install`：退出码 `1`（权限保护拦截 `Insufficient permissions to modify /opt`）。
  3. `sudo agy-zh install`：退出码 `0`，`patched: true`，`patch_generation: "v3"`，补丁后 `app.asar` SHA-256 `d7191d89bee37f73ab821c5aca27318dfefd17df318c34ffb44a2d8a8498d2cb`；安装后 `doctor` 退出码 `0`。
  4. 在 `DISPLAY=:1` 启动 `/opt/Antigravity/antigravity`（`PID 759040`，`xwininfo` 确认真实 X11 窗口 `929x900` / `1045x769`）：登录引导页初始为中文（`欢迎使用 Antigravity` / `通过 Google 继续` / `使用企业 SSO` / `遇到问题？请告诉我们`、悬浮球 `中文 · 开`、`apiVersion: "3.0.13"`、`apiMode: "static"`、`apiFingerprint: "3.0.13-10c5eadafde8"`、`exceptionsCount: 0`）；点击 `[data-agy-zh-control]` 切至英文（`中文 · 关`，`Welcome to Antigravity` / `Continue with Google` / `Use enterprise SSO` / `Having trouble? Let us know`）；再次点击切回中文（`中文 · 开`）并展开企业 SSO 表单（`如果管理员为您提供了 Google Cloud Workforce Identity Federation URL` / `使用 SSO 登录`）。
  5. 运行态保护：`sudo agy-zh restore`（运行中）：退出码 `1`（`Stopped: Quit Antigravity completely before patching or restoring, then retry`）。
  6. 仅定向终止 `PID 759040` 后重启 `/opt/Antigravity/antigravity`（`PID 759250`）：重启后持续保持中文状态（`欢迎使用 Antigravity`、悬浮球 `中文 · 开`、`exceptionsCount: 0`）。
  7. 定向终止 `PID 759250` 后 `sudo agy-zh restore`：退出码 `0`，`/opt/Antigravity/resources/app.asar` 逐字节恢复原版 `2.41.2` SHA-256 `e15441600d9bcd1e4237c83eed0981a77425f7ff1a51335685e08fb82e8bfe63`，备份目录与状态文件已移除，还原后 `doctor` 退出码 `0`（`patched: false`，`state_present: false`）。
- **动态 CDP 模式与 `.desktop` 快捷方式**（`/tmp/ag-2.41.2-auto-work/Antigravity-x64`，独立临时配置 `/tmp/ag-2.41.2-auto-dynamic-profile`，端口 `41182`）：
  1. 在 `DISPLAY=:1` 启动原版 `2.41.2`（`PID 759459`，`xwininfo` 确认真实 X11 窗口 `929x900` / `1045x769`）后执行 `agy-zh run --app ... --port 41182`（退出码 `0`，`pid: 759598`）与 `agy-zh doctor --app ...`（退出码 `0`，`patched: false`，`cdp_daemon_running: true`，`cdp_endpoint_reachable: true`）。
  2. 验证 `window.__antigravity_chinese_patch__`（`apiVersion: "3.0.13"`、`apiMode: "cdp"`、`apiFingerprint: "3.0.13-10c5eadafde8"`、`enabled: true`、`中文 · 开`、`exceptionsCount: 0`）以及中英文双向实时切换（`中文 · 开` ↔ `中文 · 关` ↔ `中文 · 开` + 企业 SSO 展开表单）。
  3. 执行 `agy-zh stop`（退出码 `0`，`doctor` 确认 `cdp_daemon_running: false`）；重新 `agy-zh run --app ... --port 41182`（退出码 `0`，`pid: 759643`），随后定向关闭客户端 `PID 759459`，守护进程自动退出（`doctor` 退出码 `0`，`cdp_daemon_running: false`）。
  4. 隔离 `XDG_DATA_HOME=/tmp/ag-2.41.2-auto-xdg` 与 `AGY_ZH_CONFIG_DIR=/tmp/ag-2.41.2-auto-cfg` 执行 `agy-zh shortcut --app ...`（退出码 `0`，生成 `antigravity-zh.desktop`）与 `agy-zh shortcut --remove`（退出码 `0`，已移除），并核验原版 `app.asar` SHA-256 全程维持 `e15441600d9bcd1e4237c83eed0981a77425f7ff1a51335685e08fb82e8bfe63`。
- **测试环境恢复与未触发项说明**：
  - `box-57bcb3:/opt/Antigravity` 已完整还原为测试前原 `2.41.1`（SHA-256 `e9b27e4583b0809d7a9b209b09553bb65b31beb0e8b9ebc1857ca0a85fe1f123`，`diff` 逐字节一致），无残留 `2.41.2` 进程与临时目录，且原有 `/data/workspace/ag-2.38.0-test/` 与 `PID 585008` 保持原样运行（日志：`cleanup-and-restore.log`）。
  - 因本次授权测试禁止新增或自动获取登录凭据，`box-57bcb3` 隔离测试 profile 无已登录账号态，因此 **Linux 已登录工作区页面（设置中心、对话工作区、插件/MCP、Swarm iframe 等）未在 Linux 实机登录态触发**（已通过 53 项 JSDOM 自动化回归测试覆盖）。
- **关键证据路径**（远端 `box-57bcb3:/data/workspace/ag-2.41.2-auto-test/evidence-2.41.2/`）：
  - 日志：`npm-ci-2.41.2.log`、`tests-2.41.2.log`、`build-2.41.2.log`、`opt-backup-before.txt`、`opt-restored-after.txt`、`official-tar-sha256.txt`、`sha256-before.txt`、`static-doctor-before.log`、`static-nonroot-guard.log`、`static-install.log`、`static-patched-sha256.txt`、`static-doctor-after-install.log`、`static-app.log`、`static-window-1.log`、`static-toggle-and-guard.log`、`static-running-restore-guard.log`、`static-app-restart.log`、`static-window-2.log`、`static-restart-and-restore.log`、`static-restored-sha256.txt`、`static-doctor-after-restore.log`、`dynamic-sha256-before.txt`、`dynamic-sha256-after.txt`、`dynamic-app.log`、`dynamic-window.log`、`dynamic-run.log`、`dynamic-doctor-running.log`、`dynamic-ui-verify.log`、`dynamic-stop-rerun.log`、`shortcut.log`、`cleanup-and-restore.log`
  - 截图：`linux-2.41.2-static-zh-1.png`、`linux-2.41.2-static-en.png`、`linux-2.41.2-static-zh-2.png`、`linux-2.41.2-static-restart-zh.png`、`linux-2.41.2-dynamic-zh-1.png`、`linux-2.41.2-dynamic-en.png`、`linux-2.41.2-dynamic-zh-2.png`（全部 7 张已拉取至本地 `/tmp/ag-2.41.2-screenshots/` 并逐张目视核验渲染清晰、切换准确、无排版破损）。

### 3. macOS arm64 本机真机实测结果（`/Applications/Antigravity.app`）
- **版本安装与基线校验**：将本机 `/Applications/Antigravity.app` 从 `2.41.1` 升级至官方 `2.41.2`（`CFBundleShortVersionString: 2.41.2`，官方 `darwin-arm/Antigravity.zip` `231,870,997` bytes，SHA-256 `9bf4bc695b2990f5bd3e09121b47640f301102b69da2658f29c1a16a7899b5ea`），原版 `app.asar` SHA-256 `e15441600d9bcd1e4237c83eed0981a77425f7ff1a51335685e08fb82e8bfe63`，`codesign --verify --deep --strict` 与 `spctl -a -vv` 均通过（`source=Notarized Developer ID`、`origin=Developer ID Application: Google LLC (EQHXZ8M8AV)`）。
- **单测与 `doctor`**：`npm ci --ignore-scripts`、`npm test`（JS **53 / 53** + Rust `cargo test` **32 / 32**）与 `npm run build` 全通过，成功构建 `target/release/agy-zh`（`3.0.13`，最终 `payload_sha256: "e328193006c56a2274fdd6cc7c899ebc7dc5d238409d8598867467e2ab3fdeaf"`）；`agy-zh doctor` 退出码 `0`（`platform: "darwin"`、`version: "2.41.2"`、`compatibility_mode: "verified"`、`native_ui_tested: true`、`main_swarm_hook: true`、31 条规则 `12 core + 19 optional` 全命中）。
- **CDP 动态挂载模式**（独立临时配置 `/tmp/ag-2.41.2-mac-test/cdp-profile`，端口 `53241`）：
  - `agy-zh run --port 53241` 退出码 `0`（`status: "started"`）且幂等复调返回 `status: "already_running"`；`doctor` 确认 `patched: false`、`cdp_daemon_running: true`、`cdp_endpoint_reachable: true`、`cdp_port: 53241`；
  - 已登录主工作区（`apiVersion: "3.0.13"`、`apiMode: "cdp"`、`apiFingerprint: "3.0.13-10c5eadafde8"`，`新建对话 / 自动化 / 插件（Plugins） / 未读 / 空闲 / 设置 / 你好，<用户昵称>，今天我们要构建什么？ / 此电脑 / 本地检出目录 / 编排器（Orchestrator） / 极速模式（Turbo）`）正常汉化且双向实时切换（`中文 · 开` ↔ `中文 · 关` ↔ `中文 · 开`）准确无误、全程 `exceptionsCount: 0`；
  - `agy-zh stop` 退出码 `0`（`doctor` 归零）；重新挂载并优雅退出客户端后守护进程在约 `2s` 内自动退出，原版 `app.asar` SHA-256 保持未修改（并在更新 `darwin` `native_ui_tested` 后的最终 Release 二进制上完成全流程复测）。
- **静态 ASAR 模式与签名完整性恢复**（独立临时配置 `/tmp/ag-2.41.2-mac-test/static-profile`，端口 `53242` / `53243`）：
  - 缺省参数 `agy-zh install` 被签名护栏拦截（退出码 `1`）；`agy-zh install --acknowledge-signature-change --allow-local-library-loading` 退出码 `0`（`patch_generation: "v3"`），补丁后 `app.asar` SHA-256 `d7191d89bee37f73ab821c5aca27318dfefd17df318c34ffb44a2d8a8498d2cb`（与 Linux 逐字节一致）；
  - 端口 `53242`（`Electron Isolated Context`，`apiVersion: "3.0.13"`、`apiMode: "static"`）双向实时切换通过，全程 `exceptionsCount: 0`；运行态 `agy-zh restore` 被安全拦截（退出码 `1`）；端口 `53243` 重启持续保持 `中文 · 开`（`欢迎回来，<用户昵称>，我们从哪里继续？`、`exceptionsCount: 0`）；
  - 彻底退出后执行 `agy-zh restore`（退出码 `0`）逐字节恢复原版 `app.asar`（`e15441600d9bcd1e4237c83eed0981a77425f7ff1a51335685e08fb82e8bfe63`），`codesign --verify --deep --strict` 与 `spctl -a -vv` 全部通过并恢复 `origin=Developer ID Application: Google LLC (EQHXZ8M8AV)`（`source=Notarized Developer ID`），`doctor` 恢复 `patched: false` / `state_present: false` / `cdp_daemon_running: false`，测试目录与进程均已清理（并在更新 `darwin` `native_ui_tested` 后的最终 Release 二进制上完成全流程复测）。

### 4. Windows 平台状态（未实测 · 待主人手工测试验收）
- **Windows（`windows-x64` / `windows-arm64`）**：已完成 `2.41.2-6477684595884032` 官方 SFX 安装包与解包 `Antigravity.exe` / `app.asar` 指纹及离线 `agy-zh doctor` 校验；**本次 `3.0.13` 尚未在 Windows 真机桌面实测**，`native_ui_tested` 为 `false`（`native_ui_tested_platforms` 不包含 `win32`），待主人手工测试验收。

## 2026-12-16 · Desktop 2.41.1 / agy-zh 3.0.12（macOS arm64 与 Linux x64 桌面实测通过；Windows 待主人手工测试验收）

### 1. 测试环境、包指纹与本地离线门禁
- **分支 / 工作区**：`compat/antigravity-2.41.1-auto`（已完成 macOS arm64 与 Linux x64 双端闭环验收并提 PR 等待人工审阅合并，未合并 `main`、未开启自动合并）。
- **目标发行版**：官方 **Antigravity Desktop `2.41.1-6030960702128128`**（非 `agy` CLI、非 Antigravity IDE）。
  - 跨平台 `resources/app.asar` SHA-256（Linux x64 / Linux arm64 / macOS arm64 / macOS x64 / Windows x64 / Windows arm64 六个官方构建逐字节一致，`7,675,748` bytes）：`e9b27e4583b0809d7a9b209b09553bb65b31beb0e8b9ebc1857ca0a85fe1f123`
  - Linux x64 `Antigravity.tar.gz`（`228,474,377` bytes）：`d9ba40ffc6733c6ce19ce52e3dcb92c354505a8c20f1da7538b10d6591ca2839`；主程序 `antigravity`（`228,826,440` bytes）：`3ba9114b7fbaafaf548f72c5d1bc86b7dc81098a85361784359c2c1199625bfc`（Electron fuses `101100011`）；`resources/bin/language_server`（`267,985,896` bytes）：`e90607877741d6830a11e9253c3b7ad367a4b1fe4da378e55b742f814a5be812`
  - Linux arm64 `Antigravity.tar.gz`（`220,445,566` bytes）：`fe7dda5e256ab323c4b57aefc0e6a2de462eff37676d5ef804228afb8289ce03`；主程序 `antigravity`（`220,925,320` bytes）：`cf5c8d9e1b2d6aed3fdbdfc991a119a28fb3ab89200b21dc07353fb8011fe06a`（Electron fuses `101100011`）
  - macOS arm64 `Antigravity.zip`（`231,880,303` bytes）：`5dad6fffb6dce40f48c9ae298e565b977e5b8c601af9cbebf1f6699eeb152205`；`Antigravity.dmg`（`259,583,217` bytes）：`24a9764c09b053d71d9c43239430dd12d8064550eb94d5cc29f4f8a2f239d3ea`；macOS x64 `Antigravity.zip`（`236,905,851` bytes）：`03972b39e6f3537565ab736a88d180a475f04482cb6b05163ead58e8213c3ba7`；`Antigravity.dmg`（`265,877,282` bytes）：`9e4a2c91712572055d7fe52c2bd591cc5d327b96656d2bdf104fe3ebcb2326b0`；`Contents/Info.plist` `ElectronAsarIntegrity`（arm64 与 x64 一致）：`55edd1f76f58e94d734c6354b74420552eb3636030a95ad9e4cbb6076d74f2b0`
  - Windows x64 `Antigravity-x64.exe`（`188,742,048` bytes）：`18a2027706dbf7f556fbfaea71ad50f1cc8cb9508d4b10d3b2ae698a9f8f053e`；解包 `Antigravity.exe`（`246,746,776` bytes）：`5a0abfa550c7d39c2bab3bee5442dc98cddcff74051d1a4482dc2bd644296cb4`（Electron fuses `101100011`）
  - Windows arm64 `Antigravity-arm64.exe`（`170,560,016` bytes）：`53eb2b15062a7cbadc49f89f439746f0edb234ba7c3aa5a9ea841b67eef1ee38`；解包 `Antigravity.exe`（`227,053,208` bytes）：`2d135c9551a6d3719cac19bffc5467106d7919d4253b4bb527e31fc5411b3656`（Electron fuses `101100011`）
  - 7 个目标 Electron 脚本 SHA-256（12 条核心 + 19 条可选 = **31 条**替换规则全部精确唯一命中，零跳过）：
    - `dist/preload.js`（`78,307` bytes）：`9ebaff9404e0fb0f701f168997636849d473692326c1ba31e893a661e8566c77`（1 条核心）
    - `dist/main.js`（`48,337` bytes）：`ed9af603bbb848990bf43347ad01d7438895bccfa8a1217aa2d4c6b06f28ba6f`（10 条核心）
    - `dist/tray.js`（`6,981` bytes，8 空格缩进 `formatRunningAgentsLabel(count)`）：`7bd3c220612fc9d67f545445eeb740df1a8a98c4948e14757222187b9dc8692e`（1 条核心）
    - `dist/cablev2.js`（`78,667` bytes）：`fc108fab352d23b016ccdd8f31d73f17248b437957c46e009abe0935065ab8e1`（1 条可选）
    - `dist/computer/desktopTrayController.js`（`16,923` bytes）：`4721e72fa8d839e7fb1df37313e53e45ef706331148da9c82a0aa2f703c6fab3`（7 条可选）
    - `dist/menu.js`（`14,885` bytes）：`724dc8d6363560785a779a32d1347422fb141b1c06f9af9ed7cbe5e97370af4d`（4 条可选）
    - `dist/updater.js`（`16,059` bytes）：`6f8dbba51f45894e06903f9a030ff6c292df6563573750fc1f777bed4238a429`（7 条可选）
  - 内置 `swarm_board.html`（`17,577` bytes，SHA-256 `212e8efc0472ae91537c919fb503490c7bcd4a9e18a28dad80602f7a9cfd72fb`）与 2.39.0 一致；内嵌 Web UI `/main.js`（`14,952,541` bytes）SHA-256 `2247c7df07f9863acd02d892f42d6f7510dca8bd547743c2d544a5f427185565`；内嵌 Chrome i18n 词表 `i18n/en.json`（`541,036` bytes）SHA-256 `b1a549de4eddb7041a9c616c682123aa1a4e06954f449039acd6cc724ad622e4`。
- **产物与离线测试**（`node tools/build-payloads.mjs` / `npm test` / `npm run build`）：
  - 主词库：**3,163** 条精确词条 + **148** 条动态规则；Swarm 词库：**156** 条专用精确词条 + **11** 条规则；`desktopFingerprint: "3.0.12-f86f2773eb7e"`，`swarmFingerprint: "3.0.12-58e374e8a925"`，`bundleFingerprint: "3.0.12-3e88672d8f77"`；内置 `payload_sha256`：`65371dfe85e20492086722d35df6707b78952d7b48576f319bbba2b7223d9cb0`。
  - **JS DOM / Swarm / 维护脚本 / 漂移测试**：**53 / 53** 通过；**Rust 单测 (`cargo test`)**：**32 / 32** 通过（涵盖 `2.41.1` 三平台精确匹配、安装与还原闭环及 `is_native_ui_tested` 断言：`Darwin: true`、`Linux: true`、`Win32: false`）。
  - **漂移检测 (`tools/drift-detector.mjs`)**：扫描 2.41.1 `app.asar`（`202` 文件 / `446` 候选 / `4` 精确命中 / `falsePositiveCount: 0`）、内嵌 Web UI `/main.js`（`5,319` 候选 / `218` 精确 + `1` 规则命中 / `falsePositiveCount: 0`）与 Chrome i18n 词表 `i18n/en.json`（`3,905` 候选 / `2,279` 精确 + `49` 规则命中 / `falsePositiveCount: 0`）。
  - **三平台解包离线 `agy-zh doctor --app ...`**：Linux（`native_ui_tested: true`）、macOS（`native_ui_tested: true`）、Windows（`native_ui_tested: false`）均退出码 `0`，报告 `version: "2.41.1"`、`compatibility_mode: "verified"`、`main_swarm_hook: true` 与 `12 core + 19 optional = 31` 锚点全命中（零跳过）。

### 2. Linux x64 真实桌面实测结果（Instabox `box-57bcb3` · Debian GNU/Linux 13 trixie x86_64 · XFCE · `DISPLAY=:1`）
- **环境说明与数据保护**：历史记录中的 `box-856891` 在当前账号下已不存在，经已有授权 `instabox ls --json` 核实当前唯一运行中且获授权的目标为 `box-57bcb3`（`id: m_agqwojjpcufor6mhpejglugygq`，Debian GNU/Linux 13 x86_64、XFCE、`Xvnc :1`、`DISPLAY=:1`）。测试全程在独立目录 `/data/workspace/ag-2.41.1-auto-test/` 与 `/tmp/ag-2.41.1-auto-work/` 执行，未触碰既有 `/data/workspace/ag-2.38.0-test/`（含 `signed-in-profile` 与运行中 `PID 585008`）。测试前将 `/opt/Antigravity`（原 `2.39.0`，`app.asar` SHA-256 `5648860bfb7c4ed5fca02c94a1f5bc3b373efd906c9b91f11eeab5b605610677`）原子重命名备份至 `/opt/Antigravity.pre-2.41.1-backup`，测试结束后逐字节还原并清理全部临时目录与测试进程。
- **远程构建与单测**：同步源码至 `/data/workspace/ag-2.41.1-auto-test/patch`，使用 `/tmp/ag-2.41.1-cargo-target` 隔离编译缓存执行 `npm ci --ignore-scripts`（退出码 `0`）、`npm test`（53 JS + 32 Rust 全通过，退出码 `0`）与 `npm run build`（`agy-zh 3.0.12`，退出码 `0`）。
- **静态 ASAR 补丁全生命周期**（`/opt/Antigravity`，独立临时配置 `/tmp/ag-2.41.1-auto-static-profile`，端口 `41241`）：
  1. `agy-zh doctor`（免 `--app` 自动探测 `/opt/Antigravity`）：退出码 `0`，`version: "2.41.1"`，`compatibility_mode: "verified"`，`patched: false`，`native_ui_tested: true`，31 条锚点全命中。
  2. 非 root `./target/release/agy-zh install`：退出码 `1`（权限保护拦截 `Insufficient permissions to modify /opt`）。
  3. `sudo ./target/release/agy-zh install`：退出码 `0`，`patched: true`，`patch_generation: "v3"`，补丁后 `app.asar` SHA-256 `b6855c8f9fc8b3f0b428660f1a5cfdef4b548e7274a448e5b34c008aa0c2b4e2`；安装后 `doctor` 退出码 `0`。
  4. 在 `DISPLAY=:1` 启动 `/opt/Antigravity/antigravity`（`xwininfo` 确认真实 X11 窗口 `929x900` / `1045x769`）：登录引导页初始为中文（`欢迎使用 Antigravity` / `通过 Google 继续` / `使用企业 SSO` / `遇到问题？请告诉我们`、悬浮球 `中文 · 开`、`apiVersion: "3.0.12"`、`apiMode: "static"`、`apiFingerprint: "3.0.12-f86f2773eb7e"`、`exceptionsCount: 0`）；点击 `[data-agy-zh-control]` 切至英文（`中文 · 关`，`Welcome to Antigravity / Continue with Google / Use enterprise SSO / Having trouble? Let us know`）；再次点击切回中文（`中文 · 开`）并展开企业 SSO 表单（`如果管理员为您提供了 Google Cloud Workforce Identity Federation URL` / `使用 SSO 登录`）。
  5. 运行态保护：`sudo ./target/release/agy-zh restore`（运行中）：退出码 `1`（`Stopped: Quit Antigravity completely before patching or restoring, then retry`）。
  6. 彻底退出测试实例并重启 `/opt/Antigravity/antigravity`：重启后持续保持中文状态（`欢迎使用 Antigravity`、悬浮球 `中文 · 开`、`exceptionsCount: 0`）。
  7. 彻底退出测试实例后 `sudo ./target/release/agy-zh restore`：退出码 `0`，`/opt/Antigravity/resources/app.asar` 逐字节恢复原版 2.41.1 SHA-256 `e9b27e4583b0809d7a9b209b09553bb65b31beb0e8b9ebc1857ca0a85fe1f123`，备份与状态文件移除，还原后 `doctor` 退出码 `0`（`patched: false`，`state_present: false`）。
- **动态 CDP 模式与 `.desktop` 快捷方式**（`/tmp/ag-2.41.1-auto-work/Antigravity-x64`，独立临时配置 `/tmp/ag-2.41.1-auto-dynamic-profile`，端口 `41181`）：
  1. 启动原版 2.41.1（`xwininfo` 确认真实 X11 窗口 `929x900` / `1045x769`）后执行 `agy-zh run --app ... --port 41181`（退出码 `0`，`pid: 737506`）与 `agy-zh doctor --app ...`（退出码 `0`，`patched: false`，`cdp_daemon_running: true`，`cdp_endpoint_reachable: true`）。
  2. 验证 `window.__antigravity_chinese_patch__`（`apiVersion: "3.0.12"`、`apiMode: "cdp"`、`apiFingerprint: "3.0.12-f86f2773eb7e"`、`enabled: true`、`中文 · 开`、`exceptionsCount: 0`）以及中英文双向实时切换（`中文 · 开` ↔ `中文 · 关` ↔ `中文 · 开` + 企业 SSO 展开）。
  3. 执行 `agy-zh stop`（退出码 `0`，`doctor` 确认 `cdp_daemon_running: false`）；重新 `agy-zh run --app ... --port 41181`（退出码 `0`，`pid: 737533`），随后关闭本次客户端，守护进程自动退出（`doctor` 退出码 `0`，`cdp_daemon_running: false`）。
  4. 隔离 `XDG_DATA_HOME=/tmp/ag-2.41.1-auto-xdg` 与 `AGY_ZH_CONFIG_DIR=/tmp/ag-2.41.1-auto-cfg` 执行 `agy-zh shortcut --app ...`（退出码 `0`，生成 `antigravity-zh.desktop`）与 `agy-zh shortcut --remove`（退出码 `0`，已移除），并核验 `Antigravity-x64/resources/app.asar` 全程保持原版 SHA-256 `e9b27e4583b0809d7a9b209b09553bb65b31beb0e8b9ebc1857ca0a85fe1f123`。
- **测试环境恢复与未触发项说明**：
  - `box-57bcb3:/opt/Antigravity` 已完整还原为测试前原 `2.39.0`（SHA-256 `5648860bfb7c4ed5fca02c94a1f5bc3b373efd906c9b91f11eeab5b605610677`），无残留本次测试进程与临时目录，且原有 `/data/workspace/ag-2.38.0-test/` 与 `PID 585008` 保持原样运行（日志：`cleanup-and-restore.log`）。
  - 因本次授权测试禁止新增或自动获取登录凭据，`box-57bcb3` 隔离测试 profile 无已登录账号态，因此 **Linux 已登录工作区 2.40.0–2.41.1 新页面（Import 设置页 / 项目与团队智能体邀请浮层 / 上传超限弹窗 / 组织 MCP 策略徽章 / 表格展开与产物评论 / 标签页静音与浏览器点选入对话）及内置 Swarm iframe 未在 Linux 实机登录态触发**（已通过 53 项 JSDOM 自动化回归测试覆盖）。
- **关键证据路径**（远端 `box-57bcb3:/data/workspace/ag-2.41.1-auto-test/evidence-2.41.1/`）：
  - 日志：`npm-ci-2.41.1.log`、`tests-2.41.1.log`、`build-2.41.1.log`、`opt-backup-before.txt`、`opt-restored-after.txt`、`official-tar-sha256.txt`、`sha256-before.txt`、`static-doctor-before.log`、`static-nonroot-guard.log`、`static-install.log`、`static-patched-sha256.txt`、`static-doctor-after-install.log`、`static-app.log`、`static-window-1.log`、`static-toggle-and-guard.log`、`static-running-restore-guard.log`、`static-app-restart.log`、`static-window-2.log`、`static-restart-and-restore.log`、`static-restored-sha256.txt`、`static-doctor-after-restore.log`、`dynamic-sha256-before.txt`、`dynamic-sha256-after.txt`、`dynamic-app.log`、`dynamic-window.log`、`dynamic-run.log`、`dynamic-doctor-running.log`、`dynamic-ui-verify.log`、`dynamic-stop-rerun.log`、`shortcut.log`、`cleanup-and-restore.log`
  - 截图：`linux-2.41.1-static-zh-1.png`、`linux-2.41.1-static-en.png`、`linux-2.41.1-static-zh-2.png`、`linux-2.41.1-static-restart-zh.png`、`linux-2.41.1-dynamic-zh-1.png`、`linux-2.41.1-dynamic-en.png`、`linux-2.41.1-dynamic-zh-2.png`（全部 7 张已拉取至本地 `/tmp/ag-2.41.1-screenshots/` 并目视核验渲染清晰、切换准确无排版破损）。

### 3. macOS arm64 本机真机实测结果（`/Applications/Antigravity.app`）
- **单测与构建**：`npm ci --ignore-scripts`、`npm test` 与 `npm run build` 全部通过（JS **53 / 53** + Rust `cargo test` **32 / 32**），成功构建 `target/release/agy-zh`（`3.0.12`）。
- **`doctor` 锚点校验**：`platform: "darwin"`、`version: "2.41.1"`、`compatibility_mode: "verified"`、`native_ui_tested: true`、`main_swarm_hook: true`、31 条规则（12 条核心 + 19 条可选）全命中；原版 `app.asar` SHA-256 `e9b27e4583b0809d7a9b209b09553bb65b31beb0e8b9ebc1857ca0a85fe1f123`。
- **CDP 动态挂载模式**：独立临时配置目录配合端口 `53241` 启动，执行 `agy-zh run --port 53241`（退出码 `0`、`status: "started"`）及幂等复调（`status: "already_running"`），`doctor` 确认 `patched: false`、`cdp_daemon_running: true`、`cdp_endpoint_reachable: true`、`cdp_port: 53241`；已登录主工作区（`apiVersion: "3.0.12"`、`apiMode: "cdp"`、`apiFingerprint: "3.0.12-f86f2773eb7e"`，`新建对话 / 自动化 / 插件（Plugins） / 未读 / 空闲 / 设置 / 你好，<用户昵称>，今天我们要构建什么？ / 此电脑 / 本地检出目录 / 编排器（Orchestrator） / 极速模式（Turbo）`）正常汉化且双向实时切换（`中文 · 开` ↔ `中文 · 关` ↔ `中文 · 开`）准确无误、全程 `exceptionsCount: 0`；`agy-zh stop` 退出码 `0`，重新挂载并优雅退出客户端后守护进程在约 `3s` 内自动退出，原版 `app.asar` SHA-256 保持未修改。
- **静态 ASAR 模式与签名完整性恢复**：缺省参数执行 `agy-zh install` 被确认护栏拦截（退出码 `1`）；`agy-zh install --acknowledge-signature-change --allow-local-library-loading` 安装退出码 `0`（`patch_generation: "v3"`），补丁后 `app.asar` SHA-256 `b6855c8f9fc8b3f0b428660f1a5cfdef4b548e7274a448e5b34c008aa0c2b4e2`（与 Linux 逐字节一致）；独立临时配置端口 `53242` 启动核验主工作区（`apiVersion: "3.0.12"`、`apiMode: "static"`、`Electron Isolated Context`）双向实时切换正常、全程 `exceptionsCount: 0`，运行态 `agy-zh restore` 被正确拦截（退出码 `1`），彻底退出并在端口 `53243` 重启后持续保持 `中文 · 开`（`欢迎回来，<用户昵称>，我们从哪里继续？`、`exceptionsCount: 0`）；彻底退出后执行 `agy-zh restore`（退出码 `0`）逐字节恢复原版 `app.asar`（`e9b27e4583b0809d7a9b209b09553bb65b31beb0e8b9ebc1857ca0a85fe1f123`），`codesign --verify --deep --strict` 与 `spctl -a -vv` 全部通过并恢复 `origin=Developer ID Application: Google LLC (EQHXZ8M8AV)`（`source=Notarized Developer ID`），`doctor` 恢复 `patched: false` / `state_present: false`，无残留备份、状态文件、临时目录或测试进程。

### 4. Windows 平台状态（未实测 · 待主人手工测试验收）
- **Windows（`windows-x64` / `windows-arm64`）**：已完成 `2.41.1-6030960702128128` 官方 SFX 安装包与解包 `Antigravity.exe` / `app.asar` 指纹及离线 `agy-zh doctor` 校验；**本次 `3.0.12` 尚未在 Windows 真机桌面实测**，`native_ui_tested` 为 `false`（`native_ui_tested_platforms` 不包含 `win32`），待主人手工测试验收。

## 2026-12-15 · Desktop 2.41.0 / agy-zh 3.0.12（Linux x64 桌面实测通过；macOS 与 Windows 待手工测试验收）

### 1. 测试环境、包指纹与本地离线门禁
- **分支 / 工作区**：本地 `main`（已自 `v3.0.3` 快进同步至 `origin/main` `3b1aa80` 后开展 `v3.0.12` 适配，待人工确认后提交/推送）。
- **目标发行版**：官方 **Antigravity Desktop `2.41.0-4809739280973824`**（非 `agy` CLI、非 Antigravity IDE）。
  - 跨平台 `resources/app.asar` SHA-256（Linux x64 / Linux arm64 / macOS arm64 / macOS x64 / Windows x64 / Windows arm64 六个构建逐字节一致，`7,675,748` bytes）：`e74906a27ee3569ae9f6fc53dcbc7582edc030c72e53d7ee37a9a9835c388e0f`
  - Linux x64 `Antigravity.tar.gz`（`228,456,969` bytes）：`3dd223202cb07dc4ec6ae52fb0e3c4f63d52e6d34e0de28cfcbda8f86f053d5a`；主程序 `antigravity`（`228,826,440` bytes）：`3ba9114b7fbaafaf548f72c5d1bc86b7dc81098a85361784359c2c1199625bfc`（Electron fuses `101100011`）
  - Linux arm64 `Antigravity.tar.gz`（`220,432,969` bytes）：`f497c91224f8b2e5de5b018432f3e401dfb1ca715dd995a2848b1c7b017f824c`；主程序 `antigravity`（`220,925,320` bytes）：`cf5c8d9e1b2d6aed3fdbdfc991a119a28fb3ab89200b21dc07353fb8011fe06a`（Electron fuses `101100011`）
  - macOS arm64 `Antigravity.zip`（`231,875,898` bytes）：`05417396219435a42b487869f0549bc0e55075c7626b8117f5b3190c73813fb8`；`Antigravity.dmg`（`260,658,476` bytes）：`eba32b17df8501ae047a7fc5560827c3a96ea025c6fcf57deedeccda09408f97`；macOS x64 `Antigravity.zip`（`236,896,906` bytes）：`4c94f931087d8a7eba315c60d11038650dfe885332fb2bfe4e28ab03860dfbb8`；`Antigravity.dmg`（`265,869,176` bytes）：`f662001d5134a4982fe0c0067a9f96a9105345e39ea0b67ec0e57cce0235bf84`；`Info.plist` `ElectronAsarIntegrity`（arm64 与 x64 一致）：`7556b749338abf9870102c10c1ff8e8a19a035a46886b2725ebb46760bb992c4`
  - Windows x64 `Antigravity-x64.exe`（`188,764,928` bytes）：`769c2711e1b4b63f41106ca7e7b7368f210516581bed0591281a7af2a6d3fa5a`；解包 `Antigravity.exe`（`246,746,776` bytes）：`bec909e00a51756b951ada31a9794791f4bcb6a75d8fd266921f48b5740b80a8`（Electron fuses `101100011`）
  - Windows arm64 `Antigravity-arm64.exe`（`170,559,656` bytes）：`928fd647878815104afa01d63dd9b03e1ddae341ac908a1f6c23f5a5104a1a98`；解包 `Antigravity.exe`（`227,053,208` bytes）：`a04a8500179dec4ce854548c6673e9d78962c0f843dae7d9c6414b8f628a2d6e`（Electron fuses `101100011`）
  - 7 个目标 Electron 脚本 SHA-256（12 条核心 + 19 条可选 = **31 条**替换规则全部精确唯一命中，零跳过）：
    - `dist/preload.js`（`78,307` bytes）：`9ebaff9404e0fb0f701f168997636849d473692326c1ba31e893a661e8566c77`（1 条核心）
    - `dist/main.js`（`48,337` bytes）：`ed9af603bbb848990bf43347ad01d7438895bccfa8a1217aa2d4c6b06f28ba6f`（10 条核心）
    - `dist/tray.js`（`6,981` bytes，8 空格缩进）：`7bd3c220612fc9d67f545445eeb740df1a8a98c4948e14757222187b9dc8692e`（1 条核心）
    - `dist/cablev2.js`（`78,667` bytes）：`fc108fab352d23b016ccdd8f31d73f17248b437957c46e009abe0935065ab8e1`（1 条可选）
    - `dist/computer/desktopTrayController.js`（`16,923` bytes）：`4721e72fa8d839e7fb1df37313e53e45ef706331148da9c82a0aa2f703c6fab3`（7 条可选）
    - `dist/menu.js`（`14,885` bytes）：`724dc8d6363560785a779a32d1347422fb141b1c06f9af9ed7cbe5e97370af4d`（4 条可选）
    - `dist/updater.js`（`16,059` bytes）：`6f8dbba51f45894e06903f9a030ff6c292df6563573750fc1f777bed4238a429`（7 条可选）
  - 内置 `swarm_board.html`（`17,577` bytes，SHA-256 `212e8efc0472ae91537c919fb503490c7bcd4a9e18a28dad80602f7a9cfd72fb`）与 `2.39.0` 逐字节一致；内嵌 Web UI `/main.js`（`14,952,541` bytes，SHA-256 `2247c7df07f9863acd02d892f42d6f7510dca8bd547743c2d544a5f427185565`）已将 6,936 处文案改为 `chrome.i18n.getMessage("<id>")`，对应 `/i18n/en.json`（`541,036` bytes，6,957 条，SHA-256 `b1a549de4eddb7041a9c616c682123aa1a4e06954f449039acd6cc724ad622e4`；同时 `language_server` 内置受 `enable-i18n` Mendel 开关控制的 `/i18n/zh-CN.json`，默认关闭）。
- **产物与离线测试**（`npm run build:payloads` / `npm test` / `cargo build --release`）：
  - 主词库：**3,163** 条精确词条 + **148** 条动态规则；Swarm 词库：**156** 条专用精确词条 + **11** 条规则；`desktopFingerprint: "3.0.12-f86f2773eb7e"`，`swarmFingerprint: "3.0.12-58e374e8a925"`，`bundleFingerprint: "3.0.12-3e88672d8f77"`；内置 `payload_sha256`：`82dcb42f59338cb2d9a4efd761b2848759dc4b51b48fbcb7fe8916c350aa8566`。
  - **JS DOM / Swarm / 维护脚本 / 漂移测试**：**53 / 53** 通过；**Rust 单测 (`cargo test`)**：**32 / 32** 通过（涵盖 `2.41.0` 三平台精确匹配、8 空格 `dist/tray.js` 安装与还原循环、及 `is_native_ui_tested` 断言：`Linux: true`、`Darwin: false`、`Win32: false`）。
  - **漂移检测 (`tools/drift-detector.mjs`)**：
    - `2.41.0` `app.asar`：`202` 文件 / `446` 候选 / `4` 精确命中 / `0` 规则命中 / `falsePositiveCount: 0`；
    - `2.41.0` `/i18n/en.json`（含单层 ICU 复数展开）：`1` 文件 / `3,905` 候选 / `2,279` 精确 + `49` 规则命中（覆盖率 `59.62%`） / `falsePositiveCount: 0`；
    - `2.41.0` `/main.js`：`1` 文件 / `5,319` 候选 / `218` 精确 + `1` 规则命中 / `falsePositiveCount: 0`。
  - **三平台解包离线 `agy-zh doctor --app ...`**：Linux（`native_ui_tested: true`）、macOS（`native_ui_tested: false`）、Windows（`native_ui_tested: false`）均退出码 `0`，报告 `version: "2.41.0"`、`compatibility_mode: "verified"`、`main_swarm_hook: true` 与 `12 core + 19 optional = 31` 锚点全命中（零跳过）。

### 2. Linux x64 真实桌面实测结果（Instabox `box-57bcb3` · Debian GNU/Linux 13 x86_64 · XFCE · `DISPLAY=:1`）
- **环境说明与数据保护**：全程在独立目录 `/data/workspace/ag-2.41.0-auto-test/` 执行，未触碰既有 `/data/workspace/ag-2.38.0-test/`（含 `signed-in-profile` 与运行中 `PID 585008`）。测试前核实 `/opt/Antigravity`（原 `2.39.0`，`app.asar` SHA-256 `5648860bfb7c4ed5fca02c94a1f5bc3b373efd906c9b91f11eeab5b605610677`）无运行进程并原子重命名备份，测试结束后逐字节还原并清理所有临时 profile、测试进程及远端 Rust 构建缓存。
- **远程构建与单测**：同步源码至 `/data/workspace/ag-2.41.0-auto-test/patch`，执行 `npm ci --ignore-scripts`、`npm test`（53 JS + 32 Rust 全通过）与 `npm run build`（`agy-zh 3.0.12`），全部退出码 `0`。
- **静态 ASAR 补丁全生命周期**（`/opt/Antigravity`，独立临时配置 `/tmp/ag-2.41.0-auto-static-profile`，端口 `41241`）：
  1. `agy-zh doctor`（免 `--app` 自动探测 `/opt/Antigravity`）：退出码 `0`，`version: "2.41.0"`，`compatibility_mode: "verified"`，`patched: false`，`native_ui_tested: true`，31 条锚点全命中。
  2. 非 root `./target/release/agy-zh install`：退出码 `1`（权限保护拦截）。
  3. `sudo ./target/release/agy-zh install`：退出码 `0`，`patched: true`，`patch_generation: "v3"`，补丁后 `app.asar` SHA-256 `c271244bbf18ed617e76fc80ac66df905c7f520fc0617a5a6075b948ed3a8fb0`；安装后 `doctor` 退出码 `0`。
  4. 在 `DISPLAY=:1` 启动 `/opt/Antigravity/antigravity`：登录引导页初始为中文（`欢迎使用 Antigravity` / `通过 Google 继续` / `使用企业 SSO` / `遇到问题？请告诉我们`、悬浮球 `中文 · 开`、`apiVersion: "3.0.12"`、`apiMode: "static"`、`apiFingerprint: "3.0.12-f86f2773eb7e"`、`exceptionsCount: 0`）；点击悬浮球切至英文（`中文 · 关`，`Welcome to Antigravity` / `Continue with Google` / `Use enterprise SSO` / `Having trouble? Let us know`）；再次点击切回中文并展开企业 SSO 表单（`使用 SSO 登录`）渲染正常。
  5. 运行态保护：`sudo ./target/release/agy-zh restore`（运行中）：退出码 `1`（运行态安全拦截）。
  6. 仅终止本次测试实例后重启 `/opt/Antigravity/antigravity`：重启后持续保持中文状态（`欢迎使用 Antigravity`、悬浮球 `中文 · 开`、`exceptionsCount: 0`）。
  7. 终止测试实例后 `sudo ./target/release/agy-zh restore`：退出码 `0`，`/opt/Antigravity/resources/app.asar` 逐字节恢复原版 `2.41.0` SHA-256 `e74906a27ee3569ae9f6fc53dcbc7582edc030c72e53d7ee37a9a9835c388e0f`，随后将 `/opt/Antigravity` 恢复为测试前原版 `2.39.0`（`5648860bfb7c4ed5fca02c94a1f5bc3b373efd906c9b91f11eeab5b605610677`）。
- **动态 CDP 模式与 `.desktop` 快捷方式**（`/data/workspace/ag-2.41.0-auto-test/Antigravity-x64`，独立临时配置 `/tmp/ag-2.41.0-auto-dynamic-profile`，端口 `41181`）：
  1. 启动原版 `2.41.0` 后执行 `agy-zh run --app ... --port 41181`（退出码 `0`）与 `agy-zh doctor --app ...`（`patched: false`，`cdp_daemon_running: true`，`cdp_endpoint_reachable: true`）。
  2. 验证 `window.__antigravity_chinese_patch__`（`apiVersion: "3.0.12"`、`apiMode: "cdp"`、`apiFingerprint: "3.0.12-f86f2773eb7e"`、`enabled: true`、`中文 · 开`、`exceptionsCount: 0`）以及中英文双向实时切换（`欢迎使用 Antigravity` ↔ `Welcome to Antigravity` ↔ `欢迎使用 Antigravity` + 企业 SSO 展开表单）。
  3. 执行 `agy-zh stop`（退出码 `0`，`cdp_daemon_running: false`）；重新 `agy-zh run` 后关闭本次客户端，守护进程在 `3s` 内自动退出（`cdp_daemon_running: false`）。
  4. 隔离 `XDG_DATA_HOME=/tmp/ag-2.41.0-auto-xdg` 与 `AGY_ZH_CONFIG_DIR=/tmp/ag-2.41.0-auto-cfg` 执行 `agy-zh shortcut --app ...` 创建与 `--remove` 移除均退出码 `0`，原版 `app.asar` SHA-256 全程维持 `e74906a27ee3569ae9f6fc53dcbc7582edc030c72e53d7ee37a9a9835c388e0f`，存量 `PID 585008` 全程未受影响。
  5. 终版实机截图已拉取至本地 `/tmp/ag-2.41.0-screenshots/` 并目视核验渲染清晰、无排版破损。因隔离测试 profile 无登录态，已登录工作区新增页面（套餐/配额刷新、Overview 浏览器、上传超限弹窗、MCP Store 白名单、设置导入页、项目邀请等）已通过 53 项 JSDOM 自动化回归测试覆盖。

### 3. macOS 与 Windows（待手工测试验收）
- **macOS（`darwin-arm64` / `darwin-x64`）**：已完成 `2.41.0-4809739280973824` 官方包 SHA-256、`Info.plist` `ElectronAsarIntegrity`、`app.asar` 指纹与离线 `agy-zh doctor` 校验；**本次 `3.0.12` 尚未在 macOS 真机桌面实测**，`native_ui_tested` 为 `false`，待手工测试验收。
- **Windows（`windows-x64` / `windows-arm64`）**：已完成 `2.41.0-4809739280973824` 官方 SFX 包与解包 `Antigravity.exe` / `app.asar` 指纹及离线 `agy-zh doctor` 校验；**本次 `3.0.12` 尚未在 Windows 真机桌面实测**，`native_ui_tested` 为 `false`，待手工测试验收。

## 2026-12-09 · Desktop 2.39.0 / agy-zh 3.0.11（macOS arm64、Linux x64 与 Windows 11 x64 三平台桌面实测通过）

### 1. 测试环境、包指纹与本地离线门禁
- **分支 / 工作区**：`compat/antigravity-2.39.0-auto`（等待主人人工验收合并，未合并 `main`、未推送、未发布）。
- **目标发行版**：官方 **Antigravity Desktop `2.39.0-6460267027103744`**（非 `agy` CLI、非 Antigravity IDE）。
  - 跨平台 `resources/app.asar` SHA-256（Linux x64 / Linux arm64 / macOS arm64 / macOS x64 / Windows x64 / Windows arm64 六个构建逐字节一致，`7,337,891` bytes）：`5648860bfb7c4ed5fca02c94a1f5bc3b373efd906c9b91f11eeab5b605610677`
  - Linux x64 `Antigravity.tar.gz`（`216,900,098` bytes）：`0f32b62a9fc6a72f65b33f0796e0c4aa1ae199f7a69c0581dec36c5ef92986a0`；主程序 `antigravity`（`228,826,440` bytes）：`3ba9114b7fbaafaf548f72c5d1bc86b7dc81098a85361784359c2c1199625bfc`（Electron fuses `101100011`）
  - Linux arm64 `Antigravity.tar.gz`（`209,652,046` bytes）：`e963166df04efccbd4516e08de5f87b0cf917cd96ec31c06547066b86910fc62`；主程序 `antigravity`（`220,925,320` bytes）：`cf5c8d9e1b2d6aed3fdbdfc991a119a28fb3ab89200b21dc07353fb8011fe06a`
  - macOS arm64 `Antigravity.zip`（`219,663,416` bytes）：`83a8cb609b69107e5a384c1aba22b4592b2b3781391aa1e3dbb39909fb34ad2c`；`Antigravity.dmg`（`246,988,235` bytes）：`214f72fd8735ee604a47c3d3a26046dbb34794cbf13681fa7fbd7afa27edf727`；macOS x64 `Antigravity.zip`（`227,995,393` bytes）：`27c52c2dd1caad6c4a1c5195b32810a5fbfdaa5fa078487d8b092509eb3b503f`；`Info.plist` `ElectronAsarIntegrity`（arm64 与 x64 一致）：`6f47c7cccfff51ab8019deb87dff492e5ccf32ab283962b400e38968a28f42d8`
  - Windows x64 `Antigravity-x64.exe`（`174,387,528` bytes）：`1ec24fc86139629d4a678bc8c0ceb9948c2f8e5591694b3b02abfbac8ac9eb39`；解包 `Antigravity.exe`（`246,746,776` bytes）：`0ca052dd468b99eb39bcb77b358df476b01e51a282560ad98922d011f65e8cd1`（Electron fuses `101100011`）
  - Windows arm64 `Antigravity-arm64.exe`（`164,755,952` bytes）：`ed85d509d9b78ab5a62989b60756601dedc0b022d9140272c70827074281f52c`；解包 `Antigravity.exe`（`227,053,208` bytes）：`bad2e7c994179acaa26ed14be04f2344f800b70bb21b7955032ff52591a933ac`（Electron fuses `101100011`）
  - 7 个目标 Electron 脚本 SHA-256（12 条核心 + 19 条可选 = **31 条**替换规则全部精确唯一命中，零跳过）：
    - `dist/preload.js`（`56,382` bytes）：`6edfb708539bc6fcf06ac5547b4639fde69a34cd4685bb84e1ff754b7e307774`（1 条核心）
    - `dist/main.js`（`43,653` bytes）：`c0b6d617955c0c8d82649f5beb64b28f9fbed77ceae4cf82a85774bc30a752b1`（10 条核心）
    - `dist/tray.js`（`6,165` bytes，上游重构为 `formatRunningAgentsLabel(count)`、8 空格缩进）：`24454b511684dc98e141c2ad47ce843515dde13c902eb60b438d0f598ee19c4e`（1 条核心）
    - `dist/cablev2.js`（`82,064` bytes）：`9587de6e9ad895e6cccfee05f89cc094c3f3a789c86d62515ecf86bf05dbce33`（1 条可选）
    - `dist/computer/desktopTrayController.js`（`16,923` bytes）：`4721e72fa8d839e7fb1df37313e53e45ef706331148da9c82a0aa2f703c6fab3`（7 条可选）
    - `dist/menu.js`（`14,885` bytes）：`724dc8d6363560785a779a32d1347422fb141b1c06f9af9ed7cbe5e97370af4d`（4 条可选）
    - `dist/updater.js`（`16,059` bytes）：`6f8dbba51f45894e06903f9a030ff6c292df6563573750fc1f777bed4238a429`（7 条可选）
  - 内置 `swarm_board.html`（`17,577` bytes，SHA-256 `212e8efc0472ae91537c919fb503490c7bcd4a9e18a28dad80602f7a9cfd72fb`）与 2.38.0 一致；内嵌 Web UI `/main.js`（`14,302,368` bytes）SHA-256 `e7d4992fa2388334a410049d29fc81c5bde46bfb22c9da3bbec53568c87b51a0`。
- **产物与离线测试**（`node tools/build-payloads.mjs` / `npm test` / `npm run build`）：
  - 主词库：**2,899** 条精确词条 + **121** 条动态规则；Swarm 词库：**156** 条专用精确词条 + **11** 条规则；`desktopFingerprint: "3.0.11-3b50b0e4c9eb"`，`bundleFingerprint: "3.0.11-1668d4e2a355"`；内置 `payload_sha256`：`2b01ed973e18f521333eaf600e0ba6992b600275ca94008644b7401db0520704`。
  - **JS DOM / Swarm / 维护脚本 / 漂移测试**：macOS / Linux **52 / 52** 通过、Windows **53 / 53** 通过；**Rust 单测 (`cargo test`)**：**32 / 32** 通过（涵盖 2.39.0 三平台精确匹配、8 空格 `dist/tray.js` 安装与还原循环、及 `is_native_ui_tested` 断言：`Darwin: true`、`Linux: true`、`Win32: true`）。
  - **漂移检测 (`tools/drift-detector.mjs`)**：扫描 2.39.0 `app.asar`（`202` 文件 / `399` 候选 / `4` 精确命中 / `falsePositiveCount: 0`）与内嵌 Web UI `/main.js`（`10,328` 候选 / `2,096` 精确 + `5` 规则命中 / `falsePositiveCount: 0`）。
  - **三平台解包离线 `agy-zh doctor --app ...`**：Linux（`native_ui_tested: true`）、macOS（`native_ui_tested: true`）、Windows（`native_ui_tested: true`）均退出码 `0`，报告 `version: "2.39.0"`、`compatibility_mode: "verified"`、`main_swarm_hook: true` 与 `12 core + 19 optional = 31` 锚点全命中（零跳过）。

### 2. Linux x64 真实桌面实测结果（Instabox `box-57bcb3` · Debian GNU/Linux 13 trixie x86_64 · XFCE · `DISPLAY=:1`）
- **环境说明与数据保护**：历史记录中的 `box-856891` 在当前账号下已不存在，经 `instabox ls --json` 核实当前唯一在线且获授权的目标为 `box-57bcb3`（`id: m_agqwojjpcufor6mhpejglugygq`，Debian GNU/Linux 13 x86_64、XFCE、`Xvnc :1`、`DISPLAY=:1`）。测试全程在独立目录 `/data/workspace/ag-2.39.0-auto-test/` 执行，未触碰既有 `/data/workspace/ag-2.38.0-test/`（含 `signed-in-profile` 与运行中 `PID 585008`）。测试前将 `/opt/Antigravity`（原 `2.38.0`，`app.asar` SHA-256 `2c503f76478789fdb3eb6d50fbcaa679ce3ad953fe7ac2c08a93d368981ef192`）原子重命名备份，测试结束后逐字节还原并清理所有临时 profile 与测试进程。
- **远程构建与单测**：同步源码至 `/data/workspace/ag-2.39.0-auto-test/patch`，执行 `npm ci --ignore-scripts`（退出码 `0`）、`npm test`（52 JS + 32 Rust 全通过，退出码 `0`）与 `npm run build`（`agy-zh 3.0.11`，退出码 `0`）。
- **静态 ASAR 补丁全生命周期**（`/opt/Antigravity`，独立临时配置 `/tmp/ag-2.39.0-auto-static-profile`，端口 `41239`）：
  1. `agy-zh doctor`（免 `--app` 自动探测 `/opt/Antigravity`）：退出码 `0`，`version: "2.39.0"`，`compatibility_mode: "verified"`，`patched: false`，`native_ui_tested: true`，31 条锚点全命中。
  2. 非 root `./target/release/agy-zh install`：退出码 `1`（权限保护拦截 `Insufficient permissions to modify /opt`）。
  3. `sudo ./target/release/agy-zh install`：退出码 `0`，`patched: true`，`patch_generation: "v3"`，补丁后 `app.asar` SHA-256 `a835033921db22c6ee4ef6cc94f2c90907049ce273a718f3cbbb366497c87196`（系提交 `7cce209` 补齐 `hide snow` 小写词条前测得）；安装后 `doctor` 退出码 `0`。
  4. 在 `DISPLAY=:1` 启动 `/opt/Antigravity/antigravity`（`xwininfo` 确认真实 X11 窗口 `929x900` / `1045x769`）：登录引导页初始为中文（`欢迎使用 Antigravity！` / `通过 Google 继续` / `使用企业账号` / `登录遇到问题？`、悬浮球 `中文 · 开`、`apiVersion: "3.0.11"`、`apiMode: "static"`、`exceptionsCount: 0`）；点击 `[data-agy-zh-control]` 切至英文（`中文 · 关`，`Welcome to Antigravity! / Continue with Google / Use Business Account / Having trouble signing in?`）；再次点击切回中文（`中文 · 开`）。
  5. 运行态保护：`sudo ./target/release/agy-zh restore`（运行中）：退出码 `1`（`Quit Antigravity completely before patching or restoring, then retry`）。
  6. 彻底退出测试实例并重启 `/opt/Antigravity/antigravity`：重启后持续保持中文状态（`欢迎使用 Antigravity！`、悬浮球 `中文 · 开`、`exceptionsCount: 0`）。
  7. 彻底退出测试实例后 `sudo ./target/release/agy-zh restore`：退出码 `0`，`/opt/Antigravity/resources/app.asar` 逐字节恢复原版 2.39.0 SHA-256 `5648860bfb7c4ed5fca02c94a1f5bc3b373efd906c9b91f11eeab5b605610677`，备份与状态文件移除，还原后 `doctor` 退出码 `0`（`patched: false`）。
- **动态 CDP 模式与 `.desktop` 快捷方式**（`/data/workspace/ag-2.39.0-auto-test/Antigravity-x64`，独立临时配置 `/tmp/ag-2.39.0-auto-dynamic-profile`，端口 `41179`）：
  1. 启动原版 2.39.0 后执行 `agy-zh run --app ... --port 41179`（退出码 `0`，`pid: 656538`）与 `agy-zh doctor --app ...`（退出码 `0`，`patched: false`，`cdp_daemon_running: true`，`cdp_endpoint_reachable: true`）。
  2. 验证 `window.__antigravity_chinese_patch__`（`apiVersion: "3.0.11"`、`apiMode: "cdp"`、`apiFingerprint: "3.0.11-37e8195bff5a"`、`enabled: true`、`中文 · 开`、`exceptionsCount: 0`）以及中英文双向实时切换（`中文 · 开` ↔ `中文 · 关` ↔ `中文 · 开`）。
  3. 执行 `agy-zh stop`（退出码 `0`，`doctor` 确认 `cdp_daemon_running: false`）；重新 `agy-zh run --app ... --port 41179`（退出码 `0`，`pid: 656578`），随后关闭本次客户端，守护进程自动退出（`doctor` 退出码 `0`，`cdp_daemon_running: false`）。
  4. 隔离 `XDG_DATA_HOME=/tmp/ag-2.39.0-auto-xdg` 与 `AGY_ZH_CONFIG_DIR=/tmp/ag-2.39.0-auto-cfg` 执行 `agy-zh shortcut --app ...`（退出码 `0`，生成 `antigravity-zh.desktop`）与 `agy-zh shortcut --remove`（退出码 `0`，已移除），并核验 `Antigravity-x64/resources/app.asar` 全程保持原版 SHA-256 `5648860bfb7c4ed5fca02c94a1f5bc3b373efd906c9b91f11eeab5b605610677`。
- **测试环境恢复与未触发项说明**：
  - `box-57bcb3:/opt/Antigravity` 已完整还原为测试前原 `2.38.0`（SHA-256 `2c503f76478789fdb3eb6d50fbcaa679ce3ad953fe7ac2c08a93d368981ef192`），无残留本次测试进程，且原有 `/data/workspace/ag-2.38.0-test/` 与 `PID 585008` 保持原样运行（日志：`cleanup-and-restore.log`）。
  - 因本次授权测试禁止新增或自动获取登录凭据，`box-57bcb3` 隔离测试 profile 无已登录账号态且默认未开启企业 SSO Mendel 开关，因此 **Linux 已登录工作区 2.39.0 新页面（Select Plan / Computer Use / Agent Emotes / User MCP Servers / Computer Live Pane / Snooze / New Team Agents / Fork / Session Status Group / Topic Routing）、统一企业 SSO 表单及内置 Swarm iframe 未在 Linux 实机登录态触发**（已通过 52 项 JSDOM 自动化回归测试覆盖）。
- **关键证据路径**（远端 `box-57bcb3:/data/workspace/ag-2.39.0-auto-test/evidence-2.39.0/`）：
  - 日志：`npm-ci-2.39.0.log`、`tests-2.39.0.log`、`build-2.39.0.log`、`opt-backup-before.txt`、`official-tar-sha256.txt`、`sha256-before.txt`、`static-install.log`、`static-app.log`、`static-window-1.log`、`static-toggle-and-guard.log`、`static-app-restart.log`、`static-window-2.log`、`static-restart-and-restore.log`、`dynamic-sha256-before.txt`、`dynamic-app.log`、`dynamic-window.log`、`dynamic-run.log`、`dynamic-ui-verify.log`、`dynamic-stop-rerun.log`、`cleanup-and-restore.log`
  - 截图：`linux-2.39.0-static-zh-1.png`、`linux-2.39.0-static-en.png`、`linux-2.39.0-static-zh-2.png`、`linux-2.39.0-static-restart-zh.png`、`linux-2.39.0-dynamic-zh.png`、`linux-2.39.0-dynamic-en.png`、`linux-2.39.0-dynamic-zh-2.png`（全部 7 张已拉取至本地 `/tmp/ag-2.39.0-screenshots/` 并逐张目视核验渲染清晰、切换准确无排版破损）。

### 3. macOS arm64 本机真机实测结果（`/Applications/Antigravity.app`）
- **单测与构建**：`npm test` 与 `npm run build` 全部通过（JS **52 / 52** + Rust `cargo test` **32 / 32**），成功构建 `target/release/agy-zh`（`3.0.11`）。
- **`doctor` 锚点校验**：`platform: "darwin"`、`version: "2.39.0"`、`compatibility_mode: "verified"`、`native_ui_tested: true`、`main_swarm_hook: true`、31 条规则（12 条核心 + 19 条可选）全命中；原版 `app.asar` SHA-256 `5648860bfb7c4ed5fca02c94a1f5bc3b373efd906c9b91f11eeab5b605610677`。
- **CDP 动态挂载模式**：独立临时配置目录配合端口 `53239` 启动，执行 `agy-zh run --port 53239`（退出码 `0`），`doctor` 确认 `patched: false`、`cdp_daemon_running: true`、`cdp_endpoint_reachable: true`；主界面（`apiVersion: "3.0.11"`、`apiMode: "cdp"`、`apiFingerprint: "3.0.11-37e8195bff5a"`）与内置 Swarm iframe（`plugin://swarm--swarm_board-*`，`version: "3.0.11"`、`fingerprint: "3.0.11-759db582cc33"`，`概览 / 看板 / 成员 / 关系图 / 原始数据`）均正常汉化且双向实时切换（`中文 · 开` ↔ `中文 · 关` ↔ `中文 · 开`）正常、全程零 JS/控制台报错；`agy-zh stop` 退出码 `0`，重新挂载并退出客户端后守护在约 `3s` 内自动退出，原版 `app.asar` SHA-256 保持未修改。
- **静态 ASAR 模式与签名完整性恢复**：缺省参数执行 `agy-zh install` 被确认护栏拦截（退出码 `1`）；`agy-zh install --acknowledge-signature-change --allow-local-library-loading` 安装退出码 `0`，补丁后 `app.asar` SHA-256 `a835033921db22c6ee4ef6cc94f2c90907049ce273a718f3cbbb366497c87196`（与提交 `7cce209` 下 Linux 实测逐字节一致；系补齐 `hide snow` 小写词条前测得）；独立临时配置启动核验主界面（`apiVersion: "3.0.11"`、`apiMode: "static"`、`Electron Isolated Context`）与内置 Swarm iframe（`version: "3.0.11"`）双向实时切换正常、全程零 JS/控制台报错，运行态 `agy-zh restore` 被正确拦截（退出码 `1`），彻底退出重启后持续保持 `中文 · 开` 与 Swarm 汉化；彻底退出后执行 `agy-zh restore`（退出码 `0`）逐字节恢复原版 `app.asar`（`5648860bfb7c4ed5fca02c94a1f5bc3b373efd906c9b91f11eeab5b605610677`），`codesign --verify --deep --strict` 与 `spctl -a -vv` 全部通过并恢复 `origin=Developer ID Application: Google LLC (EQHXZ8M8AV)`（`source=Notarized Developer ID`），无残留备份、状态文件、进程或守护。

### 4. Windows 11 x64 实机验证（2026-12-09，bobo / `10.0.26300.0`）
- **安装包、二进制核验与离线门禁**：官方 `Antigravity-x64.exe`（`2.39.0-6460267027103744`，`174,387,528` 字节，SHA-256 `1ec24fc86139629d4a678bc8c0ceb9948c2f8e5591694b3b02abfbac8ac9eb39`）静默安装升级本机 `C:\Users\zhang\AppData\Local\Programs\Antigravity`（原版 `Antigravity.exe` `246,746,776` 字节，SHA-256 `0ca052dd468b99eb39bcb77b358df476b01e51a282560ad98922d011f65e8cd1`；原版 `resources\app.asar` `7,337,891` 字节，SHA-256 `5648860bfb7c4ed5fca02c94a1f5bc3b373efd906c9b91f11eeab5b605610677`）。补齐首页 `"hide snow": "隐藏雪花特效"` 小写词条后，`npm.cmd run build:payloads` 生成 **2,899** 条精确词条 + **121** 条动态规则（`desktopFingerprint: "3.0.11-3b50b0e4c9eb"`、`bundleFingerprint: "3.0.11-1668d4e2a355"`），`npm.cmd run test:js`（**53 / 53**）与 `cargo test`（**32 / 32**）全通过；`drift-detector` 全量扫描 `app.asar`（`202` 文件 / `399` 候选 / `4` 精确命中 / `0` 误报）与 Web UI `/main.js`（`14,302,368` 字节，SHA-256 `e7d4992fa2388334a410049d29fc81c5bde46bfb22c9da3bbec53568c87b51a0`：`10,328` 候选 / `2,096` 精确 + `5` 规则命中 / `0` 误报）；`agy-zh doctor` 退出码 `0`（`payload_sha256: "2b01ed973e18f521333eaf600e0ba6992b600275ca94008644b7401db0520704"`、`compatibility_mode: "verified"`、`native_ui_tested: true`、`main_swarm_hook: true`、`31` 条锚点全命中）；未信任自定义词典对 `install` 与 `run` 均返回退出码 `1` 安全拦截且不改动 `app.asar`。
- **静态补丁全周期**：`install`（`patch_generation: "v3"`）后 `app.asar` SHA-256 为 `b7f782d50cbfb163f5629441dd766ec4b703b90dfe82d646158eea2f6a20116a`；端口 `45291`（`Electron Isolated Context`，`version: "3.0.11"`、`mode: "static"`、`fingerprint: "3.0.11-3b50b0e4c9eb"`）核验已登录主工作区（`自动化 / 空闲 / 设置 / 隐藏雪花特效 / 此电脑 / 本地检出目录 / 编排器（Orchestrator） / 极速模式（Turbo） / 你好，张璋，今天我们要构建什么？`）与内置 Swarm iframe（`plugin://swarm--swarm_board-*`，`version: "3.0.11"`、`fingerprint: "3.0.11-759db582cc33"`：`概览 / 看板 / 成员 / 关系图 / 原始数据`）正常汉化，双向中英文切换（`中文 · 开` ↔ `中文 · 关` ↔ `中文 · 开`，`隐藏雪花特效` ↔ `hide snow` ↔ `隐藏雪花特效`）通过且主页面与 Swarm `exceptionsCount` 均为 `0`；运行期 `restore` 被安全拦截（退出码 `1`）；端口 `45292` 重启保持 `中文 · 开`（含顶部菜单栏 `工作区 / 视图 / 窗口` 与条款弹窗 `开始使用前的最后一步…` 及内置 Swarm iframe 汉化）且双向切换 `0` JS 异常；退出后 `restore`（退出码 `0`）无损还原 `app.asar` 与 `Antigravity.exe` 至原版哈希并清理备份与状态文件（`doctor` 确认 `patched: false`、`state_present: false`）。
- **快捷方式、CDP 动态模式与维护脚本**：无调试端口运行时 `agy-zh run` 被拦截（退出码 `1`）；`agy-zh run --port 45293` `401ms` 启动（`pid: 31424`）、重复调用返回 `already_running`、`doctor` 报告 `cdp_daemon_running: true`、`cdp_endpoint_reachable: true`、`cdp_port: 45293`、`patched: false`；CDP 模式下 `window.__antigravity_chinese_patch__`（`version: "3.0.11"`、`mode: "cdp"`、`fingerprint: "3.0.11-3b50b0e4c9eb"`）双向切换（`中文 · 开` ↔ `中文 · 关` ↔ `中文 · 开`，`隐藏雪花特效`）通过且 `exceptionsCount: 0`；`stop` 后 `doctor` 归零，重新挂载（`pid: 4944`）并退出客户端后守护进程 `197ms`（含客户端关闭后轮询判定）内自动退出；沙盒内 COM `.lnk` 创建/回读（`WindowStyle: 7`、`Arguments: run --app "C:\Users\zhang\AppData\Local\Programs\Antigravity"`、`IconLocation: C:\Users\zhang\AppData\Local\Programs\Antigravity\Antigravity.exe,0`）/删除通过；沙盒内 `agy-zh-manage.cmd -InstallDir ... -From ... -NoPath -Yes` 与 `-Status -Yes` 退出码 `0`；最终原版 `app.asar` 哈希维持 `5648860bfb7c4ed5fca02c94a1f5bc3b373efd906c9b91f11eeab5b605610677`。`native_ui_tested_platforms` 已纳入 `win32`（`native_ui_tested: true`）。

## 2026-12-05 ~ 2026-12-08 · Desktop 2.38.0 / agy-zh 3.0.10（macOS arm64、Linux x64 与 Windows 11 x64 三平台桌面实测通过）

### 1. 测试环境、包指纹与本地离线门禁
- **分支 / 工作区**：`compat/antigravity-2.38.0-auto`（等待主人人工验收合并，未合并 `main`、未推送、未发布）。
- **目标发行版**：官方 **Antigravity Desktop `2.38.0-4725664708952064`**。
  - 跨平台 `resources/app.asar` SHA-256（Linux x64 / macOS arm64 / macOS x64 / Windows x64 / Windows arm64 五个构建逐字节一致，`7,237,899` bytes）：`2c503f76478789fdb3eb6d50fbcaa679ce3ad953fe7ac2c08a93d368981ef192`
  - Linux x64 `Antigravity.tar.gz`（`215,710,606` bytes）：`7e4ab69b1e5074faf438ec66916bc5a1ece3405447fe1d3815b20ebdee4fe07b`；主程序 `antigravity`：`3ba9114b7fbaafaf548f72c5d1bc86b7dc81098a85361784359c2c1199625bfc`（Electron fuses `101100011`）
  - macOS arm64 `Antigravity.zip`（`218,014,139` bytes）：`36e2d952cba680c392f54c69485202ebd25336c8e7a86e9e62467cc645611c07`；`Antigravity.dmg`（`244,076,025` bytes）：`2091a419f4fc84fb253001cf16a791ce063c9a1029ac0a94e2b4635b38bcff81`；macOS x64 `Antigravity.zip`（`226,168,490` bytes）：`bf782af49b365139c6216e593ce0a9464f94a26fc8689316bd09ce39e0109812`；`Info.plist` `ElectronAsarIntegrity`（arm64 与 x64 一致）：`92a0ab6af5f7fad773bfa66990fdcf2fd9c480573214d2f9a3e9b1c56928f69b`
  - Windows x64 `Antigravity-x64.exe`（`173,276,120` bytes）：`4f083e3856f7f4741baa797a355bac443ba4207e9d4b87ec8fae424842098d5d`；解包 `Antigravity.exe`（`246,610,072` bytes）：`a2cfe25aa124735d61eade534e78968863bb1608849c533ba51e673c28cd148b`（Electron fuses `101100011`）
  - Windows arm64 `Antigravity-arm64.exe`（`163,642,456` bytes）：`78f5abb8b141074c466bc36b3b99009c06e91323108c79ff651cae6238410aa9`；解包 `Antigravity.exe`（`226,916,504` bytes）：`50cb0a04af9fd0d83b11999a67fa29098916e8aabbd1ca52a3621efa31ac34bd`（Electron fuses `101100011`）
  - 6 个目标 Electron 脚本 SHA-256（24 条核心/可选替换规则全部精确唯一命中）：
    - `dist/preload.js`（`56,133` bytes）：`abd8d90687c5a680a4e7955b766720be6413ca9847d8aee7dbb8ba83fbcb83d9`
    - `dist/main.js`（`40,928` bytes）：`3c9e29d53d8c9d9b89a212a415e99aa424a3edb9472a3ad2b13ab5a1b81e8fce`
    - `dist/tray.js`（`5,436` bytes）：`1ac8513d6ee3d8af94269227ec982509b2884ef1b021017dd34ae158a64b8fa2`
    - `dist/cablev2.js`（`82,064` bytes）：`9587de6e9ad895e6cccfee05f89cc094c3f3a789c86d62515ecf86bf05dbce33`
    - `dist/menu.js`（`14,885` bytes）：`724dc8d6363560785a779a32d1347422fb141b1c06f9af9ed7cbe5e97370af4d`
    - `dist/updater.js`（`16,059` bytes）：`6f8dbba51f45894e06903f9a030ff6c292df6563573750fc1f777bed4238a429`
  - 内置 `swarm_board.html`（`17,577` bytes，SHA-256 `212e8efc0472ae91537c919fb503490c7bcd4a9e18a28dad80602f7a9cfd72fb`）与 2.37.0 一致；内嵌 Web UI `/main.js`（`13,801,621` bytes）SHA-256 `5c455c02c5337713c3985d452f9b6bf7a476c07af6baf57f826097d41ea4dbd3`。
- **产物与离线测试**（`node tools/build-payloads.mjs` / `npm test` / `npm run build`）：
  - 主词库：**2,799** 条精确词条 + **108** 条动态规则；Swarm 词库：**156** 条专用精确词条 + **11** 条规则；`desktopFingerprint: "3.0.10-234f0493e15a"`，`bundleFingerprint: "3.0.10-1a00a1cd929b"`；内置 `payload_sha256`：`e2465aaa6fb2ebff90656b6b6fa5916bcf753bee6c758efb75cdda0b8fe5cb87`。
  - **JS DOM / Swarm / 维护脚本 / 漂移测试**：macOS / Linux **51 / 51** 通过、Windows **52 / 52** 通过；**Rust 单测 (`cargo test`)**：**32 / 32** 通过（涵盖 2.38.0 三平台精确匹配与 `is_native_ui_tested` 断言：`Darwin: true`、`Linux: true`、`Win32: true`）。
  - **漂移检测 (`tools/drift-detector.mjs`)**：扫描 2.38.0 `app.asar`（`201` 文件 / `384` 候选 / `4` 精确命中 / `falsePositiveCount: 0`）与内嵌 Web UI `/main.js`（`9,688` 候选 / `2,008` 精确 + `6` 规则命中 / `falsePositiveCount: 0`）。
  - **三平台解包离线 `agy-zh doctor --app ...`**：Linux（`native_ui_tested: true`）、macOS（`native_ui_tested: true`）、Windows（`native_ui_tested: true`）均退出码 `0`，报告 `version: "2.38.0"`、`compatibility_mode: "verified"`、`main_swarm_hook: true` 与 `12 core + 12 optional = 24` 锚点命中。

### 2. Linux x64 真实桌面实测结果（Instabox `box-57bcb3` · Debian GNU/Linux 13 x86_64 · XFCE · `DISPLAY=:1`）
- **环境说明与数据保护**：历史记录中的 `box-856891` 当前为 `Paused`（免费配额 1 台运行中限制），经 `instabox ls` 核实当前在线且获授权的目标为 `box-57bcb3`（Debian 13 x86_64、XFCE、`Xvnc :1`、`DISPLAY=:1`）。测试全程在独立目录 `/data/workspace/ag-2.38.0-auto-test/` 执行，未触碰既有 `/data/workspace/ag-2.38.0-test/`（含已存在的 `signed-in-profile` 与运行中 PID `585008`）。测试前将 `/opt/Antigravity`（原 `2.37.0`，`app.asar` SHA-256 `7781b2aa00300902a2a3e2e5f6722eedc32216c290f426b47b767c7ce8c08e5f`）完整备份，测试结束后逐字节还原并清理所有临时 profile 与测试进程。
- **远程构建与单测**：同步源码至 `/data/workspace/ag-2.38.0-auto-test/patch`，执行 `npm ci --ignore-scripts`（退出码 `0`）、`npm test`（51 JS + 32 Rust 全通过，退出码 `0`）与 `npm run build`（`agy-zh 3.0.10`，退出码 `0`）。
- **静态 ASAR 补丁全生命周期**（`/opt/Antigravity`，独立临时配置 `/tmp/ag-2.38.0-auto-static-profile`，端口 `41238`）：
  1. `agy-zh doctor`（免 `--app` 自动探测 `/opt/Antigravity`）：退出码 `0`，`version: "2.38.0"`，`compatibility_mode: "verified"`，`patched: false`，`native_ui_tested: true`。
  2. 非 root `./target/release/agy-zh install`：退出码 `1`（权限保护拦截 `Insufficient permissions to modify /opt`）。
  3. `sudo ./target/release/agy-zh install`：退出码 `0`，`patched: true`，补丁后 `app.asar` SHA-256 `b1590b5be5c56775271ac5446a5f77872aa60c45c48b795a5eadb2c620ba740b`；安装后 `doctor` 退出码 `0`。
  4. 在 `DISPLAY=:1` 启动 `/opt/Antigravity/antigravity`（`xwininfo` 确认 X11 窗口与渲染可见）：登录引导页初始为中文（`欢迎使用 Antigravity！` / `通过 Google 继续` / `使用企业账号` / `登录遇到问题？`、悬浮球 `中文 · 开`）；点击 `[data-agy-zh-control]` 切至英文（`中文 · 关`，`Welcome to Antigravity! / Continue with Google / Use Business Account / Having trouble signing in?`）；再次点击切回中文（`中文 · 开`）。
  5. 运行态保护：`sudo ./target/release/agy-zh restore`（运行中）：退出码 `1`（`Quit Antigravity completely before patching or restoring, then retry`）。
  6. 彻底退出并重启 `/opt/Antigravity/antigravity`：重启后持续保持中文状态（`欢迎使用 Antigravity！`、悬浮球 `中文 · 开`）。
  7. 彻底退出后 `sudo ./target/release/agy-zh restore`：退出码 `0`，`/opt/Antigravity/resources/app.asar` 逐字节恢复原版 2.38.0 SHA-256 `2c503f76478789fdb3eb6d50fbcaa679ce3ad953fe7ac2c08a93d368981ef192`，备份与状态文件移除，还原后 `doctor` 退出码 `0`（`patched: false`）。
- **动态 CDP 模式与 `.desktop` 快捷方式**（`/data/workspace/ag-2.38.0-auto-test/Antigravity-x64`，独立临时配置 `/tmp/ag-2.38.0-auto-dynamic-profile`，端口 `41178`）：
  1. 启动原版 2.38.0 后执行 `agy-zh run --app ... --port 41178`（退出码 `0`，`pid: 599729`）与 `agy-zh doctor --app ...`（退出码 `0`，`patched: false`，`cdp_daemon_running: true`，`cdp_endpoint_reachable: true`）。
  2. 验证 `window.__antigravity_chinese_patch__`（`apiVersion: "3.0.10"`、`apiMode: "cdp"`、`enabled: true`、`中文 · 开`）以及中英文双向实时切换（`中文 · 关` ↔ `中文 · 开`）。
  3. 执行 `agy-zh stop`（退出码 `0`，`doctor` 确认 `cdp_daemon_running: false`）；重新 `agy-zh run --app ... --port 41178`（退出码 `0`，`pid: 599807`），随后关闭客户端，守护进程在约 `1s` 内自动退出（`doctor` 退出码 `0`，`cdp_daemon_running: false`）。
  4. 隔离 `XDG_DATA_HOME=/tmp/ag-2.38.0-auto-xdg` 执行 `agy-zh shortcut --app ...`（退出码 `0`，生成 `antigravity-zh.desktop`）与 `agy-zh shortcut --remove`（退出码 `0`，已移除），并核验 `Antigravity-x64/resources/app.asar` 全程保持原版 SHA-256 `2c503f76478789fdb3eb6d50fbcaa679ce3ad953fe7ac2c08a93d368981ef192`。
- **测试环境恢复与未触发项说明**：
  - `box-57bcb3:/opt/Antigravity` 已完整还原为测试前原 `2.37.0`（SHA-256 `7781b2aa00300902a2a3e2e5f6722eedc32216c290f426b47b767c7ce8c08e5f`），无残留本次测试进程，且原有 `/data/workspace/ag-2.38.0-test/` 与 PID `585008` 保持原样（日志：`cleanup-and-restore.log`）。
  - 因本次授权测试不新增或自动获取登录凭据，`box-57bcb3` 隔离测试 profile 无已登录账号态，因此 **Linux 已登录工作区 2.38.0 新页面（API Keys / Banked Resets / Approved Sites / Computer Use / Workspace Trust / Live Browser）及内置 Swarm iframe 未在 Linux 实机登录态触发**（已通过 51 项 JSDOM 自动化回归测试覆盖）。
- **关键证据路径**（远端 `box-57bcb3:/data/workspace/ag-2.38.0-auto-test/evidence-2.38.0/`）：
  - 日志：`npm-ci-2.38.0.log`、`tests-2.38.0.log`、`build-2.38.0.log`、`opt-backup-before.txt`、`official-tar-sha256.txt`、`sha256-before.txt`、`static-install.log`、`static-app.log`、`static-window-1.log`、`static-toggle-and-guard.log`、`static-app-restart.log`、`static-window-2.log`、`static-restart-and-restore.log`、`dynamic-sha256-before.txt`、`dynamic-app.log`、`dynamic-window.log`、`dynamic-run.log`、`dynamic-ui-verify.log`、`dynamic-stop-rerun.log`、`cleanup-and-restore.log`
  - 截图：`linux-2.38.0-static-zh-1.png`、`linux-2.38.0-static-en.png`、`linux-2.38.0-static-zh-2.png`、`linux-2.38.0-static-restart-zh.png`、`linux-2.38.0-dynamic-zh.png`、`linux-2.38.0-dynamic-en.png`、`linux-2.38.0-dynamic-zh-2.png`（全部 7 张已拉取至本地 `/tmp/ag-2.38.0-screenshots/` 并逐张目视核验）。

### 3. macOS arm64 本机真机实测结果（`/Applications/Antigravity.app`）
- **单测与构建**：`npm test` 与 `npm run build` 全部通过（JS **51 / 51** + Rust `cargo test` **32 / 32**），成功构建 `target/release/agy-zh`（`3.0.10`）。
- **`doctor` 锚点校验**：`platform: "darwin"`、`version: "2.38.0"`、`compatibility_mode: "verified"`、`native_ui_tested: true`、`main_swarm_hook: true`、24 条规则（12 条核心 + 12 条可选）全命中；原版 `app.asar` SHA-256 `2c503f76478789fdb3eb6d50fbcaa679ce3ad953fe7ac2c08a93d368981ef192`。
- **CDP 动态挂载模式**：独立临时配置目录配合端口 `53238` 启动，执行 `agy-zh run --port 53238`（退出码 `0`），`doctor` 确认 `patched: false`、`cdp_daemon_running: true`、`cdp_endpoint_reachable: true`；主界面（`apiVersion: "3.0.10"`、`apiMode: "cdp"`、`apiFingerprint: "3.0.10-234f0493e15a"`）与内置 Swarm iframe（`plugin://swarm--swarm_board-*`，`概览 / 看板 / 成员 / 关系图 / 原始数据`）均正常汉化且双向实时切换（`中文 · 开` ↔ `中文 · 关` ↔ `中文 · 开`）正常、全程零 JS/控制台报错；`agy-zh stop` 退出码 `0`，重新挂载并退出客户端后守护自动退出，原版 `app.asar` SHA-256 保持未修改。
- **静态 ASAR 模式与签名完整性恢复**：缺省参数执行 `agy-zh install` 被确认护栏拦截（退出码 `1`）；`agy-zh install --acknowledge-signature-change --allow-local-library-loading` 安装退出码 `0`，补丁后 `app.asar` SHA-256 `b1590b5be5c56775271ac5446a5f77872aa60c45c48b795a5eadb2c620ba740b`（与 Linux 逐字节一致）；独立临时配置启动核验主界面（`apiVersion: "3.0.10"`、`apiMode: "static"`）与内置 Swarm iframe（`version: "3.0.10"`）双向实时切换正常、全程零 JS/控制台报错，运行态 `agy-zh restore` 被正确拦截（退出码 `1`），彻底退出重启后持续保持 `中文 · 开` 与 Swarm 汉化；彻底退出后执行 `agy-zh restore`（退出码 `0`）逐字节恢复原版 `app.asar`（`2c503f76478789fdb3eb6d50fbcaa679ce3ad953fe7ac2c08a93d368981ef192`），`codesign --verify --deep --strict` 与 `spctl --assess --type execute` 全部通过并恢复 `Authority=Developer ID Application: Google LLC (EQHXZ8M8AV)`（`source=Notarized Developer ID`），无残留备份、进程或守护。

### 4. Windows 11 x64 实机验证（2026-12-08，bobo / `10.0.26300.0`）
- **二进制核验与离线门禁**：本机 `C:\Users\zhang\AppData\Local\Programs\Antigravity`（官方 `2.38.0`）原版 `Antigravity.exe` SHA-256 `a2cfe25aa124735d61eade534e78968863bb1608849c533ba51e673c28cd148b`，原版 `resources\app.asar` SHA-256 `2c503f76478789fdb3eb6d50fbcaa679ce3ad953fe7ac2c08a93d368981ef192`；`npm.cmd run test:js`（**52 / 52**）与 `cargo test`（**32 / 32**）全通过；`drift-detector` 全量扫描 `app.asar`（`201` 文件 / `384` 候选 / `4` 精确命中 / `0` 误报）与 Web UI `https://127.0.0.1:62496/main.js`（`13,801,621` 字节，SHA-256 `5c455c02c5337713c3985d452f9b6bf7a476c07af6baf57f826097d41ea4dbd3`：`9,688` 候选 / `2,008` 精确 + `6` 规则命中 / `0` 误报）；`agy-zh doctor` 报告 `compatibility_mode: "verified"`、`native_ui_tested: true`、`main_swarm_hook: true` 与 `24` 条锚点全命中，未信任自定义词典拦截返回退出码 `1`。
- **静态补丁全周期**：`install`（`patch_generation: "v3"`）后 `app.asar` SHA-256 为 `b1590b5be5c56775271ac5446a5f77872aa60c45c48b795a5eadb2c620ba740b`（与 macOS / Linux 逐字节一致）；在 `https://127.0.0.1:53029/`（`Electron Isolated Context`，`version: "3.0.10"`、`mode: "static"`）核验已登录主工作区（`工作区 / 视图 / 窗口 / 新建对话 / 自动化 / 插件（Plugins） / 设置 / 你好，张璋，今天我们要构建什么？ / 隐藏雪花特效 / 编排器（Orchestrator） / 极速模式（Turbo）`）及条款弹窗（`开始使用前的最后一步…`）正常汉化，双向中英文切换（`中文 · 开` ↔ `中文 · 关` ↔ `中文 · 开`）通过且 `0` 运行期 JS 异常；运行期 `restore` 被安全拦截（退出码 `1`）；端口 `45282` 重启保持 `中文 · 开`；退出后 `restore` 无损还原 `app.asar` 与 `Antigravity.exe` 至原版哈希并清理备份与状态文件。
- **快捷方式、CDP 动态模式与维护脚本**：无调试端口运行时 `agy-zh run` 被拦截（退出码 `1`）；`agy-zh run --port 45283` `420ms` 启动（`pid: 6520`）、重复调用返回 `already_running`、`doctor` 报告 `cdp_daemon_running: true`、`cdp_endpoint_reachable: true`、`patched: false`；CDP 模式下 `window.__antigravity_chinese_patch__`（`version: "3.0.10"`、`mode: "cdp"`、`fingerprint: "3.0.10-234f0493e15a"`）双向切换（`中文 · 开` ↔ `中文 · 关` ↔ `中文 · 开`）通过且 `0` 运行期 JS 异常；`stop` 后 `doctor` 归零，重新挂载（`pid: 30252`）并退出客户端后守护进程 `8569ms` 内自动退出；沙盒内 COM `.lnk` 创建/回读（`WindowStyle: 7`、`Arguments: run --app ...`、`IconLocation: Antigravity.exe,0`）/删除通过；沙盒内 `agy-zh-manage.cmd -InstallDir ... -From ... -NoPath -Yes` 与 `-Status -Yes` 退出码 `0`；最终原版 `app.asar` 哈希维持 `2c503f76478789fdb3eb6d50fbcaa679ce3ad953fe7ac2c08a93d368981ef192`。`native_ui_tested_platforms` 已纳入 `win32`（`native_ui_tested: true`）。

## 2026-12-04 · Desktop 2.38.0（macOS arm64 与 Linux x64，未发布源码）

- 在本机 `/Applications/Antigravity.app` 验证。原版 `app.asar` 为 7,237,899 字节，SHA-256 为 `2c503f76478789fdb3eb6d50fbcaa679ce3ad953fe7ac2c08a93d368981ef192`。6 个脚本的 24 条替换均唯一命中，含 Passkey 原生弹窗挂载点；手机配对流程未实测。
- 静态模式下，缺少任一必要确认参数会阻止安装。安装后主界面的“自动化 / 项目 / 设置”和 Swarm 的“概览 / 看板”均随开关双向切换，运行时还原被拦截。重启后主窗口保持中文。Swarm 随页面按需加载，一次重启后在首页未挂载。
- 退出后执行 `restore`，原版 ASAR 哈希恢复，`codesign --verify --deep --strict` 通过，`spctl` 确认 Google LLC 的 Notarized Developer ID。
- CDP 模式使用原版应用验证。主界面与 Swarm 双向切换通过，`doctor` 确认守护运行且端点可达，静态补丁标记为关闭。`stop` 正常停止守护；重新挂载后退出客户端，守护也自动退出。
- 自动化回归覆盖消息投递状态、行内评论提示、中英文还原及聊天正文和错误信息保护。Windows 的 2.38.0 保留锚点回退。

### Linux x64 实机

- 在 Instabox `box-57bcb3` 的 Debian 13 / XFCE 桌面（`DISPLAY=:1`），使用独立目录运行 Google 发布的 `2.38.0-4725664708952064`。Linux x64 压缩包 SHA-256 为 `7e4ab69b1e5074faf438ec66916bc5a1ece3405447fe1d3815b20ebdee4fe07b`，原版 ASAR 与 macOS 逐字节哈希一致。
- 静态模式命中全部 24 条规则。普通用户安装到受保护的测试副本时权限检查生效，授权安装成功。点击悬浮球后，登录页在“通过 Google 继续”和“Continue with Google”之间双向切换。运行中还原被拦截，重启后仍为中文。退出并还原后 ASAR 与原始哈希一致。
- CDP 模式在原版登录页双向切换通过，守护与端点状态正常。手动停止、再次挂载和随客户端退出自动停止均通过。测试前后 `/opt/Antigravity/resources/app.asar` 哈希一致。

## 2026-12-02 · Desktop 2.37.0 / agy-zh 3.0.8（macOS arm64、Linux x64 与 Windows 11 x64 三平台桌面实测通过）

### 1. 测试环境、包指纹与本地离线门禁
- **分支 / 工作区**：`compat/antigravity-2.37.0-auto`（等待人工验收合并，未合并 `main`、未推送、未发布）。
- **目标发行版**：官方 **Antigravity Desktop `2.37.0-6712985268387840`**。
  - 跨平台 `resources/app.asar` SHA-256（Linux / macOS / Windows 三平台逐字节一致，6,760,065 bytes）：`7781b2aa00300902a2a3e2e5f6722eedc32216c290f426b47b767c7ce8c08e5f`
  - Linux x64 `Antigravity.tar.gz`：`a415d936e682172e9309bac93617ff5c885803cc8aef187bb82ce27b1e049ab9`；主程序 `antigravity`：`3ba9114b7fbaafaf548f72c5d1bc86b7dc81098a85361784359c2c1199625bfc`（Electron fuses `101100011`）
  - macOS arm64 `Antigravity.zip`：`63aeacbc6b1462d919fd50562abad668ca2de54f20e56b5ea00629a49118ff90`；`Antigravity.dmg`：`ae8e90a64d9d983ed28fca5a8141f603a734148386957bf002e1bd18430a35c4`；`Info.plist` `ElectronAsarIntegrity`：`907ccbf55283c856f17ea52507388403564c82f1de79b5259b4a756269cfe68e`
  - Windows x64 `Antigravity-x64.exe`：`0c39c2d75357323b744a3a1d3776c25155875bd591f81918d47f7d7f644ba849`；解包 `Antigravity.exe`：`924dd2271ef753c736c416b0d33ad3a179f7fc995511ffbf4b658b7db9258cfb`（Electron fuses `101100011`）
  - 6 个目标 Electron 脚本 SHA-256（24 条核心/可选替换规则全部精确唯一命中）：
    - `dist/preload.js`（已更新，新增 `mcpAppViews` IPC）：`7162972979b009b187bc5a818c81f1318702172fee1cf763fa50c80f5637cafd`
    - `dist/main.js`（已更新，新增 `mcpAppViews` session/webview hook）：`051f574ae597d1a7927ac2b8815bb5b9cf2084878860ecc6236fd18d325b8876`
    - `dist/tray.js`（与 2.36.0 一致）：`6c6b0968b45a1c7088e459657d57a9efd72d3733614349095f17b6ee94b47135`
    - `dist/cablev2.js`（与 2.36.0 一致）：`9587de6e9ad895e6cccfee05f89cc094c3f3a789c86d62515ecf86bf05dbce33`
    - `dist/menu.js`（与 2.36.0 一致）：`a6cde959efd16f0c99bdcb66d2228445bb7b2f00d0cb5a51aa1df6a8d933db13`
    - `dist/updater.js`（与 2.36.0 一致）：`6f8dbba51f45894e06903f9a030ff6c292df6563573750fc1f777bed4238a429`
  - 内置 `swarm_board.html`（`17,577` bytes，SHA-256 `212e8efc0472ae91537c919fb503490c7bcd4a9e18a28dad80602f7a9cfd72fb`）与 2.36.0 一致。
- **产物与离线测试**（`node tools/build-payloads.mjs` / `npm test` / `npm run build`）：
  - 主词库：**2,576** 条精确词条 + **87** 条动态规则；Swarm 词库：**156** 条专用精确词条 + **11** 条规则；`bundleFingerprint: "3.0.8-e81998ef9b85"`；内置 `payload_sha256`：`5b59a6dd03054d302bca5c3f18f5f5857bd49def5c0001b841535ed4f9419871`。
  - **JS DOM / Swarm / 维护脚本 / 漂移测试**：**48 / 48** 通过；**Rust 单测 (`cargo test`)**：**32 / 32** 通过（涵盖 3 平台 `is_native_ui_tested` 断言与 2.37.0 版本）。
  - **漂移检测 (`tools/drift-detector.mjs`)**：扫描 2.37.0 `app.asar`（`178` 文件 / `569` 候选 / `20` 精确命中 / `falsePositiveCount: 0`）与内嵌 Web UI `main.js`（`13,237,691` bytes / `8,272` 候选 / `1,347` 精确 + `4` 规则命中 / `falsePositiveCount: 0`）。
  - **三平台解包离线 `agy-zh doctor --app ...`**：Linux（`native_ui_tested: true`）、macOS（`native_ui_tested: true`）、Windows（`native_ui_tested: true`）均退出码 `0`，报告 `version: "2.37.0"`、`compatibility_mode: "verified"`、`main_swarm_hook: true` 与 `12 core + 12 optional = 24` 锚点命中。

### 2. Linux x64 真实桌面实测结果（Instabox `box-57bcb3` · Debian GNU/Linux 13 trixie x86_64 · XFCE · `DISPLAY=:1`）
- **环境说明**：原历史记录 `box-856891` 当前为 `Paused`（且账户免费配额受限：`Your 5 free sandboxes became 1 on 2026-12-01. Pause box-57bcb3 to use box-856891`），故本次在当前在线且获授权的 `box-57bcb3`（Debian 13 x86_64、XFCE、`Xvnc :1`、`DISPLAY=:1`）上执行实测。测试前将原 `/opt/Antigravity`（2.36.0，`app.asar` SHA-256 `d2bc25eab...`）完整备份至 `/data/workspace/ag-2.37.0-test/opt-Antigravity-2.36.0-backup`，测试结束后完整还原并清理临时配置文件。
- **远程构建与单测**：同步补丁源码至 `/data/workspace/ag-2.37.0-test/patch`，执行 `npm ci --ignore-scripts`、`npm test`（48 JS + 32 Rust 全通过，退出码 `0`）与 `npm run build`（`agy-zh 3.0.8`，退出码 `0`）。
- **静态补丁全生命周期**（`/opt/Antigravity`，独立临时配置 `/tmp/ag-2.37.0-static-profile`，证据位于远程 `/data/workspace/ag-2.37.0-test/evidence-2.37.0/`）：
  1. `agy-zh doctor`（安装前，免 `--app` 自动识别 `/opt/Antigravity`）：退出码 `0`，`version: "2.37.0"`，`patched: false`。
  2. 非 root `./target/release/agy-zh install`：退出码 `1`（触发权限拦截 `Insufficient permissions to modify /opt`）。
  3. `sudo ./target/release/agy-zh install`：退出码 `0`，`patched: true`，补丁后 `app.asar` SHA-256 `cdb47bd66344d3fabd8de3b8edf03b6061660f84503740721f9acd5e3f804947`，生成 `/opt/Antigravity.zh-cn-original` 与 `/opt/Antigravity.zh-cn-state.json`；安装后 `doctor` 退出码 `0`。
  4. 在 `DISPLAY=:1` 启动 `/opt/Antigravity/antigravity`（调试端口 `41237`，`xwininfo` 确认 `Antigravity` X11 窗口 `1045x769`）：登录引导页初始呈中文（`欢迎使用 Antigravity！` / `通过 Google 继续` / `使用企业账号` / `登录遇到问题？`、悬浮球 `中文 · 开`）；点击 `[data-agy-zh-control]` 切换至英文（`中文 · 关`，`Welcome to Antigravity! / Continue with Google / Use Business Account / Having trouble signing in?`）；再次点击切回中文（`中文 · 开`）。
  5. 运行态保护检查：`sudo ./target/release/agy-zh restore`（进程运行中）：退出码 `1`（阻止运行态还原 `Stopped: Quit Antigravity completely before patching or restoring, then retry`）。
  6. 彻底退出并重启 `/opt/Antigravity/antigravity`：重启后默认保持中文激活（`欢迎使用 Antigravity！`、悬浮球 `中文 · 开`）。
  7. 彻底退出（确认无残留进程）后执行 `sudo ./target/release/agy-zh restore`：退出码 `0`，`/opt/Antigravity/resources/app.asar` 校验恢复原版 2.37.0 SHA-256 `7781b2aa00300902a2a3e2e5f6722eedc32216c290f426b47b767c7ce8c08e5f`，备份与状态文件已清理，还原后 `doctor` 退出码 `0`（`patched: false`），并删除 `/tmp/ag-2.37.0-static-profile`。
- **动态 CDP 模式**（`/data/workspace/ag-2.37.0-test/Antigravity-x64`，独立临时配置 `/tmp/ag-2.37.0-dynamic-profile`，端口 `41172`）：
  1. 启动原版 2.37.0 后执行 `agy-zh run --app ... --port 41172`（退出码 `0`，`pid: 217188`）与 `agy-zh doctor --app ...`（退出码 `0`，`patched: false`，`cdp_daemon_running: true`，`cdp_endpoint_reachable: true`）。
  2. 验证 `window.__antigravity_chinese_patch__`（`apiVersion: "3.0.8"`、`apiMode: "cdp"`、`enabled: true`、`中文 · 开`）与登录引导页中文显示；点击切换英文（`enabled: false`、`中文 · 关`）与切回中文（`enabled: true`、`中文 · 开`）均正常。
  3. 执行 `agy-zh stop`（退出码 `0`，`doctor` 确认 `cdp_daemon_running: false`）、再次 `agy-zh run --app ... --port 41172`（退出码 `0`，`pid: 217284`）与 `agy-zh stop`（退出码 `0`），最终关闭客户端并校验 `Antigravity-x64/resources/app.asar` 保持原版 SHA-256 `7781b2aa00300902a2a3e2e5f6722eedc32216c290f426b47b767c7ce8c08e5f`，删除 `/tmp/ag-2.37.0-dynamic-profile`。
- **测试环境恢复与未触发项说明**：
  - 已将 `box-57bcb3:/opt/Antigravity` 恢复为测试前备份的 2.36.0 原版（SHA-256 `d2bc25eab00f2ff6f14395e45f13347eef605af5a63f28db7edbfd2ab42a7571`），无残留 `antigravity` / `agy-zh` 进程（日志：`cleanup-and-restore.log`）。
  - 因 `box-57bcb3` 无已登录 Antigravity profile（且不新增/自动获取凭据），本次 Linux 实测覆盖登录引导页与悬浮球切换、重启和还原全生命周期；**已登录主界面（含 2.37.0 新增对话反应详情/远程自动化卡片/连接器等页面）及内置 Swarm iframe 未在本次无登录态环境下实机触发**。
- **关键远程证据路径**（`box-57bcb3:/data/workspace/ag-2.37.0-test/evidence-2.37.0/`）：
  - 日志：`npm-ci-2.37.0.log`、`tests-2.37.0.log`、`build-2.37.0.log`、`opt-backup-before.txt`、`sha256-before.txt`、`static-install.log`、`static-app.log`、`static-toggle-and-guard.log`、`static-app-restart.log`、`static-restart-and-restore.log`、`dynamic-sha256-before.txt`、`dynamic-app.log`、`dynamic-run.log`、`dynamic-ui-verify.log`、`dynamic-stop-rerun.log`、`cleanup-and-restore.log`
  - 截图：`linux-2.37.0-static-zh-1.png`、`linux-2.37.0-static-en.png`、`linux-2.37.0-static-zh-2.png`、`linux-2.37.0-static-restart-zh.png`、`linux-2.37.0-dynamic-zh.png`、`linux-2.37.0-dynamic-en.png`、`linux-2.37.0-dynamic-zh-2.png`（已拉取至本地 `/tmp/ag-2.37.0-screenshots/` 并目视核验渲染清晰无排版破损）。

### 3. macOS arm64 本机真机实测结果（`/Applications/Antigravity.app`）
- **单测与构建**：`npm test` 与 `npm run build` 全部通过（JS **48 / 48** + Rust `cargo test` **32 / 32**），成功构建 `target/release/agy-zh`（`3.0.8`）。
- **`doctor` 锚点校验**：`platform: "darwin"`、`version: "2.37.0"`、`compatibility_mode: "verified"`、`native_ui_tested: true`、`main_swarm_hook: true`、24 条规则（12 条核心 + 12 条可选）全命中。
- **CDP 动态挂载模式**：`agy-zh run --port 52237` 启动，`doctor` 确认 `patched: false`、`cdp_daemon_running: true`、`cdp_endpoint_reachable: true`；主界面（`apiVersion: "3.0.8"`、`apiMode: "cdp"`）与内置 Swarm iframe（`plugin://swarm--swarm_board-64617/`、`swarmVersion: "3.0.8"`、`概览 / 看板 / 成员 / 关系图 / 原始数据`）均正常汉化且双向实时切换正常、全程零 JS/控制台报错；`agy-zh stop` 退出码 `0`，原版 `app.asar` SHA-256 保持未修改。
- **静态 ASAR 模式与还原**：缺省参数执行 `agy-zh install` 被确认护栏拦截（退出码 `1`）；`agy-zh install --acknowledge-signature-change --allow-local-library-loading` 安装后 `app.asar` SHA-256 `cdb47bd66344d3fabd8de3b8edf03b6061660f84503740721f9acd5e3f804947`（与 Linux 逐字节一致）；独立临时配置启动核验主界面与内置 Swarm iframe（`swarmVersion: "3.0.8"`）双向实时切换正常、全程零 JS/控制台报错，运行态 `agy-zh restore` 被正确拦截（退出码 `1`），重启保持 `中文 · 开` 与 Swarm 汉化；彻底退出后执行 `agy-zh restore` 逐字节恢复原版 `app.asar`（`7781b2aa00300902a2a3e2e5f6722eedc32216c290f426b47b767c7ce8c08e5f`），`codesign --verify --deep --strict` 与 `spctl --assess --type execute` 全部通过并恢复 `Authority=Developer ID Application: Google LLC (EQHXZ8M8AV)`。

### 4. Windows 11 x64 实机验证（2026-12-02，bobo / `10.0.26300.0`）
- **安装包与二进制核验**：官方 `Antigravity-x64.exe`（`2.37.0-6712985268387840`，`171,682,064` 字节，SHA-256 `0c39c2d75357323b744a3a1d3776c25155875bd591f81918d47f7d7f644ba849`）静默安装至 `C:\Users\zhang\AppData\Local\Programs\Antigravity`；原版 `Antigravity.exe` SHA-256 `924dd2271ef753c736c416b0d33ad3a179f7fc995511ffbf4b658b7db9258cfb`，原版 `resources\app.asar` SHA-256 `7781b2aa00300902a2a3e2e5f6722eedc32216c290f426b47b767c7ce8c08e5f`；`drift-detector` 全量扫描 `178` 个文件、`569` 个候选、`20` 条精确命中、`0` 误报；`agy-zh doctor` 报告 `compatibility_mode: "verified"`、`main_swarm_hook: true` 与 `24` 条锚点全命中，未信任自定义词典拦截返回退出码 `1`。
- **静态补丁全周期**：`install`（`patch_generation: "v3"`）后 `app.asar` SHA-256 为 `cdb47bd66344d3fabd8de3b8edf03b6061660f84503740721f9acd5e3f804947`；在 `https://127.0.0.1:52921/` 已登录主工作区（`工作区 / 新建对话 / 设置 / 极速模式（Turbo）`）与内置 Swarm iframe（`plugin://swarm--swarm_board-59740/`：`实时 / 概览 / 看板 / 成员 / 关系图 / 原始数据`）双向中英文切换（`中文 · 开` ↔ `中文 · 关`）通过且 `0` 运行期 JS 异常；运行期 `restore` 被安全拦截（退出码 `1`）；重启客户端保持 `中文 · 开`；退出后 `restore` 无损还原 `app.asar` 与 `Antigravity.exe` 至原版哈希。
- **快捷方式、CDP 动态模式与维护脚本**：沙箱内 COM `.lnk` 创建/回读（`WindowStyle: 7`、`Arguments: run --app ...`、`IconLocation: Antigravity.exe,0`）/删除通过；无调试端口运行时 `agy-zh run` 被拦截（退出码 `1`）；`agy-zh run --port 45272` `699ms` 启动、重复调用返回 `already_running`、`doctor` 报告 `cdp_daemon_running: true`、`patched: false`；CDP 模式下 `window.__antigravity_chinese_patch__`（`version: "3.0.8"`、`mode: "cdp"`）与 Swarm iframe（`__antigravity_chinese_patch_swarm__`）双向切换通过且 `0` 运行期 JS 异常；`stop` 后 `doctor` 归零，客户端退出后守护进程 `7054ms` 内自动退出，最终 `app.asar` 哈希维持原版；`agy-zh-manage.cmd -Install -NonInteractive` 与 `-Status` 退出码 `0`。`native_ui_tested_platforms` 已纳入 `win32`（`native_ui_tested: true`）。

## 2026-11-28 · Desktop 2.36.0 / agy-zh 3.0.7（macOS arm64、Linux x64 与 Windows 11 x64 三平台桌面实测通过）

### 1. 测试环境、包指纹与本地离线门禁
- **分支 / 工作区**：`compat/antigravity-2.36.0-auto`（提交 `45b789e`，已通过 PR #3 合并 `main` 并发布 `v3.0.7`）。
- **目标发行版**：官方 **Antigravity Desktop `2.36.0-5596661662220288`**。
  - 跨平台 `resources/app.asar` SHA-256（Linux / macOS / Windows 三平台逐字节一致）：`d2bc25eab00f2ff6f14395e45f13347eef605af5a63f28db7edbfd2ab42a7571`
  - Linux x64 `Antigravity.tar.gz`：`6fe418f08e760c0b7f2975df9daef6eb6cbc47c65161251349e0ce255c608fb6`；主程序 `antigravity`：`3ba9114b7fbaafaf548f72c5d1bc86b7dc81098a85361784359c2c1199625bfc`（Electron fuses `101100011`）
  - macOS arm64 `Antigravity.zip`：`3270c7da0619d47a60573dfd78cb7e90ddc16f2e740f18df980bbe93597b3bcd`；`Antigravity.dmg`：`e89b3500d38e045907ba6c8e0aae2560c68f4d0a64aed8d93b2d14b43181d344`；`Info.plist` `ElectronAsarIntegrity`：`89fa276c657e387f9689efb3f9b261f05651d0f54915b4f0e22cca58535adc54`
  - Windows x64 `Antigravity-x64.exe`：`8ccd8a7a7239b779703f9c3a549a14f74ea62bf7ecf70f4f0e783397c32b4587`；解包 `Antigravity.exe`：`853362ad0b5de854c917e2b42de92da2ba5b65c8389a7ee3cf176b4b2a548859`（Electron fuses `101100011`）
  - 6 个目标 Electron 脚本 SHA-256 与 2.35.2 逐字节一致：`dist/preload.js`（`2973a6bfd3154fd20c58cbb6643dbf0a5e0cc4fd8a5894c4496f3db5c6231475`）、`dist/main.js`（`e4dd0d71d96f7fdcb5af5b86395cebac8d2367812604fa331429570a442fed69`）、`dist/tray.js`（`6c6b0968b45a1c7088e459657d57a9efd72d3733614349095f17b6ee94b47135`）、`dist/cablev2.js`（`9587de6e9ad895e6cccfee05f89cc094c3f3a789c86d62515ecf86bf05dbce33`）、`dist/menu.js`（`a6cde959efd16f0c99bdcb66d2228445bb7b2f00d0cb5a51aa1df6a8d933db13`）、`dist/updater.js`（`6f8dbba51f45894e06903f9a030ff6c292df6563573750fc1f777bed4238a429`）；内置 `swarm_board.html`（`17,577` bytes）与 2.35.2 一致。
- **产物与离线测试**（`node tools/build-payloads.mjs` / `npm test` / `npm run build`）：
  - 主词库：**2,553** 条精确词条 + **77** 条动态规则；Swarm 词库：**156** 条专用精确词条 + **11** 条规则；`bundleFingerprint: "3.0.7-3526903892d6"`；内置 `payload_sha256`：`d9722005453848d49333ef839861a16efdc0817f43d97b5ca58537833130e666`。
  - **JS DOM / Swarm / 维护脚本 / 漂移测试**：**47 / 47** 通过；**Rust 单测 (`cargo test`)**：Linux **32 / 32** 通过（涵盖 3 平台 `is_native_ui_tested` 断言与 2.36.0 版本）。
  - **漂移检测 (`tools/drift-detector.mjs`)**：扫描 2.36.0 `app.asar`（`176` 文件 / `553` 候选 / `17` 精确命中 / `falsePositiveCount: 0`）与内嵌 Web UI `main.js`（`13,177,377` bytes / `9,305` 候选 / `1,896` 精确 + `6` 规则命中 / `falsePositiveCount: 0`）。
  - **三平台离线 `agy-zh doctor`**：Linux（`native_ui_tested: true`）、macOS（`native_ui_tested: true`）、Windows（`native_ui_tested: true`）均报告 `version: "2.36.0"`、`compatibility_mode: "verified"`、`main_swarm_hook: true` 与 `12 core + 12 optional = 24` 锚点命中。

### 2. Linux x64 真实桌面实测结果（Instabox `box-856891` · Debian 13 x86_64 · XFCE · `DISPLAY=:1`）
- **远程构建与单测**：在 `box-856891` 上同步补丁源码至 `/data/workspace/agy-login-2.32.2.g1d3Bn/patch`，执行 `npm ci --ignore-scripts`、`npm test`（47 JS + 32 Rust 全通过，退出码 `0`）与 `npm run build`（`agy-zh 3.0.7`，退出码 `0`）。
- **静态补丁全生命周期**（`/opt/Antigravity`，独立临时配置 `/tmp/ag-2.36.0-static-profile`，证据位于远程 `/data/workspace/agy-login-2.32.2.g1d3Bn/evidence-2.36.0/`）：
  1. `agy-zh doctor`（安装前，免 `--app` 自动识别 `/opt/Antigravity`）：退出码 `0`，`version: "2.36.0"`，`patched: false`。
  2. 非 root `./target/release/agy-zh install`：退出码 `1`（触发权限拦截 `Insufficient permissions to modify /opt`）。
  3. `sudo ./target/release/agy-zh install`：退出码 `0`，`patched: true`，补丁后 `app.asar` SHA-256 `1104ffdcc8a446d348bd0d454399b711b8007b2d01d98879df1547d582bf9342`，生成备份 `/opt/Antigravity.zh-cn-original` 与 `.zh-cn-state.json`；安装后 `doctor` 退出码 `0`。
  4. 在 `DISPLAY=:1` 启动 `/opt/Antigravity/antigravity`（端口 `41236`，`xwininfo` 确认 `Antigravity` X11 窗口 `933x649`）：初始中文 UI（悬浮球 `中文 · 开`、顶栏 `工作区 / 视图 / 窗口`、侧栏 `新建对话 / 自动化 / 自定义配置 / 项目 / 设置`、首页问候语 `你好，张璋，今天我们要构建什么？`、条款弹窗 `开始使用前的最后一步…`）均正常汉化；点击悬浮球切换至英文（`中文 · 关`）恢复原文；再次点击切回中文（`中文 · 开`）。
  5. 运行态保护检查：`sudo ./target/release/agy-zh restore`（进程未退出时）：退出码 `1`（阻止运行态还原）。
  6. 彻底退出并重启 `/opt/Antigravity/antigravity`：重启后默认保持中文激活（`中文 · 开`，顶栏/侧栏/问候语/条款弹窗均直接中文）。
  7. 彻底退出（含 `language_server` 子进程完全退出）后执行 `sudo ./target/release/agy-zh restore`：退出码 `0`，`/opt/Antigravity/resources/app.asar` 校验恢复原版 SHA-256 `d2bc25eab00f2ff6f14395e45f13347eef605af5a63f28db7edbfd2ab42a7571`，备份与状态文件已清理，还原后 `doctor` 退出码 `0`（`patched: false`），并删除 `/tmp/ag-2.36.0-static-profile`。
- **动态 CDP 模式**（`/data/workspace/agy-login-2.32.2.g1d3Bn/Antigravity-x64`，保护并复用既有已登录 `--user-data-dir=/data/workspace/agy-login-2.32.2.g1d3Bn/profile`，端口 `41171`）：
  1. 启动 `2.36.0` 后执行 `agy-zh run --app ... --port 41171`（退出码 `0`）与 `agy-zh doctor --app ...`（退出码 `0`，`patched: false`，`cdp_daemon_running: true`，`cdp_endpoint_reachable: true`）。
  2. 验证已登录主界面中文（顶栏 `工作区 / 视图 / 窗口`、侧栏 `新建对话 / 自动化 / 自定义配置 / 项目 / 设置`、`你好，张璋，今天我们要构建什么？`、`Gemini 4 Neon 高`、`中文 · 开`、`v3.0.7`）、点击切换英文（`中文 · 关`）与切回中文（`中文 · 开`）、`设置 -> 通用` 与 `设置 -> 应用`（核验 `防止休眠 / 保留在菜单栏 / 远程控制 / 通知设置` 及 `应用版本 2.36.0`），以及内置 Swarm 面板 iframe（`plugin://swarm--swarm_board-*`：`version: "3.0.7"`，`概览 / 看板 / 成员 / 关系图 / 原始数据` 随主窗口开关同步中英文切换）。
  3. 执行 `agy-zh stop`（退出码 `0`，`doctor` 确认 `cdp_daemon_running: false`）与再次 `agy-zh run --app ... --port 41171`（退出码 `0`，`doctor` 退出码 `0`），最终 `/opt/Antigravity/resources/app.asar` 与 `/data/workspace/agy-login-2.32.2.g1d3Bn/Antigravity-x64/resources/app.asar` 均保持原版 SHA-256 `d2bc25eab00f2ff6f14395e45f13347eef605af5a63f28db7edbfd2ab42a7571`。
- **关键远程证据路径**（`box-856891:/data/workspace/agy-login-2.32.2.g1d3Bn/evidence-2.36.0/`）：
  - 日志：`npm-ci-2.36.0.log`、`tests-2.36.0.log`、`build-2.36.0.log`、`sha256-before.txt`、`static-install.log`、`static-app.log`、`static-toggle-and-guard.log`、`static-app-restart.log`、`static-restart-and-restore.log`、`static-settle-zh.log`、`static-restore-final.log`、`dynamic-sha256-before.txt`、`dynamic-app.log`、`dynamic-run.log`、`dynamic-ui-verify.log`、`dynamic-stop-rerun.log`
  - 截图：`linux-2.36.0-static-zh-1.png`、`linux-2.36.0-static-en.png`、`linux-2.36.0-static-zh-2.png`、`linux-2.36.0-static-restart-zh.png`、`linux-2.36.0-dynamic-main-zh.png`、`linux-2.36.0-dynamic-main-en.png`、`linux-2.36.0-dynamic-settings-general-zh.png`、`linux-2.36.0-dynamic-settings-app-zh.png`、`linux-2.36.0-dynamic-final-zh.png`（已拉取至本地 `/tmp/ag-2.36.0-screenshots/` 并目视核验渲染清晰无排版破损）。

### 3. macOS arm64 本机真机实测结果（`/Applications/Antigravity.app`）
- **单测与构建**：`npm test` 与 `npm run build` 全部通过（JS **47 / 47** + Rust `cargo test` **32 / 32**），成功构建 `target/release/agy-zh`（`3.0.7`）。
- **`doctor` 锚点校验**：`platform: "darwin"`、`version: "2.36.0"`、`compatibility_mode: "verified"`、`native_ui_tested: true`、`main_swarm_hook: true`、24 条规则全命中。
- **CDP 动态挂载模式**：`agy-zh run` 启动（端口 `52231`），`doctor` 确认 `patched: false`、`cdp_daemon_running: true`、`cdp_endpoint_reachable: true`；主界面（`apiVersion: "3.0.7"`、`apiMode: "cdp"`）与内置 Swarm iframe（`plugin://swarm--swarm_board-52318/...`、`swarmVersion: "3.0.7"`）均正常汉化且双向实时切换正常、全程零 JS/控制台报错；`agy-zh stop` 退出码 `0`。
- **静态 ASAR 模式与还原**：`agy-zh install --acknowledge-signature-change --allow-local-library-loading` 安装后 `app.asar` SHA-256 `1104ffdcc8a446d348bd0d454399b711b8007b2d01d98879df1547d582bf9342`，独立临时配置启动核验主界面与 Swarm iframe（`swarmVersion: "3.0.7"`）均正常汉化且重启保持 `中文 · 开`；运行态 `agy-zh restore` 被正确拦截；安全退出后执行 `agy-zh restore` 逐字节恢复原版 `app.asar`（`d2bc25eab00f2ff6f14395e45f13347eef605af5a63f28db7edbfd2ab42a7571`），`codesign --verify --deep --strict` 与 `spctl --assess --type execute` 全部通过并恢复 `Authority=Developer ID Application: Google LLC (EQHXZ8M8AV)`。

### 4. Windows 11 x64 实机验证（2026-11-30，`office-win` / `10.0.26300`）
- **环境与工具升级**：Windows 11 专业版 `10.0.26300` x64；下载官方 `Antigravity-x64.exe`（`171538032` 字节，SHA-256 `8ccd8a7a7239b779703f9c3a549a14f74ea62bf7ecf70f4f0e783397c32b4587`）并静默安装，核验 `Antigravity.exe` 版本 `2.36.0`（SHA-256 `853362ad0b5de854c917e2b42de92da2ba5b65c8389a7ee3cf176b4b2a548859`）与 `resources\app.asar`（SHA-256 `d2bc25eab00f2ff6f14395e45f13347eef605af5a63f28db7edbfd2ab42a7571`）；执行 `agy-zh-manage.cmd -Update -Yes` 从 `3.0.6` 自动升级到 `agy-zh 3.0.7` 并校验 `agy-zh doctor` 全部 `12 core + 12 optional = 24` 锚点命中。
- **静态 ASAR 模式与还原**：`agy-zh.exe install`（退出码 `0`）后 `app.asar` SHA-256 为 `1104ffdcc8a446d348bd0d454399b711b8007b2d01d98879df1547d582bf9342`（与 macOS / Linux 逐字节一致），`doctor` 显示 `patched: true`、`patch_generation: "v3"`、`state_present: true`。使用隔离临时 `--user-data-dir` 与 `--remote-debugging-port=45261` 启动后，CDP 检查 `https://127.0.0.1:.../onboarding?login=true` 确认 `[data-agy-zh-control]` 呈 `中文 · 开` 且界面渲染为中文（`欢迎使用 Antigravity！` 等）；运行态 `agy-zh.exe restore` 被正确拦截（退出码 `1`，`Stopped: Quit Antigravity completely before patching or restoring, then retry`）；安全退出进程后 `agy-zh.exe restore`（退出码 `0`）逐字节恢复原版 `app.asar`（`d2bc25eab00f2ff6f14395e45f13347eef605af5a63f28db7edbfd2ab42a7571`），`patched: false`、`state_present: false`。
- **原生快捷方式与 CDP 动态守护模式**：`agy-zh.exe shortcut --output <temp>` 与 `--remove` 均返回 `0`，`WScript.Shell` COM 校验指向内嵌稳定副本 `agy-zh.exe run --app "C:\Users\zhang\AppData\Local\Programs\Antigravity"` 与 `Antigravity.exe,0` 图标；随后在原版未改包下以隔离配置和 `--remote-debugging-port=45262` 启动 `Antigravity.exe`，`agy-zh.exe run --port 45262` 立即返回 `0`（`pid: 11500`），`doctor` 确认 `cdp_daemon_running: true`、`cdp_endpoint_reachable: true`。CDP 实测 `window.__antigravity_chinese_patch__`（`version: "3.0.7"`、`mode: "cdp"`），点击 `[data-agy-zh-control]` 实测 `中文 · 开` ↔ `中文 · 关`（`欢迎使用 Antigravity！` ↔ `Welcome to Antigravity!`）双向切换正常；终止 `Antigravity.exe` 后等待 `9s` 复查 `doctor`，确认守护进程自动退出（`cdp_daemon_running: false`）且无残留进程。

## 2026-11-26 · Desktop 2.35.2 / agy-zh 3.0.5（Linux x64 与 Windows 11 x64 桌面实测通过；macOS 待主人手工验收）

### 1. 测试环境、包指纹与本地离线门禁
- **分支 / 工作区**：`main`（`3.0.5`）。
- **目标发行版**：官方 **Antigravity Desktop `2.35.2-4585983447007232`**。
  - 跨平台 `resources/app.asar` SHA-256（Linux / macOS / Windows 三平台逐字节一致）：`e057115571cf5085406d20f2427a5afac272b712ec84332c7157da0113d4b2d0`
  - Linux x64 `Antigravity.tar.gz`：`2d33db282b1e9b3c7582c140dab9e86848f1b37a05bfa4a1dff7f44de1bf304f`；主程序 `antigravity`：`3ba9114b7fbaafaf548f72c5d1bc86b7dc81098a85361784359c2c1199625bfc`（Electron fuses `101100011`）
  - macOS arm64 `Antigravity.zip`：`748ce2894e6a2651724606a1b917e9d695a037935f2fac666939abf7fd8c5a8d`；`Antigravity.dmg`：`33b2123f12dee526b2d2d6bd7fe622ff328e697f51ece8c606ccdffe1aadd038`；`Info.plist` `ElectronAsarIntegrity`：`51bed21d0cf02941b90ed0cd74d66fb31bc4f70ac24119362548216c791c55bb`
  - Windows x64 `Antigravity-x64.exe`：`1c66f68fa45e9ebc55aec5479617a9eeaa305ba8b16a1bee8327b8bad9d10258`；解包 `Antigravity.exe`：`baa56cfeb0f0934782b60fba2733313822cff5f48606d47c5a463a276f2ed138`（Electron fuses `101100011`）
  - 6 个目标 Electron 脚本 SHA-256 与 2.35.0 逐字节一致：`dist/preload.js`（`2973a6bfd3154fd20c58cbb6643dbf0a5e0cc4fd8a5894c4496f3db5c6231475`）、`dist/main.js`（`e4dd0d71d96f7fdcb5af5b86395cebac8d2367812604fa331429570a442fed69`）、`dist/tray.js`（`6c6b0968b45a1c7088e459657d57a9efd72d3733614349095f17b6ee94b47135`）、`dist/cablev2.js`（`9587de6e9ad895e6cccfee05f89cc094c3f3a789c86d62515ecf86bf05dbce33`）、`dist/menu.js`（`a6cde959efd16f0c99bdcb66d2228445bb7b2f00d0cb5a51aa1df6a8d933db13`）、`dist/updater.js`（`6f8dbba51f45894e06903f9a030ff6c292df6563573750fc1f777bed4238a429`）
- **产物与离线测试**（`node tools/build-payloads.mjs` / `npm test` / `npm run build`）：
  - 主词库：**2,337** 条精确词条 + **64** 条动态规则；Swarm 词库：**156** 条专用精确词条 + **11** 条规则；`bundleFingerprint: "3.0.5-b88cb76b87d9"`；内置 `payload_sha256`：`c9a83a10499dbe85e35610c6d9ba04079ef70536a2090c91b63a85e35c2943ff`。
  - **JS DOM / Swarm / 漂移测试**：**43 / 43** 通过；**Rust 单测 (`cargo test`)**：Linux **28 / 28** 通过、Windows 11 **29 / 29** 通过（涵盖 3 平台 `is_native_ui_tested` 断言、2.35.2 版本及 Windows 快捷方式/目录联接单测）。
  - **漂移检测 (`tools/drift-detector.mjs`)**：扫描 2.35.2 `app.asar`（`176` 文件 / `553` 候选 / `16` 精确命中 / `falsePositiveCount: 0`）与内嵌 Web UI `main.js`（`12,798,822` bytes / `7,756` 候选 / `1,175` 精确 + `1` 规则命中 / `falsePositiveCount: 0`）。
  - **三平台 `agy-zh doctor`**：Linux（`native_ui_tested: true`）、Windows（`native_ui_tested: true`）、macOS（`native_ui_tested: false`）均报告 `version: "2.35.2"`、`compatibility_mode: "verified"`、`main_swarm_hook: true` 与 `12 core + 12 optional = 24` 锚点命中。

### 2. Linux x64 真实桌面实测结果（Instabox `box-856891` · Debian 13 x86_64 · XFCE · `DISPLAY=:1`）
- **远程构建与单测**：在 `box-856891` 上同步补丁源码至 `/data/workspace/agy-login-2.32.2.g1d3Bn/patch`，执行 `npm ci --ignore-scripts`、`npm test`（43 JS + 28 Rust 全通过，退出码 `0`）与 `npm run build`（`agy-zh 3.0.5`，退出码 `0`）。
- **静态补丁全生命周期**（`/opt/Antigravity`，独立临时配置 `/tmp/ag-2.35.2-static-profile`，证据位于远程 `/data/workspace/agy-login-2.32.2.g1d3Bn/evidence-2.35.2/`）：
  1. `agy-zh doctor`（安装前，免 `--app` 自动识别 `/opt/Antigravity`）：退出码 `0`，`version: "2.35.2"`，`patched: false`，`native_ui_tested: true`。
  2. 非 root `./target/release/agy-zh install`：退出码 `1`（触发权限拦截 `Insufficient permissions to modify /opt`）。
  3. `sudo ./target/release/agy-zh install`：退出码 `0`，`patched: true`，补丁后 `app.asar` SHA-256 `093a987a64bece75eeb7530fd83d9888c04af492e33503ea29be9e6e8025d5c5`，生成备份 `/opt/Antigravity.zh-cn-original` 与 `.zh-cn-state.json`；安装后 `doctor` 退出码 `0`。
  4. 在 `DISPLAY=:1` 启动 `/opt/Antigravity/antigravity`（端口 `41235`，`xwininfo` 确认 `Antigravity` X11 窗口 `933x649`）：初始中文 UI（悬浮球 `中文 · 开`、顶栏 `工作区 / 视图 / 窗口`、侧栏 `新建对话 / 自动化 / 自定义配置 / 项目 / 设置`、条款弹窗 `开始使用前的最后一步…`）均正常汉化；点击悬浮球切换至英文（`中文 · 关`）恢复原文；再次点击切回中文（`中文 · 开`）。
  5. 运行态保护检查：`sudo ./target/release/agy-zh restore`（进程未退出时）：退出码 `1`（阻止运行态还原）。
  6. 彻底退出并重启 `/opt/Antigravity/antigravity`：重启后默认保持中文激活（`中文 · 开`，顶栏/侧栏/条款弹窗均直接中文）。
  7. 彻底退出并执行 `sudo ./target/release/agy-zh restore`：退出码 `0`，`/opt/Antigravity/resources/app.asar` 校验恢复原版 SHA-256 `e057115571cf5085406d20f2427a5afac272b712ec84332c7157da0113d4b2d0`，备份与状态文件已清理，还原后 `doctor` 退出码 `0`（`patched: false`），并删除 `/tmp/ag-2.35.2-static-profile`。
- **动态 CDP 模式**（`/data/workspace/agy-login-2.32.2.g1d3Bn/Antigravity-x64`，保护并复用既有已登录 `--user-data-dir=/data/workspace/agy-login-2.32.2.g1d3Bn/profile`，端口 `41171`）：
  1. 启动 `2.35.2` 后执行 `agy-zh run --app ... --port 41171`（退出码 `0`）与 `agy-zh doctor --app ...`（退出码 `0`，`patched: false`，`cdp_daemon_running: true`，`cdp_endpoint_reachable: true`）。
  2. 验证已登录主界面中文（顶栏 `工作区 / 视图 / 窗口`、侧栏 `新建对话 / 自动化 / 自定义配置 / 项目 / 设置`、`很高兴见到你，张璋，接下来做什么？`、`Gemini 4 Neon 高`、`中文 · 开`）、点击切换英文（`中文 · 关`）与切回中文（`中文 · 开`）、`设置 -> 通用` 与 `设置 -> 应用`（核验 `防止休眠 / 保留在菜单栏 / 通知设置` 及 `应用版本 2.35.2`），以及内置 Swarm 面板 iframe（`plugin://swarm--swarm_board-42031/`：`version: "3.0.5"`，`概览 / 看板 / 成员 / 关系图 / 原始数据`、`蜂巢 / 提及 / 导出 GIF / 在新标签页中打开` 随主窗口开关同步中英文切换）。
  3. 执行 `agy-zh stop`（退出码 `0`，`doctor` 确认 `cdp_daemon_running: false`）与再次 `agy-zh run --app ... --port 41171`（退出码 `0`，`doctor` 退出码 `0`），最终 `/opt/Antigravity/resources/app.asar` 与 `/data/workspace/agy-login-2.32.2.g1d3Bn/Antigravity-x64/resources/app.asar` 均保持原版 SHA-256 `e057115571cf5085406d20f2427a5afac272b712ec84332c7157da0113d4b2d0`。
- **关键远程证据路径**（`box-856891:/data/workspace/agy-login-2.32.2.g1d3Bn/evidence-2.35.2/`）：
  - 日志：`npm-ci-2.35.2.log`、`tests-2.35.2.log`、`build-2.35.2.log`、`sha256-before.txt`、`static-install.log`、`static-app.log`、`static-toggle-and-guard.log`、`static-app-restart.log`、`static-restart-and-restore.log`、`dynamic-sha256-before.txt`、`dynamic-app.log`、`dynamic-run.log`、`dynamic-ui-verify.log`、`dynamic-stop-rerun.log`
  - 截图：`linux-2.35.2-static-zh-1.png`、`linux-2.35.2-static-en.png`、`linux-2.35.2-static-zh-2.png`、`linux-2.35.2-static-restart-zh.png`、`linux-2.35.2-dynamic-main-zh.png`、`linux-2.35.2-dynamic-main-en.png`、`linux-2.35.2-dynamic-settings-general-zh.png`、`linux-2.35.2-dynamic-settings-app-zh.png`、`linux-2.35.2-dynamic-final-zh.png`（已拉取至本地 `/tmp/ag-2.35.2-screenshots/` 并目视核验渲染清晰无排版破损）。

### 3. Windows 11 x64 真实桌面实测结果（Windows 11 Pro 26300 · 本机官方 `2.35.2`）
- **本机编译与单测**：在非管理员、未开启开发者模式的 Windows 11 x64（`rustc 1.100.0 x86_64-pc-windows-gnu`、`Node v26.13.1`）执行 `npm ci --ignore-scripts`、`npm test`（**43** 项 JS + **29** 项 Rust 单测全通过，0 warning）与 `npm run build`（生成 `target\release\agy-zh.exe`，`1,913,344` bytes；`objdump -p` 确认仅依赖 Windows 系统 DLL，清空外部 `PATH` 可正常执行）。
- **静态补丁全生命周期**（自动探测 `%LOCALAPPDATA%\Programs\Antigravity`）：
  1. `agy-zh.exe doctor`（安装前，免 `--app`）：退出码 `0`，`platform: "win32"`、`version: "2.35.2"`、`compatibility_mode: "verified"`、`patched: false`、`main_swarm_hook: true` 与 24 条锚点命中；未传 `--trust-custom-translations` 加载自定义词表被安全拦截（退出码 `1`）。
  2. `agy-zh.exe install`：退出码 `0`，`patched: true`，补丁后 `resources\app.asar` SHA-256 为 `093a987a64bece75eeb7530fd83d9888c04af492e33503ea29be9e6e8025d5c5`，生成备份 `Antigravity.zh-cn-original` 与 `Antigravity.zh-cn-state.json`。
  3. 独立临时配置启动 `Antigravity.exe`：核验主界面悬浮球（`中文 · 开`、`v3.0.5 · 静态补丁`）、顶栏（`工作区 / 视图 / 窗口`）、侧栏（`新建对话 / 自动化 / 自定义配置 / 项目 / 设置`）、首页问候语与条款弹窗（`开始使用前的最后一步…` / `继续`）正常汉化，并完成点击切换英文（`中文 · 关`）与切回中文（`中文 · 开`）、右键配置菜单展开及运行期 `restore` 拦截（退出码 `1`）。注：本次静态模式快速切换期间懒加载的 Swarm 子帧未注入 `swarm-runtime`，Swarm 面板在动态 CDP 模式下完整验证。
  4. 关闭后重启验证默认保持中文激活（`中文 · 开`）；完全退出且句柄释放后执行 `agy-zh.exe restore`（退出码 `0`，若退出后 1s 内句柄尚未完全释放可能短暂返回 `os error 5`，待进程句柄释放后重试即恢复），`resources\app.asar` 逐字节恢复为原版 SHA-256 `e057115571cf5085406d20f2427a5afac272b712ec84332c7157da0113d4b2d0`，`Antigravity.exe` 保持原版 `baa56cfeb0f0934782b60fba2733313822cff5f48606d47c5a463a276f2ed138`，备份与状态文件已清理。
- **动态 CDP 守护模式、快捷方式与 Issue #1 回归**：
  1. 未带调试端口运行客户端时执行 `agy-zh.exe run` 被拦截（退出码 `1`）。
  2. 正常执行 `agy-zh.exe run`：修复 Windows 标准句柄继承泄漏后，PowerShell 管道捕获 `$raw = & .\target\release\agy-zh.exe run` 在 **3.28 秒**内立即返回（`status: "started"`）；`doctor` 确认 `patched: false`、`cdp_daemon_running: true`、`cdp_endpoint_reachable: true`、`native_ui_tested: true`；重复 `run` 返回 `status: "already_running"`。
  3. 核验主界面（`v3.0.5 · CDP 动态`、顶栏、侧栏、首页问候语）、设置弹窗（`通用 / 应用 / 外观 / 快捷键 / 通知 / 模型 / 浏览器 / 对话 / 提交反馈`）与内置 Swarm 子帧（`plugin://swarm--swarm_board-*`：`version: "3.0.5"`、`概览 / 看板 / 成员 / 关系图 / 原始数据`、`蜂巢 / 提及 / 导出 GIF`）正常汉化并随悬浮球同步双向切换。
  4. 客户端运行中执行 `agy-zh.exe stop`（退出码 `0`，`stopped: true`），`doctor` 立即确认 `cdp_daemon_running: false` 而客户端仍正常运行；执行 `agy-zh.exe run --port ...` 重新附着后关闭 `Antigravity.exe` 主窗口（存在 `language_server.exe` 进程），守护进程在 **6.86 秒**内自动退出并写入 `"status": "stopped"` 日志，全程无 `powershell.exe` 控制台弹窗回归（[#1](https://github.com/zhangsubo/antigravity-chinese-patch/issues/1) 验收通过）。
  5. 执行 `agy-zh.exe shortcut`（沙盒目录）创建 `Antigravity 中文.lnk`（`WindowStyle: 7`，`IconLocation` 指向 `Antigravity.exe,0`）并执行 `--remove` 成功清理；最终原版 `app.asar` 保持 `e057115571cf5085406d20f2427a5afac272b712ec84332c7157da0113d4b2d0`。

### 4. macOS 平台状态（待主人手工测试验收）
- **macOS**：已完成官方 `2.35.2` 包指纹与离线 `agy-zh doctor` 校验；**未进行真机桌面实测**，`native_ui_tested_platforms` 不包含 `darwin`（`native_ui_tested: false`），待主人手工测试验收。

## 2026-11-25 · Desktop 2.35.0 / agy-zh 3.0.4（Linux x64 桌面实测通过；macOS / Windows 待主人手工验收）

### 1. 测试环境、包指纹与本地离线门禁
- **分支 / 工作区**：`compat/antigravity-2.35.0-auto`（等待人工验收合并，未合并 `main`、未推送）。
- **目标发行版**：官方 **Antigravity Desktop `2.35.0-6394266482769920`**。
  - 跨平台 `resources/app.asar` SHA-256（Linux / macOS / Windows 三平台逐字节一致）：`99ff7f6cf1219f46c8437df65ca866e384836b5230adba8efd91b3152f823e15`
  - Linux x64 `Antigravity.tar.gz`：`b88719cbd5f408c0121ee77d2974011a2748306b2591d346eb488a20bc51ec29`；主程序 `antigravity`：`3ba9114b7fbaafaf548f72c5d1bc86b7dc81098a85361784359c2c1199625bfc`（Electron fuses `101100011`）
  - macOS arm64 `Antigravity.zip`：`150a2ba735e2b1f0fcf220b418a772ff42cc36aebf70cd14e738440b2fec6c0e`；`Antigravity.dmg`：`51105bc2227e41379c42358d01139c6eb9b66d63eee75de10f717208e8f1c672`；`Info.plist` `ElectronAsarIntegrity`：`800b257812bd87a3e4c0e1e719fd097b6a23f405701fb396390c8b9107bfee17`
  - Windows x64 `Antigravity-x64.exe`：`14289414612ae336933a6963880b3996ab34f47d7d6f4951e0eae1871694050e`；解包 `Antigravity.exe`：`422531806d9a2f773b27d789dfe46c5411c1a58ab0f4dbd0462abdece8f4761a`（Electron fuses `101100011`）
  - `dist/preload.js` SHA-256：`2973a6bfd3154fd20c58cbb6643dbf0a5e0cc4fd8a5894c4496f3db5c6231475`；`dist/main.js` SHA-256：`e4dd0d71d96f7fdcb5af5b86395cebac8d2367812604fa331429570a442fed69`；`dist/tray.js` SHA-256：`6c6b0968b45a1c7088e459657d57a9efd72d3733614349095f17b6ee94b47135`
- **产物与离线测试**（`node tools/build-payloads.mjs` / `npm test` / `npm run build`）：
  - 主词库：**2,335** 条精确词条 + **64** 条动态规则；Swarm 词库：**156** 条专用精确词条 + **11** 条规则；`bundleFingerprint: "3.0.4-84cf01564c3e"`；内置 `payload_sha256`：`2cac6db30f553811e62bfe23078a743b3d78f29329fbe16e71375355b7190ab2`。
  - **JS DOM / Swarm / 漂移测试**：**42 / 42** 通过；**Rust 单测 (`cargo test`)**：**24 / 24** 通过（涵盖 3 平台 `is_native_ui_tested` 断言与 2.35.0 版本）。
  - **漂移检测 (`tools/drift-detector.mjs`)**：扫描 2.35.0 `app.asar`（`176` 文件 / `553` 候选 / `16` 命中 / `falsePositiveCount: 0`）与内嵌 Web UI `main.js`（`12,798,818` bytes / `7,755` 候选 / `1,174` 精确 + `1` 规则命中 / `falsePositiveCount: 0`）。
  - **三平台解包 `agy-zh doctor --app ...`**：Linux（`native_ui_tested: true`）、macOS（`native_ui_tested: false`）、Windows（`native_ui_tested: false`）均报告 `version: "2.35.0"`、`compatibility_mode: "verified"`、`main_swarm_hook: true` 与 `12 core + 12 optional = 24` 锚点命中。

### 2. Linux x64 真实桌面实测结果（Instabox `box-856891` · Debian 13 x86_64 · XFCE · `DISPLAY=:1`）
- **远程构建与单测**：在 `box-856891` 上同步补丁源码至 `/data/workspace/agy-login-2.32.2.g1d3Bn/patch`，执行 `npm test`（42 JS + 24 Rust 全通过，退出码 `0`）与 `npm run build`（`agy-zh 3.0.4`，退出码 `0`）。
- **静态补丁全生命周期**（`/opt/Antigravity`，独立临时配置 `/tmp/ag-2.35.0-static-profile`，证据位于远程 `/data/workspace/agy-login-2.32.2.g1d3Bn/evidence-2.35.0/`）：
  1. `agy-zh doctor`（安装前，免 `--app` 自动识别 `/opt/Antigravity`）：退出码 `0`，`version: "2.35.0"`，`patched: false`，`native_ui_tested: true`。
  2. 非 root `./target/release/agy-zh install`：退出码 `1`（触发权限拦截 `Insufficient permissions to modify /opt`）。
  3. `sudo ./target/release/agy-zh install`：退出码 `0`，`patched: true`，补丁后 `app.asar` SHA-256 `ea241b46acc055cb1f6edff4b9bf4b74a9440f91bc3a6f78c2584cd03ae5bb91`，生成备份 `/opt/Antigravity.zh-cn-original` 与 `.zh-cn-state.json`；安装后 `doctor` 退出码 `0`。
  4. 在 `DISPLAY=:1` 启动 `/opt/Antigravity/antigravity`（端口 `41235`，`xwininfo` 确认 `Antigravity` X11 窗口 `933x649`）：初始中文 UI（悬浮球 `中文 · 开`、顶栏 `工作区 / 视图 / 窗口`、侧栏、条款弹窗 `开始使用前的最后一步…`）均正常汉化；点击悬浮球切换至英文（`中文 · 关`）恢复原文；再次点击切回中文（`中文 · 开`）。
  5. 运行态保护检查：`sudo ./target/release/agy-zh restore`（进程未退出时）：退出码 `1`（阻止运行态还原）。
  6. 彻底退出并重启 `/opt/Antigravity/antigravity`：重启后默认保持中文激活（`中文 · 开`，顶栏/侧栏/条款弹窗均直接中文）。
  7. 彻底退出并执行 `sudo ./target/release/agy-zh restore`：退出码 `0`，`/opt/Antigravity/resources/app.asar` 校验恢复原版 SHA-256 `99ff7f6cf1219f46c8437df65ca866e384836b5230adba8efd91b3152f823e15`，备份与状态文件已清理，还原后 `doctor` 退出码 `0`（`patched: false`），并删除 `/tmp/ag-2.35.0-static-profile`。
- **动态 CDP 模式**（`/data/workspace/agy-login-2.32.2.g1d3Bn/Antigravity-x64`，保护并复用既有已登录 `--user-data-dir=/data/workspace/agy-login-2.32.2.g1d3Bn/profile`，端口 `41171`）：
  1. 启动 `2.35.0` 后执行 `agy-zh run --app ... --port 41171`（退出码 `0`）与 `agy-zh doctor --app ...`（退出码 `0`，`patched: false`，`cdp_daemon_running: true`，`cdp_endpoint_reachable: true`）。
  2. 验证已登录主界面中文（顶栏 `工作区 / 视图 / 窗口`、侧栏 `新建对话 / 自动化 / 自定义配置 / 项目 / 设置`、`欢迎回来，张璋，我们从哪里继续？`、`Gemini 4 Neon 高`、`中文 · 开`）、点击切换英文（`中文 · 关`）与切回中文（`中文 · 开`）、`设置 -> 通用` 与 `设置 -> 应用`（核验 `防止休眠 / 保留在菜单栏 / 通知设置` 及 `应用版本 2.35.0`），以及内置 Swarm 面板 iframe（`plugin://swarm--swarm_board-37707/`：`3.0.4-906ef8b16e9a`，`概览 / 看板 / 成员 / 关系图 / 原始数据`、`蜂巢 / 提及 / 导出 GIF / 在新标签页中打开` 随主窗口开关同步中英文切换）。
  3. 执行 `agy-zh stop`（退出码 `0`，`doctor` 确认 `cdp_daemon_running: false`）与再次 `agy-zh run --app ... --port 41171`（退出码 `0`，`doctor` 退出码 `0`），最终 `/opt/Antigravity/resources/app.asar` 与 `/data/workspace/agy-login-2.32.2.g1d3Bn/Antigravity-x64/resources/app.asar` 均保持原版 SHA-256 `99ff7f6cf1219f46c8437df65ca866e384836b5230adba8efd91b3152f823e15`。
- **关键远程证据路径**（`box-856891:/data/workspace/agy-login-2.32.2.g1d3Bn/evidence-2.35.0/`）：
  - 日志：`npm-ci-2.35.0.log`、`tests-2.35.0.log`、`build-2.35.0.log`、`static-install.log`、`static-app.log`、`static-toggle-and-guard.log`、`static-app-restart.log`、`static-restart-and-restore.log`、`dynamic-sha256-before.txt`、`dynamic-app.log`、`dynamic-run.log`、`dynamic-ui-verify.log`、`dynamic-ui-verify-2.log`、`dynamic-stop-rerun.log`
  - 截图：`linux-2.35.0-static-zh-1.png`、`linux-2.35.0-static-en.png`、`linux-2.35.0-static-zh-2.png`、`linux-2.35.0-static-restart-zh.png`、`linux-2.35.0-dynamic-main-zh.png`、`linux-2.35.0-dynamic-main-en.png`、`linux-2.35.0-dynamic-settings-general-zh.png`、`linux-2.35.0-dynamic-settings-app-zh.png`、`linux-2.35.0-dynamic-final-zh.png`（已拉取并在本地目视检查关键 PNG，渲染清晰无排版破损）。

### 3. macOS 与 Windows 平台状态（待主人手工测试验收）
- **macOS**：已完成官方 `2.35.0` 包指纹与离线 `agy-zh doctor` 校验；**未进行真机桌面实测**，`native_ui_tested_platforms` 不包含 `darwin`（`native_ui_tested: false`），待主人手工测试验收。
- **Windows**：已完成官方 `2.35.0` 包指纹与离线 `agy-zh doctor` 校验；**未进行真机桌面实测**，`native_ui_tested_platforms` 不包含 `win32`（`native_ui_tested: false`），待主人手工测试验收。

## 2026-11-22 · macOS arm64 · 2.34.0 Passkey 连接提示修复

- 使用该版本的 Electron、官方窗口创建函数和 HTML 模板，以测试用二维码打开独立窗口。动态模式通过实际 CDP 守护接入。静态模式从已安装补丁的 ASAR 提取窗口函数和主进程钩子，验证后还原副本。
- 两种模式均观察到连接提示从中文切回英文，再切回中文。应用写入后续验证提示时可正常覆盖。相邻对照窗口保持英文。此测试未进行实体手机配对。
- 自动化回归通过 41 项 JavaScript 和 25 项 macOS Rust 测试。

## 2026-11-22 · Desktop 2.34.0 / agy-zh 3.0.3（Linux 候选阶段记录）

### 1. 测试环境、包指纹与本地离线门禁
- **分支 / 工作区**：`compat/antigravity-2.34.0-auto`（合并前快照）。
- **目标发行版**：官方 **Antigravity Desktop `2.34.0-5887025308631040`**（embedded `language_server` CL `1026637980`）。
  - 跨平台 `resources/app.asar` SHA-256（Linux / macOS / Windows 一致）：`8934adef0622c9271c92eea950a71848764a66f7b10023ccbd82e54b959adb0e`
  - Linux x64 `Antigravity.tar.gz`：`478c68f86c9ef61a502185a39e9ceec66b1276a6a53b191a19b0d9ce869836db`；主程序 `antigravity`：`3ba9114b7fbaafaf548f72c5d1bc86b7dc81098a85361784359c2c1199625bfc`（Electron fuses `101100011`）
  - macOS arm64 `Antigravity.zip`：`bb564db95b79761e66a58605ddf4d67020ede8865f902b8b7412f87bd384cc91`；`Antigravity.dmg`：`385c89149ac0d81a8e16ef032cf76b84957ba7db2e4d28f4a357ddba2e0181c9`；`Info.plist` `ElectronAsarIntegrity`：`a21c360633bad81b766b2fae72c5a3616ee83db0682ddbfed214c4b026f2e572`
  - Windows x64 `Antigravity-x64.exe`：`7c34f5aecbb269a182b12f63fd8f4f7e3bb4a893f23490d99735b137a7e881bd`；解包 `Antigravity.exe`：`e6e079e99befbfe2786e7587a480117772e5ca974d0169f7e6dc996e0294858`（Electron fuses `101100011`）
- **产物与离线测试**（`node tools/build-payloads.mjs` / `npm test` / `npm run build`）：
  - 主词库：**2,164** 条精确词条 + **58** 条动态规则；Swarm 词库：**153** 条专用精确词条 + **7** 条规则；`bundleFingerprint: "3.0.3-6a3e6ce39534"`；内置 `payload_sha256`: `2a2c9185f268ffb4a8aada5934c379c1d7a87338ed04b22b77dd2f5136f765b0`。
  - **JS DOM / Swarm / 漂移测试**：**39 / 39** 通过；**Rust 单测 (`cargo test`)**：**24 / 24** 通过（涵盖 3 平台 `is_native_ui_tested` 断言与 2.34.0 版本）。
  - **漂移检测 (`tools/drift-detector.mjs`)**：扫描 2.34.0 `app.asar`（`175` 文件 / `556` 候选 / `18` 命中 / `falsePositiveCount: 0`）与 Web UI `main.js`（`12,581,273` bytes / `7,650` 候选 / `1,564` 精确 + `2` 规则命中 / `falsePositiveCount: 0`）。
  - **三平台解包 `agy-zh doctor --app ...`**：Linux（`native_ui_tested: true`）、macOS（`native_ui_tested: false`）、Windows（`native_ui_tested: false`）均报告 `version: "2.34.0"`、`compatibility_mode: "verified"`、`main_swarm_hook: true` 与 `12 core + 11 optional = 23` 锚点命中。

### 2. Linux x64 真实桌面实测结果（Instabox `box-856891` · Debian 13 x86_64 · XFCE · `DISPLAY=:1`）
- **远程构建与单测**：在 `box-856891` 上同步补丁源码至 `/data/workspace/agy-login-2.32.2.g1d3Bn/patch`，执行 `npm test`（39 JS + 24 Rust 全通过）与 `npm run build`（`agy-zh 3.0.3`）。
- **静态补丁全生命周期**（`/opt/Antigravity`，独立临时配置 `/tmp/ag-2.34.0-static-profile`，证据位于远程 `/data/workspace/agy-login-2.32.2.g1d3Bn/evidence-2.34.0/`）：
  1. `agy-zh doctor`（安装前，免 `--app` 自动识别 `/opt/Antigravity`）：退出码 `0`，`version: "2.34.0"`，`patched: false`，`native_ui_tested: true`。
  2. 非 root `./target/release/agy-zh install`：退出码 `1`（触发权限拦截 `Insufficient permissions to modify /opt`）。
  3. `sudo ./target/release/agy-zh install`：退出码 `0`，`patched: true`，补丁后 `app.asar` SHA-256 `5310b1d508af9a667ebeb0e4ad2cf28b049c9d7650821db107daacbe41a0a947`，生成备份 `/opt/Antigravity.zh-cn-original` 与 `.zh-cn-state.json`；安装后 `doctor` 退出码 `0`。
  4. 在 `DISPLAY=:1` 启动 `/opt/Antigravity/antigravity`（端口 `41234`，`xwininfo` 确认 `Antigravity` X11 窗口 `933x649`）：初始中文 UI（悬浮球 `中文 · 开`、顶栏 `工作区 / 视图 / 窗口`、侧栏、条款弹窗 `开始使用前的最后一步…`）与 Swarm iframe（含 2.34.0 新增 `蜂巢 / 提及 / 导出 GIF / 在新标签页中打开`）均正常汉化；点击悬浮球切换至英文（`中文 · 关`）恢复主界面及 Swarm 原文；再次点击切回中文。
  5. 运行态保护检查：`sudo ./target/release/agy-zh restore`（进程未退出时）：退出码 `1`（阻止运行态还原）。
  6. 彻底退出并重启 `/opt/Antigravity/antigravity`：重启后默认保持中文激活（`中文 · 开`，顶栏/侧栏/Swarm 均直接中文）。
  7. 彻底退出并执行 `sudo ./target/release/agy-zh restore`：退出码 `0`，`/opt/Antigravity/resources/app.asar` 校验恢复原版 SHA-256 `8934adef0622c9271c92eea950a71848764a66f7b10023ccbd82e54b959adb0e`，备份与状态文件已清理，还原后 `doctor` 退出码 `0`（`patched: false`），并删除 `/tmp/ag-2.34.0-static-profile`。
- **动态 CDP 模式**（`/data/workspace/agy-login-2.32.2.g1d3Bn/Antigravity-x64`，保护并复用既有已登录 `--user-data-dir=/data/workspace/agy-login-2.32.2.g1d3Bn/profile`，端口 `41171`）：
  1. 启动 `2.34.0` 后执行 `agy-zh run --app ... --port 41171`（退出码 `0`）与 `agy-zh doctor --app ...`（退出码 `0`，`patched: false`，`cdp_daemon_running: true`，`cdp_endpoint_reachable: true`）。
  2. 验证已登录主界面中文（顶栏 `工作区 / 视图 / 窗口`、侧栏 `新建对话 / 自动化 / 自定义配置 / 项目 / 设置`、`你好，张璋，今天我们要构建什么？`、`Gemini 4 Neon 高`、`中文 · 开`）、点击切换英文（`中文 · 关`）与切回中文（`中文 · 开`），以及`设置 -> 通用 / 应用（显示应用版本 2.34.0）/ 浏览器 / 快捷键` 各分页真实渲染与截图（其中设置 `通用` 小节标题 `Input Box`、快捷键 `Side Question Selection` 及右下角新模型推广卡片 `Introducing Gemini 4 Neon / Dismiss` 保持原文，条款勾选框 JSX 混排富文本前缀 `帮助我们改进 Antigravity。` / `获取最新动态。` 汉化而内嵌英文句保留）。
  3. 执行 `agy-zh stop`：退出码 `0`，`doctor` 确认 `cdp_daemon_running: false`；再次 `agy-zh run --app ... --port 41171`（退出码 `0`）恢复守护，且 `/data/workspace/agy-login-2.32.2.g1d3Bn/Antigravity-x64/resources/app.asar` 与 `/opt/Antigravity/resources/app.asar` SHA-256 均为原版 `8934adef...`。
- **关键远程证据路径**（`box-856891:/data/workspace/agy-login-2.32.2.g1d3Bn/evidence-2.34.0/`）：
  - 日志：`tests-2.34.0.log`、`build-2.34.0.log`、`static-install.log`、`static-app.log`、`static-toggle-and-guard.log`、`static-app-restart.log`、`static-restart-and-restore.log`、`dynamic-app.log`、`dynamic-run.log`、`dynamic-ui-verify.log`、`dynamic-ui-verify-2.log`、`dynamic-stop-rerun.log`
  - 截图：`linux-2.34.0-static-zh-1.png`、`linux-2.34.0-static-en.png`、`linux-2.34.0-static-zh-2.png`、`linux-2.34.0-static-restart-zh.png`、`linux-2.34.0-dynamic-main-zh.png`、`linux-2.34.0-dynamic-main-en.png`、`linux-2.34.0-dynamic-settings-general-zh.png`、`linux-2.34.0-dynamic-settings-browser-zh.png`、`linux-2.34.0-dynamic-settings-shortcuts-zh.png`、`linux-2.34.0-dynamic-final-zh.png`（已拉取并在本地目视检查关键 PNG，渲染清晰无排版破损）。

### macOS 补测与发布矩阵

在 Apple Silicon Mac 的官方 2.34.0 副本上验证静态安装、登录页中英切换、重启、运行中还原保护，以及退出后还原。ASAR 和 Info.plist 哈希恢复，Gatekeeper 验签通过。动态模式在日常客户端验证了设置与 Swarm 中英联动，核对了「蜂巢」「提及」「导出 GIF」。Windows x64 已核验包指纹，尚未进行桌面验收。

## 2026-11-21 · Desktop 2.33.1

官方构建 `2.33.1-5402359824777216` 在 macOS arm64、Linux x64、Windows x64 使用相同的 ASAR，SHA-256 为 `6b34bbd773e8ebc7079ad4bb8ac242797757d309d157d1f45d14188f6529cdd7`。5 个脚本的 23 条替换规则全部唯一命中。macOS arm64 验证了静态安装、中英切换、重启、还原及签名恢复，并在原版窗口验证动态接入。Linux x64 桌面验证了双模式、主窗口及 Swarm；Windows x64 已验证包指纹，尚未进行桌面验收。

## 2026-11-19 ~ 2026-11-20 · Desktop 2.33.0 / agy-zh 3.0.2（macOS arm64 与 Linux x64 桌面实测通过；Windows 包指纹核验完成、实机待验收）

- **三平台官方发行包 `2.33.0-4731201358004224` 核验**：
  - Linux x64（`Antigravity.tar.gz`，SHA-256 `a73387b229c6b1f5288860731133c5b26e153340eaed96d865032cd8a8535050`）、macOS arm64（`Antigravity.zip`，SHA-256 `6af60b91feeb35ca1792d511525863cd4ab25d8fa0dd0e231f52250a3b177dc1`，`Info.plist` `ElectronAsarIntegrity` 为 `5cc93944e2465b18f89809b070aba600e302e71625065ad24798eea92d34a35e`）与 Windows x64（`Antigravity-x64.exe`，SHA-256 `44aea1c00f3b347fd60ab7291d267dbb04a5080f6c3212a8a31cf1426ddf86cb`，内嵌 `Antigravity.exe` Fuse `EnableEmbeddedAsarIntegrityValidation = 0`）三者解包后的 `resources/app.asar` 逐字节一致，SHA-256 均为 `b33c81600e82e65593aa8430ef01b37d6b28d9d98f0faf45e25957783b71e64b`。
  - `dist/preload.js`（`2f1e963bbcbcb47426597c89667f85c415f1a09e8fc8b0e903a4e1f8baeb41dc`）、`dist/main.js`（`fa6815255b385e59d67f91be9e695a54083613fb3821e0c207651f31b3511457`）、`dist/tray.js`（`6c6b0968b45a1c7088e459657d57a9efd72d3733614349095f17b6ee94b47135`）、`dist/menu.js`（`34ce3fabe919e74eae9034fa1ee32c3202f3c40b2f5ffa642bee23a0958a5820`）与 `dist/updater.js`（`ef38da806d1db759ff94ec8b1181f057440150cedbab7992b633df8933951e04`）共 23 条替换规则在 `2.33.0` 中全部精确唯一命中。
  - 基于 2.33.0 前端 `main.js` 的漂移扫描（`tools/drift-detector.mjs`）报告 `falsePositiveCount: 0`。
- **macOS arm64 实机桌面验证（macOS 27.2.1 Build 26B131，Apple Silicon）**：
  - 使用官方 `Antigravity.zip`（SHA-256 `6af60b91feeb35ca1792d511525863cd4ab25d8fa0dd0e231f52250a3b177dc1`）在隔离路径完成完整静态与动态双模验收：
  - **静态补丁模式**：`agy-zh doctor` 识别 `version: "2.33.0"`、`compatibility_mode: "verified"`、5 脚本 23 条锚点规则；缺少 `--acknowledge-signature-change` 或 `--allow-local-library-loading` 的 `install` 均被安全拦截（退出码 `1`）；正式 `install` 成功（退出码 `0`，补丁后 `asar_sha256` 为 `530abfb24715c84f0fc8407a79a19a94f1df4da52de549426503e19552725a44`、`Info.plist` 新 `ElectronAsarIntegrity` 为 `e62e23f1850c3919e749be0c66acf79bcdf52dfc57e0e36cfde25d9b25d0ce88`，`codesign --verify --deep --strict` 通过）；实机启动 Electron 44.9.1 窗口，结合 CDP DOM 读取与 `screencapture` 核验登录引导页简体中文默认生效、中英文双向实时切换及重启恢复中文；运行期 `restore` 被拦截（退出码 `1`）；正式 `restore`（退出码 `0`）后 `app.asar` SHA-256 精确恢复为 `b33c81600e82e65593aa8430ef01b37d6b28d9d98f0faf45e25957783b71e64b`、`ElectronAsarIntegrity` 恢复为 `5cc93944e2465b18f89809b070aba600e302e71625065ad24798eea92d34a35e`、`codesign --verify --deep --strict` 与 `spctl --assess --type execute` 均通过（`accepted / Notarized Developer ID`）。
  - **动态 CDP 守护模式**：在未打补丁原版上执行 `agy-zh run --port 19223`，`doctor` 跨命令复核 `cdp_daemon_running: true`、`cdp_endpoint_reachable: true`、`patched: false`，实机核验动态注入简体中文与双向切换，`agy-zh stop`（`stopped: true`）后 `app.asar` 哈希保持原版逐字节一致。
  - **工程加固**：实测中发现 `is_app_running` 对进程命令行全串执行 `contains` 匹配会在宿主 CLI 参数（如长 prompt 或脚本子串）包含应用路径时触发误判，现已在 `rust-src/platform.rs` 收紧为三平台可执行文件路径前缀匹配并补充单元测试。
- **Linux x64 实机桌面验证（Instabox `box-856891`，Debian GNU/Linux 13 x86_64，XFCE `DISPLAY=:1`）**：
  - 在测试机同步源码构建并运行 `npm test`（38 项 JS DOM/构建/Swarm 测试 + 23 项 Rust 单元测试全部通过，退出码 `0`）。
  - **静态补丁模式（`/opt/Antigravity`）**：不传 `--app` 执行 `agy-zh doctor` 自动识别 `/opt/Antigravity`（`version: "2.33.0"`、`compatibility_mode: "verified"`、`native_ui_tested: true`）；非 root 用户 `agy-zh install` 被权限校验拦截（退出码 `1`）；`sudo agy-zh install` 成功安装（退出码 `0`，补丁后 `asar_sha256` 为 `530abfb24715c84f0fc8407a79a19a94f1df4da52de549426503e19552725a44`）；在 `DISPLAY=:1` 实机启动并渲染 X11 窗口，核验登录页中英文双向切换、运行期 `sudo agy-zh restore` 被拦截（退出码 `1`）、退出重启后保持中文默认开启，以及最终 `sudo agy-zh restore`（退出码 `0`）后 `app.asar` SHA-256 精确恢复为 `b33c81600e82e65593aa8430ef01b37d6b28d9d98f0faf45e25957783b71e64b` 且备份与状态文件完全清理。
  - **动态守护模式（`/data/workspace/agy-login-2.32.2.g1d3Bn/Antigravity-x64`）**：沿用已有登录资料执行 `agy-zh run`，`doctor` 确认 `cdp_daemon_running: true`、`cdp_endpoint_reachable: true`；实机核验并截取 2.33.0 新增启动条款确认弹窗（「开始使用前的最后一步…」）、主工作区多模板问候语（「欢迎回来，张璋，我们从哪里继续？」）、侧边栏/菜单栏（「工作区」「视图」「窗口」「新建对话」「自动化」「自定义配置」「项目」「设置」）、设置中心「浏览器」「快捷键」及内置 Swarm 面板的中英文双向切换。
- **Windows 平台状态（未实机桌面测试）**：
  - `tools/compatibility.json` 对 `2.33.0` 设置 `native_ui_tested_platforms: ["darwin", "linux"]`（`native_ui_tested` 默认为 `false`）；因此在 macOS 与 Linux 上 `doctor` 均报告 `native_ui_tested: true`，而在 Windows 上保持 `native_ui_tested: false`，待 Windows 桌面实机验收。

## 2026-11-18 · Linux x64 Desktop 2.32.2 / agy-zh 3.0.1

- 在 Instabox 的 Debian 13 x86_64、XFCE 桌面上，以普通用户在独立目录构建并运行当前工作区版本。官方 Linux x64 归档 SHA-256 为 `233d90cc8db48f4a09f8a0575b6bc0dfc0bb46f155217d89e1b0e5fd1d780235`。[Google 官方归档 2.32.2-4665802025205760](https://storage.googleapis.com/antigravity-public/antigravity-hub/2.32.2-4665802025205760/linux-x64/Antigravity.tar.gz)
- `doctor` 识别为 `verified`，5 个脚本共 23 条规则命中。原版 ASAR 与同版本 macOS 的 SHA-256 一致，为 `056ba838faf9b75c1382a6a0ae003c4b051a3c3e50060a9e5b34987313492d77`。
- `agy-zh run` 在原版窗口加载动态汉化，诊断确认 CDP 可达。点击悬浮开关，登录页的 “Welcome to Antigravity!” 和 “Continue with Google” 在原文与「欢迎使用 Antigravity！」「通过 Google 继续」之间双向切换。
- 模拟更新后客户端不带 CDP 端口重启，确认客户端运行期间 `doctor` 同时报告守护进程存活、端口不可达并给出恢复提示。持续断连后守护进程释放锁，客户端仍在运行。正常退出客户端，再执行 `agy-zh run`，登录页恢复中文。
- 静态模式执行 `install → 启动 → 退出 → 重启 → 退出 → restore`。两次启动均通过同一登录页切换验证，运行期间的还原请求均被拒绝。最终 ASAR 与主程序 SHA-256 均恢复为安装前的值，备份与状态文件均已清理。
- 在固定 Linux 测试机 `box-856891` 的已登录安装上原位更新汉化守护进程，并沿用登录资料。后续 Linux 验收复用该安装与资料，保留 Desktop 应用，仅在需要时升级。
- 首次登录问卷的问候语、职业提问及全部选项完成汉化。通过页面的「跳过」进入工作区。实机核对「新建对话」「设置」「自动化」「项目」以及 Linux 菜单「工作区」「视图」「窗口」的双向切换。进入设置后核对「设置」「通用」「外观」「应用」「浏览器」「快捷键」「通知」。
- 内置 Swarm 面板的后台 iframe 已加载 3.0.1。切换主窗口语言时，子帧中的「概览」「看板」「成员」「关系图」「原始数据」同步切换。此次验证针对后台标签文本，未操作协作任务。
- Linux 上的 36 项 JavaScript、23 项 Rust 回归测试全部通过。验收结束时，设置弹窗已关闭，Desktop 保持登录并显示中文工作区。

## 2026-11-18 · macOS Desktop 2.32.2 / agy-zh 3.0.1

- 在本机官方应用副本执行 `doctor → install → doctor → restore`。确认 `verified` 模式、5 个脚本中全部 23 条替换及 JavaScript 语法。安装与还原均通过 `codesign --verify --deep --strict`。还原后 ASAR 与原件逐字节一致，SHA-256 为 `056ba838faf9b75c1382a6a0ae003c4b051a3c3e50060a9e5b34987313492d77`。
- 对更新后正在运行的客户端执行 `doctor`，复核守护进程仍存活、记录的 CDP 端口拒绝连接的情况。使用新版守护进程重启原版 Desktop 后，端口恢复可达，原版签名校验通过。
- 在静态副本和动态模式的原版窗口内点击悬浮开关，核对「新建对话」「自动化」「项目」「设置」与英文原文之间的双向切换。静态副本的原生菜单显示「新建窗口」，重启后再次通过切换验证。最终原版客户端处于动态中文模式。
- 35 项 JavaScript 与 24 项 Rust 回归测试全部通过。Windows 2.32.2 继续使用结构锚点，待实机验收。

## 2026-11-16：Windows 版 Antigravity Desktop 2.32.1 适配与本机验证

- 核查官方 Windows x64 安装目录 `C:\Users\zhang\AppData\Local\Programs\Antigravity`（版本 `2.32.1`）：
  - 安装目录包含主程序 `Antigravity.exe`（内嵌 Node `v24.22.0`、`Authenticode Status: NotSigned`）与 `resources\app.asar`（SHA-256 `5b493943e67e500638555315594d5b1acbc7a02e6dac3c786651921c1ee8519f`）；
  - `resources\app.asar` 内的 `dist/preload.js`（`43592a8470cb6c0aa92e5c9879d6093d9e7f50be7d4106c3d4e97bf3c780aaba`）、`dist/main.js`（`b1d133d4aacd31170a23e277008f45b5d4bdc150ae44059a9d27059c8780cd62`）与 `dist/tray.js`（`6c6b0968b45a1c7088e459657d57a9efd72d3733614349095f17b6ee94b47135`）与 macOS / Linux `2.32.1` 逐字节一致；
  - 主程序 PE 二进制中的 Electron Fuse `EnableEmbeddedAsarIntegrityValidation` 与 `OnlyLoadAppFromAsar` 均为 `0`（关闭，wire `101100011`），更新 ASAR 内部块 SHA-256 后无需修改外层 `.exe` 文件即可正常加载。
- 扩展 `tools/patcher.py`、`tools/compatibility.json` 与仓库跨平台构建脚本（`.gitattributes`、`package.json`、`.github/workflows/test.yml`）支持 Windows (`win32`) 平台 `doctor`、`install`、`restore`：
  - 支持常见 Windows 安装路径自动探测、`--app` 自定义路径、Windows 扩展长路径（`\\?\`）规避 260 字符 `MAX_PATH` 限制、目录联接（Junction）与符号链接越界拦截、路径大小写不敏感校验、PowerShell `Get-CimInstance Win32_Process` 运行中进程（`Antigravity.exe` 与 `resources\`）拦截、重命名前脱离应用目录锁定及 UTF-8 编码读写；
  - 新增 4 项 `WindowsInstallerTests` 单元测试与跨平台联接测试辅助函数。
- 本机实测验证：
  - 不传 `--app` 执行 `tools/patcher.py doctor` 自动识别 `C:\Users\zhang\AppData\Local\Programs\Antigravity`（`platform: win32`、`version: 2.32.1`、`patched: false`、`translations: 1873`）；
  - 宿主运行期间直接对 `C:\Users\zhang\AppData\Local\Programs\Antigravity` 执行 `tools/patcher.py install` 被 `ensure_stopped` 正确拦截并返回退出码 `1`（`Stopped: Quit Antigravity completely before patching or restoring, then retry`）；
  - 在独立临时目录使用本机官方 `Antigravity.exe` 与 `resources\app.asar` 副本完成 `doctor -> install -> doctor (patched=True) -> patched dist/preload.js|main.js|tray.js JS 语法校验 -> restore -> doctor (patched=False)` 闭环实测，并在本机 `C:\Users\zhang\AppData\Local\Programs\Antigravity` 完成原位 `install` 与重启桌面实机验证：打补丁后 `asar_sha256` 为 `ad95da1968c997a7039280e981dc89a17f6a26bc69432123a5605457dd475e19`，`doctor` 输出 `patched: true`、`state_present: true`，完整保留 `C:\Users\zhang\AppData\Local\Programs\Antigravity.zh-cn-original` 与 `Antigravity.zh-cn-state.json`；
  - `npm test`（26 项 JavaScript DOM 测试 + 20 项 Python 测试）、`npm run build` 与 `npm run doctor` 在 Windows（Python 3.12.16 / Node v24.22.0）下全部通过。

## 2026-11-15：Linux 版 Antigravity Desktop 2.32.1 适配与 OVH Linux / Instabox XFCE 桌面实机验证

- 核查官方 Linux x64 发行包 `Antigravity.tar.gz`（版本 `2.32.1-6001966350991360`，归档 SHA-256 `4cb2d4fea74a74f17cfe251841b900249c5ad2728b961efdbf729dafae7fe842`）：
  - 解包目录 `Antigravity-x64/`（或标准安装目录 `/opt/Antigravity`）包含主程序 `antigravity`（Electron `44.9.1`，SHA-256 `3ba9114b7fbaafaf548f72c5d1bc86b7dc81098a85361784359c2c1199625bfc`）、`resources/app.asar`（SHA-256 `5b493943e67e500638555315594d5b1acbc7a02e6dac3c786651921c1ee8519f`）与 `resources/bin/language_server`；
  - `resources/app.asar` 内全部 721 个打包文件（含 `dist/preload.js`、`dist/main.js`、`dist/tray.js` 与 `web_ui/main.js`）与 macOS `2.32.1` 逐字节完全一致；
  - 主程序 ELF 二进制中的 Electron Fuse `EnableEmbeddedAsarIntegrityValidation` 与 `OnlyLoadAppFromAsar` 均为 `0`（关闭），更新 ASAR 内部块 SHA-256 后无需修改外层 ELF 签名即可正常启动。
- 扩展 `tools/patcher.py` 与 `tools/compatibility.json` 支持 Linux 平台 `doctor`、`install`、`restore`（含默认路径自动探测、`--app` 自定义路径、完整备份 `<app>.zh-cn-original` 与状态文件 `<app>.zh-cn-state.json` 校验、`--replace-stale-backup`、运行中进程拦截、防符号链接越界与权限不足清晰报错），保持 macOS 全流程与测试零回归。
- 词库扩充至 **1,873 条**，新增 Linux 顶部自定义菜单栏（`[data-testid="title-menu-bar"]`：`Workspace` / `View` / `Window`、`Version X.Y.Z`、`Check for Updates`、`Command Palette`、`Minimize`、`Maximize`、`Close`）、首次启动登录引导页（`[data-testid="onboarding-brand-shell"]`）及文件管理器定位操作（`Show in File Manager` / `Reveal in Finder` / `Show in File Explorer`），严格保护应用标题及 SSH/WSL 主机标识。
- `npm test`：26 项 JavaScript DOM 测试、16 项 Python 测试全部通过；`npm run build` 构建产物与源码一致。
- 已在 **OVH Linux x86_64** 与 **Instabox `box-856891`（Debian GNU/Linux 13 x86_64 + XFCE 桌面环境 `DISPLAY=:1`）** 两台 Linux 环境对官方 `Antigravity 2.32.1` 完成全闭环实机验证：
  - 在 `box-856891` 将官方包部署至 `/opt/Antigravity`，不传 `--app` 直接执行 `python3 tools/patcher.py doctor` 自动识别 `/opt/Antigravity`；
  - 非 root 用户执行 `python3 tools/patcher.py install` 被 `ensure_writable` 拦截并清晰提示 `Insufficient permissions to modify /opt`；`sudo python3 tools/patcher.py install` 原子生成 `/opt/Antigravity.zh-cn-original` 与 `/opt/Antigravity.zh-cn-state.json`（打补丁后 `asar_sha256` 为 `2fd659df4ce5f02a54cd0a6f638a3c319029174795fc76f650eb7f0e9bc08e7a`）；
  - 在 `DISPLAY=:1`（XFCE 桌面）启动 `/opt/Antigravity/antigravity`，确认 X11 桌面窗口（`929x900`）正常渲染、运行期间 `restore` 被 `ensure_stopped` 正确拦截、桌面截图与 CDP 均确认界面完整汉化（`欢迎使用 Antigravity！` / `通过 Google 继续` / `使用企业账号` / `登录遇到问题？` / `中文 · 开`）且支持一键实时切换还原英文原文（`中文 · 关`）；
  - 退出应用后执行 `sudo python3 tools/patcher.py restore`，备份与状态文件自动清理，`/opt/Antigravity/resources/app.asar` SHA-256 精确恢复为 `5b493943e67e500638555315594d5b1acbc7a02e6dac3c786651921c1ee8519f`。

## 2026-11-14：2.32.1 版本适配与 Apple Silicon Mac 实机验证

- 完成 Antigravity Desktop 2.32.1 适配，词库扩充至 1,848 条，更新 `tools/compatibility.json` 中 `2.32.1` 的 `dist/preload.js`（`43592a8470cb6c0aa92e5c9879d6093d9e7f50be7d4106c3d4e97bf3c780aaba`）、`dist/main.js`（`b1d133d4aacd31170a23e277008f45b5d4bdc150ae44059a9d27059c8780cd62`）、`dist/tray.js`（`6c6b0968b45a1c7088e459657d57a9efd72d3733614349095f17b6ee94b47135`）SHA-256 指纹与精确补丁规则。
- 适配 2.32.1 新增界面与控件：创建项目向导弹窗全流程（`project-folder-selection-step` 本地/云端远程切换、文件夹与外部资源选择、云端资源说明弹窗 `cloud-resource-disclosure-modal`、设置项目名称与重复项目确认）、分支与工作树选择器（`Work in a New Worktree` / 历史工作树 / 分支搜索与 `· 新工作树` 后缀）、模型选择器胶囊（`新` / `快速` / `提示`）与用量配额子菜单（`本周额度` / `今日额度` / `5 小时额度` / `剩余 %`）、SSH 远程连接弹窗（`ssh-connect-dialog`）、SSH 机器切换器（`ssh-machine-switcher`）与主机标签（`ssh-host-label`）、macOS 辅助功能与屏幕录制权限引导卡（`computer-permissions-card`）、对话级权限预设选择器与沙盒提示（`permissions-selector-trigger` / `permissions-menu` / `permissions-sandbox-hint`）、外部资源选择器（`provider-resource-filter` / `google-drive-connect-view`）、环境初始化脚本控件（`setup-script-*`）、侧边栏扩展分组与显示筛选（`plugins-section-header` / `plugins-visibility-trigger`）、多智能体实时画面面板（`[data-agy-agents-pane]`）、内置浏览器地址栏评论草稿胶囊（`webview-url-bar-draft-capsule`）与评论草稿编辑框/卡片（`comment-box` / `comment-card` / 下载进度提示）、侧边面板新建/固定标签页控件、文件树搜索失败提示、模型列表刷新状态及初始引导授权码入口。
- 边界保护加固：严格保护已选本地文件夹与上传文件名称、重复项目提示中的现有项目名、分支选择器中的仓库名与分支名、内置浏览器评论正文、SSH 主机名与自定义配置文件名、WSL 发行版名称、GitHub 仓库条目、侧边栏扩展项名称，以及多智能体实时面板中的窗口标题、智能体名称与光标标签。
- `npm test`：25 项 JavaScript DOM 测试、12 项 Python 测试全部通过；`npm run build` 构建产物与源码一致。
- 已在 Apple Silicon Mac 本机 `/Applications/Antigravity.app`（`2.32.1`，官方包 `2.32.1-6001966350991360`，DMG SHA-256 `eb12a620a92b44c8fd7bd4844eeedcc5b145e79fb6dda5b636e4911168e34dec`）完成升级替换、`doctor`、全新 `install`、2.31.2 旧备份 `--replace-stale-backup` 升级路径、`codesign --verify --deep --strict`、Electron 44.9.1 实机进程启动与跨 `contextIsolation` 隔离世界中英文实时切换/边界保护/重启恢复校验，以及完整 `restore` 后的 `spctl --assess --type execute` 原版公证校验（`accepted / Notarized Developer ID`），`2.32.1` 的 `native_ui_tested` 设为 `true`。

## 2026-11-12：2.31.2 版本适配与升级备份替换验证

- 完成 Antigravity Desktop 2.31.2 适配，词库扩充至 1,672 条，更新 `tools/compatibility.json` 中 `2.31.2` 的 `dist/preload.js`、`dist/main.js`、`dist/tray.js` SHA-256 指纹与精确补丁规则。
- 适配 2.31.2 界面结构变化：新版无折叠按钮权限审批卡（`permission-target-editor`、`permission-download-details` 与「是，仅允许本次下载」选项）、设置中心「浏览器」独立页签与「界面布局 / 对话布局」、项目/运行环境导航、协调器（Coordinators）侧边栏与弹窗、选中引用与追问（`/btw` / Side Question）控件、对话遥测状态按钮、文件树筛选/VCS 状态点、CSV 表格查看器外围工具栏、内置浏览器下载抽屉/证书拦截页/安全信息弹层，以及原生右键菜单 `(Default)` 动态后缀。
- 边界保护加固：新增保护对话气泡视图（`[data-bubble-side="agent"]`）、进度响应流、追问用户消息、语音转写摘要、浏览器下载目录值、GCP 项目列表、设备选择器选项、网页 `prompt` 文本、下载文件名与打开按钮（`webview-download-open`）、站点域名、LSP 悬停卡片、CSV 表格单元格、协调器子任务卡片与权限下载详情值（`dd`）；修复动态插入受控 `input` / `textarea` 时被 `SKIP` 拦截导致不触发扫描的问题。
- 安装器增强：针对应用自动更新后遗留旧版本 `.zh-cn-original` 备份与状态记录的场景，`doctor` 输出 `stale_backup_version`，`install` 新增显式 `--replace-stale-backup` 参数（仅在旧备份校验通过、版本号不同且当前应用为未打补丁的 Google 签名公证包时事务性替换，失败自动回滚）。
- `npm test`：22 项 JavaScript DOM 测试、12 项 Python 测试全部通过；`npm run build` 构建产物与源码一致。
- 已在本机 `/Applications/Antigravity.app`（2.31.2）完成 `--replace-stale-backup` 升级安装、完整 `restore`、重新安装、`codesign --verify --deep --strict` 签名校验及实机界面核验（含原版 2.29.1 / 2.31.2 `spctl --assess --type execute` 公证校验），`2.31.2` 的 `native_ui_tested` 设为 `true`。

## 2026-11-11：2.29.1 版本适配与方案 C 扩展验证

- 完成 Antigravity Desktop 2.29.1 常规适配与方案 C（P0 + P1 + P2）扩展，词库扩充至 1,397 条。
- 覆盖范围扩展至：设置页（含语音模式、对话设置与快捷键新增项）、主面板独立「自动化（Automations）」与「自定义配置（Customizations）」市场/已安装页、对话流权限审批卡片（严格结构校验）、右侧面板外围工具栏（终端、Diff、内置浏览器、文件树）、Electron 原生右键菜单（通过 `preload.js` 的 `showContextMenu` 拦截转发，支持语言开关实时切换并保护自定义分组名）及原生退出确认弹窗与状态栏托盘（`main.js` / `tray.js` 精确 SHA-256 校验替换）。
- 边界保护加固：问答问题、选项和预览属于内容；权限交互复用问答组件，固定选项分别对应 ONCE、CONVERSATION、GLOBAL。权限卡须同时具备问答头、权限详情控件和专用输入占位文案；缺少标记时保留选项原文。包含动态命令目标的授权选项、插件/技能专名、会话标题及代码/文件路径保留原文。
- 修复多文本子节点拼接（`translateMultiTextElement`）与 JSX 行内元素两侧纯空格分隔节点（`inlineConcat`）的识别边界。
- `npm test`：21 项 JavaScript DOM 测试、11 项 Python 测试全部通过；`npm run build` 构建产物与源码一致。
- 已在本机 `/Applications/Antigravity.app`（2.29.1）完成完整安装、还原、再安装及 `codesign --verify --deep --strict` 校验，实机验证通过，`2.29.1` 的 `native_ui_tested` 设为 `true`。

以下为历史验证记录。

日期：2026-10-11。

## v0.1.1 修订范围

v0.1.1 修订项目文档及版本标识。词库、翻译逻辑、安装和还原流程与 v0.1.0 一致。本次重新运行 8 项 JavaScript 测试、11 项 Python 测试及构建一致性检查；原生应用操作记录与截图采集于 v0.1.0，未重复安装。

## 自动化测试

- 8 项 JavaScript DOM 测试：设置翻译、精确原文恢复、动态文本与节点更新、关闭后保留应用新内容、不翻译外部登录页、不翻译聊天和编辑内容、重复注入保护、词库格式。
- 11 项 Python 测试：ASAR 更新及其他文件保留、损坏与越界拒绝、链接与非内联文件拒绝、只读检查、版本和路径检查、签名失败保留原版、安装和完整还原、更新冲突拒绝覆盖、中断恢复、运行中和确认参数检查。
- Python 安装事务测试使用合成 `.app` 与模拟签名命令；不能据此声称 Apple 已公证补丁。
- 本机原版 Antigravity Desktop 2.22.0 的只读诊断通过，preload SHA-256 与兼容表一致。

- GitHub Actions 的 macOS / Ubuntu 两个平台均通过 19 项测试和构建一致性检查：[运行记录](https://github.com/TeacherXuAI/antigravity-zh-cn/actions/runs/38126500259)。

## 原生应用实测

实机环境：macOS 26.5.2，Apple Silicon，Antigravity Desktop 2.22.0。

- 原版包签名、Apple 公证、ASAR 校验和：通过。
- 首轮只替换外层签名并保留动态库校验：启动失败，系统报告主程序与 Electron 框架 Team ID 不一致。
- 执行完整还原后，原版 ASAR 与代码签名校验：通过；原版已重新启动并进入正常主界面。
- 已增加单独的 `--allow-local-library-loading` 同意参数，明确记录应用级动态库校验例外。缺少参数时停止安装。
- 经本机用户明确同意后，应用级动态库校验例外模式：原生启动成功。
- 四个目标设置页（通用、应用、外观、模型与用量）：已通过原生辅助功能树和界面检查，词库命中的静态文本实际显示中文。
- 外观页代码示例、颜色输入值、模型名称、版本号、账号信息及原有开关状态：保持原样。
- 在主界面关闭汉化：导航恢复英文，重新进入设置页亦为英文。
- 完全退出并重启：主界面恢复中文导航，中文开关默认开启。
- 对带动态库例外的修改版执行完整还原：原始 ASAR 的 SHA-256 完全一致；`codesign --verify --deep --strict` 通过；`spctl --assess --type execute` 返回 `accepted / Notarized Developer ID`；新增动态库例外权限已移除。
- 已再次安装补丁，留存完整原版备份。

## 实机截图

- 新增应用、通用、外观三组原生窗口的「汉化关闭 / 汉化开启」截图，共 6 张单图、3 张对比图。
- 单图仅遮挡账号区域；逐像素核对遮挡外的解码 RGB 值保持一致。截图元数据已移除。
- 截图保留实际英文残留、版本号、原有开关、颜色值和代码示例。
- [完整图集与采集方法](SCREENSHOTS.md)。对照来自同一份修改版的开关状态，不等同于重新安装原版的实验。

## 已知交互限制

- 中英文开关位于主界面，设置弹窗打开时不在其辅助功能焦点范围内；切换时先关闭设置面板。
- 部分长说明、加载状态和图标提示仍为英文，不是全界面翻译。
- 完整原版备份保留相同 Bundle ID。使用 `/Applications/Antigravity.app` 明确启动修改版，不要双击备份；部分按 Bundle ID 查找的软件可能提示有多个副本。

以上为这一台机器、这一版本的实测，不代表其他系统和版本均兼容。

## 未验证范围

Windows arm64、Intel Mac、Linux arm64、其他产品版本、企业受管设备策略、完整对话执行流程、自动更新后的长期行为、全部辅助功能和下拉弹出层。
