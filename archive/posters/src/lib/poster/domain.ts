import { getNode, nodes } from '../knowledge';

export interface DomainPoint {
  id: string;
  index: string;
  name: string;
  text: string;
}

export interface DomainPoster {
  width: number;
  height: number;
  id: string;
  name: string;
  lead: string;
  page: string;
  points: DomainPoint[];
}

export function domainIds(): string[] {
  return nodes.filter((node) => node.parentId === 'agent').map((node) => node.id);
}

export function buildDomainPoster(id: string): DomainPoster | null {
  const domain = getNode(id);
  if (!domain || domain.parentId !== 'agent') return null;

  const ids = domainIds();
  const children = nodes.filter((node) => node.parentId === id);

  return {
    width: 1080,
    height: 1440,
    id: domain.id,
    name: domain.name,
    lead: domain.description,
    page: `${String(ids.indexOf(id) + 2).padStart(2, '0')} / 07`,
    points: children.map((child, index) => ({
      id: child.id,
      index: String(index + 1).padStart(2, '0'),
      name: child.name,
      text: child.description,
    })),
  };
}
