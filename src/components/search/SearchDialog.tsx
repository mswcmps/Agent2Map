import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { getCategory, searchNodes, viewsFor } from '../../lib/knowledge';
import type { ViewType } from '../../lib/types';

const viewLabel: Record<ViewType, string> = {
  landscape: '全景',
  architecture: '分层',
  evolution: '演化',
};

const viewPath: Record<ViewType, string> = {
  landscape: '/landscape',
  architecture: '/architecture',
  evolution: '/evolution',
};

export function SearchDialog() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const results = useMemo(() => searchNodes(query), [query]);

  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => inputRef.current?.focus());
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  function close() {
    setOpen(false);
    setQuery('');
  }

  return (
    <>
      <button type="button" className="search-trigger" onClick={() => setOpen(true)}>
        搜索知识
      </button>
      {open && (
        <div className="search-layer" role="presentation" onClick={close}>
          <div
            className="search-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="search-dialog__head">
              <h2 id={titleId}>搜索知识节点</h2>
              <button type="button" className="text-button" onClick={close}>
                关闭
              </button>
            </div>
            <input
              ref={inputRef}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'ArrowDown') {
                  event.preventDefault();
                  setActive((index) => Math.min(index + 1, Math.max(results.length - 1, 0)));
                }
                if (event.key === 'ArrowUp') {
                  event.preventDefault();
                  setActive((index) => Math.max(index - 1, 0));
                }
                if (event.key === 'Enter' && results[active]) {
                  window.location.href = `/architecture?focus=${results[active].id}`;
                }
              }}
              placeholder="节点、标签或一句话里的词"
              aria-label="搜索知识节点"
            />
            <ul className="search-results">
              {query.trim() && results.length === 0 && <li className="search-empty">没有匹配的节点</li>}
              {results.map((node, index) => {
                const category = getCategory(node.category);
                return (
                  <li key={node.id} className={index === active ? 'is-active' : undefined}>
                    <p>
                      <strong>{node.name}</strong>
                      <span>
                        {category?.name}
                        {node.time ? ` · ${node.time.label}` : ''}
                      </span>
                    </p>
                    <p>{node.description}</p>
                    <div className="chip-row">
                      {viewsFor(node).map((view) => (
                        <a key={view} href={`${viewPath[view]}?focus=${node.id}`}>
                          {viewLabel[view]}
                        </a>
                      ))}
                      <a href={`/nodes/${node.id}`}>节点页</a>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
