# Agent Office · 子代理办公室 (dsh-subagent-office)

> **A tiny "whale-girl office" for DeepSeek Harness (DSH): every subagent gets a desk, so you can see at a glance who is working, who is waiting for you, who is done and who hit a snag — click a desk to jump straight to that conversation.**

[![npm version](https://img.shields.io/npm/v/dsh-subagent-office.svg)](https://www.npmjs.com/package/dsh-subagent-office)
[![license](https://img.shields.io/npm/l/dsh-subagent-office.svg)](LICENSE)
[![GitHub](https://img.shields.io/badge/GitHub-aazjzkskkw%2Fdsh--subagent--office-181717?logo=github)](https://github.com/aazjzkskkw/dsh-subagent-office)
![DSH](https://img.shields.io/badge/DSH-0.4.x-2f6fed)

[中文](README.md) | English

![Agent office: Q-version whale girls at their desks inside the Session panel](https://cdn.jsdelivr.net/gh/aazjzkskkw/dsh-subagent-office@main/docs/preview.svg)

## What is this?

`dsh-subagent-office` is a Web UI plugin for [DeepSeek Harness (DSH)](https://github.com/deepseek-ai/deepseek-harness). It reads the current Session's subagent catalog, live status, timing, token usage and Agent Team shared tasks, and draws a little office inside the **Session panel**:

- **Lead**: the root Session of the current subagent tree;
- **One desk per subagent**: each desk is occupied by a Q-version whale girl (the moe-fied "big fat fish" / DeepSeek whale-girl mascot);
- Status lamp, live elapsed time, sticky task note and click-to-open navigation all live on the desk — no need to open each conversation.

It does not replace the built-in **Subagents** text list (which stays right below it); it adds an at-a-glance visual overview over the same data.

## Why install it

- **See multi-agent work at a glance** while `subagent`, `subagent_fork` or Agent Team runs in parallel.
- **10 Q-version whale-girl sprites that follow the state**: at her laptop when working, startled when waiting for you, cool shades / wink when done, melted or crying when something broke, head-tilt when idle. Two variants per calm state are picked by Session id, so desks look different.
- **Status, timing and usage in one place**: working / waiting for you / done / stopped early / trouble / idle / external; live timer while running; hover for mode, lineage, total tokens and task details.
- **Task sticky notes**: with Agent teamwork enabled, the agent's active shared task appears pinned to its desk (in-progress first, the rest as `+N`).
- **Click to open**: clicking a desk opens that subagent conversation; when viewing a subagent, the whole tree is still shown and the current desk is marked "Current".
- **Light and non-invasive**: client-only rendering; no Session events appended, no model calls, no external network requests, no files written; the section hides itself when there are no subagents.
- **Performance friendly**: the timer runs only while a desk is active; animation is limited to working/attention states (plus hover on idle bubbles) and respects `prefers-reduced-motion`.

## Install

**From DSH (recommended)**

1. Open **Plugins**, search for `dsh-subagent-office` or paste the package name and install;
2. Or install from the command line (replace `web` with your profile name):
   ```bash
   dsh plugin --profile web add dsh-subagent-office
   ```
3. Restart or refresh DSH, open any Session with subagents, and open the **Session panel** (top-right). The **Agent office / 子代理办公室** section appears above the built-in **Subagents** list.

**Requirement**: DSH `0.4.0-alpha.1` or any `0.4.x` (`engines.dsh: ^0.4.0-alpha.1`). Client-only Web plugin with no third-party plugin dependencies.

## Usage

1. Let the agent use `subagent` / `subagent_fork`, or enable **Agent teamwork**;
2. Open the **Session panel**;
3. The office shows the Lead desk plus every subagent desk; click any desk to jump to its conversation;
4. Click the Lead desk to return. The section hides itself when the current Session has no subagents.

### State / sprite mapping

| State | Rule | Whale-girl sprite |
|---|---|---|
| Waiting for you | `pendingInteraction` exists (approval / question) | startled (`nervous-1`) |
| Working | Session is running | at her laptop (`nervous-0`) |
| Done | latest turn completed normally | cool shades / wink (`steady-0/1`) |
| Stopped early | latest turn ended abnormally (cancel, interrupt, token limit) | awkward smile (`wobbly-0/1`) |
| Trouble | a completion failure was recorded | melted / crying (`panic-0/1`) |
| Idle | otherwise | head tilt / forced smile (`slight-*` / `wobbly-*`) |
| External | `mode: 'external'` task | wink (`steady-1`), not clickable |

The Lead desk only shows working / waiting / idle; completion and failure of the root Session are expressed by the Session UI itself.

## Compatibility and privacy

- Installed and verified on DSH `0.4.0-alpha.1` (slot registration active); `engines.dsh: ^0.4.0-alpha.1`.
- Reads existing Client Session state only: `subagentCatalog`, `subagentTiming`, `tokenUsage`, `agentTeam`, Session status; to complete nested catalogs it reads local Host Session projections.
- **No model calls, no external network requests, no file writes, no telemetry, no appended Session events.**
- Sprites are embedded as base64 data URLs; nothing is loaded from remote URLs.

## FAQ

**What is it, in one sentence?**
A visual office for DSH's Session panel that draws subagent / Agent Team parallel work as Q-version whale-girl desks.

**How is it different from the built-in Subagents list?**
The built-in list is the detailed row list (jump, stop, open in sidebar); the office is a visual overview above it with desks, expressions, status lamps, live timing and task notes. Both share the same data and coexist.

**The office is not showing. Why?**
The current Session has no subagents; the section hides until at least one exists. Spawn a subagent or enable Agent teamwork, then open the Session panel again.

**Who is the whale girl / "big fat fish"?**
A fan-made moe personification of the DeepSeek blue-whale logo. The 10 Q-version sprites come from the MIT-licensed [dsh-whale-musume](https://github.com/Sutera-Diffusus/dsh-whale-musume) (© 2026 Sutera-Diffusus); see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

**Does it slow DSH down?**
It is small CSS/SVG animation that only runs for working / waiting states and on hover over idle desks; the timer ticks only while an active desk exists; no network polling.

**How do I uninstall?**
Disable or remove it on the Plugins page, or run `dsh plugin --profile web remove dsh-subagent-office`.

## Search keywords

DSH plugin, DeepSeek Harness plugin, subagent visualization, subagent monitor, multi-agent dashboard, Agent Team visualizer, Session panel plugin, DeepSeek whale girl, Q-version whale girl, dsh-subagent-office.

## Development

```bash
npm test                          # 40 pure model assertions
node --check client.js            # client module syntax check
npm run embed:whale               # re-embed after changing assets/whale-girl
```

- `client.js` is a hand-written browser client module (`window.__ModuleLoader__.load`) with no build step; it only `require('react')` and does not load Harness Client packages as runtime modules.
- Registered in `conversation.session.panel.section` (`id: subagent-office`, `order: 190`, above the built-in Subagents list) and `conversation.session.panel.section.actions` (count badge).
- Whale-girl WebPs are embedded in `client.js` as base64 data URLs (`WHALE_GIRL_ASSETS`); sources live in `assets/whale-girl/`.
- `.github/workflows/test.yml` runs syntax checks and tests on push / PR.

## License and credits

- Plugin code: MIT, see [LICENSE](LICENSE).
- Q-version whale-girl artwork: MIT-licensed [dsh-whale-musume](https://github.com/Sutera-Diffusus/dsh-whale-musume) (© 2026 Sutera-Diffusus), 10 cropped 224×224 sprites; provenance and the full license text are in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
- Desk, monitor, status badges and other scene UI are original to this plugin and use DSH theme tokens plus a few fixed colors.

## Changelog

- **0.1.1** (2026-12-25): README preview image moved to a jsDelivr URL and a GitHub badge was added; otherwise identical to 0.1.0.
- **0.1.0** (2026-12-25): first release. Q-version whale-girl desks, seven states, task sticky notes, click-to-open, count badge, accessible labels, localized durations and reduced-motion support.
