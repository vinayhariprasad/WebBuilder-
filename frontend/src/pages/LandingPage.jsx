import { useNavigate } from 'react-router-dom'
import { Sparkles, Zap, Code2, Eye, MessageSquare, Download, Shield, ArrowRight, Check, Star } from 'lucide-react'
import { useApp } from '../context/AppContext'

const FEATURES = [
  { icon: Sparkles, title: 'AI-Powered Generation', desc: 'Describe any website in plain English. Our AI generates complete, production-ready HTML, CSS and JS instantly.', color: '#a78bfa' },
  { icon: Zap, title: 'Real-time Streaming', desc: 'Watch your website come alive token by token. No waiting — see results as the AI writes every line of code.', color: '#f472b6' },
  { icon: MessageSquare, title: 'AI Chat Refinement', desc: 'Not happy with something? Just chat. "Make the hero bolder", "add a pricing section" — done in seconds.', color: '#60a5fa' },
  { icon: Eye, title: 'Live Preview', desc: 'See your website rendered instantly in desktop, tablet and mobile viewports simultaneously.', color: '#34d399' },
  { icon: Code2, title: 'Monaco Code Editor', desc: 'Professional VS Code-style editor. View, understand and manually edit every line of generated code.', color: '#fbbf24' },
  { icon: Shield, title: 'Site Audit & SEO', desc: 'AI-powered audit scoring SEO, accessibility, performance and design. One-click fixes for every issue.', color: '#f87171' },
  { icon: Download, title: 'One-Click Export', desc: 'Export your complete project as a ZIP file, ready to deploy to Netlify, Vercel, or any host.', color: '#a78bfa' },
  { icon: Sparkles, title: 'Project History', desc: 'All your generated websites saved automatically. Resume, edit, or export any past project anytime.', color: '#f472b6' },
]

const TESTIMONIALS = [
  { name: 'Sarah Chen', role: 'Founder, TechFlow', avatar: 'SC', text: 'I built our entire landing page in 4 minutes. The quality blew my co-founders away — they thought we hired a design agency.' },
  { name: 'Marcus Rodriguez', role: 'Freelance Designer', avatar: 'MR', text: 'WebSage is now my secret weapon. I prototype client ideas in minutes and close deals same-day. Revenue up 3x.' },
  { name: 'Priya Patel', role: 'Product Manager', avatar: 'PP', text: 'The chat refinement feature is insane. I kept tweaking it like talking to a designer and it nailed exactly what I wanted.' },
]

const EXAMPLES = [
  'SaaS landing page for an AI writing tool',
  'Premium e-commerce store for luxury watches',
  'Creative portfolio for a motion designer',
  'Restaurant website with online reservations',
  'Fitness coaching platform with pricing',
  'Tech startup with investor-ready design',
]

