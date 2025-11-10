import { WebClient } from '@slack/web-api';

export async function sendSlackMessage(token: string, channel: string, text: string) {
  const client = new WebClient(token);
  return client.chat.postMessage({ channel, text });
}