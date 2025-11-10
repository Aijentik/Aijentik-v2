import { ToolCall } from '@aijentik/shared';

export type ToolHandler = (input: Record<string, any>) => Promise<any>;

export class ToolRouter {
  private tools = new Map<string, ToolHandler>();

  register(name: string, handler: ToolHandler) {
    this.tools.set(name, handler);
  }

  async dispatch(calls: ToolCall[]) {
    const results: any[] = [];
    for (const call of calls) {
      const fn = this.tools.get(call.name);
      if (!fn) throw new Error(`Unknown tool: ${call.name}`);
      results.push(await fn(call.input));
    }
    return results;
  }
}