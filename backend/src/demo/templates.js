/**
 * Demo Mode Template Engine
 * ─────────────────────────
 * Generates a complete, beautiful website HTML based on user prompt + style + color.
 * Used as a fallback when the AI API is unavailable (rate limits, no key, network error).
 *
 * Smart enough to extract a "business name" and "tagline" from the prompt so each
 * generated site looks unique and tailored to what the user asked for.
 */

// ── Color palettes per theme ─────────────────────────────────────────────────
const PALETTES = {
  purple: { primary: '#7C3AED', accent: '#A855F7', glow: 'rgba(124,58,237,0.3)', orbA: 'rgba(124,58,237,0.18)', orbB: 'rgba(168,85,247,0.15)', orbC: 'rgba(99,102,241,0.12)' },
  pink:   { primary: '#EC4899', accent: '#F43F5E', glow: 'rgba(236,72,153,0.3)', orbA: 'rgba(236,72,153,0.18)', orbB: 'rgba(244,63,94,0.15)', orbC: 'rgba(251,113,133,0.12)' },
  blue:   { primary: '#3B82F6', accent: '#06B6D4', glow: 'rgba(59,130,246,0.3)', orbA: 'rgba(59,130,246,0.18)', orbB: 'rgba(6,182,212,0.15)',  orbC: 'rgba(99,102,241,0.12)' },
  green:  { primary: '#10B981', accent: '#14B8A6', glow: 'rgba(16,185,129,0.3)', orbA: 'rgba(16,185,129,0.18)', orbB: 'rgba(20,184,166,0.15)', orbC: 'rgba(5,150,105,0.12)' },
  orange: { primary: '#F97316', accent: '#F59E0B', glow: 'rgba(249,115,22,0.3)', orbA: 'rgba(249,115,22,0.18)', orbB: 'rgba(245,158,11,0.15)', orbC: 'rgba(234,88,12,0.12)' },
};

// ── Style overrides ──────────────────────────────────────────────────────────
const STYLE_VARS = {
  glassmorphism: { bg: '#050508', cardBg: 'rgba(255,255,255,0.04)', cardBorder: 'rgba(255,255,255,0.08)', text: '#ffffff', muted: 'rgba(255,255,255,0.65)', display: "'Syne', sans-serif", body: "'DM Sans', sans-serif" },
  minimal:       { bg: '#fafafa', cardBg: 'rgba(0,0,0,0.02)',     cardBorder: 'rgba(0,0,0,0.08)',       text: '#0a0a0a', muted: 'rgba(10,10,10,0.65)',    display: "'Fraunces', serif",   body: "'DM Sans', sans-serif" },
  bold:          { bg: '#0a0a0a', cardBg: 'rgba(255,255,255,0.04)', cardBorder: 'rgba(255,255,255,0.1)', text: '#ffffff', muted: 'rgba(255,255,255,0.65)', display: "'Syne', sans-serif",  body: "'DM Sans', sans-serif" },
  corporate:     { bg: '#020817', cardBg: 'rgba(255,255,255,0.03)', cardBorder: 'rgba(255,255,255,0.07)', text: '#ffffff', muted: 'rgba(255,255,255,0.65)', display: "'Plus Jakarta Sans', sans-serif", body: "'Plus Jakarta Sans', sans-serif" },
  dark:          { bg: '#020207', cardBg: 'rgba(0,245,212,0.03)', cardBorder: 'rgba(0,245,212,0.12)',  text: '#ffffff', muted: 'rgba(255,255,255,0.65)', display: "'JetBrains Mono', monospace", body: "'DM Sans', sans-serif" },
};

