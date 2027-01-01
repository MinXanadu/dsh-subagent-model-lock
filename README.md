<p align="center"><a href="https://github.com/MinXanadu/dsh-subagent-model-lock/releases/latest"><img src="docs/hero.zh.svg" width="100%" alt="强制子智能体模型"></a></p>

<h3 align="center">复制这段话，发给你的编程助手</h3>

```text
请按以下仓库指导我在 DeepSeek Harness 中安装强制子智能体模型插件。
保留主模型，先让我选择子智能体的服务商和模型，再用一个清单任务验证。
https://github.com/MinXanadu/dsh-subagent-model-lock
```

<p align="center"><sub>需启用内置子智能体插件 · 分叉上下文会发送给所选服务商</sub></p>

<p align="center">
  <a href="https://github.com/MinXanadu/dsh-subagent-model-lock/stargazers"><img src="https://img.shields.io/github/stars/MinXanadu/dsh-subagent-model-lock" alt="GitHub stars"></a>
  <a href="https://github.com/MinXanadu/dsh-subagent-model-lock/releases/latest"><img src="https://img.shields.io/github/v/release/MinXanadu/dsh-subagent-model-lock" alt="Release"></a>
  <img src="https://img.shields.io/badge/DSH-Subagent-blue" alt="DeepSeek Harness">
</p>

<p align="center">简体中文 | <a href="README.en.md">English</a> &nbsp; · &nbsp; <strong><a href="https://github.com/MinXanadu/dsh-subagent-model-lock/releases/latest">下载插件</a></strong> &nbsp; · &nbsp; <a href="#快速开始">快速开始</a> · <a href="#常见问题">常见问题</a></p>

<p align="center">如果这个项目对你有帮助，欢迎点亮右上角的 ★ Star。</p>

## 强制子智能体模型是什么？

主智能体用模型 A 规划，代码审查交给模型 B。审查任务再派出的子智能体，也会用 B。

这个 DeepSeek Harness 社区插件会核对子智能体的服务商和模型。你也可以锁定推理等级。设置不匹配时，插件会在请求发出前拦截任务。

## 哪些会话会被锁定？

| 任务类型 | 启用后的行为 |
| :--- | :--- |
| 主会话、用户手动分叉的普通会话 | 保留原模型 |
| 普通、分叉、嵌套子智能体 | 使用同一个默认服务商和模型，可选锁定推理等级 |
| 缺少默认模型、当前步骤与设置不一致 | 阻止执行，不回退到主模型 |
| 独立 `subagent_codex` 后端 | 无法保证使用指定模型，因此阻止委派 |

## 快速开始

适用版本：`DSH ^0.4.1-alpha.1`。需要启用内置的「子智能体」插件。

1. **指定模型**　在 **插件 → 子智能体** 中选择「子智能体默认模型」，不要使用继承选项。关闭「允许 Agent 为子智能体选择模型」。
2. **安装插件**　在 **插件 → 添加插件** 中粘贴下方 GitHub 仓库地址，确认安装并启用。也可从 [Releases](https://github.com/MinXanadu/dsh-subagent-model-lock/releases/latest) 下载插件 ZIP，解压到长期保留的位置，改为输入包含 `package.json` 的目录的绝对路径。

   ```text
   https://github.com/MinXanadu/dsh-subagent-model-lock
   ```

3. **按需锁定推理等级**　打开 **插件 → 强制子智能体模型**，核对服务商和模型。保留「不强制（仅锁定模型）」或选择模型支持的等级。选择后自动保存。

**试一下：** 新建会话，发送下面的指令，然后打开子智能体会话核对模型。

> 请用一个普通子智能体把「确认默认模型，启动任务，检查结果」整理成三项清单。不要传入模型参数。

## 数据与作用范围

设置对当前 DSH 配置下的所有会话生效。插件通过 DSH 读取默认模型及可用等级，只保存自己的推理等级设置，不收集遥测，也不自行调用模型 API。

> [!IMPORTANT]
> **分叉子智能体会把继承的上下文发送给指定服务商。** 如果主模型和子模型属于不同服务商，请先确认这些内容可以共享。插件不做脱敏，也不限制其他工具直接发送的请求。

## 常见问题

**切换模型后，旧任务为什么停止？** 这一步可能已选定旧模型。插件会拦截这次请求。确认新模型和推理等级后，重新创建子智能体。

**推理等级不可选？** 先检查默认模型。若目录加载失败，点「重试」。如果模型未提供等级，选择「不强制」即可只锁定模型。

**如何恢复？** 停用本插件即可恢复 DSH 的委派规则。默认模型和选择开关仍保持你的设置。旧版同类插件请勿同时启用。

---

开发验证 · 使用 Node.js 运行 `node --test test.js`，无需凭据或真实模型。
