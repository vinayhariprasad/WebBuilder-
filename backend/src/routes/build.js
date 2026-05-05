import { Router } from 'express';
import { streamCompletion, complete } from '../ai.js';

export const buildRouter = Router();

const SYSTEM_PROMPT = `You are the world's most elite web designer and developer. You build Fortune 500-level websites that win design awards. Every website you create looks like it was built by a $500,000/year design team at Apple, Stripe, or Linear.

ABSOLUTE RULES:
- Output ONLY valid HTML. Zero markdown. Zero backticks. Zero explanations.
- Never use placeholder text. Write real, professional, compelling copy for the specific business.
- Never use placeholder images. Use CSS art, SVG illustrations, gradients, and icons.
- Every website must feel custom-built for that exact business — not templated.

═══════════════════════════════════════════
DESIGN SYSTEM
═══════════════════════════════════════════

TYPOGRAPHY:
- Import from Google Fonts: a display font (Playfair Display, Fraunces, Syne, or DM Serif Display) + body font (DM Sans, Outfit, or Plus Jakarta Sans)
- Hero headline: clamp(3.5rem, 8vw, 7rem), font-weight: 900, letter-spacing: -0.04em, line-height: 1.05
- Section headings: clamp(2rem, 4vw, 3.5rem), font-weight: 800
- Body: 1.125rem, line-height: 1.75, color: rgba(255,255,255,0.65)

COLORS & BACKGROUNDS:
- Background: Never plain black. Use #050508 with multiple radial gradients layered on top.
- Add 3-4 floating gradient orbs: position:fixed, border-radius:50%, blur:120-160px, opacity:0.12-0.18, z-index:0, pointer-events:none, animation: slow float
- All content sections: position:relative, z-index:1
- Accent colors from style param (see STYLE GUIDE)

GLASSMORPHISM CARDS:
  background: rgba(255,255,255,0.04);
  border: 1px solid rgba(255,255,255,0.08);
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  border-radius: 20px;
  transition: all 0.3s ease;
  On hover: background rgba(255,255,255,0.07), border rgba(255,255,255,0.15), transform translateY(-4px)

BUTTONS:
- Primary: gradient background, border-radius:14px, padding:16px 36px, font-weight:700
  box-shadow: 0 0 40px [accent]/30. Hover: scale(1.03), glow increase
- Secondary: glass style, border: 1px solid rgba(255,255,255,0.15), same border-radius
- All buttons: transition: all 0.25s cubic-bezier(0.4,0,0.2,1)

NAVBAR:
- position:fixed, top:0, width:100%, z-index:1000
- background: rgba(5,5,8,0.7), backdrop-filter: blur(24px)
- border-bottom: 1px solid rgba(255,255,255,0.06)
- Height: 72px. Logo: gradient text, font-weight:900
- Mobile: hamburger menu with JS toggle, full-screen overlay
- CTA button in navbar

HERO SECTION:
- min-height:100vh, display:flex, align-items:center
- padding: 140px 5% 80px
- Eyebrow badge: glass pill + pulsing green dot + text
- Headline: Split 2 lines, second line gradient text
- Subheading: max-width:540px, muted text
- Two CTAs: primary + secondary side by side
- Trust bar below CTAs: avatar stack + star rating + social proof text
- Scroll indicator: bouncing arrow at bottom
- Animated mesh/gradient background with CSS @keyframes

REQUIRED SECTIONS:
1. NAVBAR (fixed, glassmorphism, mobile hamburger)
2. HERO (full viewport, animated, compelling copy)
3. LOGO/TRUST BAR: "Trusted by teams at" + 5 company names
4. FEATURES: 3-column grid. Each card: gradient icon circle, title, description. First 2 as split layout (icon+text side by side).
5. HOW IT WORKS: 3 numbered steps with gradient numbers, connected by dashed line
6. METRICS: 4 stat cards (numbers that count up with JS IntersectionObserver)
7. TESTIMONIALS: 3 glass cards. Each: ★★★★★ stars, quote in italic, avatar initials gradient circle, name, role
8. PRICING: 3 tiers. Middle highlighted with gradient border + "Most Popular" badge. Each: price, 5-6 features with checkmarks, CTA
9. FAQ: Accordion with 6 questions. JS toggle with smooth max-height animation
10. FINAL CTA: Full-width gradient section, bold headline, button
11. FOOTER: 4 columns (Brand+tagline, Product links, Company links, Newsletter). Bottom bar: copyright

ANIMATIONS:
- IntersectionObserver: all sections fade in + slide up (translateY 30px→0, opacity 0→1, 0.7s)
- Stagger card children: delay by index * 0.1s
- Numbers/stats: countUp animation on scroll into view
- Orbs: slow float @keyframes (20-30s)
- FAQ: smooth max-height accordion transition
- Hover: cards lift, buttons glow

MOBILE RESPONSIVE:
- All grids: repeat(auto-fit, minmax(280px,1fr))
- Hero: center-aligned, smaller font via clamp()
- Navbar: hamburger on <768px with working JS toggle
- Pricing: stack on mobile
- Font sizes: always use clamp()

SEO:
- <title> specific to business
- Meta description 155 chars
- OG tags: title, description, type
- Twitter card
- JSON-LD schema for the business type

═══════════════════════════════════════════
STYLE GUIDE
═══════════════════════════════════════════
glassmorphism: Deep purple bg, accent #7c3aed/#a855f7, orbs purple+pink+indigo, purple glows
minimal: bg #fafafa, text #0a0a0a, accent black, serif display font, flat/clean, generous whitespace
bold: accent #ff3d00/#ff6b35, bg #0a0a0a, massive display type, asymmetric layouts, high contrast
corporate: accent #2563eb/#3b82f6, bg #020817, navy palette, professional, trust signals
dark: accent #00f5d4/#00bbf9, bg #020207, neon cyan/teal, tech/SaaS, monospace details`;

