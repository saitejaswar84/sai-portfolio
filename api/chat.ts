// Vercel serverless function: POST /api/chat
// Streams a Groq (Llama 3.3 70B) response grounded in Sai's resume.
// Requires the GROQ_API_KEY environment variable (set in Vercel project settings).
// If it is missing, responds 503 so the browser falls back to the scripted assistant.
import { streamChat, type ChatMessage } from './_chat-core.js';

export default async function handler(req: any, res: any): Promise<void> {
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.setHeader('Allow', 'POST');
    res.end('Method Not Allowed');
    return;
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    res.statusCode = 503;
    res.end('GROQ_API_KEY not configured');
    return;
  }

  let body: { messages?: ChatMessage[] };
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
  } catch {
    res.statusCode = 400;
    res.end('Invalid JSON body.');
    return;
  }

  const messages = Array.isArray(body.messages) ? body.messages : [];
  await streamChat({ messages, apiKey, model: process.env.CHAT_MODEL, res });
}
