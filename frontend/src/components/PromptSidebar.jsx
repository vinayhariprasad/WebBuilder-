import { useState, useEffect } from 'react'
import { Sparkles, X, ChevronDown, ChevronUp, Wand2 } from 'lucide-react'

const STYLES = [
  { id: 'glassmorphism', label: 'Glassmorphism', emoji: '🪟', desc: 'Blur, glass panels' },
  { id: 'minimal', label: 'Minimal', emoji: '◯', desc: 'Clean & whitespace' },
  { id: 'bold', label: 'Bold', emoji: '◆', desc: 'Big type, contrast' },
  { id: 'corporate', label: 'Corporate', emoji: '▣', desc: 'Professional' },
  { id: 'dark', label: 'Dark Tech', emoji: '◉', desc: 'Neon, futuristic' },
]

const COLORS = [
  { id: 'purple', label: 'Purple', from: '#6d28d9', to: '#a855f7' },
  { id: 'pink', label: 'Pink', from: '#db2777', to: '#f472b6' },
  { id: 'blue', label: 'Blue', from: '#2563eb', to: '#06b6d4' },
  { id: 'green', label: 'Green', from: '#059669', to: '#14b8a6' },
  { id: 'orange', label: 'Orange', from: '#ea580c', to: '#f59e0b' },
]

const PAGES = ['home','about','services','portfolio','pricing','contact','blog','faq','team']

const QUICK = [
  'A modern SaaS platform for AI-powered project management. Dark glassmorphism, feature grid, pricing table.',
  'Premium creative design agency. Bold typography, portfolio showcase, team section.',
  'Luxury e-commerce store for handcrafted jewelry. Elegant dark theme, product showcase.',
  'Personal portfolio for a senior UI/UX designer. Clean minimal, project showcase.',
  'Fitness coaching platform. Bold energetic design, transformation gallery, pricing.',
  'Tech startup for developer tools. Dark neon, code snippets, investor metrics.',
]

