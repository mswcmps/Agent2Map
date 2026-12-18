<p align="center">
  <strong>English</strong> · <a href="README.zh-CN.md">简体中文</a>
</p>

<h1 align="center">Agent2Map</h1>

<p align="center">
  Weave the practice of building agents into a structure.<br/>
  Fragments are easy to collect. A frame you can keep is not.
</p>

<p align="center">
  <img alt="MIT License" src="https://img.shields.io/badge/license-MIT-10b981" />
  <img alt="Astro" src="https://img.shields.io/badge/Astro-7-BC52EE" />
  <img alt="AntV G6" src="https://img.shields.io/badge/AntV%20G6-5-6C5CE7" />
  <img alt="Cloudflare Workers" src="https://img.shields.io/badge/deploy-Cloudflare%20Workers-f38020" />
</p>

A post, a comparison, a prompt that ran once: each piece arrives whole, and none of them say where it sits. Which layer. Which neighbor. What it grew out of. A model can fetch the fragment. A person still has to hold the frame.

Agent2Map weaves principles, architecture, mechanisms, frameworks, engineering, and practice into one set of nodes, then opens that set as a landscape, a hierarchy, and a timeline. The site builds and deploys on its own.

## Three ways to read the same map

| | Landscape | Architecture | Evolution |
| --- | --- | --- | --- |
| Route | `/landscape` | `/architecture` | `/evolution` |
| Question it answers | How do the six areas relate? | What sits under what? | What showed up when, and what did it affect? |
| Drawing | Sectors around a center | Tree, mind map, or radial | Cards above and below a year axis |

Click a node to open the note. Double-click to expand or collapse its children. Search stays inside the current view. Zoom, fit, and export the canvas as a PNG from the toolbar.

## What is on the map

Six areas, from the model up to production:

- Fundamentals
- Agent architecture
- Core mechanisms
- Frameworks
- Engineering practice
- Applications

Hierarchy comes only from `parentId`. Other links — related, depends-on, evolves-to, influences, replaces, fuses — live in `edges.json` and are not stored as parent links. The landscape shows those links. The architecture view keeps them off the tree so the levels stay readable. The timeline keeps only dated nodes, and only evolution and influence.

Each node opens as a short document: a concrete scene, then the distinction that matters. A few longer essays live under `/articles`.

## Run it

```bash
npm install
npm run dev
```

Production build, with the knowledge check first:

```bash
npm run build
npm run preview
```

`npm run validate` checks that every node has a document, the parent links resolve, and the stored edges are consistent.

## Add a node

Knowledge lives in `src/data/`. Pages do not hard-code the graph.

1. Add the node to `nodes.json` with a `parentId` that already exists.
2. If it relates to another node without being its child, add one edge in `edges.json`.
3. Write `src/data/docs/<id>.md`.
4. Optional: add a Markdown essay in `src/content/articles/` and list its slug on the node.
5. Run `npm run validate`.

`/api/knowledge.json` is generated at build time, including the hierarchy derived from `parentId`, for anything that wants the graph as data.

## Deploy

Static files on Cloudflare Workers. `wrangler.jsonc` serves `dist/`.

```bash
npx wrangler login
npm run deploy
```

`.github/workflows/ci.yml` validates and builds on pull requests. `.github/workflows/deploy.yml` deploys when `main` is pushed. The repository needs:

- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`

## Stack

[Astro](https://astro.build), [React](https://react.dev), [Tailwind CSS](https://tailwindcss.com), [AntV G6](https://g6.antv.antgroup.com). One graph engine, three layouts. v1 has no visual editor, accounts, or CMS. Edit the JSON and the Markdown.

## License

[MIT](LICENSE)

If this structure put a pile of fragments back where they belong, a star helps the next person find it.

## Star History

<a href="https://www.star-history.com/#mswcmps/Agent2Map&Date">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=mswcmps/Agent2Map&type=Date&theme=dark" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=mswcmps/Agent2Map&type=Date" />
   <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=mswcmps/Agent2Map&type=Date" />
 </picture>
</a>
