import Groq from 'groq-sdk';

let groqClient = null;

export function getGroq() {
  if (!groqClient) {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) throw new Error('GROQ_API_KEY not set in .env file');
    groqClient = new Groq({ apiKey });
  }
  return groqClient;
}

export const MODEL = 'llama-3.3-70b-versatile';

export async function streamCompletion(messages, onChunk) {
  const groq = getGroq();
  const stream = await groq.chat.completions.create({
    model: MODEL,
    messages,
    stream: true,
    temperature: 0.7,
    max_tokens: 8000,
  });

  let full = '';
  for await (const chunk of stream) {
    const delta = chunk.choices[0]?.delta?.content || '';
    if (delta) {
      full += delta;
      onChunk(delta);
    }
  }
  return full;
}

export async function complete(messages, maxTokens = 2000) {
  const groq = getGroq();
  const res = await groq.chat.completions.create({
    model: MODEL,
    messages,
    temperature: 0.4,
    max_tokens: maxTokens,
  });
  return res.choices[0].message.content;
}