export default function PromptSidebar({ onBuild, isBuilding, onClose, initialConfig }) {
  const [prompt, setPrompt] = useState('')
  const [style, setStyle] = useState('glassmorphism')
  const [color, setColor] = useState('purple')
  const [pages, setPages] = useState(['home'])
  const [showAdv, setShowAdv] = useState(false)

  useEffect(() => {
    if (initialConfig) {
      if (initialConfig.prompt) setPrompt(initialConfig.prompt)
      if (initialConfig.style) setStyle(initialConfig.style)
      if (initialConfig.colorTheme) setColor(initialConfig.colorTheme)
    }
  }, [initialConfig])

  const togglePage = p => setPages(prev =>
    prev.includes(p) ? (prev.length > 1 ? prev.filter(x => x !== p) : prev) : [...prev, p]
  )

  const handleBuild = () => {
    if (!prompt.trim() || isBuilding) return
    onBuild({ prompt: prompt.trim(), style, colorTheme: color, pages })
  }

  const charCount = prompt.length
  const isGood = charCount >= 30

  return (
    <div style={{height:'100%',display:'flex',flexDirection:'column',background:'var(--bg-2,#080810)'}}>
      {/* Header */}
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'14px 16px',borderBottom:'1px solid var(--border)'}}>
        <div style={{display:'flex',alignItems:'center',gap:'8px'}}>
          <div style={{width:'26px',height:'26px',borderRadius:'8px',background:'linear-gradient(135deg,#6d28d9,#db2777)',display:'flex',alignItems:'center',justifyContent:'center'}}>
            <Wand2 size={13} color="white"/>
          </div>
          <span style={{fontFamily:'Syne,sans-serif',fontWeight:700,fontSize:'0.9rem'}}>Build a Website</span>
        </div>
        {onClose && (
          <button onClick={onClose} style={{background:'none',border:'none',cursor:'pointer',color:'var(--text-3)',padding:'4px',borderRadius:'6px',display:'flex',alignItems:'center',justifyContent:'center',transition:'color 0.2s'}}
            onMouseOver={e=>e.currentTarget.style.color='var(--text)'} onMouseOut={e=>e.currentTarget.style.color='var(--text-3)'}>
            <X size={15}/>
          </button>
        )}
      </div>

      <div style={{flex:1,overflowY:'auto',padding:'16px',display:'flex',flexDirection:'column',gap:'20px'}}>
        {/* Quick start */}
        <div>
          <p style={{color:'var(--text-3)',fontSize:'0.72rem',fontWeight:600,textTransform:'uppercase',letterSpacing:'0.08em',marginBottom:'8px'}}>Quick Start</p>
          <div style={{display:'flex',flexDirection:'column',gap:'4px'}}>
            {QUICK.map((q,i) => (
              <button key={i} onClick={() => setPrompt(q)} style={{
                textAlign:'left',fontSize:'0.78rem',color:'var(--text-3)',padding:'8px 12px',borderRadius:'9px',
                border:'1px solid var(--border)',background:'transparent',cursor:'pointer',lineHeight:1.5,
                transition:'all 0.2s',
              }}
              onMouseOver={e=>{e.currentTarget.style.borderColor='rgba(109,40,217,0.35)';e.currentTarget.style.color='var(--text-2)';e.currentTarget.style.background='rgba(109,40,217,0.06)'}}
              onMouseOut={e=>{e.currentTarget.style.borderColor='var(--border)';e.currentTarget.style.color='var(--text-3)';e.currentTarget.style.background='transparent'}}>
                {q.slice(0,70)}...
              </button>
            ))}
          </div>
        </div>

        {/* Prompt */}
        <div>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'8px'}}>
            <p style={{color:'var(--text-3)',fontSize:'0.72rem',fontWeight:600,textTransform:'uppercase',letterSpacing:'0.08em'}}>Describe Your Website</p>
            <span style={{fontSize:'0.7rem',color: isGood ? '#4ade80' : 'var(--text-3)'}}>{charCount}/500</span>
          </div>
          <textarea
            value={prompt}
            onChange={e => setPrompt(e.target.value.slice(0,500))}
            onKeyDown={e => { if (e.key === 'Enter' && e.ctrlKey) handleBuild() }}
            placeholder="e.g. A modern SaaS platform for AI-powered task management. Include feature grid, pricing table with 3 tiers, testimonials, and a dark glassmorphism design..."
            rows={6}
            style={{
              width:'100%',background:'rgba(255,255,255,0.03)',border:`1px solid ${isGood ? 'rgba(74,222,128,0.25)' : 'var(--border)'}`,
              borderRadius:'12px',padding:'12px',color:'var(--text)',fontSize:'0.82rem',lineHeight:1.6,
              outline:'none',resize:'none',fontFamily:'DM Sans,sans-serif',transition:'border-color 0.2s',
            }}
            onFocus={e => e.target.style.borderColor='rgba(109,40,217,0.45)'}
            onBlur={e => e.target.style.borderColor= isGood ? 'rgba(74,222,128,0.25)' : 'var(--border)'}
          />
          <p style={{color:'var(--text-3)',fontSize:'0.7rem',marginTop:'4px'}}>
            {isGood ? '✓ Good detail level' : 'Add more detail for better results'} · Ctrl+Enter to build
          </p>
        </div>

        {/* Style */}
        <div>
          <p style={{color:'var(--text-3)',fontSize:'0.72rem',fontWeight:600,textTransform:'uppercase',letterSpacing:'0.08em',marginBottom:'8px'}}>Design Style</p>
          <div style={{display:'flex',flexDirection:'column',gap:'4px'}}>
            {STYLES.map(s => (
              <button key={s.id} onClick={() => setStyle(s.id)} style={{
                display:'flex',alignItems:'center',gap:'10px',padding:'9px 12px',borderRadius:'10px',
                border:`1px solid ${style===s.id ? 'rgba(109,40,217,0.4)' : 'var(--border)'}`,
                background: style===s.id ? 'rgba(109,40,217,0.1)' : 'transparent',
                cursor:'pointer',textAlign:'left',transition:'all 0.2s',
              }}>
                <span style={{fontSize:'1.1rem',flexShrink:0}}>{s.emoji}</span>
                <div>
                  <div style={{fontSize:'0.82rem',fontWeight:600,color: style===s.id ? '#a78bfa' : 'var(--text-2)'}}>{s.label}</div>
                  <div style={{fontSize:'0.72rem',color:'var(--text-3)'}}>{s.desc}</div>
                </div>
                {style===s.id && <div style={{marginLeft:'auto',width:'6px',height:'6px',borderRadius:'50%',background:'#a78bfa',flexShrink:0}}/>}
              </button>
            ))}
          </div>
        </div>

        {/* Color */}
        <div>
          <p style={{color:'var(--text-3)',fontSize:'0.72rem',fontWeight:600,textTransform:'uppercase',letterSpacing:'0.08em',marginBottom:'10px'}}>Color Theme</p>
          <div style={{display:'flex',gap:'8px',flexWrap:'wrap'}}>
            {COLORS.map(c => (
              <button key={c.id} onClick={() => setColor(c.id)} title={c.label} style={{
                width:'32px',height:'32px',borderRadius:'50%',cursor:'pointer',border:'none',
                background:`linear-gradient(135deg,${c.from},${c.to})`,
                outline: color===c.id ? '2px solid white' : '2px solid transparent',
                outlineOffset:'2px',transform: color===c.id ? 'scale(1.15)' : 'scale(1)',
                transition:'all 0.2s',
              }}/>
            ))}
          </div>
        </div>

        {/* Advanced */}
        <div>
          <button onClick={() => setShowAdv(s => !s)} style={{display:'flex',alignItems:'center',gap:'6px',color:'var(--text-3)',fontSize:'0.78rem',background:'none',border:'none',cursor:'pointer',padding:'0',transition:'color 0.2s',fontFamily:'DM Sans,sans-serif'}}
            onMouseOver={e=>e.currentTarget.style.color='var(--text-2)'} onMouseOut={e=>e.currentTarget.style.color='var(--text-3)'}>
            {showAdv ? <ChevronUp size={13}/> : <ChevronDown size={13}/>}
            Sections & advanced options
          </button>

          {showAdv && (
            <div style={{marginTop:'12px'}}>
              <p style={{color:'var(--text-3)',fontSize:'0.72rem',fontWeight:600,textTransform:'uppercase',letterSpacing:'0.08em',marginBottom:'8px'}}>Sections</p>
              <div style={{display:'flex',flexWrap:'wrap',gap:'6px'}}>
                {PAGES.map(p => (
                  <button key={p} onClick={() => togglePage(p)} style={{
                    padding:'5px 12px',borderRadius:'99px',fontSize:'0.76rem',fontFamily:'DM Sans,sans-serif',
                    border:`1px solid ${pages.includes(p) ? 'rgba(109,40,217,0.4)' : 'var(--border)'}`,
                    background: pages.includes(p) ? 'rgba(109,40,217,0.12)' : 'transparent',
                    color: pages.includes(p) ? '#a78bfa' : 'var(--text-3)',
                    cursor:'pointer',transition:'all 0.2s',textTransform:'capitalize',
                  }}>
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Build button */}
      <div style={{padding:'16px',borderTop:'1px solid var(--border)'}}>
        {!isGood && prompt.length > 0 && (
          <div style={{marginBottom:'10px',padding:'8px 12px',borderRadius:'9px',background:'rgba(251,191,36,0.08)',border:'1px solid rgba(251,191,36,0.15)',fontSize:'0.75rem',color:'rgba(251,191,36,0.8)',display:'flex',alignItems:'center',gap:'6px'}}>
            💡 Add more detail for a higher quality result
          </div>
        )}
        <button onClick={handleBuild} disabled={!prompt.trim() || isBuilding} className="btn-primary"
          style={{width:'100%',padding:'13px',fontSize:'0.9rem',display:'flex',alignItems:'center',justifyContent:'center',gap:'8px'}}>
          {isBuilding
            ? <><span style={{width:'16px',height:'16px',border:'2px solid rgba(255,255,255,0.3)',borderTopColor:'white',borderRadius:'50%',animation:'spin 0.8s linear infinite',display:'inline-block',flexShrink:0}}/> Building...</>
            : <><Sparkles size={16}/> Generate Website</>
          }
        </button>
      </div>
    </div>
  )
}
