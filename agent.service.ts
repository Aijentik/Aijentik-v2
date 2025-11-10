import { Injectable } from '@nestjs/common';
import { Orchestrator } from '@aijentik/agent/src/orchestrator';
import { ToolRouter } from '@aijentik/agent/src/router';
import { OpenAICompat } from '@aijentik/agent/src/llm-openai';
import { PrismaMemoryStore } from './memory.prisma';
import { prisma } from '../../prisma';
import { sendSlackMessage } from '@aijentik/integrations/src/slack/send';
import { salesforceClient } from '@aijentik/integrations/src/salesforce/salesforce';

@Injectable()
export class AgentService {
  private orchestrator: Orchestrator;
  private router: ToolRouter;

  constructor() {
    const memory = new PrismaMemoryStore();
    this.router = new ToolRouter();

    // Tool: now_time
    this.router.register('now_time', async () => ({ now: new Date().toISOString() }));

    // Tool: slack_send
    this.router.register('slack_send', async (input) => {
      const token = process.env.SLACK_BOT_TOKEN!;
      if (!token) throw new Error('SLACK_BOT_TOKEN missing');
      const { channel, text } = input;
      return sendSlackMessage(token, channel, text);
    });

    // Tool: sf_query (uses stored credential by provider === 'salesforce')
    this.router.register('sf_query', async (input) => {
      const { tenantId, soql } = input;
      const cred = await prisma.credential.findFirst({
        where: { tenantId, provider: 'salesforce' },
        orderBy: { createdAt: 'desc' }
      });
      if (!cred) throw new Error('No Salesforce creds found');
      const client = salesforceClient({
        accessToken: cred.accessToken,
        refreshToken: cred.refreshToken || undefined,
        instanceUrl: cred.instanceUrl || undefined
      });
      return client.soql(soql);
    });

    const llm = new OpenAICompat();
    this.orchestrator = new Orchestrator(llm, memory as any, this.router);
  }

  async chat(tenantId: string, agentId: string, userContent: string) {
    const cfg = {
      id: agentId,
      tenantId,
      name: 'Default Agent',
      systemPrompt: 'You are Aijentik, a helpful and concise industry agent.',
      tools: ['now_time', 'slack_send', 'sf_query'],
      temperature: 0.2
    };
    return this.orchestrator.handleMessage(cfg, userContent);
  }
}