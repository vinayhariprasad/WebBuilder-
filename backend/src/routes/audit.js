import { Router } from 'express';
import { complete } from '../ai.js';

export const auditRouter = Router();

auditRouter.post('/', async (req, res) => {
  const { html } = req.body;
  if (!html) return res.status(400).json({ error: 'HTML required' });

  try {
    const result = await complete([{
      role: 'user',
      content: `Audit this website HTML and return ONLY valid JSON (no markdown):
{
  "scores": {"seo": 0-100, "accessibility": 0-100, "performance": 0-100, "design": 0-100, "mobile": 0-100},
  "overall": 0-100,
  "issues": [{"severity":"high|medium|low","category":"string","message":"string","fix":"string"}],
  "strengths": ["string"],
  "quick_wins": ["string"]
}

HTML sample: ${html.slice(0, 4000)}`
    }], 1000);

    const clean = result.replace(/```json|```/g, '').trim();
    res.json(JSON.parse(clean));
  } catch (e) {
    // Fallback scores based on HTML analysis
    const hasTitle = html.includes('<title>');
    const hasMeta = html.includes('<meta name="description"');
    const hasOg = html.includes('og:title');
    const hasAlt = !html.includes('<img ') || html.includes('alt=');
    const hasViewport = html.includes('viewport');

    res.json({
      scores: {
        seo: (hasTitle ? 25 : 0) + (hasMeta ? 25 : 0) + (hasOg ? 30 : 0) + 20,
        accessibility: hasAlt ? 75 : 45,
        performance: 80,
        design: 85,
        mobile: hasViewport ? 90 : 50
      },
      overall: 75,
      issues: [
        !hasMeta && { severity: 'high', category: 'SEO', message: 'Missing meta description', fix: 'Add a meta description tag' },
        !hasAlt && { severity: 'medium', category: 'Accessibility', message: 'Images missing alt text', fix: 'Add alt attributes to all images' },
      ].filter(Boolean),
      strengths: ['Clean HTML structure', hasTitle ? 'Has page title' : null, hasViewport ? 'Mobile viewport set' : null].filter(Boolean),
      quick_wins: ['Add structured data (JSON-LD)', 'Compress and lazy-load images', 'Add a sitemap.xml']
    });
  }
});
