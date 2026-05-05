import { useState } from 'react'
import { Shield, X, Zap, AlertTriangle, CheckCircle2, Loader2, ChevronDown, ChevronUp } from 'lucide-react'
import toast from 'react-hot-toast'

const DIMS = { seo:'SEO', accessibility:'Accessibility', performance:'Performance', design:'Design', mobile:'Mobile' }

function ScoreRing({ score }) {
  const color = score >= 80 ? '#4ade80' : score >= 60 ? '#fbbf24' : '#f87171'
  const r = 20, c = 2*Math.PI*r, offset = c - (score/100)*c
  return (
    <div style={{position:'relative',width:'56px',height:'56px',flexShrink:0}}>
      <svg width="56" height="56" style={{transform:'rotate(-90deg)'}}>
        <circle cx="28" cy="28" r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="4"/>
        <circle cx="28" cy="28" r={r} fill="none" stroke={color} strokeWidth="4"
          strokeDasharray={c} strokeDashoffset={offset} strokeLinecap="round"
          style={{transition:'stroke-dashoffset 0.8s ease'}}/>
      </svg>
      <div style={{position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:'Syne,sans-serif',fontWeight:800,fontSize:'0.9rem',color}}>{score}</div>
    </div>
  )
}

function ScoreBar({ label, score }) {
  const color = score >= 80 ? '#4ade80' : score >= 60 ? '#fbbf24' : '#f87171'
  return (
    <div>
      <div style={{display:'flex',justifyContent:'space-between',marginBottom:'5px'}}>
        <span style={{fontSize:'0.78rem',color:'var(--text-2)'}}>{label}</span>
        <span style={{fontSize:'0.78rem',fontFamily:'DM Mono,monospace',color}}>{score}</span>
      </div>
      <div style={{height:'4px',background:'rgba(255,255,255,0.05)',borderRadius:'99px',overflow:'hidden'}}>
        <div style={{height:'100%',width:`${score}%`,background:color,borderRadius:'99px',transition:'width 0.8s ease'}}/>
      </div>
    </div>
  )
}

const SEV_STYLE = {
  high:   { color:'#f87171', bg:'rgba(248,113,113,0.08)', border:'rgba(248,113,113,0.2)' },
  medium: { color:'#fbbf24', bg:'rgba(251,191,36,0.08)',  border:'rgba(251,191,36,0.2)' },
  low:    { color:'#60a5fa', bg:'rgba(96,165,250,0.08)',  border:'rgba(96,165,250,0.2)' },
}

