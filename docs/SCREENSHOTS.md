# 实机截图与前后对比

日期：2026-11-30。环境：macOS 27.2.1，Apple Silicon，Google Antigravity Desktop 2.36.0，`agy-zh` v3.0.7（零改包 CDP 动态守护模式）。

## 截图采集方法

1. 在本机正在运行的 Antigravity 原版应用中，通过 Chrome DevTools Protocol（CDP，本地回环端口，临时锁定 `1400 × 900`、`deviceScaleFactor: 1`）打开设置弹窗，在「中文 · 开」状态下分别截取应用、通用、外观设置页。
2. 点击悬浮控制开关切换到「中文 · 关」（英文原文），在不改变任何页面设置值的前提下依次截取同一三个设置页；采集完成后立即恢复中文开启并还原窗口视口。
3. 公开单图保留完整 `1400 × 900` 窗口，对左下角账号区域、侧边栏项目与背景对话区域以及应用设置内的设备名称与远程控制二维码加实色块遮挡。单图经解码后的 RGB 像素逐一检查，遮挡区域外差异为 `0`；导出 PNG 时移除截图元数据。
4. 对比图将两张处理后的截图按原尺寸并排放置，标题与说明位于截图之外。没有 AI 重绘、文字补画或界面复刻。

**“前后”表示同一份原版应用中，CDP 动态模式下汉化开关关闭与开启的状态。** 安装、重启、静态补丁及跨平台完整还原的测试证据另见 [验证记录](VALIDATION.md)。截图只证明这些页面在该环境中的实际显示，不代表完整界面、其他版本或其他操作系统均已支持。

## 应用设置

版本号 `2.36.0`、防止休眠关闭、保留在菜单栏与启用远程控制开启等状态前后保持一致（设备名称与远程控制二维码已实色块遮挡）。`Device name` 标签按当前词表保持英文原文。

[![应用设置实机对比](images/application-comparison.png)](images/application-comparison.png)

[英文完整窗口](images/application-en.png) · [中文完整窗口](images/application-zh.png)

## 通用设置

界面布局、权限、排队消息、发送消息与语音模式等词库命中项显示中文，`Input Box` 分组标题及 `Enter` / `Cmd+Enter` 按键名保留英文原文，图片保留实际显示结果。

[![通用设置实机对比](images/general-comparison.png)](images/general-comparison.png)

[英文完整窗口](images/general-en.png) · [中文完整窗口](images/general-zh.png)

## 外观设置

对话执行步骤、主题、对比度、字体与浅色主题设置项均显示中文；字体名（`Google Sans`）、尺寸（`14px`）、颜色十六进制值与 `Code Preview >` 等保留原样。

[![外观设置实机对比](images/appearance-comparison.png)](images/appearance-comparison.png)

[英文完整窗口](images/appearance-en.png) · [中文完整窗口](images/appearance-zh.png)

## 图片文件与处理记录

共 6 张已脱敏的单图与 3 张并排对比图。公开图片的 SHA-256、遮挡矩形和逐像素检查结果见 [manifest.json](images/manifest.json)。含账号及背景私有信息的原始截图已于生成后清除，不公开分发。

截图中的 Antigravity 界面归其权利方所有，仅用于说明社区补丁的实际效果。
