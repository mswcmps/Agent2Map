import {
  categories,
  depthOf,
  getCategory,
  getChildren,
  getRelation,
  hierarchyEdges,
  inSubtree,
  isVisible,
  nodes,
  semanticEdges,
} from '../knowledge';
import type { KnowledgeEdge, KnowledgeNode, KnowledgeView } from '../types';

export interface SceneNode {
  id: string;
  type?: string;
  data: Record<string, unknown>;
  style?: { x: number; y: number };
}

export interface SceneEdge {
  id: string;
  source: string;
  target: string;
  data: Record<string, unknown>;
}

export interface SceneDecor {
  rings?: number[];
  sectors?: { start: number; end: number; outer: number; color: string }[];
  stems?: { x: number; y: number }[];
}

export interface Scene {
  nodes: SceneNode[];
  edges: SceneEdge[];
  layout: Record<string, unknown>;
  decor?: SceneDecor;
}

const categoryOrder = new Map(categories.map((category) => [category.id, category.order]));

export function textWidth(text: string): number {
  let width = 0;
  for (const char of text) width += char.charCodeAt(0) > 255 ? 14 : 8;
  return width;
}

export function cardSize(name: string, timeLabel = ''): [number, number] {
  const label = timeLabel ? `${timeLabel}  ${name}` : name;
  return [Math.min(248, Math.max(96, textWidth(label) + 36)), 36];
}

export function buildScene(
  view: KnowledgeView,
  rootId: string,
  collapsed: ReadonlySet<string>,
  layoutKind: string,
): Scene {
  if (view.viewType === 'evolution') return buildEvolution(view);
  if (view.viewType === 'architecture') return buildArchitecture(view, rootId, collapsed, layoutKind);
  return buildLandscape(view, rootId, collapsed);
}

function paint(node: KnowledgeNode, extra: Record<string, unknown> = {}): Record<string, unknown> {
  const category = getCategory(node.category);
  return {
    kind: 'knowledge',
    name: node.name,
    category: node.category,
    nodeType: node.type,
    depth: depthOf(node.id),
    ink: category?.ink ?? '#2a2622',
    accent: category?.accent ?? '#f3efe4',
    timeLabel: node.time?.label ?? '',
    childCount: getChildren(node.id).length,
    ...extra,
  };
}

function edgeData(edge: KnowledgeEdge, kind = 'relation'): Record<string, unknown> {
  const meta = getRelation(edge.relationType);
  return {
    kind,
    relationType: edge.relationType,
    label: meta?.label ?? edge.relationType,
    color: meta?.color ?? 'rgba(15,23,42,0.35)',
    dash: meta?.dash ?? '',
  };
}

function buildLandscape(view: KnowledgeView, rootId: string, collapsed: ReadonlySet<string>): Scene {
  const visible = nodesInView(rootId, collapsed);
  const placed = placeRadial(visible, rootId);
  const visibleIds = new Set(visible.map((node) => node.id));
  const relations = new Set(view.filter.relations ?? []);
  return {
    nodes: visible.map((node) => {
      const point = placed.points.get(node.id) ?? { x: 0, y: 0 };
      return {
        id: node.id,
        data: { ...paint(node), x: point.x, y: point.y },
        style: point,
      };
    }),
    edges: [
      ...hierarchyEdges()
        .filter((edge) => visibleIds.has(edge.source) && visibleIds.has(edge.target))
        .map((edge) => ({
          id: edge.id,
          source: edge.source,
          target: edge.target,
          data: edgeData(edge, 'hierarchy'),
        })),
      ...semanticEdges
        .filter((edge) => relations.has(edge.relationType))
        .filter((edge) => visibleIds.has(edge.source) && visibleIds.has(edge.target))
        .map((edge) => ({
          id: edge.id,
          source: edge.source,
          target: edge.target,
          data: edgeData(edge),
        })),
    ],
    layout: { type: 'placed' },
    decor: { rings: placed.rings, sectors: placed.sectors },
  };
}