export default function LandingPage() {
  const navigate = useNavigate()
  const { user } = useApp()

  const goToBuild = () => navigate(user ? '/dashboard' : '/auth')

  return (
    <div style={{minHeight:'100vh',background:'var(--bg)',overflowX:'hidden'}}>
      {/* Orbs */}
      <div className="orb" style={{width:'600px',height:'600px',background:'#6d28d9',top:'-200px',left:'-200px'}} />
      <div className="orb" style={{width:'500px',height:'500px',background:'#db2777',top:'200px',right:'-200px',animationDelay:'8s'}} />
      <div className="orb" style={{width:'400px',height:'400px',background:'#4f46e5',bottom:'20%',left:'20%',animationDelay:'16s'}} />

      {/* Navbar */}
      <nav className="glass" style={{position:'fixed',top:0,width:'100%',zIndex:100,borderRadius:0,borderBottom:'1px solid var(--border)'}}>
        <div style={{maxWidth:'1200px',margin:'0 auto',padding:'0 24px',height:'68px',display:'flex',alignItems:'center',justifyContent:'space-between'}}>
          <div style={{display:'flex',alignItems:'center',gap:'10px'}}>
            <div style={{width:'36px',height:'36px',borderRadius:'10px',background:'linear-gradient(135deg,#6d28d9,#db2777)',display:'flex',alignItems:'center',justifyContent:'center'}}>
              <Sparkles size={18} color="white" />
            </div>
            <span style={{fontFamily:'Syne,sans-serif',fontWeight:800,fontSize:'1.3rem'}}>
              Web<span className="gradient-text">Sage</span>
            </span>
          </div>
          <div style={{display:'flex',alignItems:'center',gap:'12px'}}>
            <span style={{color:'var(--text-3)',fontSize:'0.82rem',display:'none'}} className="sm:inline">Multi-AI · Always Free</span>
            {user ? (
              <button onClick={() => navigate('/dashboard')} className="btn-primary" style={{padding:'10px 22px',fontSize:'0.875rem',display:'flex',alignItems:'center',gap:'6px'}}>
                Dashboard <ArrowRight size={15}/>
              </button>
            ) : (
              <>
                <button onClick={() => navigate('/auth')} style={{background:'none',border:'none',cursor:'pointer',color:'var(--text-2)',fontSize:'0.875rem',fontWeight:500,padding:'8px 16px'}}>
                  Sign in
                </button>
                <button onClick={() => navigate('/auth')} className="btn-primary" style={{padding:'10px 22px',fontSize:'0.875rem'}}>
                  Get Started Free
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section style={{paddingTop:'160px',paddingBottom:'100px',textAlign:'center',padding:'160px 24px 100px',position:'relative',zIndex:1}}>
        <div style={{maxWidth:'900px',margin:'0 auto'}}>
          <div className="animate-fade-up" style={{display:'inline-flex',alignItems:'center',gap:'8px',padding:'6px 16px',borderRadius:'99px',border:'1px solid rgba(109,40,217,0.3)',background:'rgba(109,40,217,0.08)',marginBottom:'32px'}}>
            <span style={{width:'7px',height:'7px',borderRadius:'50%',background:'#4ade80',animation:'pulse 2s infinite',display:'inline-block'}}/>
            <span style={{fontSize:'0.82rem',color:'var(--text-2)'}}>Multi-AI Provider · Gemini + OpenRouter + Groq</span>
          </div>

          <h1 className="animate-fade-up delay-100" style={{fontSize:'clamp(2.8rem,7vw,5.5rem)',fontFamily:'Syne,sans-serif',fontWeight:800,lineHeight:1.05,letterSpacing:'-0.04em',marginBottom:'24px'}}>
            Build world-class websites<br/>
            <span className="gradient-text">with AI in seconds</span>
          </h1>

          <p className="animate-fade-up delay-200" style={{fontSize:'clamp(1rem,2vw,1.2rem)',color:'var(--text-2)',maxWidth:'560px',margin:'0 auto 48px',lineHeight:1.7}}>
            Describe any website. WebSage generates stunning, production-ready code with real-time streaming, chat refinement, and one-click export.
          </p>

          <div className="animate-fade-up delay-300" style={{display:'flex',gap:'12px',justifyContent:'center',flexWrap:'wrap',marginBottom:'48px'}}>
            <button onClick={goToBuild} className="btn-primary glow" style={{padding:'16px 36px',fontSize:'1rem',display:'inline-flex',alignItems:'center',gap:'8px'}}>
              <Sparkles size={18}/> Start Building Free
            </button>
            <button onClick={goToBuild} style={{background:'var(--surface)',border:'1px solid var(--border)',borderRadius:'14px',padding:'16px 36px',fontSize:'1rem',color:'var(--text-2)',cursor:'pointer',fontFamily:'DM Sans,sans-serif',fontWeight:500,transition:'all 0.2s'}}
              onMouseOver={e=>{e.currentTarget.style.background='var(--surface-hover)';e.currentTarget.style.color='var(--text)'}}
              onMouseOut={e=>{e.currentTarget.style.background='var(--surface)';e.currentTarget.style.color='var(--text-2)'}}>
              View Examples →
            </button>
          </div>

          {/* Stats */}
          <div className="animate-fade-up delay-400" style={{display:'flex',gap:'32px',justifyContent:'center',flexWrap:'wrap'}}>
            {[['100% Free','No credit card'],['< 30s','Generation time'],['10+ AI models','Auto-fallback'],['Full HTML/CSS/JS','Complete code']].map(([val,label]) => (
              <div key={val} style={{textAlign:'center'}}>
                <div style={{fontFamily:'Syne,sans-serif',fontWeight:800,fontSize:'1.3rem',color:'var(--accent-light)'}}>{val}</div>
                <div style={{color:'var(--text-3)',fontSize:'0.78rem',marginTop:'2px'}}>{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Example chips */}
        <div style={{maxWidth:'800px',margin:'60px auto 0',display:'flex',flexWrap:'wrap',gap:'10px',justifyContent:'center'}}>
          {EXAMPLES.map((ex,i) => (
            <button key={i} onClick={() => navigate(`/build?prompt=${encodeURIComponent(ex)}`)}
              style={{padding:'8px 16px',borderRadius:'99px',background:'var(--surface)',border:'1px solid var(--border)',color:'var(--text-2)',fontSize:'0.8rem',cursor:'pointer',transition:'all 0.2s',fontFamily:'DM Sans,sans-serif'}}
              onMouseOver={e=>{e.currentTarget.style.borderColor='rgba(109,40,217,0.4)';e.currentTarget.style.color='var(--accent-light)'}}
              onMouseOut={e=>{e.currentTarget.style.borderColor='var(--border)';e.currentTarget.style.color='var(--text-2)'}}>
              {ex}
            </button>
          ))}
        </div>
      </section>

      {/* Features */}
      <section style={{padding:'80px 24px',position:'relative',zIndex:1}}>
        <div style={{maxWidth:'1200px',margin:'0 auto'}}>
          <div style={{textAlign:'center',marginBottom:'64px'}}>
            <h2 style={{fontSize:'clamp(2rem,4vw,3rem)',fontFamily:'Syne,sans-serif',fontWeight:800,marginBottom:'16px'}}>
              Everything you need to build <span className="gradient-text">faster</span>
            </h2>
            <p style={{color:'var(--text-2)',fontSize:'1rem',maxWidth:'480px',margin:'0 auto'}}>
              A complete AI website studio in your browser. No design skills required.
            </p>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(260px,1fr))',gap:'16px'}}>
            {FEATURES.map(({icon:Icon,title,desc,color},i) => (
              <div key={title} className="card animate-fade-up" style={{padding:'24px',animationDelay:`${i*0.07}s`}}>
                <div style={{width:'44px',height:'44px',borderRadius:'12px',background:`${color}18`,display:'flex',alignItems:'center',justifyContent:'center',marginBottom:'16px'}}>
                  <Icon size={22} style={{color}} />
                </div>
                <h3 style={{fontFamily:'Syne,sans-serif',fontSize:'1rem',fontWeight:700,marginBottom:'8px'}}>{title}</h3>
                <p style={{color:'var(--text-2)',fontSize:'0.85rem',lineHeight:1.65}}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section style={{padding:'80px 24px',position:'relative',zIndex:1}}>
        <div style={{maxWidth:'1100px',margin:'0 auto'}}>
          <h2 style={{textAlign:'center',fontSize:'clamp(1.8rem,3.5vw,2.8rem)',fontFamily:'Syne,sans-serif',fontWeight:800,marginBottom:'48px'}}>
            Loved by builders
          </h2>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(300px,1fr))',gap:'16px'}}>
            {TESTIMONIALS.map((t,i) => (
              <div key={i} className="card animate-fade-up" style={{padding:'24px',animationDelay:`${i*0.1}s`}}>
                <div style={{display:'flex',gap:'3px',marginBottom:'16px'}}>
                  {[...Array(5)].map((_,j) => <Star key={j} size={14} style={{color:'#fbbf24',fill:'#fbbf24'}} />)}
                </div>
                <p style={{color:'var(--text-2)',fontSize:'0.9rem',lineHeight:1.7,marginBottom:'20px',fontStyle:'italic'}}>"{t.text}"</p>
                <div style={{display:'flex',alignItems:'center',gap:'12px'}}>
                  <div style={{width:'38px',height:'38px',borderRadius:'50%',background:'linear-gradient(135deg,#6d28d9,#a855f7)',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}>
                    <span style={{color:'white',fontSize:'0.75rem',fontWeight:700}}>{t.avatar}</span>
                  </div>
                  <div>
                    <div style={{fontWeight:600,fontSize:'0.875rem'}}>{t.name}</div>
                    <div style={{color:'var(--text-3)',fontSize:'0.78rem'}}>{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{padding:'80px 24px',position:'relative',zIndex:1}}>
        <div style={{maxWidth:'720px',margin:'0 auto',textAlign:'center',padding:'60px 40px',borderRadius:'28px',background:'linear-gradient(135deg,rgba(109,40,217,0.15),rgba(219,39,119,0.1))',border:'1px solid rgba(109,40,217,0.2)'}}>
          <h2 style={{fontSize:'clamp(2rem,4vw,3rem)',fontFamily:'Syne,sans-serif',fontWeight:800,marginBottom:'16px'}}>
            Ready to build?
          </h2>
          <p style={{color:'var(--text-2)',marginBottom:'32px',fontSize:'1rem'}}>Free forever. No credit card. No limits.</p>
          <div style={{display:'flex',gap:'8px',justifyContent:'center',flexWrap:'wrap',marginBottom:'20px'}}>
            {['Free forever','No credit card','Unlimited projects','Export to ZIP'].map(f => (
              <div key={f} style={{display:'flex',alignItems:'center',gap:'6px',color:'var(--text-2)',fontSize:'0.85rem'}}>
                <Check size={14} style={{color:'#4ade80'}}/>{f}
              </div>
            ))}
          </div>
          <button onClick={goToBuild} className="btn-primary glow" style={{padding:'16px 48px',fontSize:'1.05rem',display:'inline-flex',alignItems:'center',gap:'8px'}}>
            <Sparkles size={18}/> Start building for free →
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer style={{borderTop:'1px solid var(--border)',padding:'32px 24px',textAlign:'center',position:'relative',zIndex:1}}>
        <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:'8px',marginBottom:'12px'}}>
          <div style={{width:'24px',height:'24px',borderRadius:'7px',background:'linear-gradient(135deg,#6d28d9,#db2777)',display:'flex',alignItems:'center',justifyContent:'center'}}>
            <Sparkles size={12} color="white"/>
          </div>
          <span style={{fontFamily:'Syne,sans-serif',fontWeight:700}}>WebSage</span>
        </div>
        <p style={{color:'var(--text-3)',fontSize:'0.8rem'}}>AI Website Builder · Powered by Gemini, OpenRouter & Groq · Free forever</p>
      </footer>
    </div>
  )
}
