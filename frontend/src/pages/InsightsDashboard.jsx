import { useNavigate } from 'react-router-dom'
import { ArrowLeft, TrendingUp, Zap, Download, RefreshCw, Flame, Star, Clock, BarChart2, Target, Award } from 'lucide-react'
import { useApp } from '../context/AppContext'

function StatCard({ icon: Icon, label, value, sub, color = '#a78bfa', trend }) {
  return (
    <div style={{ padding: '20px', borderRadius: '16px', background: 'var(--surface)', border: '1px solid var(--border)', display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
      <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Icon size={20} style={{ color }} />
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ color: 'var(--text-3)', fontSize: '0.75rem', marginBottom: '4px', fontWeight: 500 }}>{label}</div>
        <div style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: '1.8rem', lineHeight: 1, color: 'var(--text)', marginBottom: '4px' }}>{value}</div>
        {sub && <div style={{ color: 'var(--text-3)', fontSize: '0.75rem' }}>{sub}</div>}
        {trend !== undefined && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.72rem', color: trend >= 0 ? '#4ade80' : '#f87171', marginTop: '4px' }}>
            <TrendingUp size={11} style={{ transform: trend < 0 ? 'rotate(180deg)' : 'none' }} />
            {Math.abs(trend)}% vs last week
          </div>
        )}
      </div>
    </div>
  )
}

