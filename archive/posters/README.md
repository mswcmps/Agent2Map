# 小红书海报归档

这里保存的是已经从站点里拿掉的海报代码和导出图。它们不在 `src/pages` 下，所以不会生成页面，也不影响首页、图谱、节点和文章。

## 内容

- `src/pages/poster.astro`：全景主图，1080×1560
- `src/pages/poster/[id].astro`：六个领域讲解页，1080×1440
- `src/pages/posters.astro`：海报目录和全部导出
- `src/components/PosterExportBar.astro`：导出按钮
- `src/lib/poster/`：全景排版、领域讲解数据和 PNG 导出
- `images/`：当时导出的 7 张 PNG

风格是黑金底、宋体标题、`@植光记`。讲解页只保留节点名称和说明，没有补充小字。导出格式是 2 倍尺寸的无损 PNG。

## 以后要再生成时

1. 把 `src/` 里的文件按原路径拷回项目：
   - `src/pages/poster.astro`
   - `src/pages/poster/[id].astro`
   - `src/pages/posters.astro`
   - `src/components/PosterExportBar.astro`
   - `src/lib/poster/`
2. 安装导出依赖：`npm install modern-screenshot`
3. 启动站点后打开 `/posters`，或打开单张海报页导出 PNG。

这些页面依赖现有的 `src/lib/knowledge.ts` 和 `src/data/nodes.json`。知识内容改过之后，讲解页会跟着变；全景图上的节点位置仍按 `landscape.ts` 里的坐标排。
