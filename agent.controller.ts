import { Controller, Post, Body } from '@nestjs/common';
import { z } from 'zod';
import { AgentService } from './agent.service';

const ChatDto = z.object({
  tenantId: z.string(),
  agentId: z.string(),
  message: z.string().min(1)
});

@Controller('/v1/agent')
export class AgentController {
  constructor(private svc: AgentService) {}

  @Post('/chat')
  async chat(@Body() body: any) {
    const parsed = ChatDto.parse(body);
    const res = await this.svc.chat(parsed.tenantId, parsed.agentId, parsed.message);
    return res;
  }
}