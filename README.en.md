<p align="center"><a href="https://github.com/MinXanadu/dsh-subagent-model-lock/releases/latest"><img src="docs/hero.svg" width="100%" alt="Subagent Model Lock"></a></p>

<h3 align="center">Copy this prompt and send it to your coding agent</h3>

```text
Guide me through installing Subagent Model Lock in DeepSeek Harness from the repository below.
Keep my main model. Ask me which provider and model to pin, then verify with a checklist task.
https://github.com/MinXanadu/dsh-subagent-model-lock
```

<p align="center"><sub>Enable the built-in Subagent plugin first · Forked context goes to the selected provider</sub></p>

<p align="center">
  <a href="https://github.com/MinXanadu/dsh-subagent-model-lock/stargazers"><img src="https://img.shields.io/github/stars/MinXanadu/dsh-subagent-model-lock" alt="GitHub stars"></a>
  <a href="https://github.com/MinXanadu/dsh-subagent-model-lock/releases/latest"><img src="https://img.shields.io/github/v/release/MinXanadu/dsh-subagent-model-lock" alt="Release"></a>
  <img src="https://img.shields.io/badge/DSH-Subagent-blue" alt="DeepSeek Harness">
</p>

<p align="center"><a href="README.md">简体中文</a> | English &nbsp; · &nbsp; <strong><a href="https://github.com/MinXanadu/dsh-subagent-model-lock/releases/latest">Download</a></strong> &nbsp; · &nbsp; <a href="#quick-start">Quick start</a> · <a href="#troubleshooting">Troubleshooting</a></p>

<p align="center">If you find Subagent Model Lock useful, give it a ★ on GitHub.</p>

## What Subagent Model Lock is

Keep model A for planning and give model B the code review. If the reviewer delegates part of the work, that subagent also uses B.

This DeepSeek Harness community plugin checks the provider and model for each subagent. You can also pin reasoning effort. If a step conflicts with your selection, the plugin blocks the request.

## Which sessions use the lock?

| Task | With the lock enabled |
| :--- | :--- |
| Main session or a normal user-created fork | Keeps its own model |
| Regular, forked or nested subagent | Uses the default subagent provider and model, optionally with a fixed reasoning effort |
| Missing default or a step that no longer matches | Stops instead of falling back to the parent |
| Standalone `subagent_codex` backend | Blocked because this route cannot enforce the lock |

## Quick start

Requires `DSH ^0.4.1-alpha.1` and the built-in **Subagent** plugin.

1. **Choose a model.** Under **Plugins → Subagent**, set **Default Subagent model** to a specific model, not “Same as parent agent”. Turn off **Allow agents to choose models for Subagents**.
2. **Install the plugin.** Go to **Plugins → Add plugin**, paste the GitHub address below into **Package name or address**, and confirm installation. Alternatively, extract the plugin ZIP from [Releases](https://github.com/MinXanadu/dsh-subagent-model-lock/releases/latest) to a permanent location and enter the absolute path to the folder containing `package.json`.

   ```text
   https://github.com/MinXanadu/dsh-subagent-model-lock
   ```

3. **Optionally pin reasoning effort.** Open **Plugins → Subagent model lock** and check the provider and model. Leave **Model only (effort unlocked)** selected or pick a supported level. Changes save automatically.

**Try it:** Start a new session, send the prompt below, then open the child session to check its model.

> Ask one regular subagent to turn “confirm the default model, start the task, check the result” into a checklist. Do not pass model arguments.

## Data and scope

The lock applies to all sessions in the current DSH profile. It reads the default model and available effort levels through DSH and stores only its own effort preference. It has no telemetry and makes no direct model API calls.

> [!IMPORTANT]
> **A forked subagent sends inherited context to the selected provider.** Check that sharing is appropriate before switching providers. This plugin does not redact content or govern direct requests made by unrelated tools.

## Troubleshooting

**Why did a task stop after I switched models?** A pending step may have already selected the previous route. The plugin blocks that request. Check the new model and effort, then create a new subagent.

**No effort options?** Check the default model. If the catalog failed to load, select **Retry**. If the model offers no levels, use **Model only (effort unlocked)**.

**How do I undo this?** Disable the plugin to restore DSH routing. Your default model and selection settings remain unchanged. Do not enable another copy of this lock at the same time.

---

Development · Run `node --test test.js` with Node.js. No credentials or live models are needed.
