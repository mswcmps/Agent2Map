import DocView from './DocView';
import {
  articlesForNode,
  getCategory,
  getChildren,
  getNode,
  getNodeTypeLabel,
  relationPhrase,
  semanticRelationsOf,
} from '../../lib/knowledge';
import type { ArticleRef, KnowledgeNode, ViewType } from '../../lib/types';

interface Props {
  node: KnowledgeNode;
  articles: ArticleRef[];
  viewType: ViewType;
  canCollapse: boolean;
  expanded: boolean;
  onLocate: (id: string) => void;
  onToggle: (id: string) => void;
  onClose: () => void;
}

const viewHref: Record<ViewType, (id: string) => string> = {
  landscape: (id) => `/landscape?focus=${id}`,
  architecture: (id) => `/architecture?focus=${id}`,
  evolution: (id) => `/evolution?focus=${id}`,
};

export function DetailCard({ node, articles, viewType, canCollapse, expanded, onLocate, onToggle, onClose }: Props) {
  const category = getCategory(node.category);
  const parent = node.parentId ? getNode(node.parentId) : undefined;
  const children = getChildren(node.id);
  const relations = semanticRelationsOf(node.id);
  const linkedArticles = articlesForNode(node, articles);
  const otherViews = (['landscape', 'architecture', 'evolution'] as ViewType[]).filter((view) => {
    if (view === viewType) return false;
    if (view === 'evolution' && !node.time) return false;
    return true;
  });

  return (
    <aside className="detail-card" aria-label="节点详情">
      <div className="detail-card__bar">
        <p className="eyebrow">
          <span className="swatch" style={{ background: category?.accent }} />
          {category?.name} · {getNodeTypeLabel(node.type)}
          {node.time ? ` · ${node.time.label}` : ''}
        </p>
        <button type="button" className="text-button" onClick={onClose}>
          关闭
        </button>
      </div>
      <h2>{node.name}</h2>
      <p className="detail-card__copy">{node.description}</p>
      <DocView body={node.body} />
      <div className="detail-card__meta">
        {node.tags.length > 0 && (
          <ul className="tags">
            {node.tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
        )}
        {canCollapse && children.length > 0 && (
          <button type="button" className="chip chip--action" onClick={() => onToggle(node.id)}>
            {expanded ? '收起下级' : `展开下级 · ${children.length}`}
          </button>
        )}
        {parent && (
          <section>
            <h3>上级</h3>
            <div className="chip-row">
              <button type="button" className="chip" onClick={() => onLocate(parent.id)}>
                {parent.name}
              </button>
            </div>
          </section>
        )}
        {children.length > 0 && (
          <section>
            <h3>下级</h3>
            <div className="chip-row">
              {children.map((child) => (
                <button key={child.id} type="button" className="chip" onClick={() => onLocate(child.id)}>
                  {child.name}
                </button>
              ))}
            </div>
          </section>
        )}
        {relations.length > 0 && (
          <section>
            <h3>关联</h3>
            <ul className="relation-list">
              {relations.map(({ edge, other, direction }) => (
                <li key={edge.id}>
                  <button type="button" className="chip" onClick={() => onLocate(other.id)}>
                    <span className="relation-label">{relationPhrase(edge.relationType, direction)}</span>
                    <span>{other.name}</span>
                  </button>
                  {edge.description && <p>{edge.description}</p>}
                </li>
              ))}
            </ul>
          </section>
        )}
        {linkedArticles.length > 0 && (
          <section>
            <h3>文章</h3>
            <ul className="plain-list">
              {linkedArticles.map((article) => (
                <li key={article.slug}>
                  <a className="chip" href={`/articles/${article.slug}`}>
                    {article.title}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
        {node.resources.length > 0 && (
          <section>
            <h3>资料</h3>
            <ul className="plain-list">
              {node.resources.map((resource) => (
                <li key={resource.url}>
                  <a className="chip" href={resource.url} target="_blank" rel="noreferrer">
                    {resource.title}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
        <section>
          <h3>其他视图</h3>
          <div className="chip-row">
            <a className="chip" href={`/nodes/${node.id}`}>
              节点页
            </a>
            {otherViews.map((view) => (
              <a key={view} className="chip" href={viewHref[view](node.id)}>
                {view === 'landscape' ? '全景' : view === 'architecture' ? '分层' : '演化'}
              </a>
            ))}
          </div>
        </section>
      </div>
    </aside>
  );
}
