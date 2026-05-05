import { useState, useEffect, useRef } from 'react'
import { useParams } from 'react-router-dom'
import { Monitor, Tablet, Smartphone, MessageSquare, X, Send, Loader2, Lock } from 'lucide-react'

export default function SharePreviewPage() {
  const { id } = useParams()
  const iframeRef = useRef(null)
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)
  const [password, setPassword] = useState('')
  const [needsPassword, setNeedsPassword] = useState(false)
  const [device, setDevice] = useState('desktop')
  const [comments, setComments] = useState([])
  const [showComments, setShowComments] = useState(false)
  const [newComment, setNewComment] = useState('')
  const [pendingPin, setPendingPin] = useState(null)
  const [iframeHeight, setIframeHeight] = useState(800)

  const SIZES = {
    desktop: '100%',
    tablet: '768px',
    mobile: '390px',
  }

  const load = async (pw = '') => {
    setLoading(true)
    try {
      const url = `/api/share/${id}${pw ? `?password=${encodeURIComponent(pw)}` : ''}`
      const res = await fetch(url)
      const json = await res.json()

      if (res.status === 401 && json.requiresPassword) { setNeedsPassword(true); setLoading(false); return }
      if (!res.ok) throw new Error(json.error)

      setData(json)
      setComments(json.comments || [])
      setNeedsPassword(false)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [id])

  useEffect(() => {
    if (!data?.html || !iframeRef.current) return
    const doc = iframeRef.current.contentDocument || iframeRef.current.contentWindow?.document
    if (doc) {
      doc.open(); doc.write(data.html); doc.close()
      setTimeout(() => {
        try { const h = doc.documentElement?.scrollHeight || 800; setIframeHeight(h) } catch {}
      }, 400)
    }
  }, [data?.html, device])

  const handleIframeClick = (e) => {
    if (!showComments) return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width * 100).toFixed(1)
    const y = ((e.clientY - rect.top + e.currentTarget.scrollTop) / iframeHeight * 100).toFixed(1)
    setPendingPin({ x, y })
  }

  const addComment = async () => {
    if (!newComment.trim() || !pendingPin) return
    try {
      const res = await fetch(`/api/share/${id}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: newComment, x: pendingPin.x, y: pendingPin.y, author: 'Reviewer' }),
      })
      const json = await res.json()
      setComments(prev => [...prev, json.comment])
      setNewComment('')
      setPendingPin(null)
    } catch {}
  }

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#04040a' }}>
      <div style={{ textAlign: 'center' }}>
        <Loader2 size={32} style={{ color: '#a78bfa', animation: 'spin 1s linear infinite', margin: '0 auto 12px', display: 'block' }} />
        <p style={{ color: 'rgba(241,240,255,0.4)', fontFamily: 'DM Sans,sans-serif' }}>Loading preview...</p>
      </div>
    </div>
  )

  if (needsPassword) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#04040a', padding: '24px' }}>
      <div style={{ width: '360px', padding: '32px', borderRadius: '20px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', textAlign: 'center' }}>
        <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(109,40,217,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
          <Lock size={22} style={{ color: '#a78bfa' }} />
        </div>
        <h2 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, marginBottom: '8px', color: '#f1f0ff' }}>Password Protected</h2>
        <p style={{ color: 'rgba(241,240,255,0.4)', fontSize: '0.875rem', marginBottom: '20px' }}>This preview requires a password.</p>
        <input style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', color: '#f1f0ff', fontFamily: 'DM Sans,sans-serif', outline: 'none', marginBottom: '12px' }}
          type="password" placeholder="Enter password" value={password} onChange={e => setPassword(e.target.value)} onKeyDown={e => e.key === 'Enter' && load(password)} />
        <button onClick={() => load(password)} style={{ width: '100%', padding: '12px', background: 'linear-gradient(135deg,#6d28d9,#7c3aed)', border: 'none', borderRadius: '10px', color: 'white', fontFamily: 'Syne,sans-serif', fontWeight: 600, cursor: 'pointer' }}>
          Unlock
        </button>
      </div>
    </div>
  )

  if (error) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#04040a' }}>
      <div style={{ textAlign: 'center', color: '#f87171', fontFamily: 'DM Sans,sans-serif' }}>
        <p style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: '8px' }}>Preview not found</p>
        <p style={{ opacity: 0.6 }}>{error}</p>
      </div>
    </div>
  )

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#04040a' }}>
      {/* Toolbar */}
      <div style={{ height: '52px', display: 'flex', alignItems: 'center', gap: '12px', padding: '0 16px', borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'rgba(4,4,10,0.95)', backdropFilter: 'blur(20px)', flexShrink: 0 }}>
        <div style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: '0.9rem', color: '#f1f0ff' }}>
          {data?.projectName || 'Preview'}
        </div>
        <div style={{ fontSize: '0.75rem', color: 'rgba(241,240,255,0.3)', fontFamily: 'DM Sans,sans-serif' }}>{data?.views} views</div>

        <div style={{ flex: 1 }} />

        {/* Device toggle */}
        {[{ d: 'desktop', Icon: Monitor }, { d: 'tablet', Icon: Tablet }, { d: 'mobile', Icon: Smartphone }].map(({ d, Icon }) => (
          <button key={d} onClick={() => setDevice(d)} style={{ width: '32px', height: '32px', borderRadius: '8px', border: `1px solid ${device === d ? 'rgba(109,40,217,0.4)' : 'rgba(255,255,255,0.08)'}`, background: device === d ? 'rgba(109,40,217,0.15)' : 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: device === d ? '#a78bfa' : 'rgba(241,240,255,0.3)' }}>
            <Icon size={14} />
          </button>
        ))}

        <button onClick={() => setShowComments(s => !s)} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', borderRadius: '8px', border: `1px solid ${showComments ? 'rgba(109,40,217,0.4)' : 'rgba(255,255,255,0.08)'}`, background: showComments ? 'rgba(109,40,217,0.15)' : 'transparent', cursor: 'pointer', color: showComments ? '#a78bfa' : 'rgba(241,240,255,0.4)', fontSize: '0.78rem', fontFamily: 'DM Sans,sans-serif' }}>
          <MessageSquare size={13} /> Comments {comments.length > 0 && `(${comments.length})`}
        </button>

        <div style={{ padding: '4px 10px', borderRadius: '6px', background: 'rgba(74,222,128,0.1)', border: '1px solid rgba(74,222,128,0.2)', color: '#4ade80', fontSize: '0.72rem', fontFamily: 'DM Sans,sans-serif' }}>
          ● Live Preview
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* Preview */}
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', justifyContent: 'center', padding: device !== 'desktop' ? '20px' : '0', background: device !== 'desktop' ? '#0a0a0f' : 'white', position: 'relative' }}
          onClick={handleIframeClick}>
          <div style={{ width: SIZES[device], maxWidth: '100%', flexShrink: 0, background: 'white', boxShadow: device !== 'desktop' ? '0 30px 80px rgba(0,0,0,0.5)' : 'none', borderRadius: device !== 'desktop' ? '12px' : '0', overflow: 'hidden', position: 'relative' }}>
            <iframe ref={iframeRef} title="Site Preview" sandbox="allow-scripts allow-same-origin"
              style={{ width: '100%', border: 'none', display: 'block', height: `${iframeHeight}px` }} />

            {/* Comment pins */}
            {showComments && comments.map(c => (
              <div key={c.id} style={{ position: 'absolute', left: `${c.x}%`, top: `${c.y}%`, zIndex: 100 }}>
                <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: '#6d28d9', border: '2px solid white', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.4)' }}>
                  <MessageSquare size={11} color="white" />
                </div>
                <div style={{ position: 'absolute', left: '28px', top: '0', background: 'rgba(8,8,16,0.95)', border: '1px solid rgba(109,40,217,0.3)', borderRadius: '10px', padding: '8px 12px', minWidth: '160px', boxShadow: '0 4px 20px rgba(0,0,0,0.4)' }}>
                  <p style={{ color: '#f1f0ff', fontSize: '0.78rem', marginBottom: '3px' }}>{c.text}</p>
                  <p style={{ color: 'rgba(241,240,255,0.4)', fontSize: '0.7rem' }}>{c.author}</p>
                </div>
              </div>
            ))}

            {/* Pending pin */}
            {pendingPin && (
              <div style={{ position: 'absolute', left: `${pendingPin.x}%`, top: `${pendingPin.y}%`, zIndex: 100 }}>
                <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: '#db2777', border: '2px solid white', animation: 'pulse 1s infinite' }} />
              </div>
            )}
          </div>
        </div>

        {/* Comment sidebar */}
        {showComments && (
          <div style={{ width: '280px', flexShrink: 0, borderLeft: '1px solid rgba(255,255,255,0.06)', background: 'rgba(8,8,16,0.95)', display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '14px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: '0.875rem', color: '#f1f0ff' }}>Comments</h3>
                <button onClick={() => setShowComments(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(241,240,255,0.3)' }}><X size={14} /></button>
              </div>
              <p style={{ color: 'rgba(241,240,255,0.4)', fontSize: '0.75rem', marginTop: '4px' }}>Click anywhere on the preview to add a comment</p>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: '12px' }}>
              {comments.length === 0
                ? <p style={{ color: 'rgba(241,240,255,0.3)', fontSize: '0.8rem', textAlign: 'center', marginTop: '24px' }}>No comments yet</p>
                : comments.map(c => (
                  <div key={c.id} style={{ padding: '10px', borderRadius: '10px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', marginBottom: '8px' }}>
                    <p style={{ color: '#f1f0ff', fontSize: '0.8rem', marginBottom: '4px' }}>{c.text}</p>
                    <p style={{ color: 'rgba(241,240,255,0.35)', fontSize: '0.7rem' }}>{c.author} · ({c.x}%, {c.y}%)</p>
                  </div>
                ))
              }
            </div>

            {pendingPin && (
              <div style={{ padding: '12px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                <p style={{ color: 'rgba(241,240,255,0.5)', fontSize: '0.75rem', marginBottom: '8px' }}>Add comment at ({pendingPin.x}%, {pendingPin.y}%)</p>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <input style={{ flex: 1, padding: '8px 10px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#f1f0ff', fontFamily: 'DM Sans,sans-serif', fontSize: '0.8rem', outline: 'none' }}
                    placeholder="Your comment..." value={newComment} onChange={e => setNewComment(e.target.value)} onKeyDown={e => e.key === 'Enter' && addComment()} autoFocus />
                  <button onClick={addComment} style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'linear-gradient(135deg,#6d28d9,#7c3aed)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Send size={13} color="white" />
                  </button>
                </div>
                <button onClick={() => setPendingPin(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(241,240,255,0.3)', fontSize: '0.72rem', marginTop: '6px', fontFamily: 'DM Sans,sans-serif' }}>Cancel</button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <div style={{ padding: '10px 16px', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
        <span style={{ color: 'rgba(241,240,255,0.25)', fontSize: '0.75rem', fontFamily: 'DM Sans,sans-serif' }}>Powered by</span>
        <span style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: '0.85rem', background: 'linear-gradient(135deg,#a78bfa,#f472b6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>WebSage</span>
      </div>
    </div>
  )
}
