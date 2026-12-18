import { Graph, NodeEvent } from '@antv/g6';
import type { GraphData, IElementEvent, LayoutOptions } from '@antv/g6';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  defaultCollapsed,
  domainNodes,
  getCategory,
  getChildren,
  getNode,
  getRelation,
  getView,
  inSubtree,
  revealCollapsed,
  searchNodes,
} from '../../lib/knowledge';
import { drawMapDecor } from '../../lib/graph/decor';
import { ensurePlacedLayout } from '../../lib/graph/placed-layout';
import { buildScene, cardSize } from '../../lib/graph/scene';
import type { ArticleRef, KnowledgeView, ViewType } from '../../lib/types';
import { DetailCard } from './DetailCard';

interface Props {
  viewId: string;
  focusId?: string;
  domainId?: string;
  articles: ArticleRef[];
}

const FONT = '"PingFang SC", "Hiragino Sans GB", "Noto Sans SC", "Microsoft YaHei", sans-serif';

export default function KnowledgeMap({ viewId, focusId, domainId, articles }: Props) {
  const view = getView(viewId);
  if (!view) return <p className="map-fallback">未找到这个视图。</p>;
  return <MapCanvas view={view} focusId={focusId} domainId={domainId} articles={articles} />;
}

function MapCanvas({
  view,
  focusId,
  domainId,
  articles,
}: {
  view: KnowledgeView;
  focusId?: string;
  domainId?: string;
  articles: ArticleRef[];
}) {
  const initialRoot = view.viewType === 'architecture' ? domainId || view.filter.rootId || 'agent' : view.filter.rootId || 'agent';
  const maxDepth = view.filter.maxDepth ?? 2;
  const containerRef = useRef<HTMLDivElement>(null);
  const graphRef = useRef<Graph | null>(null);
  const focusRef = useRef<string | null>(focusId ?? null);
  const selectedRef = useRef<string | null>(focusId && getNode(focusId) ? focusId : null);
  const shouldFitRef = useRef(true);
  const drawnRef = useRef(false);
  const selectRef = useRef<(id: string) => void>(() => {});
  const lastClick = useRef({ id: '', at: 0 });
  const [rootId, setRootId] = useState(initialRoot);
  const [layoutKind, setLayoutKind] = useState(view.layout.type);
  const [collapsed, setCollapsed] = useState<string[]>(() =>
    view.interaction.collapse ? revealCollapsed(defaultCollapsed(initialRoot, maxDepth), focusId ?? '', initialRoot) : [],
  );
  const [selectedId, setSelectedId] = useState<string | null>(selectedRef.current);
  selectedRef.current = selectedId;
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('正在铺开地图');
  const collapsedKey = collapsed.join('|');

  const scene = useMemo(
    () => buildScene(view, rootId, new Set(collapsed), layoutKind),
    [view, rootId, collapsed, layoutKind],
  );
  const sceneRef = useRef(scene);
  sceneRef.current = scene;

  const results = useMemo(() => {
    return searchNodes(query).filter((node) => {
      if (view.viewType === 'evolution') return Boolean(node.time);
      if (view.viewType === 'architecture') return inSubtree(node.id, rootId);
      return true;
    });
  }, [query, rootId, view.viewType]);

  const selected = selectedId ? getNode(selectedId) : undefined;

  function locate(id: string) {
    const node = getNode(id);
    if (!node) return;
    if (view.viewType === 'evolution' && !node.time) {
      setSelectedId(id);
      setStatus('这个节点没有时间，演化图里不绘制它');
      return;
    }
    if (view.viewType === 'architecture' && !inSubtree(id, rootId)) {
      shouldFitRef.current = true;
      setRootId('agent');
      setCollapsed(revealCollapsed(defaultCollapsed('agent', maxDepth), id, 'agent'));
    } else if (view.interaction.collapse) {
      shouldFitRef.current = false;
      setCollapsed((current) => revealCollapsed(current, id, rootId));
    } else {
      shouldFitRef.current = false;
    }
    setSelectedId(id);
    focusRef.current = id;
    setQuery('');
    setStatus('');
  }

  function toggle(id: string) {
    if (!view.interaction.collapse || getChildren(id).length === 0) {
      locate(id);
      return;
    }
    setCollapsed((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return [...next];
    });
    setSelectedId(id);
    focusRef.current = id;
    shouldFitRef.current = false;
  }

  selectRef.current = (id: string) => {
    if (id.startsWith('year-')) return;
    const now = performance.now();
    if (view.interaction.collapse && lastClick.current.id === id && now - lastClick.current.at < 280) {
      lastClick.current = { id: '', at: 0 };
      toggle(id);
      return;
    }
    lastClick.current = { id, at: now };
    locate(id);
  };

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    ensurePlacedLayout();
    drawnRef.current = false;
    const graph = new Graph({
      container: element,
      autoResize: true,
      animation: { duration: 420, easing: 'ease-out' },
      background: 'transparent',
      padding: 28,
      zoomRange: [0.2, 4],
      devicePixelRatio: Math.min(3, Math.max(2, window.devicePixelRatio || 1)),
      data: { nodes: [], edges: [] },
      node: {
        type: (datum) => {
          if (datum.data?.kind === 'axis') return 'circle';
          return view.viewType === 'landscape' ? 'circle' : 'rect';
        },
        style: {
          size: (datum) => {
            if (datum.data?.kind === 'axis') return 7;
            if (view.viewType === 'landscape') {
              const depth = Number(datum.data?.depth ?? 1);
              if (depth <= 0) return 78;
              if (depth === 1) return 52;
              return 26;
            }
            const name = String(datum.data?.name ?? datum.id);
            const timeLabel = view.viewType === 'evolution' ? String(datum.data?.timeLabel ?? '') : '';
            return cardSize(name, timeLabel);
          },
          radius: 8,
          fill: (datum) => {
            if (datum.data?.kind === 'axis') return '#10b981';
            const onDark = document.documentElement.classList.contains('dark');
            return onDark ? String(datum.data?.accent ?? '#8e8ea0') : String(datum.data?.ink ?? '#1e293b');
          },
          stroke: (datum) => {
            if (datum.data?.kind === 'axis') return '#10b981';
            const onDark = document.documentElement.classList.contains('dark');
            return onDark ? 'rgba(255,255,255,0.2)' : String(datum.data?.accent ?? '#10b981');
          },
          lineWidth: (datum) => (Number(datum.data?.depth ?? 1) <= 1 ? 2 : 1.25),
          cursor: (datum) => (datum.data?.kind === 'axis' ? 'default' : 'pointer'),
          labelText: (datum) => {
            const name = String(datum.data?.name ?? '');
            const timeLabel = String(datum.data?.timeLabel ?? '');
            if (view.viewType === 'evolution' && timeLabel && datum.data?.kind !== 'axis') return `${timeLabel}  ${name}`;
            return name;
          },
          labelFill: (datum) => {
            const onDark = document.documentElement.classList.contains('dark');
            if (datum.data?.kind === 'axis') return onDark ? '#8e8ea0' : '#5e6174';
            if (view.viewType === 'landscape') return onDark ? '#ececf1' : '#1a1c27';
            return onDark ? '#0a0a0f' : '#f4f6fb';
          },
          labelFontFamily: FONT,
          labelFontSize: (datum) => (Number(datum.data?.depth ?? 1) <= 1 ? 13 : 12),
          labelFontWeight: 500,
          labelPlacement: (datum) => (view.viewType === 'landscape' || datum.data?.kind === 'axis' ? 'bottom' : 'center'),
          labelOffsetY: (datum) => {
            if (datum.data?.kind === 'axis') return 18;
            if (view.viewType === 'landscape') return 8;
            return 0;
          },
          labelWordWrap: view.viewType === 'landscape',
          labelMaxWidth: view.viewType === 'landscape' ? 112 : '90%',
          labelMaxLines: 2,
        },
        state: {
          selected: {
            lineWidth: 3,
            stroke: '#6d28d9',
            shadowColor: 'rgba(109,40,217,0.45)',
            shadowBlur: 18,
            halo: true,
            haloLineWidth: 16,
            haloStroke: '#6d28d9',
            haloStrokeOpacity: 0.4,
          },
          active: {
            lineWidth: 2.5,
            stroke: '#10b981',
            shadowColor: 'rgba(16,185,129,0.45)',
            shadowBlur: 16,
            halo: true,
            haloLineWidth: 12,
            haloStroke: '#10b981',
            haloStrokeOpacity: 0.35,
          },
          inactive: { opacity: 0.72, labelOpacity: 0.85 },
        },
        animation: {
          enter: 'fade',
          exit: 'fade',
          update: false,
          translate: false,
          state: [{ fields: ['opacity', 'fillOpacity', 'strokeOpacity', 'labelOpacity', 'lineWidth', 'shadowBlur'], duration: 280 }],
        },
      },
      edge: {
        type: (datum) => {
          if (datum.data?.kind === 'spine' || datum.data?.kind === 'hierarchy') {
            if (view.viewType === 'architecture' && layoutKind === 'dendrogram') return 'cubic-radial';
            if (view.viewType === 'architecture') return 'cubic-horizontal';
            return 'line';
          }
          if (view.viewType === 'architecture' && layoutKind === 'dendrogram') return 'cubic-radial';
          if (view.viewType === 'architecture') return 'cubic-horizontal';
          return 'quadratic';
        },
        style: {
          stroke: (datum) => {
            const onDark = document.documentElement.classList.contains('dark');
            if (datum.data?.kind === 'spine') return onDark ? 'rgba(16,185,129,0.75)' : 'rgba(5,150,105,0.7)';
            if (onDark && datum.data?.kind === 'hierarchy') return 'rgba(236,236,241,0.28)';
            return String(datum.data?.color ?? (onDark ? 'rgba(236,236,241,0.35)' : 'rgba(26,28,39,0.28)'));
          },
          lineWidth: (datum) => {
            if (datum.data?.kind === 'spine') return 1.5;
            if (datum.data?.kind === 'hierarchy') return 1;
            return 1.6;
          },
          lineDash: (datum) => dashOf(datum.data?.dash),
          endArrow: (datum) => datum.data?.kind !== 'hierarchy' && datum.data?.kind !== 'spine',
          endArrowSize: 7,
          opacity: (datum) => (view.viewType === 'landscape' && datum.data?.kind === 'relation' ? 0.16 : 0.92),
        },
        state: {
          active: { opacity: 1, lineWidth: 2.2, strokeOpacity: 1 },
          inactive: { opacity: 0.35, strokeOpacity: 0.35 },
        },
        animation: {
          enter: 'fade',
          exit: 'fade',
          update: false,
          translate: false,
          state: [{ fields: ['opacity', 'strokeOpacity', 'lineWidth'], duration: 280 }],
        },
      },
      behaviors: [
        'drag-canvas',
        'zoom-canvas',
        ...(view.interaction.dragNode ? ['drag-element' as const] : []),
        {
          type: 'hover-activate',
          animation: true,
          degree: 1,
          state: 'active',
          enable: (event: { target?: { id?: string } }) => {
            const id = String(event.target?.id ?? '');
            if (!id || id.startsWith('year-')) return false;
            return !selectedRef.current;
          },
        },
      ],
    });
    graphRef.current = graph;
    graph.on(NodeEvent.CLICK, (event: IElementEvent) => {
      const id = event.target?.id;
      if (id) selectRef.current(id);
    });
    const observer = new ResizeObserver(() => {
      if (element.clientWidth > 0 && element.clientHeight > 0) graph.resize();
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      graph.destroy();
      graphRef.current = null;
    };
  }, [layoutKind, view]);

  useEffect(() => {
    const graph = graphRef.current;
    if (!graph) return;
    let cancelled = false;
    const fit = shouldFitRef.current || !drawnRef.current;
    const zoom = drawnRef.current ? graph.getZoom() : 1;
    const position = drawnRef.current ? graph.getPosition() : [0, 0];
    graph.setLayout(scene.layout as LayoutOptions);
    graph.setData({ nodes: scene.nodes, edges: scene.edges } as GraphData);
    graph
      .render()
      .then(async () => {
        if (cancelled) return;
        drawnRef.current = true;
        const glide = { duration: 680, easing: 'ease-in-out' };
        if (fit) {
          await graph.fitView({ when: 'always', direction: 'both' }, glide);
          shouldFitRef.current = false;
        } else if (Number.isFinite(zoom) && zoom > 0) {
          await graph.zoomTo(zoom, false);
          await graph.translateTo(position, false);
        }
        const focus = focusRef.current;
        if (focus && scene.nodes.some((node) => node.id === focus)) {
          await graph.focusElement(focus, glide);
        }
        await paintState(graph, selectedRef.current);
        drawMapDecor(graph, scene.decor);
        if (!cancelled) setStatus('');
      })
      .catch(() => {
        if (!cancelled) setStatus('地图没有完成布局');
      });
    return () => {
      cancelled = true;
    };
  }, [scene, collapsedKey, layoutKind, view]);

  useEffect(() => {
    if (!drawnRef.current) return;
    void paintState(graphRef.current, selectedId).catch(() => {});
  }, [selectedId]);

  useEffect(() => {
    const root = document.documentElement;
    const observer = new MutationObserver(() => {
      const graph = graphRef.current;
      if (!graph || !drawnRef.current) return;
      const zoom = graph.getZoom();
      const position = graph.getPosition();
      void graph
        .render()
        .then(async () => {
          if (Number.isFinite(zoom) && zoom > 0) {
            await graph.zoomTo(zoom, false);
            await graph.translateTo(position, false);
          }
          await paintState(graph, selectedRef.current);
          drawMapDecor(graph, sceneRef.current.decor);
        })
        .catch(() => {});
    });
    observer.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (selectedId) url.searchParams.set('focus', selectedId);
    else url.searchParams.delete('focus');
    if (view.viewType === 'architecture' && rootId !== 'agent') url.searchParams.set('domain', rootId);
    else url.searchParams.delete('domain');
    const next = `${url.pathname}${url.search}`;
    if (`${window.location.pathname}${window.location.search}` !== next) {
      window.history.replaceState(null, '', next);
    }
  }, [rootId, selectedId, view.viewType]);

  const legend = legendItems(view);

  return (
    <div className="map-shell">
      <aside className="map-rail">
        <p className="eyebrow">
          {view.kicker} / {view.name}
        </p>
        <h1>{view.name}</h1>
        <p className="rail-copy">{view.description}</p>
        <label className="rail-search">
          <span>在此图定位</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="搜索节点"
            aria-label="在当前图谱中搜索"
          />
        </label>
        {query.trim() && (
          <ul className="rail-results">
            {results.length === 0 && <li>没有匹配的节点</li>}
            {results.map((node) => (
              <li key={node.id}>
                <button type="button" onClick={() => locate(node.id)}>
                  <strong>{node.name}</strong>
                  <span>{getCategory(node.category)?.name}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        {view.viewType === 'architecture' && (
          <div className="segment" role="tablist" aria-label="知识领域">
            <button type="button" className={rootId === 'agent' ? 'is-on' : ''} onClick={() => changeRoot('agent')}>
              全部
            </button>
            {domainNodes().map((domain) => (
              <button
                key={domain.id}
                type="button"
                className={rootId === domain.id ? 'is-on' : ''}
                onClick={() => changeRoot(domain.id)}
              >
                {domain.name}
              </button>
            ))}
          </div>
        )}
        {view.layout.variants && view.layout.variants.length > 0 && (
          <div className="segment" role="tablist" aria-label="布局">
            {view.layout.variants.map((variant) => (
              <button
                key={variant.id}
                type="button"
                className={layoutKind === variant.id ? 'is-on' : ''}
                onClick={() => {
                  setLayoutKind(variant.id);
                  shouldFitRef.current = true;
                }}
              >
                {variant.label}
              </button>
            ))}
          </div>
        )}
        <ul className="legend">
          {legend.map((item) => (
            <li key={item.id}>
              <i style={{ borderTopColor: item.color, borderTopStyle: item.dash ? 'dashed' : 'solid' }} />
              {item.label}
            </li>
          ))}
        </ul>
        <p className="rail-hint">
          {view.interaction.collapse ? '单击查看，双击展开或收起。滚轮缩放，拖动画布。' : '单击查看。滚轮缩放，拖动画布。'}
        </p>
        {view.interaction.collapse && (
          <div className="rail-actions">
            <button
              type="button"
              onClick={() => {
                setCollapsed([]);
                shouldFitRef.current = true;
              }}
            >
              展开全部
            </button>
            <button
              type="button"
              onClick={() => {
                setCollapsed(defaultCollapsed(rootId, maxDepth));
                shouldFitRef.current = true;
              }}
            >
              收起概览
            </button>
          </div>
        )}
      </aside>
      <div className="map-stage">
        <div ref={containerRef} className="map-canvas" />
        <div className="map-toolbar" role="toolbar" aria-label="图谱操作">
          <button type="button" onClick={() => graphRef.current?.zoomBy(1.2, false)}>
            放大
          </button>
          <button type="button" onClick={() => graphRef.current?.zoomBy(0.8, false)}>
            缩小
          </button>
          <button
            type="button"
            onClick={() => graphRef.current?.fitView({ when: 'always', direction: 'both' }, false)}
          >
            适配
          </button>
          <button type="button" onClick={() => void exportImage(graphRef.current, view.id, setStatus)}>
            导出
          </button>
        </div>
        {status && <p className="map-status">{status}</p>}
        {selected && (
          <DetailCard
            node={selected}
            articles={articles}
            viewType={view.viewType as ViewType}
            canCollapse={view.interaction.collapse}
            expanded={!collapsed.includes(selected.id)}
            onLocate={locate}
            onToggle={toggle}
            onClose={() => {
              setSelectedId(null);
              focusRef.current = null;
              void paintState(graphRef.current, null);
            }}
          />
        )}
      </div>
    </div>
  );

  function changeRoot(next: string) {
    setRootId(next);
    setCollapsed(defaultCollapsed(next, maxDepth));
    setSelectedId(null);
    focusRef.current = null;
    shouldFitRef.current = true;
    setStatus('');
  }
}

function legendItems(view: KnowledgeView) {
  const ids = view.viewType === 'evolution' ? view.filter.relations ?? [] : ['belongs-to', ...(view.filter.relations ?? [])];
  return ids
    .map((id) => getRelation(id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));
}

function dashOf(value: unknown): number[] | undefined {
  if (typeof value !== 'string' || !value.trim()) return undefined;
  return value.split(/\s+/).map((part) => Number(part));
}

async function paintState(graph: Graph | null, selectedId: string | null) {
  if (!graph) return;
  let nodes;
  try {
    nodes = graph.getNodeData();
  } catch {
    return;
  }
  let edges;
  try {
    edges = graph.getEdgeData();
  } catch {
    return;
  }
  const related = new Set<string>();
  if (selectedId) {
    related.add(selectedId);
    for (const edge of edges) {
      if (edge.source === selectedId) related.add(edge.target);
      if (edge.target === selectedId) related.add(edge.source);
    }
  }
  const states: Record<string, string | string[]> = {};
  for (const node of nodes) {
    if (!selectedId || node.data?.kind === 'axis') states[node.id] = [];
    else if (node.id === selectedId) states[node.id] = 'selected';
    else if (related.has(node.id)) states[node.id] = [];
    else states[node.id] = 'inactive';
  }
  for (const edge of edges) {
    if (!edge.id) continue;
    const kind = String(edge.data?.kind ?? '');
    const structural = kind === 'hierarchy' || kind === 'spine';
    const touch = edge.source === selectedId || edge.target === selectedId;
    if (!selectedId || structural) states[edge.id] = [];
    else if (touch) states[edge.id] = 'active';
    else states[edge.id] = 'inactive';
  }
  try {
    await graph.setElementState(states, true);
  } catch {
    return;
  }
}

async function exportImage(graph: Graph | null, viewId: string, setStatus: (value: string) => void) {
  if (!graph) return;
  setStatus('正在导出高清图片');
  try {
    const url = await graph.toDataURL({ mode: 'overall', type: 'image/png', encoderOptions: 1 });
    const tint = getComputedStyle(document.documentElement).getPropertyValue('--map-canvas').trim() || '#101018';
    const image = new Image();
    image.src = url;
    await image.decode();
    const board = document.createElement('canvas');
    board.width = image.width;
    board.height = image.height;
    const context = board.getContext('2d');
    if (!context) throw new Error('canvas');
    context.fillStyle = tint;
    context.fillRect(0, 0, board.width, board.height);
    context.drawImage(image, 0, 0);
    const anchor = document.createElement('a');
    anchor.href = board.toDataURL('image/png');
    anchor.download = `agent2map-${viewId}.png`;
    anchor.click();
    setStatus('图片已导出');
  } catch {
    setStatus('导出失败');
  }
}
