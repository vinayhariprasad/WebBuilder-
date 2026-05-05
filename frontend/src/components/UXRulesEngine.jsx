import { useState, useEffect } from 'react'
import { Lightbulb, X, AlertTriangle, CheckCircle2, Info, ChevronDown, ChevronUp, Zap } from 'lucide-react'

const RULES = [
  { id: 'no-cta', severity: 'high', category: 'Conversion', check: (h) => !h.includes('button') && !h.includes('btn'), message: 'No call-to-action buttons found', fix: 'Add at least one prominent CTA button in your hero section to guide visitors toward conversion.' },
  { id: 'no-title', severity: 'high', category: 'SEO', check: (h) => !h.includes('<title>'), message: 'Missing page title tag', fix: 'Add a descriptive <title> tag. This is critical for SEO and browser tab display.' },
  { id: 'no-meta', severity: 'medium', category: 'SEO', check: (h) => !h.includes('meta name="description"'), message: 'Missing meta description', fix: 'Add a <meta name="description"> tag with 120-155 characters describing your page content.' },
  { id: 'no-h1', severity: 'high', category: 'SEO', check: (h) => !h.includes('<h1'), message: 'No H1 heading found', fix: 'Add exactly one <h1> element as your primary headline. This is essential for SEO hierarchy.' },
  { id: 'multiple-h1', severity: 'medium', category: 'SEO', check: (h) => (h.match(/<h1/gi)||[]).length > 1, message: 'Multiple H1 tags detected', fix: 'Use only one <h1> per page. Demote extra H1s to H2 or H3.' },
  { id: 'no-nav', severity: 'medium', category: 'UX', check: (h) => !h.includes('<nav'), message: 'No navigation element found', fix: 'Add a <nav> element to help users navigate between sections. Include clear menu items.' },
  { id: 'no-footer', severity: 'low', category: 'UX', check: (h) => !h.includes('<footer'), message: 'No footer section found', fix: 'Add a footer with contact info, social links, and legal links. Users expect footers on professional sites.' },
  { id: 'no-alt', severity: 'medium', category: 'Accessibility', check: (h) => h.includes('<img ') && !h.includes('alt='), message: 'Images missing alt attributes', fix: 'Add alt="" attributes to all images. This is required for accessibility and SEO.' },
  { id: 'no-viewport', severity: 'high', category: 'Mobile', check: (h) => !h.includes('viewport'), message: 'Missing viewport meta tag', fix: 'Add <meta name="viewport" content="width=device-width, initial-scale=1.0"> for proper mobile rendering.' },
  { id: 'no-responsive', severity: 'medium', category: 'Mobile', check: (h) => !h.includes('@media') && !h.includes('min-width') && !h.includes('max-width') && !h.includes('auto-fit') && !h.includes('flex-wrap'), message: 'No responsive CSS detected', fix: 'Add media queries or CSS Grid/Flexbox to ensure your layout works on all screen sizes.' },
  { id: 'no-form-labels', severity: 'medium', category: 'Accessibility', check: (h) => h.includes('<input') && !h.includes('<label'), message: 'Form inputs missing labels', fix: 'Add <label> elements for all form inputs. This is required for screen reader accessibility.' },
  { id: 'low-contrast', severity: 'low', category: 'Accessibility', check: (h) => h.includes('color:#fff') && h.includes('background:#fff'), message: 'Potential low contrast detected', fix: 'Ensure text has sufficient contrast ratio (4.5:1 for normal text, 3:1 for large text) against backgrounds.' },
  { id: 'no-testimonials', severity: 'low', category: 'Conversion', check: (h) => !h.toLowerCase().includes('testimonial') && !h.toLowerCase().includes('review') && !h.toLowerCase().includes('trust'), message: 'No social proof or testimonials', fix: 'Add customer testimonials, reviews, or trust badges to increase credibility and conversion rate.' },
  { id: 'no-pricing', severity: 'low', category: 'Conversion', check: (h) => !h.toLowerCase().includes('price') && !h.toLowerCase().includes('pricing') && !h.toLowerCase().includes('plan'), message: 'No pricing information found', fix: 'Consider adding clear pricing information. Transparent pricing builds trust and reduces friction.' },
  { id: 'long-paragraphs', severity: 'low', category: 'Readability', check: (h) => { const paras = h.match(/<p[^>]*>([^<]{300,})<\/p>/gi); return paras && paras.length > 0 }, message: 'Very long paragraphs detected', fix: 'Break long paragraphs into shorter chunks (3-5 sentences max). Use bullet points for lists of items.' },
  { id: 'no-og', severity: 'low', category: 'SEO', check: (h) => !h.includes('og:title'), message: 'Missing Open Graph tags', fix: 'Add og:title, og:description, and og:image meta tags for better social media sharing previews.' },
  { id: 'no-animation', severity: 'low', category: 'UX', check: (h) => !h.includes('transition') && !h.includes('animation') && !h.includes('@keyframes'), message: 'No animations or transitions detected', fix: 'Add subtle hover transitions and scroll animations. They make the site feel alive and professional.' },
  { id: 'no-schema', severity: 'low', category: 'SEO', check: (h) => !h.includes('application/ld+json'), message: 'No structured data (JSON-LD)', fix: 'Add JSON-LD schema markup for your business type. This helps search engines understand your content.' },
]

