<p align="center">
  <a href="README.md">English</a> · <strong>简体中文</strong>
</p>

<h1 align="center">Agent2Map</h1>

<p align="center">
  把 Agent 开发织成结构。<br/>
  碎片随手可得。脑子里要有一张能放下的框架。
</p>

<p align="center">
  <img alt="MIT License" src="https://img.shields.io/badge/license-MIT-10b981" />
  <img alt="Astro" src="https://img.shields.io/badge/Astro-7-BC52EE" />
  <img alt="AntV G6" src="https://img.shields.io/badge/AntV%20G6-5-6C5CE7" />
  <img alt="Cloudflare Workers" src="https://img.shields.io/badge/deploy-Cloudflare%20Workers-f38020" />
</p>

一篇帖子、一条对比、一段能跑的提示，来得越来越容易。它们各自成立，放在一起却对不上：这个概念在哪一层，连着谁，从什么长出来。模型负责取出碎片。人要自己保住结构。

Agent2Map 把原理、架构、机制、框架、工程和实践编成同一批节点，再用全景、分层和时间三条线展开。站点单独构建、单独部署。

## 同一张图，三种看法

| | 全景 | 分层 | 演化 |
| --- | --- | --- | --- |
| 路径 | `/landscape` | `/architecture` | `/evolution` |
| 它回答 | 六个版块怎样连在一起 | 谁在谁下面 | 什么时候出现，影响了谁 |
| 画法 | 中心向外的扇区 | 树状、脑图或径向 | 年份轴上下的卡片 |

单击打开这篇说明，双击展开或收起下级。搜索只在当前这张图里找。工具栏可以缩放、适配画面，并把当前图谱导出成 PNG。

## 图上有什么

从模型往上，到真正上线，分成六块：

- 基础原理
- Agent 架构
- 核心机制
- 开发框架
- 工程实践
- 应用场景

层级只来自 `parentId`。关联、依赖、演进、影响、替代、融合写在 `edges.json` 里，不再存成父子关系。全景会画出这些联系。分层把它们留在节点卡片上，避免树被线淹没。演化只保留有时间的节点，连线只留演进和影响。

点开一个节点，是一篇短文档：先一个具体场景，再把容易混的概念分开。稍长的文章在 `/articles`。

## 本地跑起来

```bash
npm install
npm run dev
```

生产构建会先做知识校验：

```bash
npm run build
npm run preview
```

`npm run validate` 检查每篇文档是否齐、父节点是否存在、边上的关系是否说得通。

## 加一个节点

知识在 `src/data/`。页面不写死图谱。

1. 在 `nodes.json` 增加节点，`parentId` 必须是已经存在的节点。
2. 如果它和别的节点有关系、但不是父子，在 `edges.json` 加一条边。
3. 写 `src/data/docs/<id>.md`。
4. 需要长文时，在 `src/content/articles/` 加 Markdown，把 slug 写进节点的 `articles`。
5. 运行 `npm run validate`。

构建时会生成 `/api/knowledge.json`，里面包含由 `parentId` 推导出的从属关系，给以后的检索或别的程序用。

## 部署

静态站点放在 Cloudflare Workers 上。`wrangler.jsonc` 把 `dist/` 当作静态资源。

```bash
npx wrangler login
npm run deploy
```

`.github/workflows/ci.yml` 在 pull request 上做校验和构建。`.github/workflows/deploy.yml` 在推送到 `main` 后部署。仓库需要两个 Secrets：

- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`

## 技术栈

[Astro](https://astro.build)、[React](https://react.dev)、[Tailwind CSS](https://tailwindcss.com)、[AntV G6](https://g6.antv.antgroup.com)。一个图引擎，三套布局。这一版没有可视化编辑器、账号和 CMS，改 JSON 和 Markdown 即可。

## 许可

[MIT](LICENSE)

如果这张结构把一堆对不上的碎片放回了原位，一颗 star 能让下一个人也找到它。

## Star History

<a href="https://www.star-history.com/#mswcmps/Agent2Map&Date">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=mswcmps/Agent2Map&type=Date&theme=dark" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=mswcmps/Agent2Map&type=Date" />
   <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=mswcmps/Agent2Map&type=Date" />
 </picture>
</a>
