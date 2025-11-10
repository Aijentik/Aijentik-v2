import { AgentMessage } from '@aijentik/shared';

export interface MemoryStore {
  add(message: AgentMessage): Promise<void>;
  getRecent(tenantId: string, agentId: string, limit: number): Promise<AgentMessage[]>;
}

export class InMemoryStore implements MemoryStore {
  private data: AgentMessage[] = [];
  async add(message: AgentMessage): Promise<void> {
    this.data.push(message);
  }
  async getRecent(tenantId: string, agentId: string, limit: number): Promise<AgentMessage[]> {
    const filtered = this.data.filter(m => m.tenantId === tenantId && m.agentId === agentId);
    return filtered.slice(-limit);
  }
}