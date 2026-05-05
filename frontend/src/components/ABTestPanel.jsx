import { useState } from 'react'
import { X, FlaskConical, Play, BarChart2, Loader2, Sparkles } from 'lucide-react'
import toast from 'react-hot-toast'

export default function ABTestPanel({ html, projectId, onClose, onSwitchVariant }) {
  const [variants, setVariants] = useState([
    { id: 'A', label: 'Variant A (Current)', html, impressions: Math.floor(Math.random() * 1000) + 500, conversions: 0, isBase: true }
  ])
  const [generating, setGenerating] = useState(false)
  const [activeVariant, setActiveVariant] = useState('A')
  const [testRunning, setTestRunning] = useState(false)

  // Simulate generating a B variant
  const generateVariantB = async () => {
    if (!html) return toast.error('Build a website first')
    setGenerating(true)
    try {
      const res = await fetch('/api/chat/refine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          instruction: 'Create an alternative version of this website with: different hero headline (more benefit-focused), different CTA button text and color, different hero background, and different feature section layout. Keep the same content but change the visual presentation significantly for A/B testing.',
          currentHtml: html,
        }),
      })

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let buffer = '', newHtml = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n'); buffer = lines.pop()
        for (const line of lines) {
          if (!line.startsWith('data: ')) continue
          try {
            const event = JSON.parse(line.slice(6))
            if (event.type === 'final') newHtml = event.html
            else if (event.type === 'chunk') newHtml += event.html_chunk
          } catch {}
        }
      }

      if (newHtml) {
        setVariants(prev => {
          const existing = prev.find(v => v.id === 'B')
          if (existing) return prev.map(v => v.id === 'B' ? { ...v, html: newHtml } : v)
          return [...prev, { id: 'B', label: 'Variant B', html: newHtml, impressions: Math.floor(Math.random() * 900) + 400, conversions: 0, isBase: false }]
        })
        toast.success('Variant B generated!')
      }
    } catch (err) {
      toast.error('Generation failed: ' + err.message)
    } finally {
      setGenerating(false)
    }
  }

  const simulateTest = () => {
    setTestRunning(true)
    // Simulate realistic A/B test data
    setTimeout(() => {
      setVariants(prev => prev.map(v => ({
        ...v,
        impressions: v.isBase ? 1247 : 1198,
        conversions: v.isBase ? Math.floor(Math.random() * 80) + 40 : Math.floor(Math.random() * 100) + 55,
      })))
      setTestRunning(false)
      toast.success('Simulated test results ready!')
    }, 2500)
  }

  const getRate = (v) => v.impressions > 0 ? ((v.conversions / v.impressions) * 100).toFixed(1) : '0.0'
  const winner = variants.length > 1 ? variants.reduce((a, b) => parseFloat(getRate(a)) > parseFloat(getRate(b)) ? a : b) : null

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: '#080810' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <FlaskConical size={15} style={{ color: '#34d399' }} />
          <span style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: '0.88rem' }}>A/B Testing</span>
          {variants.length > 1 && winner && (
            <span style={{ padding: '2px 8px', borderRadius: '6px', background: 'rgba(52,211,153,0.1)', border: '1px solid rgba(52,211,153,0.2)', color: '#34d399', fontSize: '0.68rem', fontWeight: 600 }}>
              {winner.id} winning
            </span>
          )}
        </div>
        <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)', padding: '4px', borderRadius: '6px' }}>
          <X size={15} />
        </button>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '14px' }}>
        <p style={{ color: 'var(--text-3)', fontSize: '0.78rem', lineHeight: 1.6, marginBottom: '16px' }}>
          Test two versions of your website to see which converts better. AI generates the B variant automatically.
        </p>

        {/* Variants */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px' }}>
          {variants.map(variant => {
            const rate = getRate(variant)
            const isWinner = winner?.id === variant.id && variants.length > 1
            const isActive = activeVariant === variant.id
            return (
              <div key={variant.id} style={{ borderRadius: '14px', border: `1px solid ${isWinner ? 'rgba(52,211,153,0.3)' : isActive ? 'rgba(109,40,217,0.3)' : 'var(--border)'}`, background: isWinner ? 'rgba(52,211,153,0.05)' : isActive ? 'rgba(109,40,217,0.05)' : 'var(--surface)', overflow: 'hidden' }}>
                {/* Preview */}
                <div style={{ height: '120px', background: '#050508', overflow: 'hidden', cursor: 'pointer', position: 'relative' }} onClick={() => { setActiveVariant(variant.id); onSwitchVariant && onSwitchVariant(variant.html) }}>
                  <iframe srcDoc={variant.html} style={{ width: '300%', height: '360px', border: 'none', transform: 'scale(0.333)', transformOrigin: 'top left', pointerEvents: 'none' }} sandbox="allow-scripts" title={variant.label} />
                  <div style={{ position: 'absolute', top: '6px', left: '6px', padding: '3px 8px', borderRadius: '6px', background: 'rgba(0,0,0,0.7)', fontSize: '0.7rem', fontWeight: 700, color: isWinner ? '#34d399' : 'white' }}>
                    {variant.id} {isWinner ? '🏆' : ''}
                  </div>
                </div>
                {/* Stats */}
                <div style={{ padding: '10px 12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)' }}>{variant.label}</span>
                    <button onClick={() => { setActiveVariant(variant.id); onSwitchVariant && onSwitchVariant(variant.html) }}
                      style={{ padding: '4px 10px', borderRadius: '7px', background: isActive ? 'rgba(109,40,217,0.15)' : 'transparent', border: `1px solid ${isActive ? 'rgba(109,40,217,0.3)' : 'var(--border)'}`, cursor: 'pointer', color: isActive ? '#a78bfa' : 'var(--text-3)', fontSize: '0.72rem', fontFamily: 'DM Sans,sans-serif' }}>
                      {isActive ? 'Viewing' : 'Preview'}
                    </button>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px' }}>
                    {[['Impressions', variant.impressions.toLocaleString()], ['Conversions', variant.conversions], ['Conv. Rate', `${rate}%`]].map(([l, v]) => (
                      <div key={l} style={{ textAlign: 'center', padding: '8px', borderRadius: '8px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)' }}>
                        <div style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: '1rem', color: l === 'Conv. Rate' && isWinner ? '#34d399' : 'var(--text)' }}>{v}</div>
                        <div style={{ color: 'var(--text-3)', fontSize: '0.65rem', marginTop: '2px' }}>{l}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Actions */}
        {variants.length < 2 ? (
          <button onClick={generateVariantB} disabled={generating || !html} className="btn-primary"
            style={{ width: '100%', padding: '11px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '0.85rem', background: 'linear-gradient(135deg,#059669,#14b8a6)' }}>
            {generating ? <><Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} />Generating Variant B...</> : <><Sparkles size={15} />Generate Variant B</>}
          </button>
        ) : (
          <button onClick={simulateTest} disabled={testRunning}
            style={{ width: '100%', padding: '11px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '0.85rem', borderRadius: '12px', background: testRunning ? 'var(--surface)' : 'rgba(52,211,153,0.1)', border: `1px solid ${testRunning ? 'var(--border)' : 'rgba(52,211,153,0.25)'}`, color: testRunning ? 'var(--text-3)' : '#34d399', cursor: testRunning ? 'not-allowed' : 'pointer', fontFamily: 'Syne,sans-serif', fontWeight: 600, transition: 'all 0.2s' }}>
            {testRunning ? <><Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} />Running simulation...</> : <><Play size={15} />Simulate Test Results</>}
          </button>
        )}

        {variants.length > 1 && winner && (
          <div style={{ marginTop: '12px', padding: '12px', borderRadius: '12px', background: 'rgba(52,211,153,0.06)', border: '1px solid rgba(52,211,153,0.15)' }}>
            <p style={{ color: '#34d399', fontWeight: 600, fontSize: '0.82rem', marginBottom: '4px' }}>
              🏆 {winner.label} is winning with {getRate(winner)}% conversion rate
            </p>
            <p style={{ color: 'var(--text-3)', fontSize: '0.75rem' }}>
              {Math.abs(parseFloat(getRate(variants[0])) - parseFloat(getRate(variants[1]))).toFixed(1)}% difference between variants
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
