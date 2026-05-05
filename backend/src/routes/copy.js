import { Router } from 'express';
import { complete } from '../ai.js';

export const copyRouter = Router();

// AI Copywriter — generate professional copy before building
copyRouter.post('/', async (req, res) => {
  const { businessName, product, audience, differentiator, tone = 'professional' } = req.body;

  if (!product) return res.status(400).json({ error: 'Product description required' });

  try {
    const result = await complete([{
      role: 'user',
      content: `You are a world-class copywriter for top tech companies. Generate compelling website copy.

Business: ${businessName || 'the company'}
Product/Service: ${product}
Target Audience: ${audience || 'general businesses'}
Key Differentiator: ${differentiator || 'quality and reliability'}
Tone: ${tone}

Return ONLY valid JSON (no markdown) with this structure:
{
  "hero": {
    "eyebrow": "short badge text (5 words max)",
    "headline": "powerful main headline (8-12 words, benefit-focused)",
    "subheadline": "supporting paragraph (2-3 sentences, addresses pain point)",
    "cta_primary": "primary button text",
    "cta_secondary": "secondary button text",
    "social_proof": "e.g. Trusted by 500+ companies"
  },
  "features": [
    { "title": "feature name", "description": "2 sentence benefit description", "icon": "relevant emoji" }
  ],
  "testimonials": [
    { "quote": "compelling testimonial", "name": "First Last", "role": "Job Title", "company": "Company Name", "initials": "FL" }
  ],
  "pricing": [
    { "name": "Starter", "price": "$29", "period": "/month", "tagline": "short tagline", "features": ["feature 1", "feature 2", "feature 3", "feature 4"], "cta": "button text", "popular": false },
    { "name": "Pro", "price": "$79", "period": "/month", "tagline": "short tagline", "features": ["everything in starter", "feature 2", "feature 3", "feature 4", "feature 5"], "cta": "button text", "popular": true },
    { "name": "Enterprise", "price": "Custom", "period": "", "tagline": "short tagline", "features": ["everything in pro", "feature 2", "feature 3", "feature 4"], "cta": "Contact Sales", "popular": false }
  ],
  "faq": [
    { "question": "relevant question", "answer": "clear helpful answer" }
  ],
  "cta_section": {
    "headline": "closing call to action headline",
    "subtext": "supporting text",
    "button": "button text"
  },
  "stats": [
    { "value": "10,000+", "label": "relevant metric" }
  ]
}

Make 4 features, 3 testimonials, 6 FAQ items, 4 stats. All copy must be specific to the business described.`
    }], 2000);

    const clean = result.replace(/```json|```/g, '').trim();
    res.json({ copy: JSON.parse(clean), success: true });
  } catch (err) {
    res.status(500).json({ error: 'Copy generation failed: ' + err.message });
  }
});
