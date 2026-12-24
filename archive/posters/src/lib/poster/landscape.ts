import { nodes } from '../knowledge';

export interface PosterPoint {
  x: number;
  y: number;
}

export interface PosterHub extends PosterPoint {
  id: string;
  name: string;
}

export interface PosterLeaf extends PosterPoint {
  id: string;
  name: string;
  blurb: string;
  hubId: string;
  anchor: 'start' | 'end';
}

export interface LandscapePoster {
  width: number;
  height: number;
  center: PosterPoint;
  hubs: PosterHub[];
  leaves: PosterLeaf[];
}

export const BLURB: Record<string, string> = {
  llm: '理解任务，并起草行动',
  token: '模型读写文本的计量',
  prompt: '任务说明、约束和示例',
  'context-window': '一次请求能看见的上限',
  embedding: '语义相近，距离也更近',
  'agent-loop': '感知、行动、观察，再重复',
  planning: '拆成步骤，并按新信息改道',
  reflection: '判断刚才的行动是否有效',
  execution: '把决定变成对外部的调用',
  'multi-agent': '任务分给不同职责的角色',
  'classical-agent': '感知环境，再选择动作',
  workflow: '步骤和分支事先已经定好',
  harness: '循环、权限和停止条件',
  'tool-calling': '选工具、填参数、交回结果',
  memory: '窗口之外，信息仍能留下',
  rag: '先检索资料，再据此生成',
  mcp: '接入工具、资源和提示词',
  skill: '按需加载的一份能力说明',
  a2a: '不同 Agent 之间委托任务',
  langchain: '提示、模型和工具收成链',
  langgraph: '用图和共享状态来编写',
  dify: '可视化编排，面向应用交付',
  crewai: '用角色和任务组织协作',
  llamaindex: '把企业资料整理成上下文',
  autogen: '多个 Agent 通过对话协作',
  'semantic-kernel': '把规划接进现有应用代码',
  'low-code-platform': '用界面配置模型与流程',
  agentscope: '消息传递，过程可以观察',
  'openai-agents-sdk': '循环、工具和交接收成库',
  evaluation: '用可重复任务判断是否完成',
  observability: '看见调用、延迟和 Token',
  deployment: '在可控的环境里持续工作',
  security: '不受信任的内容，遇上权限',
  performance: '延迟、次数和稳定性',
  'agentic-rl': '用任务结果继续训练模型',
  'enterprise-agent': '在身份和权限边界内工作',
  'workflow-automation': '模型和规则驱动重复流程',
  'vertical-apps': '写代码、研究，或处理客服',
};

const HUBS: PosterHub[] = [
  { id: 'fundamentals', name: '基础原理', x: 540, y: 470 },
  { id: 'architecture', name: 'Agent 架构', x: 790, y: 620 },
  { id: 'mechanisms', name: '核心机制', x: 860, y: 900 },
  { id: 'frameworks', name: '开发框架', x: 700, y: 1240 },
  { id: 'applications', name: '应用场景', x: 300, y: 1260 },
  { id: 'engineering', name: '工程实践', x: 210, y: 860 },
];

