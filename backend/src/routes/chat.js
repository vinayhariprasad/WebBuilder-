import { Router } from 'express';
import { complete, streamCompletion } from '../ai.js';

export const chatRouter = Router();

const sessions = new Map();

chatRouter.post('/', async (req, res) => {
  const { message, sessionId, currentHtml } = req.body;
  if (!message?.trim()) return res.status(400).json({ error: 'Message required' });

  if (!sessions.has(sessionId)) sessions.set(sessionId, []);
  const history = sessions.get(sessionId);

  // Summarize HTML context (avoid token overflow)
  const htmlSummary = currentHtml
    ? `Current site has ${currentHtml.length} chars. Sections: ${
        (currentHtml.match(/<section[^>]*id="([^"]+)"/g) || []).join(', ')
      }. Title: ${currentHtml.match(/<title>(.*?)<\/title>/)?.[1] || 'Unknown'}`
    : 'No site built yet.';

  const messages = [
    {
      role: 'system',
      content: `You are WebSage Pro AI assistant. You help users refine their AI-generated websites.
Current site context: ${htmlSummary}

When the user requests a change, respond with:
1. A friendly explanation (1-2 sentences)
2. An ACTION block in this format if a change is needed:
<action>{"type":"refine","instruction":"exact instruction for the AI to modify the site"}</action>

Keep responses under 100 words. Be specific and helpful.`
    },
    ...history.slice(-8),
    { role: 'user', content: message }
  ];

  try {
    const reply = await complete(messages, 400);
    history.push({ role: 'user', content: message });
    history.push({ role: 'assistant', content: reply });

    // Parse action
    let action = null;
    const actionMatch = reply.match(/<action>(.*?)<\/action>/s);
    if (actionMatch) {
      try { action = JSON.parse(actionMatch[1]); } catch {}
    }

    res.json({
      reply: reply.replace(/<action>.*?<\/action>/s, '').trim(),
      action
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Refine - apply a specific instruction to existing HTML
chatRouter.post('/refine', async (req, res) => {
  const { instruction, currentHtml } = req.body;

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.flushHeaders();

  const send = (type, data) => res.write(`data: ${JSON.stringify({ type, ...data })}\n\n`);

  try {
    send('progress', { message: '✏️ Applying your changes...', pct: 20 });

    // Extract relevant section
    const sectionMatch = instruction.toLowerCase();
    let targetSection = 'the entire page';
    if (sectionMatch.includes('hero')) targetSection = 'the hero section';
    else if (sectionMatch.includes('nav')) targetSection = 'the navigation';
    else if (sectionMatch.includes('footer')) targetSection = 'the footer';
    else if (sectionMatch.includes('color')) targetSection = 'the color scheme';
    else if (sectionMatch.includes('font')) targetSection = 'the typography';

    send('progress', { message: `🔧 Patching ${targetSection}...`, pct: 40 });

    let patched = '';
    await streamCompletion([
      {
        role: 'system',
        content: `You are an expert HTML editor. Apply the requested change to the website HTML.
Return ONLY the complete updated HTML. No explanations, no backticks.
Keep all existing sections and content unless specifically asked to change them.`
      },
      {
        role: 'user',
        content: `Instruction: ${instruction}\n\nCurrent HTML:\n${currentHtml.slice(0, 12000)}`
      }
    ], (chunk) => {
      patched += chunk;
      send('chunk', { html_chunk: chunk });
    });

    send('progress', { message: '✅ Changes applied!', pct: 100 });
    send('final', { html: patched });
  } catch (err) {
    send('error', { message: err.message });
  }

  res.end();
});