function buildArchitecture(
  view: KnowledgeView,
  rootId: string,
  collapsed: ReadonlySet<string>,
  layoutKind: string,
): Scene {
  const visible = nodesInView(rootId, collapsed);
  const visibleIds = new Set(visible.map((node) => node.id));
  return {
    nodes: visible.map((node) => ({
      id: node.id,
      data: paint(node),
    })),
    edges: hierarchyEdges()
      .filter((edge) => visibleIds.has(edge.source) && visibleIds.has(edge.target))
      .map((edge) => ({
        id: edge.id,
        source: edge.source,
        target: edge.target,
        data: edgeData(edge, 'hierarchy'),
      })),
    layout: architectureLayout(layoutKind || view.layout.type),
  };
}

function buildEvolution(view: KnowledgeView): Scene {
  const dated = nodes
    .filter((node) => node.time)
    .sort(
      (a, b) =>
        (a.time?.year ?? 0) - (b.time?.year ?? 0) ||
        (a.time?.month ?? 6) - (b.time?.month ?? 6) ||
        categoryRank(a) - categoryRank(b),
    );
  const positions = placeTimeline(dated);
  const visibleIds = new Set(dated.map((node) => node.id));
  const relations = new Set(view.filter.relations ?? []);
  const axisNodes: SceneNode[] = positions.years.map((year) => ({
    id: year.id,
    data: {
      kind: 'axis',
      name: year.label,
      x: year.x,
      y: year.y,
    },
    style: { x: year.x, y: year.y },
  }));
  const spine: SceneEdge[] = [];
  for (let index = 1; index < positions.years.length; index += 1) {
    const prev = positions.years[index - 1];
    const next = positions.years[index];
    if (!prev || !next) continue;
    spine.push({
      id: `spine-${prev.label}-${next.label}`,
      source: prev.id,
      target: next.id,
      data: { kind: 'spine', relationType: 'evolves-to', color: 'rgba(5,150,105,0.55)', dash: '', label: '' },
    });
  }
  return {
    nodes: [
      ...dated.map((node) => {
        const point = positions.points.get(node.id) ?? { x: 0, y: 0 };
        return {
          id: node.id,
          data: { ...paint(node), x: point.x, y: point.y },
          style: point,
        };
      }),
      ...axisNodes,
    ],
    edges: [
      ...spine,
      ...semanticEdges
        .filter((edge) => relations.has(edge.relationType))
        .filter((edge) => visibleIds.has(edge.source) && visibleIds.has(edge.target))
        .map((edge) => ({
          id: edge.id,
          source: edge.source,
          target: edge.target,
          data: edgeData(edge),
        })),
    ],
    layout: { type: 'placed' },
    decor: {
      stems: dated.flatMap((node) => {
        const point = positions.points.get(node.id);
        return point ? [point] : [];
      }),
    },
  };
}

function nodesInView(rootId: string, collapsed: ReadonlySet<string>): KnowledgeNode[] {
  return nodes.filter((node) => isVisible(node.id, rootId, collapsed));
}

function placeRadial(visible: KnowledgeNode[], rootId: string): {
  points: Map<string, { x: number; y: number }>;
  rings: number[];
  sectors: { start: number; end: number; outer: number; color: string }[];
} {
  const byParent = new Map<string, KnowledgeNode[]>();
  for (const node of visible) {
    if (!node.parentId || !visible.some((item) => item.id === node.parentId)) continue;
    const list = byParent.get(node.parentId) ?? [];
    list.push(node);
    byParent.set(node.parentId, list);
  }
  for (const list of byParent.values()) {
    list.sort((a, b) => categoryRank(a) - categoryRank(b) || a.name.localeCompare(b.name, 'zh'));
  }
  const points = new Map<string, { x: number; y: number }>();
  const rings = new Set<number>();
  const sectors: { start: number; end: number; outer: number; color: string }[] = [];
  if (!visible.some((node) => node.id === rootId)) return { points, rings: [], sectors };
  points.set(rootId, { x: 0, y: 0 });
  const walk = (id: string, start: number, end: number, radius: number): number => {
    const children = byParent.get(id) ?? [];
    if (!children.length) return 0;
    rings.add(radius);
    let max = radius;
    const span = end - start;
    children.forEach((child, index) => {
      const childStart = start + (span * index) / children.length;
      const childEnd = start + (span * (index + 1)) / children.length;
      const mid = (childStart + childEnd) / 2;
      points.set(child.id, { x: Math.cos(mid) * radius, y: Math.sin(mid) * radius });
      const next = radius + (radius < 280 ? 220 : 170);
      const deeper = walk(child.id, childStart, childEnd, next);
      const reach = Math.max(radius, deeper);
      max = Math.max(max, reach);
      if (id === rootId) {
        sectors.push({
          start: childStart,
          end: childEnd,
          outer: reach,
          color: getCategory(child.category)?.accent ?? '#94a3b8',
        });
      }
    });
    return max;
  };
  walk(rootId, -Math.PI / 2, Math.PI * 1.5, 250);
  return { points, rings: [...rings].sort((a, b) => a - b), sectors };
}

