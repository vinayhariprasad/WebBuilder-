import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PenTool, ArrowLeft, Sparkles, Loader2, ChevronDown, ChevronUp, Copy, CheckCheck } from 'lucide-react'
import toast from 'react-hot-toast'

const TONES = ['professional','friendly','luxury','technical','bold','casual','authoritative','playful']

export default function CopywriterPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ businessName: '', product: '', audience: '', differentiator: '', tone: 'professional' })
  const [loading, setLoading] = useState(false)
  const [copy, setCopy] = useState(null)
  const [expanded, setExpanded] = useState('hero')
  const [copiedKey, setCopiedKey] = useState(null)

  const handleGenerate = async () => {
    if (!form.product.trim()) return toast.error('Describe your product/service')
    setLoading(true)
    try {
      const res = await fetch('/api/copy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setCopy(data.copy)
      toast.success('Copy generated!')
      setExpanded('hero')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  const copyText = (text, key) => {
    navigator.clipboard.writeText(text)
    setCopiedKey(key)
    toast.success('Copied!')
    setTimeout(() => setCopiedKey(null), 2000)
  }

  const buildWithCopy = () => {
    if (!copy) return
    const prompt = `${form.businessName ? form.businessName + ' — ' : ''}${form.product}. 
Hero: "${copy.hero.headline}" — ${copy.hero.subheadline}
Features: ${copy.features.map(f => f.title).join(', ')}
Use this exact copy throughout the website.`
    navigate('/build', { state: { template: { prompt, style: 'glassmorphism', color: 'purple' }, copy } })
  }

  const Section = ({ id, title, children }) => (
    <div style={{ borderRadius: '14px', background: 'var(--surface)', border: '1px solid var(--border)', overflow: 'hidden' }}>
      <button onClick={() => setExpanded(expanded === id ? null : id)}
        style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}>
        <span style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: '0.9rem', color: 'var(--text)' }}>{title}</span>
        {expanded === id ? <ChevronUp size={15} style={{ color: 'var(--text-3)' }} /> : <ChevronDown size={15} style={{ color: 'var(--text-3)' }} />}
      </button>
      {expanded === id && <div style={{ padding: '0 16px 16px', borderTop: '1px solid var(--border)' }}>{children}</div>}
    </div>
  )

  const CopyField = ({ label, value, id }) => (
    <div style={{ marginTop: '12px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
        <span style={{ color: 'var(--text-3)', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</span>
        <button onClick={() => copyText(value, id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.72rem', fontFamily: 'DM Sans,sans-serif' }}>
          {copiedKey === id ? <CheckCheck size={12} style={{ color: '#4ade80' }} /> : <Copy size={12} />}
          {copiedKey === id ? 'Copied' : 'Copy'}
        </button>
      </div>
      <p style={{ color: 'var(--text)', fontSize: '0.875rem', lineHeight: 1.6, padding: '10px 12px', borderRadius: '10px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)' }}>{value}</p>
    </div>
  )

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', padding: '40px 24px' }}>
      <div style={{ maxWidth: '860px', margin: '0 auto' }}>
        <button onClick={() => navigate('/dashboard')} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)', fontSize: '0.875rem', marginBottom: '32px', fontFamily: 'DM Sans,sans-serif' }}
          onMouseOver={e => e.currentTarget.style.color = 'var(--text)'} onMouseOut={e => e.currentTarget.style.color = 'var(--text-3)'}>
          <ArrowLeft size={15} /> Back to Dashboard
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
          <div style={{ width: '44px', height: '44px', borderRadius: '14px', background: 'linear-gradient(135deg,#db2777,#f97316)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <PenTool size={22} color="white" />
          </div>
          <h1 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: '1.8rem' }}>AI Copywriter</h1>
        </div>
        <p style={{ color: 'var(--text-2)', marginBottom: '32px', fontSize: '1rem' }}>Generate professional website copy before building. Headlines, features, testimonials, pricing, FAQ — all crafted by AI.</p>

        <div style={{ display: 'grid', gridTemplateColumns: copy ? '1fr 1fr' : '1fr', gap: '24px' }}>
          {/* Form */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ padding: '24px', borderRadius: '18px', background: 'var(--surface)', border: '1px solid var(--border)' }}>
              <h2 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: '1rem', marginBottom: '20px' }}>Tell us about your business</h2>
              {[
                { key: 'businessName', label: 'Business Name', placeholder: 'e.g. Acme Corp', type: 'input' },
                { key: 'product', label: 'Product / Service *', placeholder: 'e.g. AI-powered project management software for remote teams', type: 'textarea' },
                { key: 'audience', label: 'Target Audience', placeholder: 'e.g. startup founders, freelancers, enterprise teams', type: 'input' },
                { key: 'differentiator', label: 'What makes you different?', placeholder: 'e.g. 10x faster than competitors, built by ex-Google engineers', type: 'textarea' },
              ].map(({ key, label, placeholder, type }) => (
                <div key={key} style={{ marginBottom: '14px' }}>
                  <label style={{ display: 'block', color: 'var(--text-3)', fontSize: '0.78rem', fontWeight: 500, marginBottom: '6px' }}>{label}</label>
                  {type === 'textarea'
                    ? <textarea className="input" placeholder={placeholder} rows={2} value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} style={{ resize: 'none' }} />
                    : <input className="input" placeholder={placeholder} value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} />
                  }
                </div>
              ))}

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', color: 'var(--text-3)', fontSize: '0.78rem', fontWeight: 500, marginBottom: '8px' }}>Tone of Voice</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {TONES.map(t => (
                    <button key={t} onClick={() => setForm(f => ({ ...f, tone: t }))}
                      style={{ padding: '5px 12px', borderRadius: '99px', fontSize: '0.78rem', fontFamily: 'DM Sans,sans-serif', cursor: 'pointer', transition: 'all 0.2s', textTransform: 'capitalize',
                        background: form.tone === t ? 'rgba(219,39,119,0.15)' : 'transparent',
                        border: `1px solid ${form.tone === t ? 'rgba(219,39,119,0.4)' : 'var(--border)'}`,
                        color: form.tone === t ? '#f472b6' : 'var(--text-3)' }}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <button onClick={handleGenerate} disabled={loading || !form.product.trim()} className="btn-primary"
                style={{ width: '100%', padding: '13px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                {loading ? <><Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> Generating copy...</> : <><PenTool size={16} /> Generate Copy</>}
              </button>
            </div>
          </div>

          {/* Copy output */}
          {copy && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                <h2 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: '1rem' }}>Generated Copy</h2>
                <button onClick={buildWithCopy} className="btn-primary" style={{ padding: '8px 18px', fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Sparkles size={13} /> Build Website
                </button>
              </div>

              <Section id="hero" title="🎯 Hero Section">
                <CopyField label="Eyebrow" value={copy.hero.eyebrow} id="eyebrow" />
                <CopyField label="Headline" value={copy.hero.headline} id="headline" />
                <CopyField label="Subheadline" value={copy.hero.subheadline} id="sub" />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '12px' }}>
                  <CopyField label="Primary CTA" value={copy.hero.cta_primary} id="cta1" />
                  <CopyField label="Secondary CTA" value={copy.hero.cta_secondary} id="cta2" />
                </div>
                <CopyField label="Social Proof" value={copy.hero.social_proof} id="proof" />
              </Section>

              <Section id="features" title="⚡ Features">
                {copy.features?.map((f, i) => (
                  <div key={i} style={{ marginTop: '12px', padding: '12px', borderRadius: '10px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <span>{f.icon}</span>
                      <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>{f.title}</span>
                    </div>
                    <p style={{ color: 'var(--text-2)', fontSize: '0.8rem', lineHeight: 1.6 }}>{f.description}</p>
                  </div>
                ))}
              </Section>

              <Section id="stats" title="📊 Stats">
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '12px' }}>
                  {copy.stats?.map((s, i) => (
                    <div key={i} style={{ padding: '12px', borderRadius: '10px', background: 'rgba(109,40,217,0.08)', border: '1px solid rgba(109,40,217,0.15)', textAlign: 'center' }}>
                      <div style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: '1.3rem', color: 'var(--accent-light)' }}>{s.value}</div>
                      <div style={{ color: 'var(--text-3)', fontSize: '0.75rem' }}>{s.label}</div>
                    </div>
                  ))}
                </div>
              </Section>

              <Section id="testimonials" title="⭐ Testimonials">
                {copy.testimonials?.map((t, i) => (
                  <div key={i} style={{ marginTop: '12px', padding: '12px', borderRadius: '10px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)' }}>
                    <p style={{ color: 'var(--text-2)', fontSize: '0.82rem', fontStyle: 'italic', marginBottom: '8px' }}>"{t.quote}"</p>
                    <div style={{ color: 'var(--text-3)', fontSize: '0.75rem' }}>{t.name} · {t.role}, {t.company}</div>
                  </div>
                ))}
              </Section>

              <Section id="pricing" title="💰 Pricing">
                {copy.pricing?.map((p, i) => (
                  <div key={i} style={{ marginTop: '12px', padding: '12px', borderRadius: '10px', background: p.popular ? 'rgba(109,40,217,0.08)' : 'rgba(255,255,255,0.02)', border: `1px solid ${p.popular ? 'rgba(109,40,217,0.3)' : 'var(--border)'}` }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <span style={{ fontWeight: 700, fontSize: '0.875rem' }}>{p.name}</span>
                      <span style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, color: 'var(--accent-light)' }}>{p.price}{p.period}</span>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                      {p.features?.slice(0, 3).map((f, j) => <span key={j} style={{ fontSize: '0.72rem', color: 'var(--text-3)' }}>✓ {f}</span>)}
                    </div>
                  </div>
                ))}
              </Section>

              <Section id="faq" title="❓ FAQ">
                {copy.faq?.map((f, i) => (
                  <div key={i} style={{ marginTop: '10px' }}>
                    <p style={{ fontWeight: 600, fontSize: '0.82rem', marginBottom: '4px' }}>{f.question}</p>
                    <p style={{ color: 'var(--text-2)', fontSize: '0.8rem', lineHeight: 1.6 }}>{f.answer}</p>
                  </div>
                ))}
              </Section>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
