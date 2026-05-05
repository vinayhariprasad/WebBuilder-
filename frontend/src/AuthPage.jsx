import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Sparkles, Mail, Lock, User, ArrowRight, Eye, EyeOff } from 'lucide-react'
import { useApp } from '../context/AppContext'
import toast from 'react-hot-toast'

export default function AuthPage() {
  const [mode, setMode] = useState('login')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const { login } = useApp()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.email || !form.password) return toast.error('Please fill all fields')
    if (mode === 'signup' && !form.name) return toast.error('Please enter your name')
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters')

    setLoading(true)
    await new Promise(r => setTimeout(r, 800)) // Simulate auth

    login({ name: form.name || form.email.split('@')[0], email: form.email })
    toast.success(mode === 'login' ? 'Welcome back!' : 'Account created!')
    navigate('/dashboard')
    setLoading(false)
  }

  return (
    <div className="min-h-screen gradient-bg flex items-center justify-center p-6 relative overflow-hidden">
      <div className="orb w-96 h-96 bg-purple-700" style={{top: '-100px', left: '-100px'}} />
      <div className="orb w-80 h-80 bg-pink-700" style={{bottom: '-80px', right: '-80px', animationDelay: '8s'}} />

      <div className="relative z-10 w-full max-w-md animate-fade-up">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center glow-sm">
              <Sparkles size={20} className="text-white" />
            </div>
            <span style={{fontFamily:'Syne,sans-serif',fontWeight:800,fontSize:'1.5rem'}}>
              Web<span className="gradient-text">Sage</span>
            </span>
          </div>
          <h1 style={{fontFamily:'Syne,sans-serif',fontWeight:700,fontSize:'1.75rem'}} className="mb-2">
            {mode === 'login' ? 'Welcome back' : 'Create your account'}
          </h1>
          <p style={{color:'var(--text-2)',fontSize:'0.9rem'}}>
            {mode === 'login' ? 'Sign in to access your projects' : 'Start building stunning websites with AI'}
          </p>
        </div>

        {/* Card */}
        <div className="glass rounded-3xl p-8" style={{border:'1px solid rgba(109,40,217,0.2)'}}>
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label style={{fontSize:'0.8rem',color:'var(--text-3)',fontWeight:500,display:'block',marginBottom:'6px'}}>Full Name</label>
                <div className="relative">
                  <User size={15} style={{position:'absolute',left:'12px',top:'50%',transform:'translateY(-50%)',color:'var(--text-3)'}} />
                  <input
                    className="input"
                    style={{paddingLeft:'36px'}}
                    placeholder="John Doe"
                    value={form.name}
                    onChange={e => setForm(f => ({...f, name: e.target.value}))}
                  />
                </div>
              </div>
            )}

            <div>
              <label style={{fontSize:'0.8rem',color:'var(--text-3)',fontWeight:500,display:'block',marginBottom:'6px'}}>Email</label>
              <div className="relative">
                <Mail size={15} style={{position:'absolute',left:'12px',top:'50%',transform:'translateY(-50%)',color:'var(--text-3)'}} />
                <input
                  className="input"
                  style={{paddingLeft:'36px'}}
                  type="email"
                  placeholder="you@company.com"
                  value={form.email}
                  onChange={e => setForm(f => ({...f, email: e.target.value}))}
                />
              </div>
            </div>

            <div>
              <label style={{fontSize:'0.8rem',color:'var(--text-3)',fontWeight:500,display:'block',marginBottom:'6px'}}>Password</label>
              <div className="relative">
                <Lock size={15} style={{position:'absolute',left:'12px',top:'50%',transform:'translateY(-50%)',color:'var(--text-3)'}} />
                <input
                  className="input"
                  style={{paddingLeft:'36px',paddingRight:'40px'}}
                  type={showPass ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={e => setForm(f => ({...f, password: e.target.value}))}
                />
                <button type="button" onClick={() => setShowPass(s => !s)}
                  style={{position:'absolute',right:'12px',top:'50%',transform:'translateY(-50%)',color:'var(--text-3)',background:'none',border:'none',cursor:'pointer'}}>
                  {showPass ? <EyeOff size={15}/> : <Eye size={15}/>}
                </button>
              </div>
            </div>

            <button type="submit" className="btn-primary w-full flex items-center justify-center gap-2 mt-6"
              style={{padding:'14px',fontSize:'0.95rem'}} disabled={loading}>
              {loading
                ? <span style={{width:'18px',height:'18px',border:'2px solid rgba(255,255,255,0.3)',borderTopColor:'white',borderRadius:'50%',animation:'spin 0.8s linear infinite',display:'inline-block'}} />
                : <>{mode === 'login' ? 'Sign In' : 'Create Account'} <ArrowRight size={16}/></>
              }
            </button>
          </form>

          <div style={{borderTop:'1px solid var(--border)',marginTop:'24px',paddingTop:'24px',textAlign:'center'}}>
            <span style={{color:'var(--text-3)',fontSize:'0.875rem'}}>
              {mode === 'login' ? "Don't have an account? " : "Already have an account? "}
            </span>
            <button onClick={() => setMode(m => m === 'login' ? 'signup' : 'login')}
              style={{color:'var(--accent-light)',fontSize:'0.875rem',fontWeight:600,background:'none',border:'none',cursor:'pointer'}}>
              {mode === 'login' ? 'Sign up free' : 'Sign in'}
            </button>
          </div>
        </div>

        <p style={{textAlign:'center',color:'var(--text-3)',fontSize:'0.75rem',marginTop:'20px'}}>
          No credit card required · 100% free to use
        </p>
      </div>
    </div>
  )
}
