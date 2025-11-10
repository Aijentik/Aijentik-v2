import { App } from '@slack/bolt';
import fetch from 'node-fetch';

const app = new App({
  token: process.env.SLACK_BOT_TOKEN,
  signingSecret: process.env.SLACK_SIGNING_SECRET
});

app.message(async ({ message, say }) => {
  if (!message.text) return;
  const resp = await fetch(process.env.API_URL + '/v1/agent/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tenantId: 'demo-tenant', agentId: 'demo-agent', message: message.text })
  });
  const data = await resp.json();
  const content = data?.messages?.[0]?.content || 'No response';
  await say(content);
});

(async () => {
  await app.start(process.env.PORT || 3001);
  console.log('⚡️ Slack app is running!');
})();