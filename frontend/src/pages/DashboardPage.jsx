import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Sparkles, Clock, Trash2, ExternalLink, Search, LogOut, User, Zap, Layout, Code2, Globe, PenTool, Star, ArrowRight, BarChart2, GitBranch, Lightbulb } from 'lucide-react'
import { useApp } from '../context/AppContext'
import toast from 'react-hot-toast'

const TEMPLATES = [
  { id: 'saas', label: 'SaaS Landing', icon: '🚀', prompt: 'A modern SaaS platform for AI-powered project management. Dark glassmorphism theme, purple accents, feature grid, pricing table, and testimonials.', style: 'glassmorphism', color: 'purple' },
  { id: 'agency', label: 'Creative Agency', icon: '🎨', prompt: 'A premium creative design agency website. Bold typography, asymmetric layouts, portfolio showcase, team section, and client logos.', style: 'bold', color: 'orange' },
  { id: 'startup', label: 'Tech Startup', icon: '⚡', prompt: 'A cutting-edge tech startup website for an AI developer tools platform. Dark neon theme, code snippets, feature highlights, and investor metrics.', style: 'dark', color: 'blue' },
  { id: 'portfolio', label: 'Portfolio', icon: '💼', prompt: 'A stunning personal portfolio for a senior UI/UX designer. Minimal, clean, white theme with black accents. Project showcase, skills, and contact form.', style: 'minimal', color: 'purple' },
  { id: 'ecommerce', label: 'E-Commerce', icon: '🛍️', prompt: 'A luxury e-commerce store for premium handcrafted jewelry. Elegant dark theme, product showcase, featured collections, and trust badges.', style: 'corporate', color: 'pink' },
  { id: 'restaurant', label: 'Restaurant', icon: '🍽️', prompt: 'A high-end restaurant website for a Michelin-starred fine dining experience. Rich dark theme, menu showcase, chef profiles, reservations, and ambiance photography.', style: 'bold', color: 'orange' },
  { id: 'fitness', label: 'Fitness Coach', icon: '💪', prompt: 'An energetic fitness coaching website for a personal trainer. Bold theme, transformation gallery, program packages, testimonials, and free trial CTA.', style: 'bold', color: 'green' },
  { id: 'consulting', label: 'Consulting', icon: '📊', prompt: 'A premium business consulting firm website. Corporate professional theme, services overview, case studies, partner logos, and contact form.', style: 'corporate', color: 'blue' },
]

const TOOLS = [
  {
    icon: Globe,
    label: 'Import & Redesign',
    desc: 'Paste any URL → AI analyzes your existing site and rebuilds it beautifully',
    path: '/import',
    gradient: 'linear-gradient(135deg,#2563eb,#06b6d4)',
    badge: 'NEW',
  },
  {
    icon: PenTool,
    label: 'AI Copywriter',
    desc: 'Generate professional headlines, features, testimonials & pricing copy first',
    path: '/copywriter',
    gradient: 'linear-gradient(135deg,#db2777,#f97316)',
    badge: 'NEW',
  },
  {
    icon: Sparkles,
    label: 'Build from Scratch',
    desc: 'Describe any website and watch AI generate it live in real-time',
    path: '/build',
    gradient: 'linear-gradient(135deg,#6d28d9,#a855f7)',
    badge: null,
  },
  {
    icon: BarChart2,
    label: 'Insights',
    desc: 'Track productivity, favorite styles, streaks, and building patterns',
    path: '/insights',
    gradient: 'linear-gradient(135deg,#059669,#14b8a6)',
    badge: null,
  },
  {
    icon: GitBranch,
    label: 'Timeline Replay',
    desc: 'Watch how your website evolved — replay any project step by step',
    path: '/timeline',
    gradient: 'linear-gradient(135deg,#2563eb,#7c3aed)',
    badge: null,
  },
]

function TimeAgo({ date }) {
  const diff = Date.now() - new Date(date).getTime()
  const mins = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  if (hours < 24) return `${hours}h ago`
  return `${days}d ago`
}

