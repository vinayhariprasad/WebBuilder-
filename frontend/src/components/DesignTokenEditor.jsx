import { useState, useEffect } from 'react'
import { X, Palette, RotateCcw } from 'lucide-react'
import toast from 'react-hot-toast'

const GOOGLE_FONTS = ['Inter','DM Sans','Outfit','Plus Jakarta Sans','Syne','Playfair Display','Fraunces','DM Serif Display','Space Grotesk','Manrope']

function extractTokens(html) {
  const tokens = { primaryColor: '#7c3aed', accentColor: '#a855f7', bgColor: '#050508', textColor: '#f1f0ff', borderRadius: '20px', fontFamily: 'Inter' }
  if (!html) return tokens
  const cssVarMatch = html.match(/:root\s*{([^}]+)}/i)
  if (cssVarMatch) {
    const vars = cssVarMatch[1]
    const primary = vars.match(/--primary[^:]*:\s*([^;]+)/i)
    const accent  = vars.match(/--accent[^:]*:\s*([^;]+)/i)
    const bg      = vars.match(/--bg[^:]*:\s*([^;]+)/i)
    if (primary) tokens.primaryColor = primary[1].trim()
    if (accent)  tokens.accentColor  = accent[1].trim()
    if (bg)      tokens.bgColor      = bg[1].trim()
  }
  const fontMatch = html.match(/font-family:\s*['"]?([^,'";\n]+)/i)
  if (fontMatch) tokens.fontFamily = fontMatch[1].trim()
  const radiusMatch = html.match(/border-radius:\s*(\d+px)/i)
  if (radiusMatch) tokens.borderRadius = radiusMatch[1]
  return tokens
}

export default function DesignTokenEditor({ html, onApply, onClose }) {
  const [tokens, setTokens] = useState(() => extractTokens(html))
  const [original] = useState(() => extractTokens(html))
  const [applying, setApplying] = useState(false)

  useEffect(() => { setTokens(extractTokens(html)) }, [html])

  const applyTokens = () => {
    if (!html) return toast.error('No site to edit')
    setApplying(true)
    let modified = html

    // Inject or replace CSS variable block
    const overrideCSS = `
<style id="ws-design-tokens">
:root {
  --primary: ${tokens.primaryColor};
  --accent: ${tokens.accentColor};
  --background: ${tokens.bgColor};
  --text: ${tokens.textColor};
  --radius: ${tokens.borderRadius};
}
body { font-family: '${tokens.fontFamily}', sans-serif !important; }
</style>`

    // Remove existing token overrides
    modified = modified.replace(/<style id="ws-design-tokens">[\s\S]*?<\/style>/g, '')
    modified = modified.replace('</head>', overrideCSS + '\n</head>')

    onApply(modified)
    setApplying(false)
    toast.success('Design tokens applied!')
  }

  const reset = () => {
    setTokens({ ...original })
    toast('Tokens reset to original')
  }

  const TokenRow = ({ label, tokenKey, type = 'color' }) => (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
      <span style={{ fontSize: '0.82rem', color: 'var(--text-2)', fontWeight: 500 }}>{label}</span>
      {type === 'color' ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '0.72rem', fontFamily: 'DM Mono,monospace', color: 'var(--text-3)' }}>{tokens[tokenKey]}</span>
          <div style={{ position: 'relative', width: '32px', height: '32px', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border)', cursor: 'pointer' }}>
            <div style={{ width: '100%', height: '100%', background: tokens[tokenKey] }} />
            <input type="color" value={tokens[tokenKey].startsWith('#') ? tokens[tokenKey] : '#7c3aed'} onChange={e => setTokens(t => ({ ...t, [tokenKey]: e.target.value }))}
              style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer', width: '100%', height: '100%' }} />
          </div>
        </div>
      ) : type === 'font' ? (
        <select value={tokens[tokenKey]} onChange={e => setTokens(t => ({ ...t, [tokenKey]: e.target.value }))}
          style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text)', padding: '5px 8px', fontSize: '0.78rem', fontFamily: 'DM Sans,sans-serif', outline: 'none', cursor: 'pointer' }}>
          {GOOGLE_FONTS.map(f => <option key={f} value={f}>{f}</option>)}
        </select>
      ) : (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <input type="range" min="0" max="32" value={parseInt(tokens[tokenKey])} onChange={e => setTokens(t => ({ ...t, [tokenKey]: e.target.value + 'px' }))}
            style={{ width: '80px', accentColor: '#6d28d9' }} />
          <span style={{ fontSize: '0.72rem', fontFamily: 'DM Mono,monospace', color: 'var(--text-3)', width: '36px' }}>{tokens[tokenKey]}</span>
        </div>
      )}
    </div>
  )

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--bg-2,#080810)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Palette size={15} style={{ color: '#f472b6' }} />
          <span style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: '0.88rem' }}>Design Tokens</span>
        </div>
        <div style={{ display: 'flex', gap: '6px' }}>
          <button onClick={reset} style={{ background: 'none', border: '1px solid var(--border)', borderRadius: '7px', cursor: 'pointer', color: 'var(--text-3)', padding: '4px 8px', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.72rem', fontFamily: 'DM Sans,sans-serif' }}>
            <RotateCcw size={11} /> Reset
          </button>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)', padding: '4px', borderRadius: '6px' }}>
            <X size={15} />
          </button>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '16px' }}>
        <p style={{ color: 'var(--text-3)', fontSize: '0.75rem', lineHeight: 1.6, marginBottom: '16px' }}>
          Edit design tokens and apply changes instantly — no regeneration needed.
        </p>
        <TokenRow label="Primary Color" tokenKey="primaryColor" type="color" />
        <TokenRow label="Accent Color" tokenKey="accentColor" type="color" />
        <TokenRow label="Background" tokenKey="bgColor" type="color" />
        <TokenRow label="Text Color" tokenKey="textColor" type="color" />
        <TokenRow label="Font Family" tokenKey="fontFamily" type="font" />
        <TokenRow label="Border Radius" tokenKey="borderRadius" type="range" />

        {/* Live preview swatches */}
        <div style={{ marginTop: '20px' }}>
          <p style={{ color: 'var(--text-3)', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '10px' }}>Preview</p>
          <div style={{ padding: '16px', borderRadius: tokens.borderRadius, background: tokens.bgColor, border: '1px solid var(--border)' }}>
            <p style={{ fontFamily: `'${tokens.fontFamily}', sans-serif`, color: tokens.textColor, fontSize: '1rem', fontWeight: 700, marginBottom: '8px' }}>Sample Heading</p>
            <p style={{ fontFamily: `'${tokens.fontFamily}', sans-serif`, color: tokens.textColor, opacity: 0.6, fontSize: '0.82rem', marginBottom: '12px' }}>Sample body text with your chosen font and colors.</p>
            <button style={{ padding: '8px 18px', borderRadius: tokens.borderRadius, background: tokens.primaryColor, border: 'none', color: 'white', fontFamily: `'${tokens.fontFamily}', sans-serif`, fontSize: '0.82rem', fontWeight: 600, cursor: 'default' }}>
              Primary Button
            </button>
          </div>
        </div>
      </div>

      <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)', flexShrink: 0 }}>
        <button onClick={applyTokens} disabled={applying} className="btn-primary"
          style={{ width: '100%', padding: '11px', fontSize: '0.875rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
          <Palette size={15} /> Apply to Website
        </button>
      </div>
    </div>
  )
}
