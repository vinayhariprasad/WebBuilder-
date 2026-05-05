import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Globe, ArrowRight, Sparkles, Link, Loader2, CheckCircle2, AlertCircle, ArrowLeft } from 'lucide-react'
import toast from 'react-hot-toast'

export default function ImportPage() {
  const navigate = useNavigate()
  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  const handleImport = async () => {
    if (!url.trim()) return toast.error('Enter a URL')
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const res = await fetch('/api/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim() }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setResult(data)
      toast.success('Website analyzed!')
    } catch (err) {
      setError(err.message)
      toast.error('Import failed: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleBuildFromImport = (style = 'glassmorphism') => {
    if (!result) return
    navigate('/build', { state: { template: { prompt: result.suggestedPrompt, style, color: 'purple' } } })
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', padding: '40px 24px' }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        {/* Back */}
        <button onClick={() => navigate('/dashboard')} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)', fontSize: '0.875rem', marginBottom: '32px', fontFamily: 'DM Sans,sans-serif' }}
          onMouseOver={e => e.currentTarget.style.color = 'var(--text)'} onMouseOut={e => e.currentTarget.style.color = 'var(--text-3)'}>
          <ArrowLeft size={15} /> Back to Dashboard
        </button>

        <div className="animate-fade-up" style={{ marginBottom: '40px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
            <div style={{ width: '44px', height: '44px', borderRadius: '14px', background: 'linear-gradient(135deg,#2563eb,#06b6d4)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Globe size={22} color="white" />
            </div>
            <h1 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: '1.8rem' }}>Import & Redesign</h1>
          </div>
          <p style={{ color: 'var(--text-2)', fontSize: '1rem', lineHeight: 1.6 }}>
            Paste any website URL. WebSage will analyze the content, extract your business info, and rebuild it as a stunning modern website.
          </p>
        </div>

        {/* URL Input */}
        <div className="animate-fade-up delay-100" style={{ marginBottom: '32px' }}>
          <div style={{ display: 'flex', gap: '12px' }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <Link size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)' }} />
              <input
                className="input"
                style={{ paddingLeft: '42px', fontSize: '0.95rem', padding: '14px 14px 14px 42px' }}
                placeholder="https://yourwebsite.com"
                value={url}
                onChange={e => setUrl(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleImport()}
              />
            </div>
            <button onClick={handleImport} disabled={loading} className="btn-primary"
              style={{ padding: '14px 28px', display: 'flex', alignItems: 'center', gap: '8px', whiteSpace: 'nowrap' }}>
              {loading ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : <Globe size={16} />}
              {loading ? 'Analyzing...' : 'Analyze Site'}
            </button>
          </div>
          <p style={{ color: 'var(--text-3)', fontSize: '0.78rem', marginTop: '8px' }}>
            Works with any public website. Analysis takes 5–10 seconds.
          </p>
        </div>

        {/* Error */}
        {error && (
          <div style={{ padding: '16px', borderRadius: '12px', background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.2)', display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px' }}>
            <AlertCircle size={18} style={{ color: '#f87171', flexShrink: 0 }} />
            <p style={{ color: '#f87171', fontSize: '0.875rem' }}>{error}</p>
          </div>
        )}

        {/* Result */}
        {result && (
          <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Success banner */}
            <div style={{ padding: '16px', borderRadius: '14px', background: 'rgba(74,222,128,0.08)', border: '1px solid rgba(74,222,128,0.2)', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <CheckCircle2 size={18} style={{ color: '#4ade80', flexShrink: 0 }} />
              <div>
                <p style={{ color: '#4ade80', fontWeight: 600, fontSize: '0.875rem' }}>Website analyzed successfully!</p>
                <p style={{ color: 'var(--text-2)', fontSize: '0.8rem' }}>{result.url}</p>
              </div>
            </div>

            {/* Extracted info */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              {[
                { label: 'Business Name', value: result.businessName },
                { label: 'Business Type', value: result.businessType },
                { label: 'Target Audience', value: result.targetAudience },
                { label: 'Tone', value: result.tone },
              ].map(({ label, value }) => value && (
                <div key={label} style={{ padding: '14px', borderRadius: '12px', background: 'var(--surface)', border: '1px solid var(--border)' }}>
                  <p style={{ color: 'var(--text-3)', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '4px' }}>{label}</p>
                  <p style={{ color: 'var(--text)', fontSize: '0.875rem', fontWeight: 500 }}>{value}</p>
                </div>
              ))}
            </div>

            {/* Tagline */}
            {result.tagline && (
              <div style={{ padding: '14px', borderRadius: '12px', background: 'var(--surface)', border: '1px solid var(--border)' }}>
                <p style={{ color: 'var(--text-3)', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '4px' }}>Value Proposition</p>
                <p style={{ color: 'var(--text)', fontSize: '0.9rem', fontStyle: 'italic' }}>"{result.tagline}"</p>
              </div>
            )}

            {/* Services */}
            {result.services?.length > 0 && (
              <div style={{ padding: '14px', borderRadius: '12px', background: 'var(--surface)', border: '1px solid var(--border)' }}>
                <p style={{ color: 'var(--text-3)', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '8px' }}>Services Detected</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {result.services.map((s, i) => (
                    <span key={i} style={{ padding: '4px 12px', borderRadius: '99px', background: 'rgba(109,40,217,0.1)', border: '1px solid rgba(109,40,217,0.2)', color: 'var(--accent-light)', fontSize: '0.78rem' }}>{s}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Suggested prompt */}
            <div style={{ padding: '16px', borderRadius: '14px', background: 'rgba(109,40,217,0.06)', border: '1px solid rgba(109,40,217,0.15)' }}>
              <p style={{ color: 'var(--text-3)', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '8px' }}>Generated Build Prompt</p>
              <p style={{ color: 'var(--text-2)', fontSize: '0.85rem', lineHeight: 1.6 }}>{result.suggestedPrompt}</p>
            </div>

            {/* Style selection & build */}
            <div style={{ padding: '20px', borderRadius: '16px', background: 'var(--surface)', border: '1px solid var(--border)' }}>
              <p style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: '0.95rem', marginBottom: '16px' }}>Choose a style and rebuild</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '8px' }}>
                {[
                  { style: 'glassmorphism', label: '🪟 Glassmorphism', desc: 'Dark, blurred glass' },
                  { style: 'minimal', label: '○ Minimal', desc: 'Clean & white' },
                  { style: 'bold', label: '◆ Bold', desc: 'High contrast' },
                  { style: 'corporate', label: '▣ Corporate', desc: 'Professional' },
                  { style: 'dark', label: '◉ Dark Tech', desc: 'Neon accents' },
                ].map(({ style, label, desc }) => (
                  <button key={style} onClick={() => handleBuildFromImport(style)}
                    style={{ padding: '12px', borderRadius: '12px', background: 'transparent', border: '1px solid var(--border)', cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s' }}
                    onMouseOver={e => { e.currentTarget.style.borderColor = 'rgba(109,40,217,0.4)'; e.currentTarget.style.background = 'rgba(109,40,217,0.06)' }}
                    onMouseOut={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'transparent' }}>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text)', marginBottom: '3px' }}>{label}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>{desc}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--accent-light)', fontSize: '0.72rem', marginTop: '6px' }}>
                      <Sparkles size={10} /> Build this style
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* How it works */}
        {!result && !loading && (
          <div className="animate-fade-up delay-200" style={{ marginTop: '40px' }}>
            <p style={{ color: 'var(--text-3)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '16px' }}>How it works</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
              {[
                { step: '01', title: 'Paste URL', desc: 'Enter any public website URL' },
                { step: '02', title: 'AI Analyzes', desc: 'We extract business info, copy, and structure' },
                { step: '03', title: 'Choose Style', desc: 'Pick a design direction' },
                { step: '04', title: 'Get New Site', desc: 'Receive a stunning modern redesign' },
              ].map(({ step, title, desc }) => (
                <div key={step} style={{ padding: '16px', borderRadius: '14px', background: 'var(--surface)', border: '1px solid var(--border)' }}>
                  <div style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: '1.4rem', background: 'linear-gradient(135deg,#a78bfa,#f472b6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '8px' }}>{step}</div>
                  <div style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: '4px' }}>{title}</div>
                  <div style={{ color: 'var(--text-3)', fontSize: '0.8rem' }}>{desc}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
