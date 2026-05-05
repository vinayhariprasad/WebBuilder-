import { CheckCircle2, Loader2 } from 'lucide-react'

export default function BuildSteps({ steps }) {
  const done = steps.filter(s => s.done).length
  const pct = Math.round((done / Math.max(steps.length, 1)) * 100)

  return (
    <div style={{position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center',zIndex:10,background:'rgba(4,4,10,0.92)',backdropFilter:'blur(12px)'}}>
      <div style={{background:'rgba(255,255,255,0.04)',border:'1px solid rgba(109,40,217,0.2)',borderRadius:'24px',padding:'40px',width:'340px',boxShadow:'0 40px 80px rgba(0,0,0,0.5)'}}>
        <div style={{textAlign:'center',marginBottom:'28px'}}>
          <div style={{width:'52px',height:'52px',borderRadius:'16px',background:'linear-gradient(135deg,#6d28d9,#db2777)',display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 16px',boxShadow:'0 0 30px rgba(109,40,217,0.4)'}}>
            <Loader2 size={24} color="white" style={{animation:'spin 1s linear infinite'}}/>
          </div>
          <h3 style={{fontFamily:'Syne,sans-serif',fontWeight:700,fontSize:'1.1rem',marginBottom:'6px'}}>Building your website</h3>
          <p style={{color:'var(--text-3)',fontSize:'0.82rem'}}>Powered by AI · World-class quality</p>
        </div>

        <div style={{display:'flex',flexDirection:'column',gap:'10px',marginBottom:'24px'}}>
          {steps.map((s, i) => (
            <div key={s.step} style={{display:'flex',alignItems:'center',gap:'10px',opacity: s.done || i===steps.length-1 ? 1 : 0.4,transition:'opacity 0.3s'}}>
              {s.done
                ? <CheckCircle2 size={18} style={{color:'#a78bfa',flexShrink:0}}/>
                : i===steps.length-1
                  ? <Loader2 size={18} style={{color:'#a78bfa',animation:'spin 1s linear infinite',flexShrink:0}}/>
                  : <div style={{width:'18px',height:'18px',borderRadius:'50%',border:'2px solid rgba(255,255,255,0.1)',flexShrink:0}}/>
              }
              <span style={{fontSize:'0.84rem',color: s.done ? 'var(--text-2)' : i===steps.length-1 ? 'var(--text)' : 'var(--text-3)',textDecoration: s.done ? 'line-through' : 'none'}}>
                {s.label}
              </span>
            </div>
          ))}
        </div>

        <div style={{background:'rgba(255,255,255,0.05)',borderRadius:'99px',overflow:'hidden',height:'4px'}}>
          <div className="progress-bar" style={{height:'100%',width:`${pct}%`,borderRadius:'99px',transition:'width 0.5s ease'}}/>
        </div>
        <p style={{color:'var(--text-3)',fontSize:'0.72rem',textAlign:'center',marginTop:'8px'}}>{pct}% complete</p>
      </div>
    </div>
  )
}
