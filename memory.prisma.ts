import { prisma } from '../../prisma';
import { AgentMessage } from '@aijentik/shared';

export class PrismaMemoryStore {
  async add(message: AgentMessage): Promise<void> {
    await prisma.message.create({
      data: {
        id: message.id,
        tenantId: message.tenantId,
        agentId: message.agentId,
        role: message.role,
        content: message.content,
        createdAt: new Date(message.createdAt)
      }
    });
  }

  async getRecent(tenantId: string, agentId: string, limit: number) {
    const rows = await prisma.message.findMany({
      where: { tenantId, agentId },
      orderBy: { createdAt: 'asc' },
      take: Math.max(limit, 1)
    });
    return rows.map(r => ({
      id: r.id,
      tenantId: r.tenantId,
      agentId: r.agentId,
      role: r.role as any,
      content: r.content,
      createdAt: r.createdAt.toISOString()
    }));
  }
}