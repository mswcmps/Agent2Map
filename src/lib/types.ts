export type NodeType = 'domain' | 'concept' | 'technology' | 'framework' | 'practice' | 'scenario';

export type RelationType =
  | 'belongs-to'
  | 'related'
  | 'depends-on'
  | 'evolves-to'
  | 'influences'
  | 'replaces'
  | 'fuses';

export type ViewType = 'landscape' | 'architecture' | 'evolution';

export interface ExternalLink {
  title: string;
  url: string;
}

export interface KnowledgeTime {
  year: number;
  month?: number;
  label: string;
}

export interface KnowledgeNode {
  id: string;
  name: string;
  type: NodeType;
  category: string;
  description: string;
  /** 点开节点后的文档，Markdown。短描述只用于检索和导语。 */
  body: string;
  tags: string[];
  parentId: string | null;
  articles: string[];
  relatedLinks: ExternalLink[];
  resources: ExternalLink[];
  createdAt: string;
  updatedAt: string;
  time?: KnowledgeTime;
}

export interface KnowledgeEdge {
  id: string;
  source: string;
  target: string;
  relationType: RelationType;
  description?: string;
  time?: { year: number; label?: string };
}

export interface Category {
  id: string;
  name: string;
  order: number;
  accent: string;
  ink: string;
  summary: string;
}

export interface RelationMeta {
  id: RelationType;
  label: string;
  line: string;
  color: string;
  dash: string;
}

export interface NodeTypeMeta {
  id: NodeType;
  label: string;
}

export interface ViewLayoutVariant {
  id: string;
  label: string;
}

export interface KnowledgeView {
  id: string;
  name: string;
  viewType: ViewType;
  kicker: string;
  description: string;
  filter: {
    rootId?: string;
    maxDepth?: number;
    relations?: RelationType[];
    requireTime?: boolean;
  };
  layout: {
    type: string;
    variants?: ViewLayoutVariant[];
  };
  style: {
    nodeShape: string;
    canvas: string;
  };
  interaction: {
    zoom: boolean;
    pan: boolean;
    dragNode: boolean;
    collapse: boolean;
    focus: boolean;
    export: boolean;
  };
}

export interface ArticleRef {
  slug: string;
  title: string;
  description: string;
  nodeId: string;
}

export interface KnowledgePayload {
  version: string;
  categories: Category[];
  nodeTypes: NodeTypeMeta[];
  relations: RelationMeta[];
  nodes: KnowledgeNode[];
  edges: KnowledgeEdge[];
  views: KnowledgeView[];
}
