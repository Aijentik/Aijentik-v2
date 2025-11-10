import { LLMProvider, LLMRequest, ToolCall } from '@aijentik/shared';

export class OpenAICompat implements LLMProvider {
  constructor(private baseUrl = process.env.LLM_BASE_URL!, private apiKey = process.env.LLM_API_KEY!) {}

  async chat(req: LLMRequest): Promise<{ content: string; toolCalls?: ToolCall[] }> {
    const res = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`
      },
      body: JSON.stringify({
        model: req.model,
        messages: req.messages,
        temperature: req.temperature ?? 0.2,
        tools: req.tools?.length ? req.tools : undefined
      })
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`LLM error: ${res.status} ${text}`);
    }
    const data = await res.json();
    const choice = data.choices?.[0];
    const content = choice?.message?.content ?? '';
    const toolCalls = choice?.message?.tool_calls?.map((t: any) => ({
      name: t.function?.name,
      input: (() => { try { return JSON.parse(t.function?.arguments || '{}') } catch { return {} } })()
    }));
    return { content, toolCalls };
  }
}