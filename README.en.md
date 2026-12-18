<div align="center">

# Agent2Map

**Weave the knowledge of building agents into a web.**

Knowledge is badly fragmented. In the AI era, a frame may matter more than the details.

[![License: MIT](https://img.shields.io/badge/License-MIT-10b981.svg)](LICENSE)
[![GitHub Stars](https://img.shields.io/github/stars/mswcmps/Agent2Map?style=social)](https://github.com/mswcmps/Agent2Map/stargazers)

[简体中文](README.md)

[Three views](#three-views) · [Six domains](#six-domains) · [Essays](#essays) · [Run it](#run-it) · [Contributing](#contributing)

</div>

---

## What this is

A post, a comparison, a prompt that ran once: they arrive more and more easily. Each one stands on its own, and together they do not line up. Which layer a concept sits on, what it connects to, and what it grew out of.

Agent2Map relates principles, architecture, mechanisms, frameworks, engineering, and practice, then opens them along three lines: landscape, hierarchy, and time. Related, depends-on, evolves-to, influences, replaces, and fuses are written as edges. They are not disguised as parent and child.

**Now: 112 nodes, 54 semantic relations, 6 domains, 5 essays, 20 dated nodes.**

---

## Three views

The same knowledge nodes, three ways to read them.

| View | Route | Question |
|------|-------|----------|
| Landscape | `/landscape` | How the knowledge nodes connect |
| Architecture | `/architecture` | What belongs to what, and what sits under what |
| Evolution | `/evolution` | When something appeared on the timeline, and what it affected |

---

## Six domains

| Domain | Nodes | Start here |
|--------|-------|------------|
| Fundamentals | 19 | The model, the prompt, the context, and representation |
| Agent architecture | 22 | Loop, planning, execution, reflection, the harness, and how agents divide work |
| Core mechanisms | 19 | Tools, memory, retrieval, and protocols: what it can actually do |
| Frameworks | 16 | The frameworks that turn architecture and mechanisms into a running system |
| Engineering | 18 | Evaluation, observability, deployment, security, performance |
| Applications | 11 | Enterprise assistants, workflow automation, and vertical work |

### Fundamentals

Large language models, tokens, prompts, the context window, vector representations.

### Agent architecture

The agent loop, planning, reflection, execution, multi-agent systems, classical agents, fixed workflows, and the harness.

### Core mechanisms

Tool calling, memory, RAG, MCP, skills, and A2A.

### Frameworks

LangChain, LangGraph, Dify, CrewAI, LlamaIndex, AutoGen, Semantic Kernel, low-code platforms, AgentScope, and the Agents SDK.

### Engineering

Evaluation, observability, deployment, security, performance, and agentic reinforcement learning.

### Applications

Enterprise agents, workflow automation, and vertical applications.

---

## Essays

A node note puts one concept back into the structure. Five essays follow a line further:

| Essay | File |
|-------|------|
| What an agent is | [`what-is-an-agent.md`](src/content/articles/what-is-an-agent.md) |
| What actually happens in the loop | [`the-agent-loop.md`](src/content/articles/the-agent-loop.md) |
| Tool calling, and what MCP changes | [`tool-calling-and-mcp.md`](src/content/articles/tool-calling-and-mcp.md) |
| Where RAG sits inside an agent | [`rag-in-agents.md`](src/content/articles/rag-in-agents.md) |
| How to evaluate an agent | [`evaluating-agents.md`](src/content/articles/evaluating-agents.md) |

---

## Who it is for

- You have met the terms, and still cannot say which layer a concept sits on, what it connects to, or what it grew out of
- You are about to build an agent, and you want a structure before you decide which code to write
- You want one body of knowledge people maintain together, instead of each person collecting links that do not line up

## Who it is not for

- A code tutorial that goes from nothing to production
- An interview question bank or a digest of past interviews
- Editing the map in the browser. This version has no visual editor, accounts, or CMS. Change the JSON and the Markdown

---

## Repository

```
Agent2Map/
├── src/data/
│   ├── nodes.json          # nodes. Hierarchy is parentId only
│   ├── edges.json          # semantic relations, not a second copy of parent links
│   ├── views.json          # landscape, architecture, evolution
│   ├── categories.json
│   └── docs/               # one Markdown file per node
├── src/content/articles/   # five essays
├── src/components/graph/   # AntV G6 map
├── src/pages/              # home, three views, node pages, essays
└── scripts/validate-knowledge.mjs
```

---

## Run it

```bash
git clone https://github.com/mswcmps/Agent2Map.git
cd Agent2Map
npm install
npm run dev
```

Open the local address printed in the terminal. The default is [http://localhost:4321](http://localhost:4321).

The production build runs the knowledge check first:

```bash
npm run build
npm run preview
```

`npm run validate` checks that every document is present, parent links resolve, and the relations on the edges hold together.

### Add a node

1. Add the node to `nodes.json`. `parentId` must already exist.
2. If it relates to another node without being its child, add one edge in `edges.json`.
3. Write `src/data/docs/<id>.md`.
4. For a longer essay, add Markdown in `src/content/articles/` and list its slug on the node's `articles`.
5. Run `npm run validate`.

### Deploy

Static files on Cloudflare Workers. `wrangler.jsonc` serves `dist/`.

```bash
npx wrangler login
npm run deploy
```

`.github/workflows/ci.yml` validates and builds on pull requests. `.github/workflows/deploy.yml` deploys when `main` is pushed. The repository needs two secrets: `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.

Stack: [Astro](https://astro.build), [React](https://react.dev), [Tailwind CSS](https://tailwindcss.com), [AntV G6](https://g6.antv.antgroup.com). One graph engine, three layouts.

---

## Contributing

Additions to the nodes, corrections to a document, and fixes to a relation are welcome. One pull request should do one thing. Look for an existing discussion before opening an issue.

If this structure put a pile of fragments back where they belong, a star helps the next person find it.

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

## License

[MIT](LICENSE)