function placeTimeline(dated: KnowledgeNode[]): {
  points: Map<string, { x: number; y: number }>;
  years: { id: string; label: string; x: number; y: number }[];
} {
  const points = new Map<string, { x: number; y: number }>();
  if (!dated.length) return { points, years: [] };
  const byYear = new Map<number, KnowledgeNode[]>();
  for (const node of dated) {
    const year = node.time?.year ?? 0;
    const list = byYear.get(year) ?? [];
    list.push(node);
    byYear.set(year, list);
  }
  const yearsPresent = [...byYear.keys()].sort((a, b) => a - b);
  const cardGap = 22;
  const sideY = 128;
  const yearGap = 72;
  const rowWidth = (list: KnowledgeNode[]) => {
    if (!list.length) return 0;
    return (
      list.reduce((sum, node) => sum + cardSize(node.name, node.time?.label ?? '')[0], 0) +
      cardGap * (list.length - 1)
    );
  };
  const placeRow = (list: KnowledgeNode[], left: number, width: number, y: number) => {
    const used = rowWidth(list);
    let cursor = left + (width - used) / 2;
    for (const node of list) {
      const [cardWidth] = cardSize(node.name, node.time?.label ?? '');
      points.set(node.id, { x: cursor + cardWidth / 2, y });
      cursor += cardWidth + cardGap;
    }
  };
  let cursor = 140;
  const years: { id: string; label: string; x: number; y: number }[] = [];
  yearsPresent.forEach((year, index) => {
    const previous = yearsPresent[index - 1];
    if (previous !== undefined && year - previous > 1) {
      cursor += Math.min(140, (year - previous - 1) * 18);
    }
    const list = byYear.get(year) ?? [];
    list.sort((a, b) => (a.time?.month ?? 6) - (b.time?.month ?? 6) || categoryRank(a) - categoryRank(b));
    const above = list.filter((_, item) => item % 2 === 0);
    const below = list.filter((_, item) => item % 2 === 1);
    const width = Math.max(rowWidth(above), rowWidth(below), 96);
    placeRow(above, cursor, width, -sideY);
    placeRow(below, cursor, width, sideY);
    years.push({ id: `year-${year}`, label: String(year), x: cursor + width / 2, y: 0 });
    cursor += width + yearGap;
  });
  return { points, years };
}

function categoryRank(node: KnowledgeNode): number {
  return categoryOrder.get(node.category) ?? 99;
}

function architectureLayout(kind: string): Record<string, unknown> {
  const sizing = {
    getWidth: (node: { id?: string; data?: { name?: string } }) => {
      const name = node.data?.name || node.id || '';
      return cardSize(name)[0];
    },
    getHeight: () => 36,
    getVGap: () => 12,
    getHGap: () => 64,
  };
  if (kind === 'mindmap') return { type: 'mindmap', direction: 'H', ...sizing, getVGap: () => 8, getHGap: () => 72 };
  if (kind === 'dendrogram') return { type: 'dendrogram', radial: true, nodeSep: 28, rankSep: 180, ...sizing };
  return { type: 'compact-box', direction: 'LR', ...sizing };
}

export function nodeHasChildrenInScope(id: string, rootId: string): boolean {
  return getChildren(id).some((child) => inSubtree(child.id, rootId) || child.parentId === id);
}
