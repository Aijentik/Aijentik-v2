export type TenantId = string;
export type UserId = string;

export interface AgentMessage {
  id: string;
  tenantId: TenantId;
  agentId: string;
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string;
  createdAt: string;
  meta?: Record<string, any>;
}

export interface ToolCall {
  name: string;
  input: Record<string, any>;
}

export interface AgentResponse {
  messages: AgentMessage[];
  toolCalls?: ToolCall[];
  final?: boolean;
}

export interface LLMRequest {
  model: string;
  messages: { role: 'system'|'user'|'assistant'|'tool'; content: string }[];
  temperature?: number;
  tools?: any[];
}

export interface LLMProvider {
  chat(req: LLMRequest): Promise<{ content: string; toolCalls?: ToolCall[] }>;
}