export default function AuditPanel({ html, onApplyFix, onClose }) {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [expanded, setExpanded] = useState(null)

  const run = async () => {
    if (!html) return toast.error('Build a site first!')
    setLoading(true)
    try {
      const res = await fetch('/api/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ html: html.slice(0, 6000) }),
      })
      const data = await res.json()
      setResult(data)
    } catch { toast.error('Audit failed') }
    finally { setLoading(false) }
  }

  return (
    <div style={{height:'100%',display:'flex',flexDirection:'column',background:'var(--bg-2,#080810)'}}>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'12px 16px',borderBottom:'1px solid var(--border)',flexShrink:0}}>
        <div style={{display:'flex',alignItems:'center',gap:'8px'}}>
          <Shield size={15} style={{color:'#fbbf24'}}/>
          <span style={{fontFamily:'Syne,sans-serif',fontWeight:700,fontSize:'0.88rem'}}>Site Audit</span>
        </div>
        <button onClick={onClose} style={{background:'none',border:'none',cursor:'pointer',color:'var(--text-3)',padding:'4px',borderRadius:'6px'}}
          onMouseOver={e=>e.currentTarget.style.color='var(--text)'} onMouseOut={e=>e.currentTarget.style.color='var(--text-3)'}>
          <X size={15}/>
        </button>
      </div>

      <div style={{flex:1,overflowY:'auto',padding:'16px',display:'flex',flexDirection:'column',gap:'16px'}}>
        {!result ? (
          <div style={{textAlign:'center',padding:'40px 20px'}}>
            <div style={{width:'56px',height:'56px',borderRadius:'18px',background:'rgba(251,191,36,0.1)',border:'1px solid rgba(251,191,36,0.2)',display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 16px'}}>
              <Shield size={26} style={{color:'#fbbf24'}}/>
            </div>
            <h3 style={{fontFamily:'Syne,sans-serif',fontSize:'1rem',fontWeight:700,marginBottom:'8px'}}>AI Site Audit</h3>
            <p style={{color:'var(--text-2)',fontSize:'0.82rem',lineHeight:1.6,marginBottom:'24px'}}>
              Score your site on SEO, accessibility, performance, design quality and mobile readiness.
            </p>
            <button onClick={run} disabled={loading || !html} className="btn-primary"
              style={{display:'inline-flex',alignItems:'center',gap:'8px',padding:'10px 24px',fontSize:'0.85rem',background:'linear-gradient(135deg,#b45309,#d97706)'}}>
              {loading ? <><Loader2 size={14} style={{animation:'spin 1s linear infinite'}}/> Analyzing...</> : <><Zap size={14}/> Run Audit</>}
            </button>
          </div>
        ) : (
          <>
            {/* Overall */}
            <div style={{display:'flex',alignItems:'center',gap:'16px',padding:'16px',borderRadius:'16px',background:'rgba(109,40,217,0.08)',border:'1px solid rgba(109,40,217,0.15)'}}>
              <ScoreRing score={result.overall}/>
              <div>
                <div style={{fontFamily:'Syne,sans-serif',fontWeight:800,fontSize:'1.4rem'}}>{result.overall}</div>
                <div style={{color:'var(--text-2)',fontSize:'0.82rem'}}>Overall Score</div>
                <button onClick={run} style={{color:'var(--accent-light)',fontSize:'0.75rem',background:'none',border:'none',cursor:'pointer',padding:0,marginTop:'4px'}}>Re-run audit</button>
              </div>
            </div>

            {/* Score bars */}
            <div style={{padding:'16px',borderRadius:'14px',background:'var(--surface)',border:'1px solid var(--border)',display:'flex',flexDirection:'column',gap:'12px'}}>
              {Object.entries(result.scores || {}).map(([k,v]) => <ScoreBar key={k} label={DIMS[k]||k} score={v}/>)}
            </div>

            {/* Strengths */}
            {result.strengths?.length > 0 && (
              <div>
                <p style={{color:'var(--text-3)',fontSize:'0.72rem',fontWeight:600,textTransform:'uppercase',letterSpacing:'0.08em',marginBottom:'8px'}}>Strengths</p>
                <div style={{display:'flex',flexDirection:'column',gap:'6px'}}>
                  {result.strengths.map((s,i) => (
                    <div key={i} style={{display:'flex',alignItems:'flex-start',gap:'8px',fontSize:'0.82rem',color:'var(--text-2)'}}>
                      <CheckCircle2 size={14} style={{color:'#4ade80',flexShrink:0,marginTop:'1px'}}/>
                      {s}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Issues */}
            {result.issues?.length > 0 && (
              <div>
                <p style={{color:'var(--text-3)',fontSize:'0.72rem',fontWeight:600,textTransform:'uppercase',letterSpacing:'0.08em',marginBottom:'8px'}}>Issues</p>
                <div style={{display:'flex',flexDirection:'column',gap:'6px'}}>
                  {result.issues.map((issue,i) => {
                    const s = SEV_STYLE[issue.severity] || SEV_STYLE.low
                    return (
                      <div key={i} style={{borderRadius:'12px',overflow:'hidden',background:s.bg,border:`1px solid ${s.border}`}}>
                        <button style={{width:'100%',display:'flex',alignItems:'center',justifyContent:'space-between',padding:'10px 12px',background:'none',border:'none',cursor:'pointer',textAlign:'left'}}
                          onClick={() => setExpanded(expanded===i ? null : i)}>
                          <div style={{display:'flex',alignItems:'center',gap:'8px'}}>
                            <AlertTriangle size={13} style={{color:s.color,flexShrink:0}}/>
                            <span style={{fontSize:'0.8rem',color:s.color,fontWeight:500}}>{issue.message}</span>
                          </div>
                          {expanded===i ? <ChevronUp size={12} style={{color:s.color,flexShrink:0}}/> : <ChevronDown size={12} style={{color:s.color,flexShrink:0}}/>}
                        </button>
                        {expanded===i && (
                          <div style={{padding:'0 12px 12px',borderTop:`1px solid ${s.border}`}}>
                            <p style={{fontSize:'0.78rem',color:'var(--text-2)',margin:'10px 0',lineHeight:1.6}}>{issue.fix}</p>
                            <button onClick={() => { onApplyFix(issue.fix); toast.success('Applying fix...') }}
                              style={{display:'inline-flex',alignItems:'center',gap:'6px',padding:'6px 14px',borderRadius:'8px',background:'rgba(0,0,0,0.2)',border:`1px solid ${s.border}`,cursor:'pointer',fontSize:'0.76rem',color:s.color,fontFamily:'DM Sans,sans-serif',transition:'all 0.2s'}}>
                              <Zap size={11}/> Auto-fix with AI
                            </button>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Quick wins */}
            {result.quick_wins?.length > 0 && (
              <div>
                <p style={{color:'var(--text-3)',fontSize:'0.72rem',fontWeight:600,textTransform:'uppercase',letterSpacing:'0.08em',marginBottom:'8px'}}>Quick Wins</p>
                <div style={{display:'flex',flexDirection:'column',gap:'6px'}}>
                  {result.quick_wins.map((w,i) => (
                    <div key={i} style={{display:'flex',alignItems:'flex-start',gap:'8px',fontSize:'0.78rem',color:'var(--text-3)'}}>
                      <Zap size={12} style={{color:'#fbbf24',flexShrink:0,marginTop:'1px'}}/>
                      {w}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