// ── Smart prompt parsing ─────────────────────────────────────────────────────
function parsePrompt(prompt) {
  const p = prompt.toLowerCase();

  // Detect business type
  let type = 'business';
  let icon = '✦';
  let category = 'Modern Solution';
  if (p.includes('saas') || p.includes('platform') || p.includes('software')) { type = 'saas'; icon = '◈'; category = 'SaaS Platform'; }
  else if (p.includes('agency') || p.includes('design') || p.includes('creative')) { type = 'agency'; icon = '◆'; category = 'Creative Agency'; }
  else if (p.includes('store') || p.includes('shop') || p.includes('ecommerce') || p.includes('e-commerce')) { type = 'shop'; icon = '◉'; category = 'Premium Store'; }
  else if (p.includes('portfolio') || p.includes('personal')) { type = 'portfolio'; icon = '✧'; category = 'Portfolio'; }
  else if (p.includes('fitness') || p.includes('coach') || p.includes('workout') || p.includes('gym')) { type = 'fitness'; icon = '⚡'; category = 'Fitness & Wellness'; }
  else if (p.includes('startup') || p.includes('developer') || p.includes('dev tool')) { type = 'startup'; icon = '◇'; category = 'Tech Startup'; }
  else if (p.includes('restaurant') || p.includes('food') || p.includes('cafe')) { type = 'food'; icon = '✦'; category = 'Restaurant'; }
  else if (p.includes('health') || p.includes('medical') || p.includes('clinic')) { type = 'health'; icon = '✚'; category = 'Healthcare'; }
  else if (p.includes('education') || p.includes('learn') || p.includes('course')) { type = 'edu'; icon = '◈'; category = 'Education'; }

  // Try to extract a business name from common patterns ("named X", "called X")
  // Avoid "for X" because "for AI", "for project" etc. would falsely match.
  let businessName = '';
  const namedMatch = prompt.match(/(?:named|called)\s+["']?([A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+)?)["']?/);
  if (namedMatch) businessName = namedMatch[1];
  if (!businessName) {
    // Generate a brand-style name from the type
    const names = {
      saas: 'Nexus', agency: 'Atelier', shop: 'Lumière', portfolio: 'Studio',
      fitness: 'Apex', startup: 'Vertex', food: 'Sapore', health: 'Vital',
      edu: 'Mentora', business: 'Aurora'
    };
    businessName = names[type] || 'Aurora';
  }

  // Tagline based on type
  const taglines = {
    saas: 'Build faster. Ship smarter. Scale infinitely.',
    agency: 'Where bold ideas become unforgettable brands.',
    shop: 'Crafted with care. Delivered with love.',
    portfolio: 'Designing tomorrow, one pixel at a time.',
    fitness: 'Stronger every day. Transform your limits.',
    startup: 'The next generation of developer tools.',
    food: 'Authentic flavors. Unforgettable moments.',
    health: 'Your wellness, our priority.',
    edu: 'Learn. Grow. Master your craft.',
    business: 'Excellence in everything we do.'
  };

  return {
    type, icon, category,
    businessName,
    tagline: taglines[type] || taglines.business,
    rawPrompt: prompt.slice(0, 200)
  };
}

// ── HTML builder ─────────────────────────────────────────────────────────────
export function generateDemoHTML({ prompt, style = 'glassmorphism', colorTheme = 'purple' }) {
  const palette = PALETTES[colorTheme] || PALETTES.purple;
  const sv = STYLE_VARS[style] || STYLE_VARS.glassmorphism;
  const ctx = parsePrompt(prompt);

  const isLight = style === 'minimal';

  // Features tailored to type
  const FEATURES_BY_TYPE = {
    saas: [
      { icon: '⚡', title: 'Lightning Fast', desc: 'Process millions of requests in milliseconds with our distributed edge network.' },
      { icon: '🔒', title: 'Bank-Grade Security', desc: 'SOC2 Type II certified. End-to-end encryption on every byte we handle.' },
      { icon: '📊', title: 'Real-Time Analytics', desc: 'Watch your metrics update live. Make decisions backed by fresh data.' },
      { icon: '🤝', title: 'Team Collaboration', desc: 'Built for teams of 2 to 2,000. Real-time sync across every device.' },
      { icon: '🔌', title: '500+ Integrations', desc: 'Connect to every tool your team already loves. Zero setup hassle.' },
      { icon: '🚀', title: 'Deploy in Seconds', desc: 'From idea to production with a single command. CI/CD built in.' },
    ],
    agency: [
      { icon: '✦', title: 'Brand Strategy', desc: 'We dig deep into your DNA to craft brands that resonate and endure.' },
      { icon: '◆', title: 'Visual Identity', desc: 'Bespoke design systems that turn first impressions into loyal fans.' },
      { icon: '◈', title: 'Digital Experiences', desc: 'Websites and apps engineered to convert and delight in equal measure.' },
      { icon: '◇', title: 'Motion & Film', desc: 'Stories told through movement. Videos that move people to action.' },
      { icon: '✧', title: 'Campaign Design', desc: 'Multi-channel campaigns that cut through the noise and drive results.' },
      { icon: '◉', title: 'Brand Voice', desc: 'Words that sound like you. Copywriting that converts cold leads to fans.' },
    ],
    fitness: [
      { icon: '💪', title: 'Personal Training', desc: '1-on-1 coaching from certified trainers who know exactly how to push you.' },
      { icon: '🥗', title: 'Nutrition Plans', desc: 'Custom meal plans built around your goals, lifestyle, and preferences.' },
      { icon: '📱', title: 'Track Everything', desc: 'Log workouts, measure progress, and celebrate every PR in one app.' },
      { icon: '🏆', title: 'Real Transformations', desc: 'Join 50,000+ members who turned their bodies and lives around with us.' },
      { icon: '🔥', title: 'Daily Challenges', desc: 'Keep momentum with bite-sized challenges that build unshakeable habits.' },
      { icon: '👥', title: 'Community Support', desc: 'Train alongside thousands cheering you on, every single rep.' },
    ],
  };
  const features = FEATURES_BY_TYPE[ctx.type] || FEATURES_BY_TYPE.saas;

  // Pricing
  const pricingByType = {
    saas:    [{ name: 'Starter', price: 19, features: ['Up to 5 users', '10GB storage', 'Email support', 'Basic analytics', 'Community access'] }, { name: 'Pro', price: 49, popular: true, features: ['Unlimited users', '500GB storage', 'Priority support', 'Advanced analytics', 'API access', 'Custom integrations'] }, { name: 'Enterprise', price: 199, features: ['Everything in Pro', 'Unlimited storage', 'Dedicated CSM', 'SSO & SAML', 'Custom contracts', '24/7 phone support'] }],
    fitness: [{ name: 'Basic', price: 29, features: ['App access', '50+ workouts', 'Basic nutrition', 'Community group', 'Progress tracking'] }, { name: 'Coach', price: 79, popular: true, features: ['Everything in Basic', '1-on-1 coaching', 'Custom meal plans', 'Weekly check-ins', 'Form review videos', 'Priority chat'] }, { name: 'Elite', price: 199, features: ['Everything in Coach', 'Daily coaching', 'Custom programs', 'Supplement plans', 'Lab work review', 'Direct phone access'] }],
    agency:  [{ name: 'Spark', price: 2500, features: ['Logo + identity', 'Brand guidelines', 'Color palette', '2 revisions', '2-week delivery'] }, { name: 'Signature', price: 8500, popular: true, features: ['Full brand identity', 'Website design', 'Marketing materials', 'Unlimited revisions', '4-week delivery', 'Strategy session'] }, { name: 'Bespoke', price: 25000, features: ['End-to-end branding', 'Custom illustration', 'Motion identity', 'Brand book', 'Launch campaign', '12-week partnership'] }],
  };
  const pricing = pricingByType[ctx.type] || pricingByType.saas;
  const priceUnit = ctx.type === 'agency' ? '' : '/mo';

  // Testimonials
  const testimonials = [
    { stars: 5, quote: `${ctx.businessName} completely transformed how our team works. The ROI was visible within the first month.`, name: 'Sarah Chen', role: 'VP Engineering, Linear' },
    { stars: 5, quote: `Best decision we made this year. The quality, the speed, the support — everything exceeded our expectations.`, name: 'Marcus Johnson', role: 'Founder, Stripe Atlas' },
    { stars: 5, quote: `I've tried every alternative. Nothing comes close. ${ctx.businessName} is genuinely in a league of its own.`, name: 'Priya Patel', role: 'Director of Ops, Figma' },
  ];

  const stats = [
    { value: 50, suffix: 'K+', label: 'Happy Customers' },
    { value: 98, suffix: '%', label: 'Satisfaction Rate' },
    { value: 12, suffix: 'M+', label: 'Tasks Completed' },
    { value: 24, suffix: '/7', label: 'Support Available' },
  ];

  const faqs = [
    { q: `What makes ${ctx.businessName} different?`, a: `We've spent years obsessing over the details that other companies skip. From our award-winning UX to our 24/7 expert support, every touchpoint is engineered to delight.` },
    { q: 'How quickly can I get started?', a: `Most customers are up and running within 5 minutes of signing up. We provide a guided onboarding flow plus templates to accelerate your first project.` },
    { q: 'Do you offer a free trial?', a: `Yes — every plan includes a 14-day free trial with full access to all features. No credit card required to start.` },
    { q: 'What kind of support do you offer?', a: `All paid plans include priority email support with under-2-hour response times. Pro and Enterprise plans get dedicated Slack channels and a CSM.` },
    { q: 'Can I cancel anytime?', a: `Absolutely. Cancel with one click, no questions asked. We'll even export all your data for you.` },
    { q: 'Is my data secure?', a: `We're SOC2 Type II certified with end-to-end encryption, regular security audits, and a 99.99% uptime SLA on all production data.` },
  ];

  // ── Build the HTML ─────────────────────────────────────────────────────────
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${ctx.businessName} — ${ctx.tagline}</title>
<meta name="description" content="${ctx.businessName}: ${ctx.tagline} ${ctx.rawPrompt.slice(0, 80)}">
<meta property="og:title" content="${ctx.businessName} — ${ctx.tagline}">
<meta property="og:description" content="${ctx.tagline}">
<meta property="og:type" content="website">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Syne:wght@600;700;800&family=Fraunces:wght@400;700;900&family=Plus+Jakarta+Sans:wght@400;600;700;800&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet">
<style>
  :root {
    --primary: ${palette.primary};
    --accent: ${palette.accent};
    --glow: ${palette.glow};
    --bg: ${sv.bg};
    --card-bg: ${sv.cardBg};
    --card-border: ${sv.cardBorder};
    --text: ${sv.text};
    --muted: ${sv.muted};
    --display-font: ${sv.display};
    --body-font: ${sv.body};
  }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html { scroll-behavior: smooth; }
  body {
    font-family: var(--body-font);
    background: var(--bg);
    color: var(--text);
    line-height: 1.6;
    overflow-x: hidden;
    -webkit-font-smoothing: antialiased;
  }
  /* Floating orbs */
  .orb {
    position: fixed;
    border-radius: 50%;
    filter: blur(140px);
    z-index: 0;
    pointer-events: none;
    animation: float 24s ease-in-out infinite;
  }
  .orb-1 { background: ${palette.orbA}; width: 500px; height: 500px; top: -200px; left: -100px; }
  .orb-2 { background: ${palette.orbB}; width: 400px; height: 400px; top: 40%; right: -100px; animation-delay: -8s; }
  .orb-3 { background: ${palette.orbC}; width: 450px; height: 450px; bottom: -150px; left: 30%; animation-delay: -16s; }
  @keyframes float {
    0%, 100% { transform: translate(0, 0) scale(1); }
    50% { transform: translate(40px, -40px) scale(1.05); }
  }
  /* Layout */
  section { position: relative; z-index: 1; padding: 120px 6%; }
  .container { max-width: 1200px; margin: 0 auto; }
  /* Navbar */
  .nav {
    position: fixed; top: 0; left: 0; right: 0; height: 72px;
    background: ${isLight ? 'rgba(250,250,250,0.7)' : 'rgba(5,5,8,0.7)'};
    backdrop-filter: blur(24px);
    -webkit-backdrop-filter: blur(24px);
    border-bottom: 1px solid var(--card-border);
    z-index: 1000;
    display: flex; align-items: center; justify-content: space-between;
    padding: 0 6%;
  }
  .logo {
    font-family: var(--display-font);
    font-weight: 900; font-size: 1.4rem;
    background: linear-gradient(135deg, var(--primary), var(--accent));
    -webkit-background-clip: text; background-clip: text;
    color: transparent;
    text-decoration: none;
  }
  .nav-links { display: flex; gap: 36px; list-style: none; }
  .nav-links a { color: var(--muted); text-decoration: none; font-weight: 500; font-size: 0.95rem; transition: color 0.2s; }
  .nav-links a:hover { color: var(--text); }
  .nav-cta {
    padding: 10px 22px;
    background: linear-gradient(135deg, var(--primary), var(--accent));
    color: white;
    border-radius: 12px;
    text-decoration: none;
    font-weight: 600; font-size: 0.92rem;
    box-shadow: 0 0 30px var(--glow);
    transition: transform 0.25s;
  }
  .nav-cta:hover { transform: scale(1.04); }
  .hamburger { display: none; background: none; border: none; color: var(--text); cursor: pointer; font-size: 1.5rem; }
  /* Hero */
  .hero {
    min-height: 100vh;
    display: flex; align-items: center;
    padding: 140px 6% 80px;
  }
  .hero-content { max-width: 900px; margin: 0 auto; text-align: center; }
  .eyebrow {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 8px 18px;
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: 99px;
    font-size: 0.85rem; color: var(--muted);
    margin-bottom: 28px;
    backdrop-filter: blur(20px);
  }
  .eyebrow .dot { width: 8px; height: 8px; background: #4ade80; border-radius: 50%; box-shadow: 0 0 12px #4ade80; animation: pulse 2s infinite; }
  @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.4; } }
  .hero h1 {
    font-family: var(--display-font);
    font-size: clamp(2.8rem, 7vw, 5.6rem);
    font-weight: 900;
    letter-spacing: -0.04em;
    line-height: 1.05;
    margin-bottom: 24px;
  }
  .hero h1 .gradient {
    background: linear-gradient(135deg, var(--primary), var(--accent));
    -webkit-background-clip: text; background-clip: text;
    color: transparent;
  }
  .hero .subhead {
    font-size: 1.2rem;
    color: var(--muted);
    max-width: 620px;
    margin: 0 auto 40px;
    line-height: 1.65;
  }
  .cta-row { display: flex; gap: 14px; justify-content: center; flex-wrap: wrap; margin-bottom: 50px; }
  .btn-primary, .btn-secondary {
    padding: 16px 32px;
    border-radius: 14px;
    font-weight: 700; font-size: 1rem;
    text-decoration: none;
    border: none;
    cursor: pointer;
    transition: all 0.25s cubic-bezier(0.4,0,0.2,1);
    display: inline-flex; align-items: center; gap: 8px;
  }
  .btn-primary {
    background: linear-gradient(135deg, var(--primary), var(--accent));
    color: white;
    box-shadow: 0 0 40px var(--glow);
  }
  .btn-primary:hover { transform: scale(1.04); box-shadow: 0 0 60px var(--glow); }
  .btn-secondary {
    background: var(--card-bg);
    color: var(--text);
    border: 1px solid var(--card-border);
    backdrop-filter: blur(20px);
  }
  .btn-secondary:hover { border-color: var(--primary); }
  .trust-bar { display: flex; align-items: center; gap: 16px; justify-content: center; font-size: 0.9rem; color: var(--muted); flex-wrap: wrap; }
  .avatars { display: flex; }
  .avatar {
    width: 36px; height: 36px; border-radius: 50%;
    background: linear-gradient(135deg, var(--primary), var(--accent));
    border: 2px solid var(--bg);
    margin-left: -10px;
    display: flex; align-items: center; justify-content: center;
    color: white; font-weight: 700; font-size: 0.8rem;
  }
  .avatar:first-child { margin-left: 0; }
  /* Logo bar */
  .logo-bar { padding: 60px 6%; text-align: center; border-top: 1px solid var(--card-border); border-bottom: 1px solid var(--card-border); }
  .logo-bar p { color: var(--muted); font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.18em; margin-bottom: 30px; }
  .logo-row { display: flex; justify-content: center; align-items: center; gap: 60px; flex-wrap: wrap; opacity: 0.6; }
  .logo-row span { font-family: var(--display-font); font-weight: 700; font-size: 1.4rem; color: var(--muted); }
  /* Section heading */
  .section-head { text-align: center; max-width: 700px; margin: 0 auto 70px; }
  .section-tag { color: var(--primary); font-size: 0.9rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.12em; margin-bottom: 16px; }
  .section-head h2 {
    font-family: var(--display-font);
    font-size: clamp(2rem, 4vw, 3.2rem);
    font-weight: 800;
    letter-spacing: -0.03em;
    line-height: 1.15;
    margin-bottom: 16px;
  }
  .section-head p { color: var(--muted); font-size: 1.1rem; }
  /* Features */
  .features-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 24px; }
  .feature-card {
    padding: 36px 28px;
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: 20px;
    backdrop-filter: blur(24px);
    transition: all 0.3s ease;
  }
  .feature-card:hover {
    transform: translateY(-6px);
    border-color: var(--primary);
    background: ${isLight ? 'rgba(0,0,0,0.04)' : 'rgba(255,255,255,0.06)'};
  }
  .feature-icon {
    width: 56px; height: 56px;
    border-radius: 14px;
    background: linear-gradient(135deg, var(--primary), var(--accent));
    display: flex; align-items: center; justify-content: center;
    font-size: 1.6rem;
    margin-bottom: 22px;
    box-shadow: 0 0 30px var(--glow);
  }
  .feature-card h3 { font-family: var(--display-font); font-size: 1.4rem; font-weight: 700; margin-bottom: 12px; letter-spacing: -0.02em; }
  .feature-card p { color: var(--muted); font-size: 0.98rem; line-height: 1.65; }
  /* How it works */
  .steps { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 28px; }
  .step { text-align: center; padding: 32px 20px; }
  .step-num {
    font-family: var(--display-font);
    font-size: 4rem;
    font-weight: 900;
    background: linear-gradient(135deg, var(--primary), var(--accent));
    -webkit-background-clip: text; background-clip: text;
    color: transparent;
    line-height: 1;
    margin-bottom: 18px;
  }
  .step h3 { font-family: var(--display-font); font-size: 1.35rem; font-weight: 700; margin-bottom: 12px; }
  .step p { color: var(--muted); font-size: 0.98rem; }
  /* Stats */
  .stats { padding: 80px 6%; background: linear-gradient(135deg, var(--card-bg), transparent); border-top: 1px solid var(--card-border); border-bottom: 1px solid var(--card-border); }
  .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 30px; max-width: 1100px; margin: 0 auto; text-align: center; }
  .stat-num {
    font-family: var(--display-font);
    font-size: clamp(2.5rem, 5vw, 4rem);
    font-weight: 900;
    background: linear-gradient(135deg, var(--primary), var(--accent));
    -webkit-background-clip: text; background-clip: text;
    color: transparent;
    line-height: 1;
    margin-bottom: 10px;
  }
  .stat-label { color: var(--muted); font-size: 0.95rem; text-transform: uppercase; letter-spacing: 0.08em; }
  /* Testimonials */
  .testimonials-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 24px; }
  .testimonial {
    padding: 32px;
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: 20px;
    backdrop-filter: blur(24px);
    transition: all 0.3s ease;
  }
  .testimonial:hover { transform: translateY(-4px); border-color: var(--primary); }
  .stars { color: #fbbf24; font-size: 1.05rem; margin-bottom: 18px; letter-spacing: 2px; }
  .testimonial blockquote { font-style: italic; color: var(--text); font-size: 1.05rem; line-height: 1.6; margin-bottom: 24px; }
  .testimonial-author { display: flex; align-items: center; gap: 14px; }
  .author-avatar {
    width: 44px; height: 44px; border-radius: 50%;
    background: linear-gradient(135deg, var(--primary), var(--accent));
    display: flex; align-items: center; justify-content: center;
    color: white; font-weight: 700;
  }
  .author-name { font-weight: 700; font-size: 0.95rem; }
  .author-role { color: var(--muted); font-size: 0.85rem; }
  /* Pricing */
  .pricing-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 22px; max-width: 1100px; margin: 0 auto; }
  .price-card {
    padding: 40px 32px;
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: 22px;
    backdrop-filter: blur(24px);
    position: relative;
    transition: all 0.3s ease;
  }
  .price-card:hover { transform: translateY(-6px); }
  .price-card.popular {
    border: 2px solid transparent;
    background:
      linear-gradient(${sv.bg}, ${sv.bg}) padding-box,
      linear-gradient(135deg, var(--primary), var(--accent)) border-box;
    transform: scale(1.04);
  }
  .popular-badge {
    position: absolute; top: -12px; left: 50%; transform: translateX(-50%);
    padding: 6px 16px;
    background: linear-gradient(135deg, var(--primary), var(--accent));
    color: white;
    border-radius: 99px;
    font-size: 0.75rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.1em;
  }
  .plan-name { font-family: var(--display-font); font-size: 1.4rem; font-weight: 700; margin-bottom: 14px; }
  .plan-price { font-family: var(--display-font); font-size: 3rem; font-weight: 900; margin-bottom: 28px; letter-spacing: -0.03em; }
  .plan-price .unit { font-size: 1rem; color: var(--muted); font-weight: 500; }
  .plan-features { list-style: none; margin-bottom: 32px; }
  .plan-features li { padding: 8px 0; color: var(--muted); display: flex; align-items: center; gap: 12px; font-size: 0.95rem; }
  .plan-features li::before { content: '✓'; color: var(--primary); font-weight: 700; flex-shrink: 0; }
  .plan-cta {
    display: block; text-align: center; padding: 14px;
    background: var(--card-bg);
    color: var(--text);
    border: 1px solid var(--card-border);
    border-radius: 12px;
    text-decoration: none;
    font-weight: 700;
    transition: all 0.25s;
  }
  .price-card.popular .plan-cta {
    background: linear-gradient(135deg, var(--primary), var(--accent));
    color: white;
    border: none;
    box-shadow: 0 0 30px var(--glow);
  }
  .plan-cta:hover { transform: scale(1.02); }
  /* FAQ */
  .faq-list { max-width: 800px; margin: 0 auto; }
  .faq-item {
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: 16px;
    margin-bottom: 12px;
    overflow: hidden;
    transition: all 0.3s;
  }
  .faq-item.open { border-color: var(--primary); }
  .faq-q {
    padding: 20px 28px;
    cursor: pointer;
    display: flex; justify-content: space-between; align-items: center;
    font-weight: 600;
    font-size: 1.05rem;
    user-select: none;
  }
  .faq-q .arrow { transition: transform 0.3s; color: var(--primary); font-size: 1.4rem; }
  .faq-item.open .arrow { transform: rotate(45deg); }
  .faq-a { max-height: 0; overflow: hidden; transition: max-height 0.4s ease; padding: 0 28px; }
  .faq-item.open .faq-a { max-height: 200px; padding-bottom: 24px; }
  .faq-a p { color: var(--muted); line-height: 1.7; }
  /* Final CTA */
  .final-cta {
    text-align: center;
    background: linear-gradient(135deg, var(--primary), var(--accent));
    border-radius: 32px;
    padding: 80px 6%;
    margin: 0 6%;
    position: relative; overflow: hidden;
  }
  .final-cta h2 { font-family: var(--display-font); font-size: clamp(2rem, 5vw, 3.5rem); font-weight: 900; color: white; letter-spacing: -0.03em; margin-bottom: 18px; }
  .final-cta p { color: rgba(255,255,255,0.85); font-size: 1.15rem; max-width: 540px; margin: 0 auto 32px; }
  .final-cta .btn {
    display: inline-block; padding: 16px 36px;
    background: white; color: var(--primary);
    border-radius: 14px; text-decoration: none; font-weight: 700; font-size: 1rem;
    transition: transform 0.25s;
  }
  .final-cta .btn:hover { transform: scale(1.05); }
  /* Footer */
  footer { padding: 70px 6% 30px; border-top: 1px solid var(--card-border); }
  .footer-grid { display: grid; grid-template-columns: 2fr 1fr 1fr 1.5fr; gap: 40px; margin-bottom: 50px; }
  .footer-brand .logo { margin-bottom: 14px; display: inline-block; font-size: 1.5rem; }
  .footer-brand p { color: var(--muted); font-size: 0.95rem; max-width: 280px; }
  .footer-col h4 { font-size: 0.85rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.12em; margin-bottom: 18px; }
  .footer-col ul { list-style: none; }
  .footer-col li { margin-bottom: 10px; }
  .footer-col a { color: var(--muted); text-decoration: none; font-size: 0.95rem; transition: color 0.2s; }
  .footer-col a:hover { color: var(--primary); }
  .newsletter { display: flex; gap: 8px; margin-top: 14px; }
  .newsletter input {
    flex: 1; padding: 10px 14px;
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: 10px;
    color: var(--text);
    font-family: inherit;
    outline: none;
    font-size: 0.9rem;
  }
  .newsletter input:focus { border-color: var(--primary); }
  .newsletter button {
    padding: 10px 18px;
    background: linear-gradient(135deg, var(--primary), var(--accent));
    color: white;
    border: none;
    border-radius: 10px;
    font-weight: 700; cursor: pointer;
    font-size: 0.9rem;
  }
  .footer-bottom { padding-top: 30px; border-top: 1px solid var(--card-border); display: flex; justify-content: space-between; flex-wrap: wrap; gap: 16px; color: var(--muted); font-size: 0.88rem; }
  /* Animations */
  .fade-in { opacity: 0; transform: translateY(30px); transition: all 0.7s ease; }
  .fade-in.visible { opacity: 1; transform: translateY(0); }
  /* Mobile */
  @media (max-width: 768px) {
    .nav-links { display: none; position: absolute; top: 72px; left: 0; right: 0; background: ${isLight ? 'rgba(250,250,250,0.95)' : 'rgba(5,5,8,0.95)'}; backdrop-filter: blur(24px); flex-direction: column; padding: 24px; gap: 18px; border-bottom: 1px solid var(--card-border); }
    .nav-links.open { display: flex; }
    .hamburger { display: block; }
    .nav-cta { display: none; }
    section { padding: 80px 6%; }
    .footer-grid { grid-template-columns: 1fr; }
    .price-card.popular { transform: none; }
  }
