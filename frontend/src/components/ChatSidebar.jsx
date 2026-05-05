import { useState, useRef, useEffect } from 'react'
import { Send, X, Sparkles, User } from 'lucide-react'
import toast from 'react-hot-toast'

const SUGGESTIONS = [
  'Make the hero section more dramatic and impactful',
  'Add a glassmorphism card grid to the features section',
  'Change the color scheme to electric blue',
  'Add a testimonials section with 3 reviews',
  'Make the navbar sticky with a blur effect',
  'Add smooth entrance animations to all sections',
  'Include a pricing table with 3 tiers',
  'Make the footer more detailed with 4 columns',
  'Add a FAQ accordion section',
  'Make it fully mobile responsive',
]

export default function ChatSidebar({ sessionId, html, onRefine, isRefining, onClose }) {
  const [messages, setMessages] = useState([{
    role: 'assistant',
    text: "Hi! I'm your AI design assistant. Tell me what to change and I'll refine your website instantly.",
  }])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const endRef = useRef(null)
  const textareaRef = useRef(null)

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  const send = async (text) => {
    const msg = (text || input).trim()
    if (!msg || loading || isRefining) return
    setInput('')
    setMessages(prev => [...prev, { role: 'user', text: msg }])
    setLoading(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg, sessionId, currentHtml: html?.slice(0, 3000) }),
      })
      const data = await res.json()
      if (data.error) throw new Error(data.error)
      setMessages(prev => [...prev, { role: 'assistant', text: data.reply, action: data.action }])
      if (data.action?.type === 'refine') {
        setTimeout(() => onRefine(data.action.instruction), 400)
      }
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', text: '⚠️ ' + err.message }])
    } finally {
      setLoading(false)
    }
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() }
  }

  return (
    <div style={{height:'100%',display:'flex',flexDirection:'column',background:'var(--bg-2,#080810)'}}>
      {/* Header */}
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'12px 16px',borderBottom:'1px solid var(--border)',flexShrink:0}}>
        <div style={{display:'flex',alignItems:'center',gap:'8px'}}>
          <div style={{width:'26px',height:'26px',borderRadius:'8px',background:'linear-gradient(135deg,rgba(109,40,217,0.3),rgba(219,39,119,0.3))',display:'flex',alignItems:'center',justifyContent:'center',border:'1px solid rgba(109,40,217,0.3)'}}>
            <Sparkles size={13} style={{color:'#a78bfa'}}/>
          </div>
          <div>
            <div style={{fontFamily:'Syne,sans-serif',fontWeight:700,fontSize:'0.88rem'}}>AI Assistant</div>
            <div style={{color:'var(--text-3)',fontSize:'0.7rem'}}>Chat to refine your website</div>
          </div>
        </div>
        <button onClick={onClose} style={{background:'none',border:'none',cursor:'pointer',color:'var(--text-3)',padding:'4px',borderRadius:'6px',display:'flex',alignItems:'center'}}
          onMouseOver={e=>e.currentTarget.style.color='var(--text)'} onMouseOut={e=>e.currentTarget.style.color='var(--text-3)'}>
          <X size={15}/>
        </button>
      </div>

      {/* Messages */}
      <div style={{flex:1,overflowY:'auto',padding:'12px',display:'flex',flexDirection:'column',gap:'10px'}}>
        {messages.map((m, i) => (
          <div key={i} style={{display:'flex',gap:'8px',flexDirection: m.role==='user' ? 'row-reverse' : 'row',alignItems:'flex-start'}}>
            <div style={{width:'26px',height:'26px',borderRadius:'50%',flexShrink:0,display:'flex',alignItems:'center',justifyContent:'center',
              background: m.role==='assistant' ? 'rgba(109,40,217,0.2)' : 'rgba(255,255,255,0.08)'}}>
              {m.role==='assistant'
                ? <Sparkles size={12} style={{color:'#a78bfa'}}/>
                : <User size={12} style={{color:'var(--text-3)'}}/>
              }
            </div>
            <div style={{maxWidth:'82%',display:'flex',flexDirection:'column',gap:'4px'}}>
              <div style={{
                padding:'10px 14px',borderRadius: m.role==='assistant' ? '4px 14px 14px 14px' : '14px 4px 14px 14px',
                fontSize:'0.82rem',lineHeight:1.6,
                background: m.role==='assistant' ? 'rgba(255,255,255,0.04)' : 'rgba(109,40,217,0.15)',
                border: `1px solid ${m.role==='assistant' ? 'var(--border)' : 'rgba(109,40,217,0.25)'}`,
                color: m.role==='assistant' ? 'var(--text-2)' : 'var(--text)',
              }}>
                {m.text}
              </div>
              {m.action && (
                <div style={{display:'flex',alignItems:'center',gap:'4px',color:'#a78bfa',fontSize:'0.7rem',paddingLeft:'4px'}}>
                  <span style={{width:'6px',height:'6px',borderRadius:'50%',background:'#a78bfa',animation:'pulse 1.5s infinite',display:'inline-block'}}/>
                  Applying changes...
                </div>
              )}
            </div>
          </div>
        ))}

        {(loading || isRefining) && (
          <div style={{display:'flex',gap:'8px',alignItems:'flex-start'}}>
            <div style={{width:'26px',height:'26px',borderRadius:'50%',background:'rgba(109,40,217,0.2)',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}>
              <Sparkles size={12} style={{color:'#a78bfa'}}/>
            </div>
            <div style={{padding:'10px 14px',borderRadius:'4px 14px 14px 14px',background:'rgba(255,255,255,0.04)',border:'1px solid var(--border)',display:'flex',alignItems:'center',gap:'5px'}}>
              {[0,1,2].map(i => (
                <span key={i} style={{width:'5px',height:'5px',borderRadius:'50%',background:'#a78bfa',animation:'bounce 1s infinite',animationDelay:`${i*0.15}s`,display:'inline-block'}}/>
              ))}
            </div>
          </div>
        )}
        <div ref={endRef}/>
      </div>

      {/* Suggestions */}
      {messages.length === 1 && (
        <div style={{padding:'0 12px 8px',flexShrink:0}}>
          <p style={{color:'var(--text-3)',fontSize:'0.7rem',marginBottom:'6px',fontWeight:500}}>SUGGESTED CHANGES</p>
          <div style={{display:'flex',flexWrap:'wrap',gap:'5px'}}>
            {SUGGESTIONS.slice(0,6).map(s => (
              <button key={s} onClick={() => send(s)} style={{
                padding:'5px 10px',borderRadius:'99px',fontSize:'0.72rem',fontFamily:'DM Sans,sans-serif',
                background:'var(--surface)',border:'1px solid var(--border)',color:'var(--text-3)',
                cursor:'pointer',transition:'all 0.2s',textAlign:'left',
              }}
              onMouseOver={e=>{e.currentTarget.style.borderColor='rgba(109,40,217,0.35)';e.currentTarget.style.color='#a78bfa'}}
              onMouseOut={e=>{e.currentTarget.style.borderColor='var(--border)';e.currentTarget.style.color='var(--text-3)'}}>
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div style={{padding:'12px',borderTop:'1px solid var(--border)',flexShrink:0}}>
        <div style={{display:'flex',alignItems:'flex-end',gap:'8px',background:'rgba(255,255,255,0.03)',border:'1px solid var(--border)',borderRadius:'12px',padding:'10px 12px',transition:'border-color 0.2s'}}
          onFocusCapture={e=>e.currentTarget.style.borderColor='rgba(109,40,217,0.4)'}
          onBlurCapture={e=>e.currentTarget.style.borderColor='var(--border)'}>
          <textarea ref={textareaRef} value={input} onChange={e => setInput(e.target.value)} onKeyDown={handleKey}
            placeholder="Describe a change..." rows={1}
            style={{flex:1,background:'transparent',color:'var(--text)',fontSize:'0.82rem',outline:'none',resize:'none',border:'none',fontFamily:'DM Sans,sans-serif',lineHeight:1.5,maxHeight:'80px'}}
          />
          <button onClick={() => send()} disabled={!input.trim() || loading || isRefining} style={{
            width:'30px',height:'30px',borderRadius:'8px',border:'none',cursor: !input.trim()||loading||isRefining ? 'not-allowed':'pointer',
            background: input.trim() ? 'linear-gradient(135deg,#6d28d9,#7c3aed)' : 'var(--surface)',
            display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,
            opacity: !input.trim()||loading||isRefining ? 0.4:1,transition:'all 0.2s',
          }}>
            <Send size={13} color="white"/>
          </button>
        </div>
        <p style={{color:'var(--text-3)',fontSize:'0.68rem',marginTop:'5px',textAlign:'center'}}>Enter to send · Shift+Enter for new line</p>
      </div>
    </div>
  )
}
