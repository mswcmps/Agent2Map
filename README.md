<div align="center">

# Agent2Map

**把 Agent 开发知识编织成网**

知识碎片化严重，AI时代建立知识框架可能比了解知识细节更重要。

[![License: MIT](https://img.shields.io/badge/License-MIT-10b981.svg)](LICENSE)
[![GitHub Stars](https://img.shields.io/github/stars/mswcmps/Agent2Map?style=social)](https://github.com/mswcmps/Agent2Map/stargazers)

[English](README.en.md)

[三种看法](#三种看法) · [六个领域](#六个领域) · [长文](#长文) · [本地运行](#本地运行) · [参与](#参与)

</div>

---

## 这是什么

一篇帖子、一条对比、一段能跑的提示，来得越来越容易。它们各自成立，放在一起却对不上：这个概念在哪一层，连着谁，从什么长出来。

Agent2Map 把原理、架构、机制、框架、工程和实践互相关联，再用全景、分层和时间三条线展开。关联、依赖、演进、影响、替代、融合写在边上，不再伪装成父子。

**当前规模：112 个节点，54 条语义关系，6 个领域，5 篇长文，20 个带时间的节点。**

---

## 三种看法

同一批知识节点，三种读法。

| 看法 | 路径 | 它回答 |
|------|------|--------|
| 全景 | `/landscape` | 知识节点怎样连在一起 |
| 分层 | `/architecture` | 知识节点的从属关系，谁在谁下面 |
| 演化 | `/evolution` | 从时间轴什么时候出现，影响了什么 |



---

## 六个领域



| 领域 | 节点 | 在图上先看什么 |
|------|------|----------------|
| 基础原理 | 19 | 模型、提示、上下文和表示 |
| Agent 架构 | 22 | 循环、规划、执行、反思，以及运行壳和多个 Agent 怎么分工 |
| 核心机制 | 19 | 工具、记忆、检索和协议，决定它实际能做什么 |
| 开发框架 | 16 | 把架构和机制落成可运行系统的那些框架 |
| 工程实践 | 18 | 评估、观测、部署、安全、性能 |
| 应用场景 | 11 | 企业助手、流程自动化和垂直工作 |

### 基础原理

大语言模型、Token、Prompt、上下文窗口、向量表示。

### Agent 架构

Agent 循环、规划、反思、执行、多智能体、经典智能体、固定工作流、运行壳。

### 核心机制

工具调用、Memory、RAG、MCP、技能、A2A。

### 开发框架

LangChain、LangGraph、Dify、CrewAI、LlamaIndex、AutoGen、Semantic Kernel、低代码平台、AgentScope、Agents SDK。

### 工程实践

评估、可观测性、部署、安全、性能、智能体强化学习。

### 应用场景

企业智能体、工作流自动化、垂直应用。

---

## 长文

节点文档负责把一个概念放回结构里。下面五篇把一条线写长：

| 文章 | 文件 |
|------|------|
| 什么是 Agent | [`what-is-an-agent.md`](src/content/articles/what-is-an-agent.md) |
| Agent 循环里实际发生什么 | [`the-agent-loop.md`](src/content/articles/the-agent-loop.md) |
| 工具调用，以及 MCP 改变了什么 | [`tool-calling-and-mcp.md`](src/content/articles/tool-calling-and-mcp.md) |
| RAG 在 Agent 里处在哪一层 | [`rag-in-agents.md`](src/content/articles/rag-in-agents.md) |
| 怎样评估一个 Agent | [`evaluating-agents.md`](src/content/articles/evaluating-agents.md) |



---

## 适合谁

- 概念已经见过很多，但说不清它站在哪一层、连着谁、从什么长出来
- 准备做 Agent，想先有一张结构，再决定写哪一段代码
- 想和别人维护同一份知识，而不是各自收藏一堆对不上的链接

## 不适合谁

- 要一份从零写到上线的代码教程
- 要面试题库或面经整理
- 要在网页里直接改图谱。这一版没有可视化编辑器、账号和 CMS，改 JSON 和 Markdown

---

## 仓库结构

```
Agent2Map/
├── src/data/
│   ├── nodes.json          # 节点。层级只看 parentId
│   ├── edges.json          # 语义关系，不重复存父子
│   ├── views.json          # 全景、分层、演化
│   ├── categories.json
│   └── docs/               # 每个节点一篇 Markdown
├── src/content/articles/   # 五篇长文
├── src/components/graph/   # AntV G6 图谱
├── src/pages/              # 首页、三种看法、节点页、文章
└── scripts/validate-knowledge.mjs
```

---

## 本地运行

```bash
git clone https://github.com/mswcmps/Agent2Map.git
cd Agent2Map
npm install
npm run dev
```

浏览器打开终端里打印的本地地址，默认是 [http://localhost:4321](http://localhost:4321)。

生产构建会先做知识校验：

```bash
npm run build
npm run preview
```

`npm run validate` 检查每篇文档是否齐、父节点是否存在、边上的关系是否说得通。

### 加一个节点

1. 在 `nodes.json` 增加节点，`parentId` 必须是已经存在的节点。
2. 如果它和别的节点有关系、但不是父子，在 `edges.json` 加一条边。
3. 写 `src/data/docs/<id>.md`。
4. 需要长文时，在 `src/content/articles/` 加 Markdown，把 slug 写进节点的 `articles`。
5. 运行 `npm run validate`。

### 部署

静态站点放在 Cloudflare Workers 上。`wrangler.jsonc` 把 `dist/` 当作静态资源。

```bash
npx wrangler login
npm run deploy
```

`.github/workflows/ci.yml` 在 pull request 上做校验和构建。`.github/workflows/deploy.yml` 在推送到 `main` 后部署。仓库需要两个 Secrets：`CLOUDFLARE_API_TOKEN`、`CLOUDFLARE_ACCOUNT_ID`。

技术栈是 [Astro](https://astro.build)、[React](https://react.dev)、[Tailwind CSS](https://tailwindcss.com)、[AntV G6](https://g6.antv.antgroup.com)。一个图引擎，三套布局。

---

## 参与

欢迎补节点、改一篇说错的文档、修一条关系。一个 pull request 只做一件事。提 Issue 前先看是否已经有人讨论过。

如果这张结构把一堆对不上的碎片放回了原位，一颗 star 能让下一个人也找到它。

---

## Star History

<a href="https://www.star-history.com/#mswcmps/Agent2Map&Date">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=mswcmps/Agent2Map&type=Date&theme=dark" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=mswcmps/Agent2Map&type=Date" />
   <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=mswcmps/Agent2Map&type=Date" />
 </picture>
</a>

---

## 许可

[MIT](LICENSE)
