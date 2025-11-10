import { AgentMessage, AgentResponse, LLMProvider } from '@aijentik/shared';
import { MemoryStore } from './memory';
import { ToolRouter } from './router';

export interface AgentConfig {
  id: string;
  tenantId: string;
  name: string;
  systemPrompt: string;
  tools: string[];
  temperature?: number;
}

export class Orchestrator {
  constructor(
    private llm: LLMProvider,
    private memory: MemoryStore,
    private router: ToolRouter,
  ) {}

  async handleMessage(cfg: AgentConfig, userContent: string): Promise<AgentResponse> {
    const history = await this.memory.getRecent(cfg.tenantId, cfg.id, 20);

    const messages = [
      { role: 'system' as const, content: cfg.systemPrompt },
      ...history.filter(m => m.role !== 'tool').map(m => ({ role: m.role as any, content: m.content })),
      { role: 'user' as const, content: userContent },
    ];

    const { content, toolCalls } = await this.llm.chat({
      model: process.env.LLM_MODEL || 'gpt-4o-mini',
      messages,
      temperature: cfg.temperature ?? 0.2,
      tools: cfg.tools.map(n => ({ name: n }))
    });

    const response: AgentResponse = {
      messages: [],
      toolCalls,
      final: !toolCalls || toolCalls.length === 0,
    };

    if (toolCalls && toolCalls.length) {
      const toolResults = await this.router.dispatch(toolCalls);
      const toolMsg: AgentMessage = {
        id: crypto.randomUUID(),
        tenantId: cfg.tenantId,
        agentId: cfg.id,
        role: 'tool',
        content: JSON.stringify(toolResults),
        createdAt: new Date().toISOString(),
      };
      await this.memory.add(toolMsg);

      const followUp = await this.llm.chat({
        model: process.env.LLM_MODEL || 'gpt-4o-mini',
        messages: [
          ...messages,
          { role: 'assistant', content },
          { role: 'tool', content: toolMsg.content }
        ],
        temperature: cfg.temperature ?? 0.2,
      });

      response.messages.push({
        id: crypto.randomUUID(),
        tenantId: cfg.tenantId,
        agentId: cfg.id,
        role: 'assistant',
        content: followUp.content,
        createdAt: new Date().toISOString(),
      });
      response.final = true;
    } else {
      response.messages.push({
        id: crypto.randomUUID(),
        tenantId: cfg.tenantId,
        agentId: cfg.id,
        role: 'assistant',
        content,
        createdAt: new Date().toISOString(),
      });
    }

    return response;
  }
}