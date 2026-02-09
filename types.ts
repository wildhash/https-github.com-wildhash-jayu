export enum AgentState {
  IDLE = 'IDLE',
  PERCEIVING = 'PERCEIVING',
  THINKING = 'THINKING',
  ACTING = 'ACTING',
  VERIFYING = 'VERIFYING',
  AWAITING_CONFIRMATION = 'AWAITING_CONFIRMATION'
}

export enum RiskLevel {
  LOW = 'L1',
  MEDIUM = 'L2',
  HIGH = 'L3'
}

export interface BoundingBox {
  id: number;
  label: string;
  x: number; // Normalized 0-1000
  y: number; // Normalized 0-1000
  w: number;
  h: number;
  type: 'BUTTON' | 'INPUT' | 'TEXT' | 'ICON';
  confidence?: number;
}

export interface NextAction {
  kind: 'CLICK' | 'TYPE' | 'HOTKEY' | 'WAIT' | 'ASK_USER' | 'FINISH';
  targetId?: number;
  text?: string;
  rationale: string;
  expectedOutcome: string;
}

export interface AgentUpdate {
  state: AgentState;
  riskLevel: RiskLevel;
  som: {
    nodes: BoundingBox[];
  };
  plan: string[];
  nextAction: NextAction;
  logs: Array<{
    type: 'PLAN' | 'REASONING' | 'TOOL_CALL' | 'VERIFICATION' | 'ERROR' | 'SUCCESS';
    content: string;
  }>;
}

export interface ThoughtStep {
  id: string;
  timestamp: number;
  type: 'PLAN' | 'REASONING' | 'TOOL_CALL' | 'VERIFICATION' | 'ERROR' | 'SUCCESS';
  content: string;
  signatureHash?: string;
}

export interface AgentMetrics {
  tokensUsed: number;
  contextWindow: number;
  latencyMs: number;
  cpuUsage: number;
  memoryUsage: number;
}
