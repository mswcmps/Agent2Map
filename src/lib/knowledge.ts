import categoriesJson from '../data/categories.json';
import edgesJson from '../data/edges.json';
import nodeTypesJson from '../data/node-types.json';
import nodesJson from '../data/nodes.json';
import relationsJson from '../data/relations.json';
import viewsJson from '../data/views.json';
import type {
  ArticleRef,
  Category,
  KnowledgeEdge,
  KnowledgeNode,
  KnowledgePayload,
  KnowledgeView,
  NodeTypeMeta,
  RelationMeta,
  RelationType,
  ViewType,
} from './types';

const docModules = import.meta.glob('../data/docs/*.md', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>;

const bodies: Record<string, string> = {};
for (const [path, source] of Object.entries(docModules)) {
  const id = path.split('/').pop()?.replace(/\.md$/, '');
  if (id) bodies[id] = source.trim();
}

function asNode(raw: Omit<KnowledgeNode, 'body'> & { body?: string }): KnowledgeNode {
  return {
    ...raw,
    body: bodies[raw.id] ?? raw.body ?? '',
    tags: raw.tags ?? [],
    articles: raw.articles ?? [],
    relatedLinks: raw.relatedLinks ?? [],
    resources: raw.resources ?? [],
  };
}

export const categories = categoriesJson as Category[];
export const nodeTypes = nodeTypesJson as NodeTypeMeta[];
export const relations = relationsJson as RelationMeta[];
export const nodes = (nodesJson as Array<Omit<KnowledgeNode, 'body'> & { body?: string }>).map(asNode);
export const semanticEdges = edgesJson as KnowledgeEdge[];
export const views = viewsJson as KnowledgeView[];

const nodeById = new Map(nodes.map((node) => [node.id, node]));
const categoryById = new Map(categories.map((category) => [category.id, category]));
const relationById = new Map(relations.map((relation) => [relation.id, relation]));
const typeById = new Map(nodeTypes.map((item) => [item.id, item]));
const childrenByParent = new Map<string, KnowledgeNode[]>();

for (const node of nodes) {
  if (!node.parentId) continue;
  const list = childrenByParent.get(node.parentId) ?? [];
  list.push(node);
  childrenByParent.set(node.parentId, list);
}

for (const list of childrenByParent.values()) {
  list.sort((a, b) => a.name.localeCompare(b.name, 'zh'));
}

export function getNode(id: string): KnowledgeNode | undefined {
  return nodeById.get(id);
}

export function getCategory(id: string): Category | undefined {
  return categoryById.get(id);
}

export function getRelation(id: RelationType): RelationMeta | undefined {
  return relationById.get(id);
}

export function getNodeTypeLabel(id: string): string {
  return typeById.get(id as NodeTypeMeta['id'])?.label ?? id;
}

export function getView(id: string): KnowledgeView | undefined {
  return views.find((view) => view.id === id);
}

export function getChildren(id: string): KnowledgeNode[] {
  return childrenByParent.get(id) ?? [];
}

export function depthOf(id: string): number {
  let depth = 0;
  let current = getNode(id);
  const guard = new Set<string>();
  while (current?.parentId) {
    if (guard.has(current.id)) break;
    guard.add(current.id);
    depth += 1;
    current = getNode(current.parentId);
  }
  return depth;
}

export function inSubtree(id: string, rootId: string): boolean {
  if (id === rootId) return true;
  let current = getNode(id);
  const guard = new Set<string>();
  while (current?.parentId) {
    if (guard.has(current.id)) return false;
    guard.add(current.id);
    if (current.parentId === rootId) return true;
    current = getNode(current.parentId);
  }
  return false;
}

export function ancestorsWithin(id: string, rootId: string): KnowledgeNode[] {
  const list: KnowledgeNode[] = [];
  let current = getNode(id);
  const guard = new Set<string>();
  while (current?.parentId) {
    if (guard.has(current.id)) break;
    guard.add(current.id);
    const parent = getNode(current.parentId);
    if (!parent) break;
    list.push(parent);
    if (parent.id === rootId) break;
    current = parent;
  }
  return list;
}

export function hierarchyEdges(): KnowledgeEdge[] {
  return nodes.flatMap((node) => {
    if (!node.parentId) return [];
    const parent = getNode(node.parentId);
    return [
      {
        id: `belongs-${node.id}`,
        source: node.parentId,
        target: node.id,
        relationType: 'belongs-to' as const,
        description: parent ? `${node.name}从属于${parent.name}` : undefined,
      },
    ];
  });
}

export function allEdges(): KnowledgeEdge[] {
  return [...hierarchyEdges(), ...semanticEdges];
}

export function domainNodes(): KnowledgeNode[] {
  return getChildren('agent').sort((a, b) => {
    const left = getCategory(a.category)?.order ?? 0;
    const right = getCategory(b.category)?.order ?? 0;
    return left - right;
  });
}

export function defaultCollapsed(rootId: string, maxDepth: number): string[] {
  return nodes
    .filter((node) => inSubtree(node.id, rootId))
    .filter((node) => depthOf(node.id) - depthOf(rootId) >= maxDepth)
    .filter((node) => getChildren(node.id).length > 0)
    .map((node) => node.id);
}

export function revealCollapsed(collapsed: string[], nodeId: string, rootId: string): string[] {
  const hidden = new Set(collapsed);
  for (const ancestor of ancestorsWithin(nodeId, rootId)) hidden.delete(ancestor.id);
  return [...hidden];
}

export function isVisible(nodeId: string, rootId: string, collapsed: ReadonlySet<string>): boolean {
  if (!inSubtree(nodeId, rootId)) return false;
  return ancestorsWithin(nodeId, rootId).every((ancestor) => !collapsed.has(ancestor.id));
}

export function visibleNodes(rootId: string, collapsed: ReadonlySet<string>): KnowledgeNode[] {
  return nodes.filter((node) => isVisible(node.id, rootId, collapsed));
}

export interface DirectedRelation {
  edge: KnowledgeEdge;
  other: KnowledgeNode;
  direction: 'out' | 'in';
}

export function semanticRelationsOf(id: string): DirectedRelation[] {
  const found: DirectedRelation[] = [];
  for (const edge of semanticEdges) {
    if (edge.source === id) {
      const other = getNode(edge.target);
      if (other) found.push({ edge, other, direction: 'out' });
    } else if (edge.target === id) {
      const other = getNode(edge.source);
      if (other) found.push({ edge, other, direction: 'in' });
    }
  }
  return found;
}

export function viewsFor(node: KnowledgeNode): ViewType[] {
  const list: ViewType[] = ['landscape', 'architecture'];
  if (node.time) list.push('evolution');
  return list;
}

export function searchNodes(query: string): KnowledgeNode[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const scored = nodes
    .map((node) => ({ node, score: scoreNode(node, q) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.node.name.localeCompare(b.node.name, 'zh'));
  return scored.slice(0, 12).map((item) => item.node);
}

function scoreNode(node: KnowledgeNode, query: string): number {
  const name = node.name.toLowerCase();
  const id = node.id.toLowerCase();
  if (name === query || id === query) return 100;
  if (name.startsWith(query)) return 80;
  if (name.includes(query) || id.includes(query)) return 60;
  if (node.tags.some((tag) => tag.toLowerCase().includes(query))) return 40;
  if (node.description.toLowerCase().includes(query)) return 20;
  if (node.body.toLowerCase().includes(query)) return 12;
  return 0;
}

export function relationPhrase(type: RelationType, direction: 'out' | 'in'): string {
  const label = getRelation(type)?.label ?? type;
  if (type === 'related' || type === 'fuses') return label;
  if (direction === 'out') {
    if (type === 'evolves-to') return '演进为';
    if (type === 'influences') return '影响';
    if (type === 'replaces') return '替代';
    return label;
  }
  if (type === 'depends-on') return '被依赖';
  if (type === 'evolves-to') return '演进自';
  if (type === 'influences') return '受影响';
  if (type === 'replaces') return '被替代';
  return label;
}

export function articlesForNode(node: KnowledgeNode, articles: ArticleRef[]): ArticleRef[] {
  const wanted = new Set(node.articles);
  return articles.filter((article) => wanted.has(article.slug));
}

export function knowledgePayload(): KnowledgePayload {
  return {
    version: '0.1.0',
    categories,
    nodeTypes,
    relations,
    nodes,
    edges: allEdges(),
    views,
  };
}
