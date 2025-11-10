'use client';

import { useState } from 'react';

export default function ChatPage() {
  const [messages, setMessages] = useState<{role:'user'|'assistant'; content:string}[]>([]);
  const [input, setInput] = useState('');

  async function send() {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tenantId: 'demo-tenant',
        agentId: 'demo-agent',
        message: input
      })
    });
    const data = await res.json();
    const content = data?.messages?.[0]?.content || 'No response';
    setMessages(prev => [...prev, { role:'user', content: input }, { role:'assistant', content }]);
    setInput('');
  }

  return (
    <main style={{ maxWidth: 720, margin: '40px auto', padding: 16 }}>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 16 }}>Chat with Aijentik</h1>
      <div style={{ border: '1px solid #eee', borderRadius: 12, padding: 16, minHeight: 320 }}>
        {messages.map((m, i) => (
          <div key={i} style={{ margin: '8px 0' }}>
            <strong>{m.role}:</strong> {m.content}
          </div>
        ))}
      </div>
      <div style={{ display:'flex', gap: 8, marginTop: 12 }}>
        <input value={input} onChange={e => setInput(e.target.value)} placeholder="Ask something..." style={{ flex: 1, padding: 10, borderRadius: 8, border: '1px solid #ddd' }} />
        <button onClick={send} style={{ padding: '10px 14px', borderRadius: 10, border: '1px solid #333' }}>Send</button>
      </div>
    </main>
  );
}