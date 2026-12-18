import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dataDir = join(root, 'src/data');

const categories = readJson('categories.json');
const nodeTypes = readJson('node-types.json');
const relations = readJson('relations.json');
const nodes = readJson('nodes.json');
const docsDir = join(root, 'src/data/docs');
const edges = readJson('edges.json');
const views = readJson('views.json');

const errors = [];
const categoryIds = new Set(categories.map((item) => item.id));
const typeIds = new Set(nodeTypes.map((item) => item.id));
const relationIds = new Set(relations.map((item) => item.id));
const nodeIds = new Set();

for (const node of nodes) {
  if (nodeIds.has(node.id)) errors.push(`重复节点 ${node.id}`);
  nodeIds.add(node.id);
  for (const field of ['id', 'name', 'type', 'category', 'description', 'parentId', 'createdAt', 'updatedAt']) {
    if (!(field in node)) errors.push(`${node.id} 缺少 ${field}`);
  }
  if (!typeIds.has(node.type)) errors.push(`${node.id} 的 type 无效`);
  if (!categoryIds.has(node.category)) errors.push(`${node.id} 的 category 无效`);
  if (!Array.isArray(node.tags) || !Array.isArray(node.articles)) errors.push(`${node.id} 的 tags 或 articles 不是数组`);
  const docPath = join(docsDir, `${node.id}.md`);
  let body = '';
  try {
    body = readFileSync(docPath, 'utf8');
  } catch {
    errors.push(`${node.id} 缺少文档 src/data/docs/${node.id}.md`);
  }
  const headings = body.split('\n').filter((line) => line.startsWith('## '));
  const hasList = /(^|\n)(- |\d+\. )/.test(body);
  const hasHierarchy = body.includes('\n### ') || body.includes('\n|') || /(^|\n)\d+\. /.test(body);
  if (headings.length < 4) errors.push(`${node.id} 的文档少于 4 个小节`);
  if (!hasList) errors.push(`${node.id} 的文档没有列表`);
  if (!hasHierarchy) errors.push(`${node.id} 的文档没有步骤、表格或下一层标题`);
  if (body.replace(/\s/g, '').length < 500) errors.push(`${node.id} 的文档太短`);
}
for (const file of readdirSync(docsDir)) {
  if (!file.endsWith('.md')) continue;
  const id = file.slice(0, -3);
  if (!nodes.some((node) => node.id === id)) errors.push(`文档 ${file} 没有对应节点`);
}

for (const node of nodes) {
  if (node.parentId && !nodeIds.has(node.parentId)) errors.push(`${node.id} 的 parentId 不存在`);
  if (hasCycle(node.id)) errors.push(`${node.id} 的父子关系成环`);
}

const edgeIds = new Set();
for (const edge of edges) {
  if (edgeIds.has(edge.id)) errors.push(`重复关系 ${edge.id}`);
  edgeIds.add(edge.id);
  if (!nodeIds.has(edge.source) || !nodeIds.has(edge.target)) errors.push(`${edge.id} 指向了不存在的节点`);
  if (!relationIds.has(edge.relationType)) errors.push(`${edge.id} 的 relationType 无效`);
  if (edge.relationType === 'belongs-to') errors.push(`${edge.id} 不应手写从属关系，请用 parentId`);
}

for (const view of views) {
  if (!view.id || !view.viewType || !view.layout?.type) errors.push(`视图 ${view.id ?? '(空)'} 缺少字段`);
  for (const relation of view.filter?.relations ?? []) {
    if (!relationIds.has(relation)) errors.push(`${view.id} 引用了未知关系 ${relation}`);
  }
}

const articleDir = join(root, 'src/content/articles');
const articleFiles = readdirSync(articleDir).filter((name) => name.endsWith('.md'));
const slugs = new Set(articleFiles.map((name) => name.replace(/\.md$/, '')));
const linked = new Map();
for (const file of articleFiles) {
  const text = readFileSync(join(articleDir, file), 'utf8');
  const nodeId = text.match(/^nodeId:\s*(\S+)/m)?.[1];
  if (!nodeId || !nodeIds.has(nodeId)) errors.push(`${file} 的 nodeId 无效`);
  else linked.set(file.replace(/\.md$/, ''), nodeId);
}
for (const node of nodes) {
  for (const slug of node.articles ?? []) {
    if (!slugs.has(slug)) errors.push(`${node.id} 引用了不存在的文章 ${slug}`);
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}

console.log(`知识数据通过校验：${nodes.length} 个节点，${edges.length} 条关系，${views.length} 个视图，${slugs.size} 篇文章。`);

function readJson(name) {
  return JSON.parse(readFileSync(join(dataDir, name), 'utf8'));
}

function hasCycle(id) {
  const seen = new Set();
  let current = nodes.find((node) => node.id === id);
  while (current?.parentId) {
    if (seen.has(current.id)) return true;
    seen.add(current.id);
    current = nodes.find((node) => node.id === current.parentId);
  }
  return false;
}