export default function DashboardPage() {
  const { user, logout, projects, deleteProject } = useApp()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [tab, setTab] = useState('projects')

  const filtered = projects.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.prompt?.toLowerCase().includes(search.toLowerCase())
  )

  const handleDelete = (id, e) => {
    e.stopPropagation()
    deleteProject(id)
    toast.success('Project deleted')
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <div className="orb" style={{ width: '500px', height: '500px', background: '#6d28d9', top: '-150px', left: '-150px' }} />
      <div className="orb" style={{ width: '400px', height: '400px', background: '#4f46e5', bottom: '10%', right: '-100px', animationDelay: '12s' }} />

      {/* Navbar */}
      <nav className="glass" style={{ position: 'sticky', top: 0, zIndex: 100, borderBottom: '1px solid var(--border)', borderRadius: 0 }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px', height: '64px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '34px', height: '34px', borderRadius: '10px', background: 'linear-gradient(135deg,#6d28d9,#db2777)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Sparkles size={16} color="white" />
            </div>
            <span style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: '1.2rem' }}>
              Web<span className="gradient-text">Sage</span>
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button onClick={() => navigate('/build')} className="btn-primary" style={{ padding: '8px 18px', fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Plus size={14} /> New Website
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 12px', borderRadius: '10px', background: 'var(--surface)', border: '1px solid var(--border)' }}>
              <div style={{ width: '26px', height: '26px', borderRadius: '8px', background: 'linear-gradient(135deg,#6d28d9,#a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <User size={13} color="white" />
              </div>
              <span style={{ fontSize: '0.82rem', color: 'var(--text-2)', fontWeight: 500 }}>{user?.name}</span>
            </div>
            <button onClick={() => { logout(); navigate('/') }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)', padding: '8px', borderRadius: '8px', transition: 'color 0.2s', display: 'flex', alignItems: 'center' }}
              onMouseOver={e => e.currentTarget.style.color = 'var(--text)'} onMouseOut={e => e.currentTarget.style.color = 'var(--text-3)'}>
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </nav>

      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '40px 24px', position: 'relative', zIndex: 1 }}>

        {/* Header */}
        <div className="animate-fade-up" style={{ marginBottom: '36px' }}>
          <h1 style={{ fontSize: 'clamp(1.8rem,3vw,2.4rem)', marginBottom: '6px' }}>
            Welcome back, <span className="gradient-text">{user?.name}</span>
          </h1>
          <p style={{ color: 'var(--text-2)', fontSize: '1rem' }}>Build, import, refine and export professional websites with AI.</p>
        </div>

        {/* Tool cards */}
        <div className="animate-fade-up delay-100" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: '14px', marginBottom: '40px' }}>
          {TOOLS.map(({ icon: Icon, label, desc, path, gradient, badge }) => (
            <button key={path} onClick={() => navigate(path)}
              style={{ padding: '20px', borderRadius: '18px', background: 'var(--surface)', border: '1px solid var(--border)', cursor: 'pointer', textAlign: 'left', transition: 'all 0.25s', position: 'relative', overflow: 'hidden' }}
              onMouseOver={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 20px 50px rgba(0,0,0,0.3)'; e.currentTarget.style.borderColor = 'var(--border-hover)' }}
              onMouseOut={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.borderColor = 'var(--border)' }}>
              {badge && (
                <span style={{ position: 'absolute', top: '12px', right: '12px', padding: '3px 8px', borderRadius: '99px', background: 'rgba(219,39,119,0.15)', border: '1px solid rgba(219,39,119,0.3)', color: '#f472b6', fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.05em' }}>{badge}</span>
              )}
              <div style={{ width: '44px', height: '44px', borderRadius: '13px', background: gradient, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '14px', boxShadow: '0 4px 15px rgba(0,0,0,0.2)' }}>
                <Icon size={22} color="white" />
              </div>
              <h3 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: '0.95rem', marginBottom: '6px', color: 'var(--text)' }}>{label}</h3>
              <p style={{ color: 'var(--text-2)', fontSize: '0.8rem', lineHeight: 1.55 }}>{desc}</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '14px', color: 'var(--accent-light)', fontSize: '0.78rem', fontWeight: 500 }}>
                Get started <ArrowRight size={13} />
              </div>
            </button>
          ))}
        </div>

        {/* Stats */}
        <div className="animate-fade-up delay-200" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: '12px', marginBottom: '36px' }}>
          {[
            { icon: Layout, label: 'Total Projects', value: projects.length, color: '#a78bfa' },
            { icon: Zap, label: 'This Week', value: projects.filter(p => Date.now() - new Date(p.createdAt) < 604800000).length, color: '#f472b6' },
            { icon: Star, label: 'Templates', value: TEMPLATES.length, color: '#fbbf24' },
            { icon: Code2, label: 'AI Tools', value: 3, color: '#60a5fa' },
          ].map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="glass" style={{ borderRadius: '14px', padding: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '38px', height: '38px', borderRadius: '11px', background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon size={18} style={{ color }} />
              </div>
              <div>
                <div style={{ fontFamily: 'Syne,sans-serif', fontSize: '1.5rem', fontWeight: 800, lineHeight: 1 }}>{value}</div>
                <div style={{ color: 'var(--text-3)', fontSize: '0.76rem', marginTop: '2px' }}>{label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '20px', background: 'var(--surface)', borderRadius: '12px', padding: '4px', width: 'fit-content', border: '1px solid var(--border)' }}>
          {['projects', 'templates'].map(t => (
            <button key={t} onClick={() => setTab(t)}
              style={{ padding: '7px 18px', borderRadius: '9px', border: 'none', cursor: 'pointer', fontFamily: 'DM Sans,sans-serif', fontWeight: 500, fontSize: '0.85rem', transition: 'all 0.2s', background: tab === t ? 'linear-gradient(135deg,#6d28d9,#7c3aed)' : 'transparent', color: tab === t ? 'white' : 'var(--text-2)' }}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        {/* Projects tab */}
        {tab === 'projects' && (
          <div className="animate-fade-in">
            <div style={{ position: 'relative', maxWidth: '340px', marginBottom: '20px' }}>
              <Search size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)' }} />
              <input className="input" style={{ paddingLeft: '34px' }} placeholder="Search projects..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>

            {filtered.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '80px 20px' }}>
                <div style={{ width: '60px', height: '60px', borderRadius: '18px', background: 'var(--surface)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                  <Layout size={26} style={{ color: 'var(--text-3)' }} />
                </div>
                <h3 style={{ fontFamily: 'Syne,sans-serif', fontSize: '1.1rem', marginBottom: '8px' }}>{search ? 'No results' : 'No projects yet'}</h3>
                <p style={{ color: 'var(--text-2)', fontSize: '0.875rem', marginBottom: '24px' }}>
                  {search ? 'Try a different search' : 'Generate your first website in seconds'}
                </p>
                {!search && (
                  <button onClick={() => navigate('/build')} className="btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                    <Plus size={15} /> Build your first website
                  </button>
                )}
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(290px,1fr))', gap: '14px' }}>
                {filtered.map((project, i) => (
                  <div key={project.id} className="card animate-fade-up" style={{ cursor: 'pointer', overflow: 'hidden', animationDelay: `${i * 0.04}s` }} onClick={() => navigate('/build', { state: { project } })}>
                    <div style={{ height: '140px', background: 'linear-gradient(135deg,rgba(109,40,217,0.12),rgba(219,39,119,0.08))', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                      <Layout size={36} style={{ color: 'rgba(167,139,250,0.25)' }} />
                      <div style={{ position: 'absolute', top: '8px', right: '8px', padding: '3px 8px', borderRadius: '6px', background: 'rgba(0,0,0,0.4)', border: '1px solid var(--border)', fontSize: '0.68rem', color: 'var(--text-3)', fontFamily: 'DM Mono,monospace' }}>
                        {project.style || 'glass'}
                      </div>
                    </div>
                    <div style={{ padding: '14px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
                        <h3 style={{ fontFamily: 'Syne,sans-serif', fontSize: '0.88rem', fontWeight: 700, flex: 1, marginRight: '8px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {project.name}
                        </h3>
                        <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
                          <button onClick={e => { e.stopPropagation(); navigate('/build', { state: { project } }) }}
                            style={{ width: '26px', height: '26px', borderRadius: '7px', background: 'var(--surface)', border: '1px solid var(--border)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-3)', transition: 'all 0.2s' }}
                            onMouseOver={e => e.currentTarget.style.color = '#a78bfa'} onMouseOut={e => e.currentTarget.style.color = 'var(--text-3)'}>
                            <ExternalLink size={12} />
                          </button>
                          <button onClick={e => handleDelete(project.id, e)}
                            style={{ width: '26px', height: '26px', borderRadius: '7px', background: 'var(--surface)', border: '1px solid var(--border)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-3)', transition: 'all 0.2s' }}
                            onMouseOver={e => e.currentTarget.style.color = '#f87171'} onMouseOut={e => e.currentTarget.style.color = 'var(--text-3)'}>
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                      <p style={{ color: 'var(--text-3)', fontSize: '0.75rem', marginBottom: '10px', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                        {project.prompt}
                      </p>
                      <div style={{ display: 'flex', alignItems: 'center', color: 'var(--text-3)', fontSize: '0.72rem', gap: '5px' }}>
                        <Clock size={11} />
                        <TimeAgo date={project.updatedAt || project.createdAt} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Templates tab */}
        {tab === 'templates' && (
          <div className="animate-fade-in">
            <p style={{ color: 'var(--text-2)', fontSize: '0.875rem', marginBottom: '20px' }}>
              Start with a professionally crafted prompt. Each template is optimized for maximum AI output quality.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(260px,1fr))', gap: '12px' }}>
              {TEMPLATES.map((template, i) => (
                <div key={template.id} className="card animate-fade-up" style={{ padding: '18px', animationDelay: `${i * 0.05}s` }}>
                  <div style={{ fontSize: '1.8rem', marginBottom: '10px' }}>{template.icon}</div>
                  <h3 style={{ fontFamily: 'Syne,sans-serif', fontSize: '0.95rem', fontWeight: 700, marginBottom: '5px' }}>{template.label}</h3>
                  <p style={{ color: 'var(--text-2)', fontSize: '0.78rem', lineHeight: 1.55, marginBottom: '14px', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {template.prompt}
                  </p>
                  <div style={{ display: 'flex', gap: '6px', alignItems: 'center', marginBottom: '14px' }}>
                    <span style={{ padding: '3px 9px', borderRadius: '99px', background: 'rgba(109,40,217,0.1)', color: 'var(--accent-light)', fontSize: '0.7rem', fontWeight: 500 }}>{template.style}</span>
                    <span style={{ padding: '3px 9px', borderRadius: '99px', background: 'rgba(255,255,255,0.04)', color: 'var(--text-3)', fontSize: '0.7rem' }}>{template.color}</span>
                  </div>
                  <button onClick={() => navigate('/build', { state: { template } })} className="btn-primary"
                    style={{ width: '100%', padding: '9px', fontSize: '0.82rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                    <Sparkles size={13} /> Use Template
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
