import { useEffect, useRef, useState } from 'react'
import { Eye, Layout, Loader2 } from 'lucide-react'

const SIZES = {
  desktop: { width: '100%', radius: '0px', label: 'Desktop' },
  tablet:  { width: '768px', radius: '12px', label: 'Tablet · 768px' },
  mobile:  { width: '390px', radius: '16px', label: 'Mobile · 390px' },
}

export default function PreviewPane({ html, previewMode, isBuilding, showPrompt, onShowPrompt }) {
  const iframeRef = useRef(null)
  const [iframeHeight, setIframeHeight] = useState(800)

  useEffect(() => {
    const iframe = iframeRef.current
    if (!iframe || !html) return
    try {
      const doc = iframe.contentDocument || iframe.contentWindow?.document
      if (doc) {
        doc.open(); doc.write(html); doc.close()
        const update = () => {
          try {
            const h = doc.documentElement?.scrollHeight || doc.body?.scrollHeight || 800
            if (h > 100) setIframeHeight(h)
          } catch {}
        }
        iframe.onload = update
        setTimeout(update, 400)
      }
    } catch {}
  }, [html])

  const size = SIZES[previewMode]

  if (!html && !isBuilding) {
    return (
      <div style={{flex:1,display:'flex',alignItems:'center',justifyContent:'center',background:'var(--bg)'}}>
        <div style={{textAlign:'center',padding:'40px'}}>
          <div style={{width:'64px',height:'64px',borderRadius:'18px',background:'var(--surface)',border:'1px solid var(--border)',display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 16px'}}>
            <Eye size={28} style={{color:'var(--text-3)'}}/>
          </div>
          <p style={{color:'var(--text-3)',fontSize:'0.9rem',marginBottom:'16px'}}>Your website preview will appear here</p>
          {!showPrompt && (
            <button onClick={onShowPrompt} style={{display:'inline-flex',alignItems:'center',gap:'6px',padding:'8px 18px',borderRadius:'10px',background:'var(--surface)',border:'1px solid var(--border)',cursor:'pointer',color:'var(--text-2)',fontSize:'0.82rem',fontFamily:'DM Sans,sans-serif',transition:'all 0.2s'}}
              onMouseOver={e=>{e.currentTarget.style.borderColor='rgba(109,40,217,0.35)';e.currentTarget.style.color='#a78bfa'}}
              onMouseOut={e=>{e.currentTarget.style.borderColor='var(--border)';e.currentTarget.style.color='var(--text-2)'}}>
              <Layout size={14}/> Open prompt panel
            </button>
          )}
        </div>
      </div>
    )
  }

  if (isBuilding && !html) {
    return (
      <div style={{flex:1,display:'flex',alignItems:'center',justifyContent:'center',background:'var(--bg)'}}>
        <div style={{textAlign:'center'}}>
          <Loader2 size={36} style={{color:'#a78bfa',animation:'spin 1s linear infinite',margin:'0 auto 16px',display:'block'}}/>
          <p style={{color:'var(--text-3)',fontSize:'0.9rem'}}>AI is crafting your website...</p>
        </div>
      </div>
    )
  }

  return (
    <div style={{flex:1,display:'flex',flexDirection:'column',overflow:'hidden',background:'#0a0a0f'}}>
      {/* Viewport bar */}
      <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:'10px',padding:'8px',borderBottom:'1px solid var(--border)',flexShrink:0,background:'rgba(4,4,10,0.8)'}}>
        <span style={{color:'var(--text-3)',fontSize:'0.75rem',fontFamily:'DM Mono,monospace'}}>{size.label}</span>
        {isBuilding && (
          <span style={{display:'flex',alignItems:'center',gap:'5px',color:'#a78bfa',fontSize:'0.72rem'}}>
            <span style={{width:'5px',height:'5px',borderRadius:'50%',background:'#a78bfa',animation:'pulse 1s infinite',display:'inline-block'}}/>
            Streaming...
          </span>
        )}
      </div>

      {/* Preview container */}
      <div style={{flex:1,display:'flex',justifyContent:'center',padding: previewMode==='desktop' ? '0':'20px',overflowY:'auto',overflowX:'hidden',background: previewMode==='desktop' ? 'white' : '#0a0a0f'}}>
        <div style={{
          background:'white',
          boxShadow: previewMode!=='desktop' ? '0 30px 80px rgba(0,0,0,0.5)' : 'none',
          overflow:'hidden',
          transition:'all 0.3s cubic-bezier(0.4,0,0.2,1)',
          width: size.width,
          borderRadius: size.radius,
          maxWidth:'100%',
          flexShrink:0,
        }}>
          <iframe
            ref={iframeRef}
            title="Preview"
            sandbox="allow-scripts allow-same-origin"
            style={{width:'100%',border:'none',display:'block',height:`${iframeHeight}px`}}
          />
        </div>
      </div>
    </div>
  )
}