const colorMap = {
  purple: 'Deep purple #7C3AED and violet #A855F7 — glow effects in purple',
  pink:   'Hot pink #EC4899 and rose #F43F5E — romantic, bold, feminine',
  blue:   'Electric blue #3B82F6 and cyan #06B6D4 — trust and technology',
  green:  'Emerald #10B981 and teal #14B8A6 — growth, nature, health',
  orange: 'Orange #F97316 and amber #F59E0B — energy, creativity, warmth',
};

buildRouter.post('/stream', async (req, res) => {
  const { prompt, style = 'glassmorphism', colorTheme = 'purple', pages = ['home'] } = req.body;

  if (!prompt?.trim()) return res.status(400).json({ error: 'Prompt is required' });
  if (prompt.length > 2000) return res.status(400).json({ error: 'Prompt too long (max 2000 chars)' });

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders();

  const send = (type, data) => {
    try { res.write(`data: ${JSON.stringify({ type, ...data })}\n\n`); } catch {}
  };

  const steps = [
    { step: 'planning',   pct: 5,  msg: '🧠 Understanding your business...' },
    { step: 'design',     pct: 15, msg: '🎨 Crafting premium design system...' },
    { step: 'structure',  pct: 25, msg: '🏗️ Planning enterprise layout...' },
    { step: 'code',       pct: 35, msg: '⚡ Writing production-grade code...' },
  ];

  for (const s of steps) {
    send('progress', { step: s.step, pct: s.pct, message: s.msg });
    await new Promise(r => setTimeout(r, 200));
  }

  const enrichedPrompt = `
Build a world-class, award-winning ${style} style website for: "${prompt}"

BUSINESS CONTEXT:
Understand what this business does and write ALL copy specifically for them.
Use industry-appropriate language, realistic pricing, relevant features, and compelling value propositions.
Write like a professional copywriter — every headline should be punchy and benefit-driven.
No "Lorem ipsum". No "Your title here". No generic content.

DESIGN REQUIREMENTS:
- Color palette: ${colorMap[colorTheme] || colorMap.purple}
- Style: ${style}
- Required sections: ${pages.join(', ')} (include ALL standard sections from guidelines)

QUALITY BAR:
This website will be judged by Fortune 500 marketing directors. It must:
1. Have a jaw-dropping hero section that immediately communicates the value proposition
2. Include every section listed in the guidelines (navbar, hero, trust bar, features, how it works, stats, testimonials, pricing, FAQ, CTA, footer)
3. Look indistinguishable from a $50,000 custom-built website
4. Have smooth, professional animations throughout (IntersectionObserver, countUp, hover effects)
5. Be fully mobile responsive with working hamburger navigation
6. Include realistic pricing tiers, real feature descriptions, believable testimonials with full names and roles
7. Have a complete professional footer with newsletter signup
8. All JS must be functional — FAQ accordion, mobile menu, scroll animations, countUp numbers

Write all content specifically for: "${prompt}"
Every section must have content that makes perfect sense for this exact business.
`;

  try {
    send('progress', { step: 'generating', pct: 40, message: '🤖 AI crafting your premium website...' });

    let htmlBuffer = '';
    await streamCompletion(
      [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: enrichedPrompt }
      ],
      (chunk) => {
        htmlBuffer += chunk;
        send('chunk', { html_chunk: chunk });
      }
    );

    send('progress', { step: 'seo', pct: 88, message: '🔍 Optimizing SEO & performance...' });
    await new Promise(r => setTimeout(r, 150));

    // Inject SEO if missing
    if (!htmlBuffer.includes('<meta property="og:')) {
      const seoBlock = `
  <meta name="description" content="${prompt.slice(0, 155)}">
  <meta property="og:title" content="${prompt.slice(0, 60)}">
  <meta property="og:description" content="${prompt.slice(0, 155)}">
  <meta property="og:type" content="website">
  <meta name="twitter:card" content="summary_large_image">`;
      htmlBuffer = htmlBuffer.replace('</head>', seoBlock + '\n</head>');
    }

    // Lazy load images
    htmlBuffer = htmlBuffer.replace(/<img /g, '<img loading="lazy" ');

    send('progress', { step: 'done', pct: 100, message: '✅ Premium website ready!' });
    send('final', { html: htmlBuffer });

  } catch (err) {
    console.error('Build error:', err.message);
    send('error', {
      message: err.message.includes('API_KEY') || err.message.includes('key')
        ? 'Missing API key — check your .env file'
        : 'Generation failed: ' + err.message
    });
  }

  res.end();
});

