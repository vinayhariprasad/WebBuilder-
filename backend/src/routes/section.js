import { Router } from 'express';
import { streamCompletion } from '../ai.js';

export const sectionRouter = Router();

// Regenerate a single section
sectionRouter.post('/regenerate', async (req, res) => {
  const { sectionHtml, sectionType, instruction, fullHtml } = req.body;
  if (!sectionHtml) return res.status(400).json({ error: 'Section HTML required' });

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders();

  const send = (type, data) => {
    try { res.write(`data: ${JSON.stringify({ type, ...data })}\n\n`); } catch {}
  };

  try {
    send('progress', { message: `✨ Regenerating ${sectionType || 'section'}...`, pct: 20 });

    let newSection = '';
    await streamCompletion([
      {
        role: 'system',
        content: `You are an expert HTML section designer. You regenerate individual website sections.
RULES:
- Output ONLY the HTML for the requested section (from opening <section> to closing </section>)
- Match the visual style of the existing website exactly (same fonts, colors, CSS variables)
- Make it stunning and professional
- No markdown, no explanations, no extra tags outside the section`
      },
      {
        role: 'user',
        content: `Regenerate this website section with the following instruction: "${instruction || 'Make it more modern and visually impressive'}"

Section type: ${sectionType || 'unknown'}

Current section HTML:
${sectionHtml.slice(0, 3000)}

Overall site context (for matching style):
${fullHtml?.slice(0, 500) || ''}

Return ONLY the new <section>...</section> HTML.`
      }
    ], (chunk) => {
      newSection += chunk;
      send('chunk', { html_chunk: chunk });
    });

    send('progress', { message: '✅ Section updated!', pct: 100 });
    send('final', { sectionHtml: newSection });
  } catch (err) {
    send('error', { message: err.message });
  }

  res.end();
});

// Extract sections from HTML
sectionRouter.post('/extract', (req, res) => {
  const { html } = req.body;
  if (!html) return res.status(400).json({ error: 'HTML required' });

  const sectionRegex = /<section([^>]*)>([\s\S]*?)<\/section>/gi;
  const sections = [];
  let match;
  let index = 0;

  while ((match = sectionRegex.exec(html)) !== null) {
    const attrs = match[1];
    const idMatch = attrs.match(/id=["']([^"']+)["']/);
    const classMatch = attrs.match(/class=["']([^"']+)["']/);
    const h2Match = match[0].match(/<h2[^>]*>([^<]+)<\/h2>/i);
    const h3Match = match[0].match(/<h3[^>]*>([^<]+)<\/h3>/i);

    sections.push({
      index,
      id: idMatch ? idMatch[1] : `section-${index}`,
      label: h2Match ? h2Match[1] : h3Match ? h3Match[1] : `Section ${index + 1}`,
      html: match[0],
      startIndex: match.index,
      endIndex: match.index + match[0].length,
    });
    index++;
  }

  res.json({ sections });
});
