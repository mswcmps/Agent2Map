import { parseDoc, type Inline } from '../../lib/doc';

export default function DocView({ body }: { body: string }) {
  if (!body.trim()) return null;
  const blocks = parseDoc(body);
  return (
    <div className="node-doc">
      {blocks.map((block, index) => {
        if (block.type === 'h2') return <h2 key={index}>{block.text}</h2>;
        if (block.type === 'h3') return <h3 key={index}>{block.text}</h3>;
        if (block.type === 'p') return <p key={index}>{renderInlines(block.inlines)}</p>;
        if (block.type === 'quote') return <blockquote key={index}>{renderInlines(block.inlines)}</blockquote>;
        if (block.type === 'ul') {
          return (
            <ul key={index}>
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex}>{renderInlines(item)}</li>
              ))}
            </ul>
          );
        }
        if (block.type === 'ol') {
          return (
            <ol key={index}>
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex}>{renderInlines(item)}</li>
              ))}
            </ol>
          );
        }
        if (block.type === 'code') {
          return (
            <pre key={index}>
              <code>{block.code}</code>
            </pre>
          );
        }
        if (block.type === 'flow') {
          return (
            <div className="node-doc__panel" key={index}>
              <div className="node-doc__flow">
                {block.nodes.map((node, nodeIndex) => (
                  <div className="node-doc__flow-step" key={nodeIndex}>
                    <div className="node-doc__flow-box">{node.label}</div>
                    {node.via && (
                      <div
                        className={
                          nodeIndex === block.nodes.length - 1
                            ? 'node-doc__flow-via node-doc__flow-via--end'
                            : 'node-doc__flow-via'
                        }
                      >
                        {node.via}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        }
        if (block.type === 'figure') {
          return (
            <div className="node-doc__figure" key={index}>
              {block.rows.map((row, rowIndex) =>
                'name' in row ? (
                  <div className="node-doc__def" key={rowIndex}>
                    <span>{row.name}</span>
                    <span className="node-doc__def-eq">=</span>
                    <span>{row.value}</span>
                  </div>
                ) : (
                  <p key={rowIndex}>{row.text}</p>
                ),
              )}
            </div>
          );
        }
        return (
          <div className="node-doc__table-wrap" key={index}>
            <table>
              <thead>
                <tr>
                  {block.headers.map((cell, cellIndex) => (
                    <th key={cellIndex}>{renderInlines(cell)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row, rowIndex) => (
                  <tr key={rowIndex}>
                    {row.map((cell, cellIndex) => (
                      <td key={cellIndex}>{renderInlines(cell)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      })}
    </div>
  );
}

function renderInlines(inlines: Inline[]) {
  return inlines.map((inline, index) => {
    if (inline.kind === 'strong') return <strong key={index}>{inline.text}</strong>;
    if (inline.kind === 'code') return <code key={index}>{inline.text}</code>;
    return <span key={index}>{inline.text}</span>;
  });
}
