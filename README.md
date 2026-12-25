# 子代理办公室 · Agent Office（dsh-subagent-office）

> **给 DeepSeek Harness（DSH）装一间「鲸鱼娘办公室」：每个子代理坐一张工位，谁在忙、谁在等你审批、谁完成了、谁出状况，一眼看清；点一下工位，直接跳到它的会话。**

[![npm version](https://img.shields.io/npm/v/dsh-subagent-office.svg)](https://www.npmjs.com/package/dsh-subagent-office)
[![npm downloads](https://img.shields.io/npm/dm/dsh-subagent-office.svg)](https://www.npmjs.com/package/dsh-subagent-office)
[![license](https://img.shields.io/npm/l/dsh-subagent-office.svg)](LICENSE)
[![GitHub](https://img.shields.io/badge/GitHub-aazjzkskkw%2Fdsh--subagent--office-181717?logo=github)](https://github.com/aazjzkskkw/dsh-subagent-office)
![DSH](https://img.shields.io/badge/DSH-0.4.x-2f6fed)

中文 | [English](README.en.md)

![子代理办公室：会话面板里坐在工位上的 Q 版鲸鱼娘、状态灯与任务便签](https://cdn.jsdelivr.net/gh/aazjzkskkw/dsh-subagent-office@main/docs/preview.svg)

## 这是什么

`dsh-subagent-office` 是一个 [DeepSeek Harness (DSH)](https://github.com/deepseek-ai/deepseek-harness) 的 Web UI 插件。它读取当前会话已有的子代理目录、运行状态、耗时、token 用量和 Agent Team 共享任务，在 **Session panel（会话面板）** 里画出一间小办公室：

- **Lead（领班）**：当前子代理树的根会话；
- **每个子代理 = 一张工位卡**：卡上坐着一位 Q 版鲸鱼娘（就是大家说的「大肥鱼」娘化形象）；
- 状态灯、实时耗时、任务便签和点击跳转都挂在工位上，不用逐行点开对话。

它不替代内置的 **Subagents** 文字列表（就在办公室下方），而是把同一份数据做成**一眼扫完的总览层**。

## 为什么值得装

- **多智能体状态一眼可见**：`subagent` / `subagent_fork` / Agent Team 并行跑任务时，不用逐行点开看谁在干嘛。
- **10 张 Q 版鲸鱼娘立绘随状态切换**：工作中对着笔记本忙、等你处理时惊讶、完成时戴墨镜或眨眼比耶、出状况时融化或大哭、空闲时歪头；同一状态的两种立绘按会话 id 随机，每个工位都不一样。
- **状态、耗时、用量都齐**：工作中 / 等你处理 / 已完成 / 已中断 / 出状况 / 空闲 / 外部执行 七种状态；运行中实时计时；悬停可看模式、来源路径、累计 token 与任务详情。
- **任务便签**：开启 Agent teamwork 后，代理名下未完成的共享任务直接贴在工位上（进行中优先，其余显示 `+N`）。
- **点工位即跳转**：点击工位打开对应子代理会话；看子代理时仍显示整棵树，并标出「当前」工位。
- **轻量、零侵入**：纯客户端渲染，不追加会话事件、不调用模型、不向外部发请求、不写文件；没有子代理时区块自动隐藏。
- **性能友好**：计时器只在有活动工位时运行；动画只用于工作中/等待中（以及悬停空闲工位），尊重 `prefers-reduced-motion`。

## 安装

**在 DSH 里安装（推荐）**

1. 打开 **Plugins** 页面，搜索 `dsh-subagent-office` 或粘贴包名安装；
2. 或者用命令行（把 `web` 换成你的 profile 名）：
   ```bash
   dsh plugin --profile web add dsh-subagent-office
   ```
3. 安装后重启 / 刷新 DSH。打开任意有子代理的会话，点右上角 **Session panel（会话面板）**，在 **Subagents** 列表上方即可看到 **子代理办公室 / Agent office**。

**要求**：DSH `0.4.0-alpha.1` 及以上（`0.4.x`）。纯 Web 客户端插件，不依赖其他第三方插件。

## 使用

1. 让 AI 用 `subagent` / `subagent_fork` 干活，或开启 **Agent teamwork**；
2. 打开 **Session panel**；
3. 办公室区块出现：领班工位 + 各子代理工位；点任意工位跳到它的会话；
4. 想回领班，点领班工位即可。当前会话没有子代理时区块自动隐藏。

### 状态与立绘对应

| 状态 | 判定依据 | 工位上的鲸鱼娘 |
|---|---|---|
| 等你处理 | `pendingInteraction` 存在（审批 / 提问） | 惊讶（nervous-1） |
| 工作中 | 会话正在运行 | 对着笔记本忙（nervous-0） |
| 已完成 | 最近一轮正常结束 | 墨镜 / 眨眼比耶（steady-0/1） |
| 已中断 | 最近一轮非正常结束，如取消、中断、token 用尽 | 尴尬笑（wobbly-0/1） |
| 出状况 | 记录到完成失败 | 融化 / 大哭（panic-0/1） |
| 空闲 | 其余情况 | 歪头 / 勉强笑（slight-* / wobbly-*） |
| 外部执行 | `mode: 'external'` 的外部任务 | 比耶（steady-1），不可点击 |

领班工位只有「工作中 / 等你处理 / 空闲」三种状态；根会话的完成/失败情况由会话界面本身表达。

## 什么时候会用得上

- 用 DSH 跑 **subagent / Agent Team / 多智能体并行任务**，想一眼看到谁在忙、谁卡住了、谁已经收工；
- 想快速跳到某个子代理的会话，而不是在文字列表里逐个找；
- 喜欢鲸鱼娘 / 大肥鱼梗图，想让 AI 工作界面多一点节目效果。

## 兼容性与隐私

- 已在 DSH `0.4.0-alpha.1` 上安装验证（Slot 注册为 active），`engines.dsh: ^0.4.0-alpha.1`。
- 只读取客户端已有的 Session 状态：`subagentCatalog`、`subagentTiming`、`tokenUsage`、`agentTeam`、Session status；为补齐嵌套子代理目录会向本机 Host 读取会话投影。
- **不调用任何模型、不向外部发送数据、不写文件、不追加会话事件**。
- 插画以 base64 data URL 内嵌，不加载远程资源。

## 常见问题（FAQ）

**Q：这到底是什么？能一句话说清吗？**
A：给 DeepSeek Harness 的会话面板加一间「子代理办公室」，把 subagent / Agent Team 的并行状态用 Q 版鲸鱼娘工位画出来。

**Q：和 DSH 内置的 Subagents 列表有什么区别？**
A：内置列表是逐行明细（跳转、停止、侧边打开）；办公室是位于列表上方的**可视化总览**：工位、表情、状态灯、实时耗时和任务便签，一眼扫完。两者共用同一份数据，不冲突。

**Q：为什么没有显示办公室？**
A：当前会话没有子代理时区块会隐藏。让 AI 启动至少一个 subagent，或开启 Agent teamwork 后再打开 Session panel。

**Q：鲸鱼娘 / 大肥鱼是谁？立绘可以商用吗？**
A：是中文互联网对 DeepSeek 蓝鲸 logo 的拟人化二创形象（蓝色大肥鱼 / 鲸鱼娘）。本插件使用的 10 张 Q 版立绘来自 MIT 许可的 [dsh-whale-musume](https://github.com/Sutera-Diffusus/dsh-whale-musume)（© 2026 Sutera-Diffusus），完整出处与 MIT 许可文本见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

**Q：会不会拖慢 DSH / 很吃性能？**
A：纯 CSS/SVG 小动画，只在工作中、等你处理和悬停空闲工位时动；计时器只在有活动工位时每秒更新；不轮询网络。

**Q：支持哪些 DSH 版本？**
A：DSH `0.4.0-alpha.1` / `0.4.x`（`engines.dsh: ^0.4.0-alpha.1`）。其他版本未验证。

**Q：怎么卸载？**
A：在 Plugins 页面禁用/移除，或 `dsh plugin --profile web remove dsh-subagent-office`。

**Q：会写我的会话数据吗？**
A：不会。插件是只读展示层；不追加事件、不写文件、不做遥测。

## 搜索关键词

DSH 插件、DeepSeek Harness 插件、DSH 子代理可视化、子代理监控、多智能体可视化、Agent Team 可视化、subagent dashboard、multi-agent office、Session panel 插件、DeepSeek 鲸鱼娘、大肥鱼插件、鲸鱼娘工位、Q 版鲸鱼娘、dsh-subagent-office。

## 开发与测试

```bash
npm test                          # 40 项纯模型断言
node --check client.js            # 客户端模块语法检查
npm run embed:whale               # 修改 assets/whale-girl 后重新内嵌
```

- `client.js` 是手写的 browser client module（`window.__ModuleLoader__.load`），不需要构建步骤；只 `require('react')`，不使用 Harness Client 包作为运行时模块。
- 注册在 `conversation.session.panel.section`（`id: subagent-office`，`order: 190`，位于内置 Subagents 列表上方）与 `conversation.session.panel.section.actions`（数量徽标）。
- 鲸鱼娘 WebP 以 base64 data URL 内嵌在 `client.js` 的 `WHALE_GIRL_ASSETS` 中；源文件在 `assets/whale-girl/`。
- 仓库内的 `.github/workflows/test.yml` 会在 push / PR 时跑语法检查与测试。

## 素材、许可与致谢

- 插件代码：MIT，见 [LICENSE](LICENSE)。
- Q 版鲸鱼娘立绘：来自 MIT 许可的 [dsh-whale-musume](https://github.com/Sutera-Diffusus/dsh-whale-musume)（© 2026 Sutera-Diffusus），使用其 10 张 224×224 裁剪版表情；出处、改动说明与 MIT 全文见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
- 工位、显示器、状态徽标等场景 UI 为插件自身绘制，使用主题变量与少量固定配色。

## 更新日志

- **0.1.1**（2026-12-25）：README 展示图改用 jsDelivr 链接、补充 GitHub 徽章；其余与 0.1.0 相同。
- **0.1.0**（2026-12-25）：首次发布。Q 版鲸鱼娘工位、七种状态、任务便签、点击跳转、数量徽标、无障碍标签、本地化耗时与 reduced-motion 支持。