function MiniBar({ label, value, max, color }) {
  const pct = max > 0 ? (value / max) * 100 : 0
  return (
    <div style={{ marginBottom: '10px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
        <span style={{ fontSize: '0.78rem', color: 'var(--text-2)', textTransform: 'capitalize' }}>{label}</span>
        <span style={{ fontSize: '0.78rem', fontFamily: 'DM Mono,monospace', color: 'var(--text-3)' }}>{value}</span>
      </div>
      <div style={{ height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '99px', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: '99px', transition: 'width 1s ease' }} />
      </div>
    </div>
  )
}

export default function InsightsDashboard() {
  const navigate = useNavigate()
  const { insights, projects, user } = useApp()

  // Calculate style distribution
  const styleCounts = {}
  const colorCounts = {}
  projects.forEach(p => {
    if (p.style) styleCounts[p.style] = (styleCounts[p.style] || 0) + 1
    if (p.colorTheme) colorCounts[p.colorTheme] = (colorCounts[p.colorTheme] || 0) + 1
  })
  const maxStyle = Math.max(...Object.values(styleCounts), 1)
  const maxColor = Math.max(...Object.values(colorCounts), 1)

  // Activity last 14 days
  const last14 = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(Date.now() - (13 - i) * 86400000)
    const dateStr = d.toDateString()
    const count = (insights.buildHistory || []).filter(h => new Date(h.date).toDateString() === dateStr && h.event === 'build').length
    return { date: d, count, label: d.toLocaleDateString('en', { weekday: 'short' }) }
  })
  const maxCount = Math.max(...last14.map(d => d.count), 1)

  // Recent activity feed
  const recentActivity = (insights.buildHistory || []).slice(-10).reverse().map(h => ({
    ...h,
    label: h.event === 'build' ? '🏗️ Generated website' : h.event === 'refine' ? '✏️ Refined website' : h.event === 'export' ? '📦 Exported project' : '🔍 Ran audit',
    time: new Date(h.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    dateStr: new Date(h.date).toLocaleDateString(),
  }))

  const memberDays = user?.joinedAt ? Math.floor((Date.now() - new Date(user.joinedAt)) / 86400000) : 0

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', padding: '40px 24px' }}>
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        <button onClick={() => navigate('/dashboard')} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)', fontSize: '0.875rem', marginBottom: '32px', fontFamily: 'DM Sans,sans-serif' }}
          onMouseOver={e => e.currentTarget.style.color = 'var(--text)'} onMouseOut={e => e.currentTarget.style.color = 'var(--text-3)'}>
          <ArrowLeft size={15} /> Back to Dashboard
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
          <div style={{ width: '44px', height: '44px', borderRadius: '14px', background: 'linear-gradient(135deg,#059669,#14b8a6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <BarChart2 size={22} color="white" />
          </div>
          <h1 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: '1.8rem' }}>Your Insights</h1>
        </div>
        <p style={{ color: 'var(--text-2)', marginBottom: '36px', fontSize: '1rem' }}>Track your productivity, favorite styles, and building patterns.</p>

        {/* Key stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: '14px', marginBottom: '32px' }}>
          <StatCard icon={Zap} label="Total Builds" value={insights.totalBuilds} sub="Websites generated" color="#a78bfa" />
          <StatCard icon={RefreshCw} label="Refinements" value={insights.totalRefinements} sub="AI chat edits made" color="#f472b6" />
          <StatCard icon={Download} label="Exports" value={insights.totalExports} sub="Projects downloaded" color="#60a5fa" />
          <StatCard icon={Flame} label="Day Streak" value={`${insights.streak || 0}🔥`} sub="Consecutive active days" color="#f97316" />
          <StatCard icon={TrendingUp} label="This Week" value={insights.buildsThisWeek || 0} sub="Websites built" color="#4ade80" />
          <StatCard icon={Award} label="Member For" value={`${memberDays}d`} sub={`Since ${user?.joinedAt ? new Date(user.joinedAt).toLocaleDateString() : 'recently'}`} color="#fbbf24" />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '24px' }}>
          {/* Activity heatmap */}
          <div style={{ padding: '20px', borderRadius: '18px', background: 'var(--surface)', border: '1px solid var(--border)' }}>
            <h3 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: '0.95rem', marginBottom: '16px' }}>Build Activity (Last 14 Days)</h3>
            <div style={{ display: 'flex', gap: '4px', alignItems: 'flex-end', height: '80px' }}>
              {last14.map((day, i) => (
                <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                  <div style={{ width: '100%', borderRadius: '4px', background: day.count > 0 ? `rgba(109,40,217,${0.2 + (day.count / maxCount) * 0.8})` : 'rgba(255,255,255,0.04)', border: day.count > 0 ? '1px solid rgba(109,40,217,0.3)' : '1px solid rgba(255,255,255,0.06)', height: `${Math.max(8, (day.count / maxCount) * 64)}px`, transition: 'height 0.8s ease', cursor: 'default' }} title={`${day.count} build${day.count !== 1 ? 's' : ''} on ${day.date.toLocaleDateString()}`} />
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '6px' }}>
              <span style={{ fontSize: '0.65rem', color: 'var(--text-3)' }}>14 days ago</span>
              <span style={{ fontSize: '0.65rem', color: 'var(--text-3)' }}>Today</span>
            </div>
          </div>

          {/* Favorite styles */}
          <div style={{ padding: '20px', borderRadius: '18px', background: 'var(--surface)', border: '1px solid var(--border)' }}>
            <h3 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: '0.95rem', marginBottom: '16px' }}>Favorite Design Styles</h3>
            {Object.keys(styleCounts).length === 0
              ? <p style={{ color: 'var(--text-3)', fontSize: '0.82rem' }}>Build websites to see your style preferences.</p>
              : Object.entries(styleCounts).sort((a, b) => b[1] - a[1]).map(([style, count]) => (
                <MiniBar key={style} label={style} value={count} max={maxStyle} color="linear-gradient(90deg,#6d28d9,#a855f7)" />
              ))
            }
          </div>

          {/* Color themes */}
          <div style={{ padding: '20px', borderRadius: '18px', background: 'var(--surface)', border: '1px solid var(--border)' }}>
            <h3 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: '0.95rem', marginBottom: '16px' }}>Color Theme Usage</h3>
            {Object.keys(colorCounts).length === 0
              ? <p style={{ color: 'var(--text-3)', fontSize: '0.82rem' }}>Build websites to see your color preferences.</p>
              : Object.entries(colorCounts).sort((a, b) => b[1] - a[1]).map(([color, count]) => {
                const colorMap = { purple: '#a78bfa', pink: '#f472b6', blue: '#60a5fa', green: '#4ade80', orange: '#fb923c' }
                return <MiniBar key={color} label={color} value={count} max={maxColor} color={colorMap[color] || '#a78bfa'} />
              })
            }
          </div>

          {/* Recent activity */}
          <div style={{ padding: '20px', borderRadius: '18px', background: 'var(--surface)', border: '1px solid var(--border)' }}>
            <h3 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: '0.95rem', marginBottom: '16px' }}>Recent Activity</h3>
            {recentActivity.length === 0
              ? <p style={{ color: 'var(--text-3)', fontSize: '0.82rem' }}>No activity tracked yet. Start building!</p>
              : <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {recentActivity.map((a, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 10px', borderRadius: '9px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)' }}>
                    <span style={{ fontSize: '1rem', flexShrink: 0 }}>{a.label.split(' ')[0]}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-2)' }}>{a.label.split(' ').slice(1).join(' ')}</div>
                      {a.meta?.style && <div style={{ fontSize: '0.68rem', color: 'var(--text-3)' }}>{a.meta.style} · {a.meta.color || ''}</div>}
                    </div>
                    <span style={{ fontSize: '0.68rem', color: 'var(--text-3)', fontFamily: 'DM Mono,monospace', flexShrink: 0 }}>{a.time}</span>
                  </div>
                ))}
              </div>
            }
          </div>
        </div>

        {/* Pro tips */}
        <div style={{ padding: '20px', borderRadius: '18px', background: 'rgba(109,40,217,0.06)', border: '1px solid rgba(109,40,217,0.15)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
            <Target size={16} style={{ color: 'var(--accent-light)' }} />
            <h3 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: '0.95rem', color: 'var(--accent-light)' }}>Productivity Tips</h3>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: '10px' }}>
            {[
              { icon: '💬', tip: 'Use AI Chat to refine specific sections instead of rebuilding the whole site' },
              { icon: '🎨', tip: 'Try the Design Token Editor to tweak colors instantly without AI calls' },
              { icon: '📚', tip: 'Save your best sections to Block Library for instant reuse across projects' },
              { icon: '🔍', tip: 'Run the UX Rules Engine to catch accessibility and SEO issues automatically' },
              { icon: '📋', tip: 'Use AI Copywriter first for better results — pre-written copy = better output' },
              { icon: '🔗', tip: 'Share previews with clients for feedback before exporting' },
            ].map(({ icon, tip }) => (
              <div key={tip} style={{ display: 'flex', gap: '10px', padding: '12px', borderRadius: '10px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(109,40,217,0.1)' }}>
                <span style={{ fontSize: '1.1rem', flexShrink: 0 }}>{icon}</span>
                <p style={{ color: 'var(--text-2)', fontSize: '0.78rem', lineHeight: 1.6 }}>{tip}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