</style>
</head>
<body>
  <div class="orb orb-1"></div>
  <div class="orb orb-2"></div>
  <div class="orb orb-3"></div>

  <nav class="nav">
    <a href="#" class="logo">${ctx.icon} ${ctx.businessName}</a>
    <ul class="nav-links" id="navLinks">
      <li><a href="#features">Features</a></li>
      <li><a href="#how">How it Works</a></li>
      <li><a href="#pricing">Pricing</a></li>
      <li><a href="#faq">FAQ</a></li>
    </ul>
    <a href="#cta" class="nav-cta">Get Started</a>
    <button class="hamburger" onclick="document.getElementById('navLinks').classList.toggle('open')">☰</button>
  </nav>

  <section class="hero">
    <div class="hero-content">
      <div class="eyebrow"><span class="dot"></span> Trusted by 50,000+ teams worldwide</div>
      <h1>The future of <span class="gradient">${ctx.category.toLowerCase()}</span> is here.</h1>
      <p class="subhead">${ctx.tagline} Built for ambitious teams who refuse to settle for ordinary tools.</p>
      <div class="cta-row">
        <a href="#cta" class="btn-primary">Start Free Trial →</a>
        <a href="#how" class="btn-secondary">▶ Watch Demo</a>
      </div>
      <div class="trust-bar">
        <div class="avatars">
          <div class="avatar">SC</div>
          <div class="avatar">MJ</div>
          <div class="avatar">PP</div>
          <div class="avatar">RK</div>
        </div>
        <span style="color:#fbbf24">★★★★★</span>
        <span>4.9/5 from 12,000+ reviews</span>
      </div>
    </div>
  </section>

  <div class="logo-bar">
    <p>Trusted by teams at</p>
    <div class="logo-row">
      <span>STRIPE</span><span>LINEAR</span><span>FIGMA</span><span>VERCEL</span><span>NOTION</span>
    </div>
  </div>

  <section id="features">
    <div class="container">
      <div class="section-head fade-in">
        <div class="section-tag">Features</div>
        <h2>Everything you need.<br>Nothing you don't.</h2>
        <p>Six powerful capabilities that make ${ctx.businessName} the only tool you'll need.</p>
      </div>
      <div class="features-grid">
        ${features.map(f => `
        <div class="feature-card fade-in">
          <div class="feature-icon">${f.icon}</div>
          <h3>${f.title}</h3>
          <p>${f.desc}</p>
        </div>`).join('')}
      </div>
    </div>
  </section>

  <section id="how">
    <div class="container">
      <div class="section-head fade-in">
        <div class="section-tag">How it Works</div>
        <h2>Get started in 3 simple steps</h2>
        <p>From signup to your first win in under 10 minutes. We promise.</p>
      </div>
      <div class="steps">
        <div class="step fade-in"><div class="step-num">01</div><h3>Sign up</h3><p>Create your account in seconds. No credit card required, ever.</p></div>
        <div class="step fade-in"><div class="step-num">02</div><h3>Customize</h3><p>Tailor everything to your workflow with our guided onboarding flow.</p></div>
        <div class="step fade-in"><div class="step-num">03</div><h3>Launch</h3><p>Hit go and watch the magic happen. Real results from day one.</p></div>
      </div>
    </div>
  </section>

  <section class="stats">
    <div class="stats-grid">
      ${stats.map(s => `<div class="fade-in"><div class="stat-num" data-target="${s.value}">0${s.suffix}</div><div class="stat-label">${s.label}</div></div>`).join('')}
    </div>
  </section>

  <section id="testimonials">
    <div class="container">
      <div class="section-head fade-in">
        <div class="section-tag">Testimonials</div>
        <h2>Loved by teams everywhere</h2>
        <p>Don't take our word for it. Here's what our customers say.</p>
      </div>
      <div class="testimonials-grid">
        ${testimonials.map(t => `
        <div class="testimonial fade-in">
          <div class="stars">★★★★★</div>
          <blockquote>"${t.quote}"</blockquote>
          <div class="testimonial-author">
            <div class="author-avatar">${t.name.split(' ').map(n=>n[0]).join('')}</div>
            <div>
              <div class="author-name">${t.name}</div>
              <div class="author-role">${t.role}</div>
            </div>
          </div>
        </div>`).join('')}
      </div>
    </div>
  </section>

  <section id="pricing">
    <div class="container">
      <div class="section-head fade-in">
        <div class="section-tag">Pricing</div>
        <h2>Simple, transparent pricing</h2>
        <p>Pick the plan that fits. Upgrade, downgrade, or cancel anytime.</p>
      </div>
      <div class="pricing-grid">
        ${pricing.map(p => `
        <div class="price-card ${p.popular ? 'popular' : ''} fade-in">
          ${p.popular ? '<div class="popular-badge">Most Popular</div>' : ''}
          <div class="plan-name">${p.name}</div>
          <div class="plan-price">$${p.price}<span class="unit">${priceUnit}</span></div>
          <ul class="plan-features">
            ${p.features.map(f => `<li>${f}</li>`).join('')}
          </ul>
          <a href="#cta" class="plan-cta">Get Started</a>
        </div>`).join('')}
      </div>
    </div>
  </section>

  <section id="faq">
    <div class="container">
      <div class="section-head fade-in">
        <div class="section-tag">FAQ</div>
        <h2>Frequently asked questions</h2>
        <p>Everything you need to know. Can't find an answer? Reach out anytime.</p>
      </div>
      <div class="faq-list">
        ${faqs.map((f, i) => `
        <div class="faq-item ${i === 0 ? 'open' : ''} fade-in">
          <div class="faq-q" onclick="this.parentElement.classList.toggle('open')">
            <span>${f.q}</span><span class="arrow">+</span>
          </div>
          <div class="faq-a"><p>${f.a}</p></div>
        </div>`).join('')}
      </div>
    </div>
  </section>

  <section id="cta">
    <div class="final-cta fade-in">
      <h2>Ready to transform your workflow?</h2>
      <p>Join 50,000+ teams already using ${ctx.businessName}. Start free today, no credit card needed.</p>
      <a href="#" class="btn">Start Your Free Trial →</a>
    </div>
  </section>

  <footer>
    <div class="footer-grid">
      <div class="footer-brand">
        <a href="#" class="logo">${ctx.icon} ${ctx.businessName}</a>
        <p>${ctx.tagline}</p>
      </div>
      <div class="footer-col">
        <h4>Product</h4>
        <ul><li><a href="#features">Features</a></li><li><a href="#pricing">Pricing</a></li><li><a href="#">Changelog</a></li><li><a href="#">Roadmap</a></li></ul>
      </div>
      <div class="footer-col">
        <h4>Company</h4>
        <ul><li><a href="#">About</a></li><li><a href="#">Careers</a></li><li><a href="#">Press</a></li><li><a href="#">Contact</a></li></ul>
      </div>
      <div class="footer-col">
        <h4>Newsletter</h4>
        <p style="color:var(--muted);font-size:0.9rem;">Get product updates and tips, monthly.</p>
        <div class="newsletter"><input type="email" placeholder="you@email.com"><button>Join</button></div>
      </div>
    </div>
    <div class="footer-bottom">
      <span>© 2026 ${ctx.businessName}. All rights reserved.</span>
      <span><a href="#" style="color:var(--muted);text-decoration:none;margin-right:18px;">Privacy</a><a href="#" style="color:var(--muted);text-decoration:none;">Terms</a></span>
    </div>
  </footer>

  <script>
    // Fade-in on scroll
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
    }, { threshold: 0.12 });
    document.querySelectorAll('.fade-in').forEach(el => obs.observe(el));

    // CountUp for stats
    const countObs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const el = e.target;
        const target = parseInt(el.dataset.target, 10);
        const suffix = el.textContent.replace(/[0-9]/g, '');
        let n = 0;
        const step = Math.max(1, Math.ceil(target / 40));
        const t = setInterval(() => {
          n += step;
          if (n >= target) { n = target; clearInterval(t); }
          el.textContent = n + suffix;
        }, 30);
        countObs.unobserve(el);
      });
    }, { threshold: 0.5 });
    document.querySelectorAll('.stat-num').forEach(el => countObs.observe(el));
  </script>
</body>
</html>`;
}