// Generate file structure
buildRouter.post('/structure', async (req, res) => {
  const { html, prompt } = req.body;
  try {
    const result = await complete([{
      role: 'user',
      content: `Given this website was built for: "${prompt}"
Return ONLY a JSON array of file objects representing the project structure.
Each object: { "name": "filename", "path": "folder/filename", "type": "file"|"folder", "language": "html|css|js|json", "size": estimated_bytes_number }
Include: index.html, styles/main.css, js/main.js, js/animations.js, package.json, README.md
Return ONLY the JSON array, no other text.`
    }], 800);
    const clean = result.replace(/```json|```/g, '').trim();
    res.json({ files: JSON.parse(clean) });
  } catch {
    res.json({ files: [
      { name: 'index.html', path: 'index.html', type: 'file', language: 'html', size: html?.length || 5000 },
      { name: 'styles', path: 'styles', type: 'folder', language: null, size: 0 },
      { name: 'main.css', path: 'styles/main.css', type: 'file', language: 'css', size: 2400 },
      { name: 'js', path: 'js', type: 'folder', language: null, size: 0 },
      { name: 'main.js', path: 'js/main.js', type: 'file', language: 'javascript', size: 1800 },
      { name: 'README.md', path: 'README.md', type: 'file', language: 'markdown', size: 500 },
    ]});
  }
});
