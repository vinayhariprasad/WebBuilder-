/**
 * AI Provider Layer (with Demo Mode safety net)
 * ─────────────────────────────────────────────
 *
 * Order of fallbacks:
 *   1. OpenRouter (free models, no daily cap) — if OPENROUTER_API_KEY is set
 *   2. Groq                                    — if GROQ_API_KEY is set
 *   3. Demo mode                               — always available
 *
 * Demo mode kicks in when:
 *   - No API keys are configured
 *   - Every provider returns an error (rate limit, network, auth)
 *   - DEMO_MODE=true is explicitly set in .env (force-enable for offline demos)
 *
 * In demo mode the system streams a pre-built premium HTML template that's tailored
 * to the user's prompt + style + color, so the UX feels identical to a real AI build.
 */

import Groq from 'groq-sdk';
import { generateDemoHTML } from './demo/templates.js';

// ── OpenRouter ──────────────────────────────────────────────────────────────

const OR_BASE = 'https://openrouter.ai/api/v1';

const FREE_MODELS = [
  'google/gemma-3-27b-it:free',
  'google/gemma-3-12b-it:free',
  'mistralai/mistral-7b-instruct:free',
  'qwen/qwen3-8b:free',
  'deepseek/deepseek-r1-0528-qwen3-8b:free',
  'meta-llama/llama-3.3-70b-instruct:free',
];

function orHeaders() {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) throw new Error('OPENROUTER_API_KEY not set in .env');
  return {
    'Authorization': `Bearer ${key}`,
    'Content-Type': 'application/json',
    'HTTP-Referer': 'http://localhost:5173',
    'X-Title': 'WebSage Pro',
  };
}

async function orStream(messages, onChunk, modelIndex = 0) {
  if (modelIndex >= FREE_MODELS.length) throw new Error('All OpenRouter free models exhausted');
  const model = FREE_MODELS[modelIndex];

  const res = await fetch(`${OR_BASE}/chat/completions`, {
    method: 'POST',
    headers: orHeaders(),
    body: JSON.stringify({ model, messages, stream: true, max_tokens: 8000, temperature: 0.7 }),
  });

  if (!res.ok) {
    const err = await res.text();
    if (res.status === 429 || res.status === 503 || res.status === 404) {
      console.warn(`[OR] ${model} unavailable (${res.status}), trying next model...`);
      return orStream(messages, onChunk, modelIndex + 1);
    }
    throw new Error(`OpenRouter error ${res.status}: ${err}`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let full = '';
  let buf = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    const lines = buf.split('\n');
    buf = lines.pop();

    for (const line of lines) {
      if (!line.startsWith('data: ')) continue;
      const data = line.slice(6).trim();
      if (data === '[DONE]') continue;
      try {
        const json = JSON.parse(data);
        const delta = json.choices?.[0]?.delta?.content || '';
        if (delta) { full += delta; onChunk(delta); }
      } catch {}
    }
  }
  return full;
}

async function orComplete(messages, maxTokens = 2000, modelIndex = 0) {
  if (modelIndex >= FREE_MODELS.length) throw new Error('All OpenRouter free models exhausted');
  const model = FREE_MODELS[modelIndex];

  const res = await fetch(`${OR_BASE}/chat/completions`, {
    method: 'POST',
    headers: orHeaders(),
    body: JSON.stringify({ model, messages, max_tokens: maxTokens, temperature: 0.4 }),
  });

  if (!res.ok) {
    const err = await res.text();
    if (res.status === 429 || res.status === 503 || res.status === 404) {
      console.warn(`[OR] ${model} unavailable, trying next...`);
      return orComplete(messages, maxTokens, modelIndex + 1);
    }
    throw new Error(`OpenRouter error ${res.status}: ${err}`);
  }

  const data = await res.json();
  return data.choices[0].message.content;
}

// ── Groq fallback ────────────────────────────────────────────────────────────

let groqClient = null;
const GROQ_MODEL = 'llama-3.3-70b-versatile';

function getGroq() {
  if (!groqClient) {
    const key = process.env.GROQ_API_KEY;
    if (!key) throw new Error('GROQ_API_KEY not set in .env');
    groqClient = new Groq({ apiKey: key });
  }
  return groqClient;
}

async function groqStream(messages, onChunk) {
  const groq = getGroq();
  const stream = await groq.chat.completions.create({
    model: GROQ_MODEL, messages, stream: true, temperature: 0.7, max_tokens: 5000,
  });
  let full = '';
  for await (const chunk of stream) {
    const delta = chunk.choices[0]?.delta?.content || '';
    if (delta) { full += delta; onChunk(delta); }
  }
  return full;
}

async function groqComplete(messages, maxTokens = 1500) {
  const groq = getGroq();
  const res = await groq.chat.completions.create({
    model: GROQ_MODEL, messages, temperature: 0.4, max_tokens: maxTokens,
  });
  return res.choices[0].message.content;
}

// ── Demo mode ────────────────────────────────────────────────────────────────

function isDemoForced() {
  return String(process.env.DEMO_MODE).trim().toLowerCase() === 'true';
}

function hasAnyKey() {
  return !!process.env.OPENROUTER_API_KEY || !!process.env.GROQ_API_KEY;
}

/**
 * Extracts {prompt, style, colorTheme} from the enriched user message that
 * build.js sends. Falls back to whatever description is present.
 */
function extractBuildContextFromMessages(messages) {
  const userMsg = messages.find(m => m.role === 'user')?.content || '';

  let prompt = '';
  let style = 'glassmorphism';
  let colorTheme = 'purple';

  const promptMatch = userMsg.match(/website for:\s*"([^"]+)"/i);
  if (promptMatch) prompt = promptMatch[1];

  const styleMatch = userMsg.match(/award-winning\s+(\w+)\s+style website/i);
  if (styleMatch) style = styleMatch[1].toLowerCase();

  const colorText = userMsg.toLowerCase();
  if (colorText.includes('purple') || colorText.includes('violet')) colorTheme = 'purple';
  else if (colorText.includes('pink') || colorText.includes('rose')) colorTheme = 'pink';
  else if (colorText.includes('blue') || colorText.includes('cyan')) colorTheme = 'blue';
  else if (colorText.includes('emerald') || colorText.includes('green') || colorText.includes('teal')) colorTheme = 'green';
  else if (colorText.includes('orange') || colorText.includes('amber')) colorTheme = 'orange';

  if (!prompt) prompt = userMsg.slice(0, 500);

  return { prompt, style, colorTheme };
}

