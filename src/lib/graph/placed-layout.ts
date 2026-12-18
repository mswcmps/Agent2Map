import { BaseLayout, ExtensionCategory, register } from '@antv/g6';
import type { GraphData } from '@antv/g6';

class PlacedLayout extends BaseLayout {
  id = 'placed';

  async execute(model: GraphData): Promise<GraphData> {
    return {
      nodes: (model.nodes ?? []).map((node) => {
        const data = node.data ?? {};
        const x = numberOr(node.style?.x, data.x);
        const y = numberOr(node.style?.y, data.y);
        return { id: node.id, style: { x, y } };
      }),
    };
  }
}

let registered = false;

export function ensurePlacedLayout(): void {
  if (registered) return;
  register(ExtensionCategory.LAYOUT, 'placed', PlacedLayout);
  registered = true;
}

function numberOr(primary: unknown, fallback: unknown): number {
  if (typeof primary === 'number') return primary;
  if (typeof fallback === 'number') return fallback;
  return 0;
}