const SEV_CONFIG = {
  high:   { color: '#f87171', bg: 'rgba(248,113,113,0.08)', border: 'rgba(248,113,113,0.2)', label: 'Critical' },
  medium: { color: '#fbbf24', bg: 'rgba(251,191,36,0.08)',  border: 'rgba(251,191,36,0.2)',  label: 'Warning' },
  low:    { color: '#60a5fa', bg: 'rgba(96,165,250,0.08)',  border: 'rgba(96,165,250,0.2)',  label: 'Info' },
}

export default function UXRulesEngine({ html, onFix, onClose }) {
  const [issues, setIssues] = useState([])
  const [passes, setPasses] = useState([])
  const [expanded, setExpanded] = useState(null)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    if (!html) return
    const found = []
    const passed = []
    RULES.forEach(rule => {
      if (rule.check(html)) found.push(rule)
      else passed.push(rule)
    })
    setIssues(found)
    setPasses(passed)
  }, [html])

  const score = Math.round((passes.length / RULES.length) * 100)
  const criticals = issues.filter(i => i.severity === 'high').length
  const warnings = issues.filter(i => i.severity === 'medium').length

  const filtered = filter === 'all' ? issues : issues.filter(i => i.severity === filter || i.category.toLowerCase() === filter)

  const categories = [...new Set(RULES.map(r => r.category))]

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: '#080810' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Lightbulb size={15} style={{ color: '#fbbf24' }} />
          <span style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: '0.88rem' }}>UX Rules Engine</span>
        </div>
        <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)', padding: '4px', borderRadius: '6px' }}
          onMouseOver={e => e.currentTarget.style.color = 'var(--text)'} onMouseOut={e => e.currentTarget.style.color = 'var(--text-3)'}>
          <X size={15} />
        </button>
      </div>

      {!html ? (
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-3)', fontSize: '0.82rem', textAlign: 'center', padding: '20px' }}>
          Build a website first to run the UX analysis.
        </div>
      ) : (
        <>
          {/* Score summary */}
          <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '10px' }}>
              {/* Score ring */}
              <div style={{ position: 'relative', width: '52px', height: '52px', flexShrink: 0 }}>
                <svg width="52" height="52" style={{ transform: 'rotate(-90deg)' }}>
                  <circle cx="26" cy="26" r="20" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="4" />
                  <circle cx="26" cy="26" r="20" fill="none" stroke={score >= 80 ? '#4ade80' : score >= 60 ? '#fbbf24' : '#f87171'} strokeWidth="4"
                    strokeDasharray={`${2 * Math.PI * 20}`} strokeDashoffset={`${2 * Math.PI * 20 * (1 - score / 100)}`} strokeLinecap="round" style={{ transition: 'stroke-dashoffset 0.8s ease' }} />
                </svg>
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: '0.85rem', color: score >= 80 ? '#4ade80' : score >= 60 ? '#fbbf24' : '#f87171' }}>{score}</div>
              </div>
              <div>
                <div style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: '0.9rem', marginBottom: '4px' }}>UX Quality Score</div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {criticals > 0 && <span style={{ padding: '2px 8px', borderRadius: '6px', background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.2)', color: '#f87171', fontSize: '0.7rem' }}>{criticals} Critical</span>}
                  {warnings > 0 && <span style={{ padding: '2px 8px', borderRadius: '6px', background: 'rgba(251,191,36,0.1)', border: '1px solid rgba(251,191,36,0.2)', color: '#fbbf24', fontSize: '0.7rem' }}>{warnings} Warning</span>}
                  <span style={{ padding: '2px 8px', borderRadius: '6px', background: 'rgba(74,222,128,0.1)', border: '1px solid rgba(74,222,128,0.2)', color: '#4ade80', fontSize: '0.7rem' }}>{passes.length} Passed</span>
                </div>
              </div>
            </div>

            {/* Filter chips */}
            <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
              {['all', 'high', 'medium', 'low', ...categories].map(f => (
                <button key={f} onClick={() => setFilter(f)}
                  style={{ padding: '3px 8px', borderRadius: '6px', fontSize: '0.68rem', fontFamily: 'DM Sans,sans-serif', cursor: 'pointer', border: `1px solid ${filter === f ? 'rgba(251,191,36,0.4)' : 'var(--border)'}`, background: filter === f ? 'rgba(251,191,36,0.1)' : 'transparent', color: filter === f ? '#fbbf24' : 'var(--text-3)', transition: 'all 0.2s', textTransform: 'capitalize' }}>
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: '10px' }}>
            {filtered.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '24px', color: '#4ade80', fontSize: '0.82rem' }}>
                <CheckCircle2 size={24} style={{ margin: '0 auto 8px', display: 'block' }} />
                No issues in this category!
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {filtered.map(issue => {
                  const s = SEV_CONFIG[issue.severity]
                  const isExp = expanded === issue.id
                  return (
                    <div key={issue.id} style={{ borderRadius: '10px', background: s.bg, border: `1px solid ${s.border}`, overflow: 'hidden' }}>
                      <button onClick={() => setExpanded(isExp ? null : issue.id)}
                        style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 12px', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}>
                        <AlertTriangle size={13} style={{ color: s.color, flexShrink: 0 }} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: '0.8rem', fontWeight: 600, color: s.color, marginBottom: '2px' }}>{issue.message}</div>
                          <div style={{ display: 'flex', gap: '6px' }}>
                            <span style={{ fontSize: '0.68rem', color: 'var(--text-3)' }}>{issue.category}</span>
                            <span style={{ fontSize: '0.68rem', color: s.color, opacity: 0.7 }}>· {s.label}</span>
                          </div>
                        </div>
                        {isExp ? <ChevronUp size={12} style={{ color: s.color, flexShrink: 0 }} /> : <ChevronDown size={12} style={{ color: s.color, flexShrink: 0 }} />}
                      </button>
                      {isExp && (
                        <div style={{ padding: '0 12px 12px', borderTop: `1px solid ${s.border}` }}>
                          <p style={{ color: 'var(--text-2)', fontSize: '0.78rem', lineHeight: 1.65, margin: '10px 0' }}>{issue.fix}</p>
                          {onFix && (
                            <button onClick={() => onFix(issue.fix)}
                              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 12px', borderRadius: '8px', background: 'rgba(0,0,0,0.2)', border: `1px solid ${s.border}`, cursor: 'pointer', fontSize: '0.75rem', color: s.color, fontFamily: 'DM Sans,sans-serif', transition: 'all 0.2s' }}>
                              <Zap size={11} /> Auto-fix with AI
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}

            {/* Passes */}
            {passes.length > 0 && (
              <div style={{ marginTop: '12px' }}>
                <p style={{ color: 'var(--text-3)', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '8px' }}>Passed ({passes.length})</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  {passes.slice(0, 6).map(p => (
                    <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 10px', borderRadius: '8px', background: 'rgba(74,222,128,0.04)', border: '1px solid rgba(74,222,128,0.1)' }}>
                      <CheckCircle2 size={12} style={{ color: '#4ade80', flexShrink: 0 }} />
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>{p.message.replace('No ', 'Has ').replace('Missing ', 'Has ')}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