/**
 * Stream the demo HTML in chunks so the frontend's streaming UI works
 * indistinguishably from a real AI response.
 */
async function demoStream(messages, onChunk) {
  // Detect if this is a refine call (chat.js sends "Instruction:" + "Current HTML:")
  const userMsg = messages.find(m => m.role === 'user')?.content || '';
  const refineMatch = userMsg.match(/Current HTML:\s*([\s\S]+)$/);

  if (refineMatch) {
    // For refines we don't have an LLM to actually edit — pass existing HTML through
    // so the streaming UX still completes cleanly.
    const existing = refineMatch[1].trim();
    await streamString(existing, onChunk);
    return existing;
  }

  const ctx = extractBuildContextFromMessages(messages);
  const html = generateDemoHTML(ctx);
  await streamString(html, onChunk);
  return html;
}

async function streamString(str, onChunk) {
  const CHUNK = 120;
  for (let i = 0; i < str.length; i += CHUNK) {
    onChunk(str.slice(i, i + CHUNK));
    if (i % (CHUNK * 8) === 0) await new Promise(r => setTimeout(r, 12));
  }
}

/**
 * Demo replies for non-streaming `complete()` calls.
 * Returns believable text so dependent features still work in offline demo mode.
 */
function demoComplete(messages, maxTokens) {
  const userMsg = messages.find(m => m.role === 'user')?.content || '';
  const sysMsg  = messages.find(m => m.role === 'system')?.content || '';

  // 1) File-structure JSON
  if (userMsg.includes('JSON array of file objects')) {
    return JSON.stringify([
      { name: 'index.html',    path: 'index.html',         type: 'file',   language: 'html',       size: 28000 },
      { name: 'styles',        path: 'styles',             type: 'folder', language: null,         size: 0 },
      { name: 'main.css',      path: 'styles/main.css',    type: 'file',   language: 'css',        size: 4200 },
      { name: 'js',            path: 'js',                 type: 'folder', language: null,         size: 0 },
      { name: 'main.js',       path: 'js/main.js',         type: 'file',   language: 'javascript', size: 1600 },
      { name: 'animations.js', path: 'js/animations.js',   type: 'file',   language: 'javascript', size: 980 },
      { name: 'package.json',  path: 'package.json',       type: 'file',   language: 'json',       size: 320 },
      { name: 'README.md',     path: 'README.md',          type: 'file',   language: 'markdown',   size: 540 },
    ]);
  }

  // 2) Audit JSON
  if (userMsg.includes('Audit this website HTML')) {
    return JSON.stringify({
      scores: { seo: 92, accessibility: 88, performance: 95, design: 96, mobile: 94 },
      overall: 93,
      issues: [
        { severity: 'low',    category: 'SEO',           message: 'Could add JSON-LD schema markup',     fix: 'Add structured data for the business type' },
        { severity: 'medium', category: 'Accessibility', message: 'Some interactive elements lack ARIA', fix: 'Add aria-label to icon-only buttons' },
        { severity: 'low',    category: 'Performance',   message: 'External Google Fonts blocks render', fix: 'Self-host critical fonts or use font-display: swap' },
      ],
      strengths: ['Strong semantic HTML structure', 'Mobile-first responsive design', 'Properly set page title and meta description', 'Smooth CSS animations', 'Glassmorphism cards with proper backdrop-filter'],
      quick_wins: ['Add an OG image for richer social previews', 'Compress and lazy-load images', 'Add a sitemap.xml for SEO crawlers']
    });
  }

  // 3) Chat assistant
  if (sysMsg.includes('WebSage Pro AI assistant')) {
    const lower = userMsg.toLowerCase();
    if (lower.includes('color')) return `I'll update the color scheme for you.\n<action>{"type":"refine","instruction":"Change the primary color theme"}</action>`;
    if (lower.includes('hero'))  return `Got it — I'll refresh the hero section.\n<action>{"type":"refine","instruction":"Update the hero section copy and layout"}</action>`;
    if (lower.includes('font'))  return `On it — I'll update the typography.\n<action>{"type":"refine","instruction":"Update the typography to use a modern sans-serif"}</action>`;
    return `I can help refine your site! Try asking me to change the colors, update the hero, swap fonts, or rewrite a specific section.`;
  }

  // 4) Generic
  return `Demo response for: ${userMsg.slice(0, 80)}...\n\nThis is a demo-mode placeholder. Add OPENROUTER_API_KEY or GROQ_API_KEY to .env for live AI.`;
}

