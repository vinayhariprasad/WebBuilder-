import { Router } from 'express';
import { complete } from '../ai.js';

export const importRouter = Router();

// Scrape and extract website content
importRouter.post('/', async (req, res) => {
  const { url } = req.body;
  if (!url?.trim()) return res.status(400).json({ error: 'URL is required' });

  let targetUrl = url.trim();
  if (!targetUrl.startsWith('http')) targetUrl = 'https://' + targetUrl;

  try {
    // Fetch the website
    const response = await fetch(targetUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; WebSageBot/1.0)',
        'Accept': 'text/html',
      },
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) throw new Error(`Failed to fetch: ${response.status}`);
    const html = await response.text();

    // Extract content using regex (no cheerio needed)
    const extract = (pattern, flags = 'i') => {
      const match = html.match(new RegExp(pattern, flags));
      return match ? match[1]?.trim() : null;
    };

    const extractAll = (pattern) => {
      const matches = [...html.matchAll(new RegExp(pattern, 'gi'))];
      return matches.map(m => m[1]?.trim()).filter(Boolean);
    };

    const title = extract('<title[^>]*>([^<]+)</title>') || '';
    const description = extract('<meta[^>]*name=["\']description["\'][^>]*content=["\']([^"\']+)["\']') || '';
    const h1s = extractAll('<h1[^>]*>([^<]+)</h1>').slice(0, 3);
    const h2s = extractAll('<h2[^>]*>([^<]+)</h2>').slice(0, 8);
    const navLinks = extractAll('<a[^>]*href=["\'][^"\']*["\'][^>]*>([^<]{2,40})</a>').slice(0, 10);
    const paragraphs = extractAll('<p[^>]*>([^<]{20,200})</p>').slice(0, 6);

    // Extract colors from inline styles / CSS
    const colorMatches = html.match(/#[0-9a-fA-F]{6}/g) || [];
    const uniqueColors = [...new Set(colorMatches)].slice(0, 5);

    const extracted = {
      url: targetUrl,
      title,
      description,
      headings: { h1: h1s, h2: h2s },
      navigation: [...new Set(navLinks)],
      content: paragraphs,
      colors: uniqueColors,
    };

    // Use AI to summarize and enrich
    const summary = await complete([{
      role: 'user',
      content: `Analyze this website data and return a JSON object with these fields:
{
  "businessName": "extracted company name",
  "businessType": "what kind of business this is",
  "tagline": "their main value proposition (1 sentence)",
  "services": ["list", "of", "services"],
  "targetAudience": "who their customers are",
  "tone": "professional/casual/luxury/technical/etc",
  "suggestedPrompt": "a detailed prompt to rebuild this website with AI, mentioning the business name, type, key services, and tone"
}

Website data: ${JSON.stringify(extracted)}

Return ONLY valid JSON, no markdown.`
    }], 600);

    const clean = summary.replace(/```json|```/g, '').trim();
    const enriched = JSON.parse(clean);

    res.json({ ...extracted, ...enriched, success: true });
  } catch (err) {
    // Return partial data even on error
    res.status(400).json({ error: 'Could not import website: ' + err.message });
  }
});
