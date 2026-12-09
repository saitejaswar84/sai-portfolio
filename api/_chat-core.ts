// Runtime-agnostic chat handler shared by the Vercel serverless function
// (api/chat.ts) and the local Vite dev middleware (vite.config.ts).
//
// Calls Groq's OpenAI-compatible endpoint (fast, free tier) and streams the
// reply. The system prompt that grounds the assistant lives in
// ./_resume-context.ts. If GROQ_API_KEY is missing the caller returns 503 so
// the browser falls back to the built-in scripted assistant.
import { SYSTEM_PROMPT } from './_resume-context.js';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface ResLike {
  statusCode: number;
  setHeader(name: string, value: string): void;
  write(chunk: string): void;
  end(data?: string): void;
}

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const DEFAULT_MODEL = 'llama-3.1-8b-instant';
const MAX_HISTORY = 12;
const MAX_CHARS = 4000;

function sanitize(messages: ChatMessage[]): ChatMessage[] {
  return messages
    .filter(
      (m) =>
        m &&
        (m.role === 'user' || m.role === 'assistant') &&
        typeof m.content === 'string' &&
        m.content.trim().length > 0
    )
    .slice(-MAX_HISTORY)
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }));
}

export async function streamChat(opts: {
  messages: ChatMessage[];
  apiKey: string;
  model?: string;
  res: ResLike;
}): Promise<void> {
  const { apiKey, res } = opts;
  const model = opts.model || DEFAULT_MODEL;
  const messages = sanitize(opts.messages);

  if (messages.length === 0 || messages[messages.length - 1].role !== 'user') {
    res.statusCode = 400;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('A user message is required.');
    return;
  }

  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('X-Accel-Buffering', 'no');

  try {
    const response = await fetch(GROQ_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
        max_tokens: 1024,
        temperature: 0.5,
        top_p: 0.95,
        stream: true,
      }),
    });

    if (!response.ok || !response.body) {
      const errText = (await response.text().catch(() => '')) || '';
      console.error(`[chat] groq ${response.status} ${model}: ${errText.slice(0, 400)}`);
      // TEMP diagnostic: on a model error, list the models this key can use.
      let avail = '';
      if (response.status === 404) {
        try {
          const mr = await fetch('https://api.groq.com/openai/v1/models', {
            headers: { Authorization: `Bearer ${apiKey}` },
          });
          const mj: any = await mr.json();
          avail =
            ' || AVAILABLE(' +
            mr.status +
            '): ' +
            (Array.isArray(mj?.data)
              ? mj.data.map((m: any) => m.id).join(', ')
              : JSON.stringify(mj).slice(0, 300));
        } catch {
          avail = ' || models fetch threw';
        }
      }
      res.statusCode = 200;
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.write(`DEBUG Groq ${response.status} model=${model}: ${errText.slice(0, 180)}${avail}`);
      res.end();
      return;
    }

    // Parse the OpenAI-compatible SSE stream.
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let finished = false;

    while (!finished) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith('data:')) continue;
        const data = trimmed.slice(5).trim();
        if (data === '[DONE]') {
          finished = true;
          break;
        }
        try {
          const json = JSON.parse(data);
          const delta = json?.choices?.[0]?.delta?.content;
          // Safety net: strip any em dash the model still emits.
          if (typeof delta === 'string' && delta) res.write(delta.replace(/\s*—\s*/g, ', '));
        } catch {
          // ignore keep-alive / non-JSON lines
        }
      }
    }
    res.end();
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error(`[chat] stream failed (${model}): ${message}`);
    // TEMP diagnostic: surface the exception (200 so the browser shows it).
    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.write(`DEBUG exception model=${model}: ${message}`);
    res.end();
  }
}