// ── Public API ───────────────────────────────────────────────────────────────

export async function streamCompletion(messages, onChunk) {
  if (isDemoForced() || !hasAnyKey()) {
    console.log('[AI] Using demo mode for stream.');
    return demoStream(messages, onChunk);
  }

  const hasOR = !!process.env.OPENROUTER_API_KEY;
  const hasGroq = !!process.env.GROQ_API_KEY;

  if (hasOR) {
    try {
      return await orStream(messages, onChunk);
    } catch (err) {
      console.warn('[AI] OpenRouter failed:', err.message);
      if (hasGroq) {
        try {
          console.log('[AI] Falling back to Groq...');
          return await groqStream(messages, onChunk);
        } catch (err2) {
          console.warn('[AI] Groq failed:', err2.message);
          console.log('[AI] Falling back to demo mode...');
          return demoStream(messages, onChunk);
        }
      }
      console.log('[AI] Falling back to demo mode...');
      return demoStream(messages, onChunk);
    }
  }

  if (hasGroq) {
    try {
      return await groqStream(messages, onChunk);
    } catch (err) {
      console.warn('[AI] Groq failed:', err.message);
      console.log('[AI] Falling back to demo mode...');
      return demoStream(messages, onChunk);
    }
  }

  return demoStream(messages, onChunk);
}

export async function complete(messages, maxTokens = 1500) {
  if (isDemoForced() || !hasAnyKey()) {
    console.log('[AI] Using demo mode for complete.');
    return demoComplete(messages, maxTokens);
  }

  const hasOR = !!process.env.OPENROUTER_API_KEY;
  const hasGroq = !!process.env.GROQ_API_KEY;

  if (hasOR) {
    try {
      return await orComplete(messages, maxTokens);
    } catch (err) {
      console.warn('[AI] OpenRouter failed:', err.message);
      if (hasGroq) {
        try {
          console.log('[AI] Falling back to Groq...');
          return await groqComplete(messages, maxTokens);
        } catch (err2) {
          console.warn('[AI] Groq failed:', err2.message);
          return demoComplete(messages, maxTokens);
        }
      }
      return demoComplete(messages, maxTokens);
    }
  }

  if (hasGroq) {
    try {
      return await groqComplete(messages, maxTokens);
    } catch (err) {
      console.warn('[AI] Groq failed:', err.message);
      return demoComplete(messages, maxTokens);
    }
  }

  return demoComplete(messages, maxTokens);
}

export function getProviderStatus() {
  const demoForced = isDemoForced();
  return {
    openrouter: !!process.env.OPENROUTER_API_KEY,
    groq:       !!process.env.GROQ_API_KEY,
    demoMode:   demoForced || !hasAnyKey(),
    primary:    demoForced ? 'demo'
              : process.env.OPENROUTER_API_KEY ? 'openrouter'
              : process.env.GROQ_API_KEY ? 'groq'
              : 'demo',
    freeModels: FREE_MODELS,
  };
}
