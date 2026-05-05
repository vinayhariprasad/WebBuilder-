import { useState } from 'react'
import { X, Share2, Copy, CheckCheck, Lock, Link, ExternalLink, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'

export default function ShareModal({ html, projectName, onClose }) {
  const [loading, setLoading] = useState(false)
  const [shareUrl, setShareUrl] = useState(null)
  const [password, setPassword] = useState('')
  const [usePassword, setUsePassword] = useState(false)
  const [copied, setCopied] = useState(false)

  const createShare = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/share', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ html, projectName, password: usePassword ? password : null }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setShareUrl(data.shareUrl)
      toast.success('Share link created!')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  const copyLink = () => {
    navigator.clipboard.writeText(shareUrl)
    setCopied(true)
    toast.success('Link copied!')
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}>
      <div style={{ width: '440px', maxWidth: '100%', background: '#080810', border: '1px solid rgba(109,40,217,0.25)', borderRadius: '20px', overflow: 'hidden', boxShadow: '0 40px 80px rgba(0,0,0,0.6)' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 20px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '34px', height: '34px', borderRadius: '10px', background: 'linear-gradient(135deg,#6d28d9,#db2777)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Share2 size={16} color="white" />
            </div>
            <div>
              <h3 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: '0.95rem' }}>Share Preview</h3>
              <p style={{ color: 'var(--text-3)', fontSize: '0.75rem' }}>Create a shareable link for client review</p>
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)', padding: '4px', borderRadius: '6px' }}>
            <X size={16} />
          </button>
        </div>

        <div style={{ padding: '20px' }}>
          {!shareUrl ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* Features */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {[
                  { icon: '🔗', text: 'Shareable link — works in any browser' },
                  { icon: '💬', text: 'Clients can leave inline comments by clicking' },
                  { icon: '📱', text: 'Desktop, tablet & mobile preview switcher' },
                  { icon: '⏱️', text: 'Link expires in 7 days' },
                ].map(({ icon, text }) => (
                  <div key={text} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.82rem', color: 'var(--text-2)' }}>
                    <span>{icon}</span>{text}
                  </div>
                ))}
              </div>

              {/* Password option */}
              <div style={{ padding: '14px', borderRadius: '12px', background: 'var(--surface)', border: '1px solid var(--border)' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                  <input type="checkbox" checked={usePassword} onChange={e => setUsePassword(e.target.checked)}
                    style={{ width: '16px', height: '16px', accentColor: '#6d28d9', cursor: 'pointer' }} />
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', fontWeight: 500 }}>
                      <Lock size={13} style={{ color: 'var(--text-3)' }} /> Password protect
                    </div>
                    <p style={{ color: 'var(--text-3)', fontSize: '0.75rem', marginTop: '2px' }}>Require a password to view the preview</p>
                  </div>
                </label>
                {usePassword && (
                  <input className="input" type="text" placeholder="Enter a password..." value={password} onChange={e => setPassword(e.target.value)}
                    style={{ marginTop: '10px' }} />
                )}
              </div>

              <button onClick={createShare} disabled={loading || (usePassword && !password)} className="btn-primary"
                style={{ padding: '13px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                {loading ? <><Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} /> Creating link...</> : <><Link size={15} /> Create Share Link</>}
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ padding: '16px', borderRadius: '12px', background: 'rgba(74,222,128,0.06)', border: '1px solid rgba(74,222,128,0.2)', textAlign: 'center' }}>
                <p style={{ color: '#4ade80', fontWeight: 600, fontSize: '0.875rem', marginBottom: '6px' }}>✓ Share link created!</p>
                <p style={{ color: 'var(--text-3)', fontSize: '0.78rem' }}>Expires in 7 days · Anyone with the link can view & comment</p>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <div style={{ flex: 1, padding: '10px 12px', borderRadius: '10px', background: 'var(--surface)', border: '1px solid var(--border)', fontSize: '0.78rem', color: 'var(--text-2)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontFamily: 'DM Mono,monospace' }}>
                  {shareUrl}
                </div>
                <button onClick={copyLink} style={{ padding: '10px 14px', borderRadius: '10px', background: copied ? 'rgba(74,222,128,0.1)' : 'linear-gradient(135deg,#6d28d9,#7c3aed)', border: copied ? '1px solid rgba(74,222,128,0.3)' : 'none', cursor: 'pointer', color: 'white', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', fontFamily: 'Syne,sans-serif', fontWeight: 600, whiteSpace: 'nowrap', flexShrink: 0 }}>
                  {copied ? <CheckCheck size={14} style={{ color: '#4ade80' }} /> : <Copy size={14} />}
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>

              <a href={shareUrl} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '10px', borderRadius: '10px', background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text-2)', fontSize: '0.82rem', textDecoration: 'none', fontFamily: 'DM Sans,sans-serif', transition: 'all 0.2s' }}>
                <ExternalLink size={13} /> Open Preview in New Tab
              </a>

              {usePassword && (
                <div style={{ padding: '12px', borderRadius: '10px', background: 'rgba(109,40,217,0.06)', border: '1px solid rgba(109,40,217,0.15)', fontSize: '0.78rem', color: 'var(--text-2)' }}>
                  🔒 Password protected: <span style={{ fontFamily: 'DM Mono,monospace', color: 'var(--accent-light)' }}>{password}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