const LEAVES: Array<Omit<PosterLeaf, 'name' | 'blurb'>> = [
  { id: 'llm', hubId: 'fundamentals', x: 168, y: 332, anchor: 'start' },
  { id: 'token', hubId: 'fundamentals', x: 352, y: 308, anchor: 'start' },
  { id: 'prompt', hubId: 'fundamentals', x: 508, y: 286, anchor: 'start' },
  { id: 'context-window', hubId: 'fundamentals', x: 700, y: 308, anchor: 'start' },
  { id: 'embedding', hubId: 'fundamentals', x: 900, y: 340, anchor: 'end' },

  { id: 'classical-agent', hubId: 'architecture', x: 910, y: 418, anchor: 'start' },
  { id: 'agent-loop', hubId: 'architecture', x: 940, y: 492, anchor: 'start' },
  { id: 'planning', hubId: 'architecture', x: 956, y: 562, anchor: 'start' },
  { id: 'reflection', hubId: 'architecture', x: 956, y: 632, anchor: 'start' },
  { id: 'execution', hubId: 'architecture', x: 800, y: 676, anchor: 'start' },
  { id: 'multi-agent', hubId: 'architecture', x: 730, y: 812, anchor: 'start' },
  { id: 'workflow', hubId: 'architecture', x: 455, y: 392, anchor: 'end' },
  { id: 'harness', hubId: 'architecture', x: 500, y: 575, anchor: 'end' },

  { id: 'tool-calling', hubId: 'mechanisms', x: 1036, y: 712, anchor: 'end' },
  { id: 'memory', hubId: 'mechanisms', x: 1048, y: 812, anchor: 'end' },
  { id: 'rag', hubId: 'mechanisms', x: 1048, y: 900, anchor: 'end' },
  { id: 'mcp', hubId: 'mechanisms', x: 1036, y: 988, anchor: 'end' },
  { id: 'skill', hubId: 'mechanisms', x: 960, y: 1032, anchor: 'start' },
  { id: 'a2a', hubId: 'mechanisms', x: 860, y: 1084, anchor: 'start' },

  { id: 'langchain', hubId: 'frameworks', x: 560, y: 1310, anchor: 'end' },
  { id: 'langgraph', hubId: 'frameworks', x: 500, y: 1456, anchor: 'start' },
  { id: 'dify', hubId: 'frameworks', x: 760, y: 1456, anchor: 'start' },
  { id: 'crewai', hubId: 'frameworks', x: 860, y: 1408, anchor: 'start' },
  { id: 'llamaindex', hubId: 'frameworks', x: 1040, y: 1348, anchor: 'end' },
  { id: 'autogen', hubId: 'frameworks', x: 1048, y: 1268, anchor: 'end' },
  { id: 'semantic-kernel', hubId: 'frameworks', x: 1040, y: 1188, anchor: 'end' },
  { id: 'low-code-platform', hubId: 'frameworks', x: 860, y: 1148, anchor: 'start' },
  { id: 'agentscope', hubId: 'frameworks', x: 700, y: 1128, anchor: 'start' },
  { id: 'openai-agents-sdk', hubId: 'frameworks', x: 520, y: 1168, anchor: 'end' },

  { id: 'enterprise-agent', hubId: 'applications', x: 64, y: 1360, anchor: 'start' },
  { id: 'workflow-automation', hubId: 'applications', x: 168, y: 1452, anchor: 'start' },
  { id: 'vertical-apps', hubId: 'applications', x: 250, y: 1310, anchor: 'start' },

  { id: 'evaluation', hubId: 'engineering', x: 48, y: 700, anchor: 'start' },
  { id: 'observability', hubId: 'engineering', x: 36, y: 772, anchor: 'start' },
  { id: 'deployment', hubId: 'engineering', x: 36, y: 844, anchor: 'start' },
  { id: 'security', hubId: 'engineering', x: 36, y: 916, anchor: 'start' },
  { id: 'performance', hubId: 'engineering', x: 48, y: 988, anchor: 'start' },
  { id: 'agentic-rl', hubId: 'engineering', x: 120, y: 1060, anchor: 'start' },
];

export function buildLandscapePoster(): LandscapePoster {
  const byId = new Map(nodes.map((node) => [node.id, node]));
  return {
    width: 1080,
    height: 1560,
    center: { x: 540, y: 900 },
    hubs: HUBS.map((hub) => ({ ...hub, name: byId.get(hub.id)?.name ?? hub.name })),
    leaves: LEAVES.map((leaf) => ({
      ...leaf,
      name: byId.get(leaf.id)?.name ?? leaf.id,
      blurb: BLURB[leaf.id] ?? '',
    })),
  };
}
