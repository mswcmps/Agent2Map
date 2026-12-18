import { Circle, Group, Line, Path } from '@antv/g';
import type { Graph } from '@antv/g6';
import type { SceneDecor } from './scene';

const MARK = 'map-decor';

export function drawMapDecor(graph: Graph, decor: SceneDecor | undefined): void {
  const root = graph.getCanvas().getRoot();
  for (const child of [...root.childNodes]) {
    if ('name' in child && child.name === MARK) child.remove();
  }
  if (!decor) return;
  const dark = document.documentElement.classList.contains('dark');
  const group = new Group({ name: MARK, style: { zIndex: -20, pointerEvents: 'none' } });
  for (const sector of decor.sectors ?? []) {
    const d = sectorPath(118, sector.outer + 72, sector.start, sector.end);
    if (!d) continue;
    group.appendChild(
      new Path({
        style: {
          d,
          fill: hexAlpha(sector.color, dark ? 0.08 : 0.16),
          stroke: 'transparent',
          pointerEvents: 'none',
          zIndex: -20,
        },
      }),
    );
  }
  const ring = dark ? 'rgba(255,255,255,0.1)' : 'rgba(22,24,38,0.1)';
  for (const radius of decor.rings ?? []) {
    group.appendChild(
      new Circle({
        style: {
          cx: 0,
          cy: 0,
          r: radius,
          fill: 'transparent',
          stroke: ring,
          lineWidth: 1,
          pointerEvents: 'none',
          zIndex: -19,
        },
      }),
    );
  }
  const stem = dark ? 'rgba(236,236,241,0.38)' : 'rgba(22,24,38,0.28)';
  for (const point of decor.stems ?? []) {
    const above = point.y < 0;
    group.appendChild(
      new Line({
        style: {
          x1: point.x,
          y1: above ? point.y + 20 : point.y - 20,
          x2: point.x,
          y2: above ? -11 : 11,
          stroke: stem,
          lineWidth: 1,
          pointerEvents: 'none',
          zIndex: -19,
        },
      }),
    );
  }
  const first = root.childNodes[0];
  if (first) root.insertBefore(group, first);
  else root.appendChild(group);
}

function sectorPath(inner: number, outer: number, start: number, end: number): string {
  const gap = 0.02;
  const a0 = start + gap;
  const a1 = end - gap;
  if (a1 - a0 < 0.05 || outer <= inner) return '';
  const at = (radius: number, angle: number) =>
    `${(Math.cos(angle) * radius).toFixed(2)} ${(Math.sin(angle) * radius).toFixed(2)}`;
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M ${at(outer, a0)} A ${outer} ${outer} 0 ${large} 1 ${at(outer, a1)} L ${at(inner, a1)} A ${inner} ${inner} 0 ${large} 0 ${at(inner, a0)} Z`;
}

function hexAlpha(hex: string, alpha: number): string {
  const value = hex.replace('#', '');
  if (value.length !== 6) return hex;
  const red = Number.parseInt(value.slice(0, 2), 16);
  const green = Number.parseInt(value.slice(2, 4), 16);
  const blue = Number.parseInt(value.slice(4, 6), 16);
  return `rgba(${red},${green},${blue},${alpha})`;
}
