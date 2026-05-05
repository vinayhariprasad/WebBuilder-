import { useState, useRef, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, Play, Pause, SkipBack, SkipForward, Clock, GitBranch } from 'lucide-react'
import { useApp } from '../context/AppContext'

export default function TimelinePage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { projects } = useApp()
  const [selectedProject, setSelectedProject] = useState(location.state?.projectId || null)
  const [currentIdx, setCurrentIdx] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(2000)
  const iframeRef = useRef(null)
  const intervalRef = useRef(null)

  const project = projects.find(p => p.id === selectedProject)
  const versions = project?.versions || []

  const currentVersion = versions[currentIdx]

  useEffect(() => {
    if (!currentVersion?.html || !iframeRef.current) return
    try {
      const doc = iframeRef.current.contentDocument || iframeRef.current.contentWindow?.document
      if (doc) { doc.open(); doc.write(currentVersion.html); doc.close() }
    } catch {}
  }, [currentVersion])

  useEffect(() => {
    if (playing) {
      intervalRef.current = setInterval(() => {
        setCurrentIdx(prev => {
          if (prev >= versions.length - 1) { setPlaying(false); return prev }
          return prev + 1
        })
      }, speed)
    } else {
      clearInterval(intervalRef.current)
    }
    return () => clearInterval(intervalRef.current)
  }, [playing, speed, versions.length])

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg)' }}>
      {/* Header */}
      <div style={{ padding: '12px 24px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '16px', background: 'rgba(4,4,10,0.9)', backdropFilter: 'blur(20px)', flexShrink: 0 }}>
        <button onClick={() => navigate('/dashboard')} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)', fontSize: '0.82rem', fontFamily: 'DM Sans,sans-serif' }}>
          <ArrowLeft size={14} /> Dashboard
        </button>
        <div style={{ width: '1px', height: '20px', background: 'var(--border)' }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <GitBranch size={16} style={{ color: '#a78bfa' }} />
          <span style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: '0.95rem' }}>Timeline Replay</span>
        </div>
        {project && (
          <>
            <span style={{ color: 'var(--text-3)', fontSize: '0.8rem' }}>—</span>
            <span style={{ color: 'var(--text-2)', fontSize: '0.82rem', fontWeight: 500 }}>{project.name}</span>
          </>
        )}
        <div style={{ flex: 1 }} />
        {/* Project selector */}
        <select value={selectedProject || ''} onChange={e => { setSelectedProject(e.target.value); setCurrentIdx(0); setPlaying(false) }}
          style={{ padding: '6px 12px', borderRadius: '8px', background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text)', fontSize: '0.8rem', fontFamily: 'DM Sans,sans-serif', outline: 'none', cursor: 'pointer' }}>
          <option value="">Select a project...</option>
          {projects.filter(p => p.versions?.length > 1).map(p => (
            <option key={p.id} value={p.id}>{p.name} ({p.versions?.length} versions)</option>
          ))}
        </select>
      </div>

      {!selectedProject || !project ? (
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '16px' }}>
          <div style={{ width: '60px', height: '60px', borderRadius: '18px', background: 'var(--surface)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Clock size={26} style={{ color: 'var(--text-3)' }} />
          </div>
          <h3 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: '1.1rem' }}>Select a project to replay its evolution</h3>
          <p style={{ color: 'var(--text-2)', fontSize: '0.875rem', textAlign: 'center', maxWidth: '400px' }}>
            Projects with multiple versions will appear in the dropdown above. Build and refine websites to create a timeline.
          </p>
        </div>
      ) : (
        <div style={{ flex: 1, display: 'flex', gap: '0', overflow: 'hidden' }}>
          {/* Preview */}
          <div style={{ flex: 1, overflow: 'hidden', background: 'white' }}>
            <iframe ref={iframeRef} title="Timeline Preview" sandbox="allow-scripts allow-same-origin"
              style={{ width: '100%', height: '100%', border: 'none', display: 'block' }} />
          </div>

          {/* Timeline sidebar */}
          <div style={{ width: '260px', flexShrink: 0, borderLeft: '1px solid var(--border)', display: 'flex', flexDirection: 'column', background: '#080810' }}>
            {/* Version info */}
            <div style={{ padding: '16px', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
              <div style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: '0.9rem', marginBottom: '4px' }}>
                {currentVersion?.label || 'No version'}
              </div>
              <div style={{ color: 'var(--text-3)', fontSize: '0.75rem', marginBottom: '8px' }}>
                {currentVersion?.savedAt ? new Date(currentVersion.savedAt).toLocaleString() : ''}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <div style={{ flex: 1, height: '4px', background: 'rgba(255,255,255,0.05)', borderRadius: '99px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${versions.length > 1 ? (currentIdx / (versions.length - 1)) * 100 : 100}%`, background: 'linear-gradient(90deg,#6d28d9,#a855f7)', borderRadius: '99px', transition: 'width 0.3s ease' }} />
                </div>
                <span style={{ color: 'var(--text-3)', fontSize: '0.7rem', fontFamily: 'DM Mono,monospace', flexShrink: 0 }}>{currentIdx + 1}/{versions.length}</span>
              </div>
            </div>

            {/* Controls */}
            <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '12px' }}>
                <button onClick={() => { setCurrentIdx(0); setPlaying(false) }}
                  style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'var(--surface)', border: '1px solid var(--border)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-2)', transition: 'all 0.2s' }}>
                  <SkipBack size={14} />
                </button>
                <button onClick={() => setPlaying(p => !p)}
                  style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'linear-gradient(135deg,#6d28d9,#7c3aed)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', boxShadow: '0 0 20px rgba(109,40,217,0.3)', transition: 'all 0.2s' }}>
                  {playing ? <Pause size={16} /> : <Play size={16} />}
                </button>
                <button onClick={() => { setCurrentIdx(versions.length - 1); setPlaying(false) }}
                  style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'var(--surface)', border: '1px solid var(--border)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-2)', transition: 'all 0.2s' }}>
                  <SkipForward size={14} />
                </button>
              </div>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span style={{ color: 'var(--text-3)', fontSize: '0.72rem' }}>Replay Speed</span>
                  <span style={{ color: 'var(--text-3)', fontSize: '0.72rem', fontFamily: 'DM Mono,monospace' }}>{speed / 1000}s</span>
                </div>
                <input type="range" min="500" max="5000" step="500" value={speed} onChange={e => setSpeed(Number(e.target.value))}
                  style={{ width: '100%', accentColor: '#6d28d9' }} />
              </div>
            </div>

            {/* Version list */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '10px' }}>
              <p style={{ color: 'var(--text-3)', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '8px' }}>All Versions</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {versions.map((v, i) => (
                  <button key={v.id} onClick={() => { setCurrentIdx(i); setPlaying(false) }}
                    style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 10px', borderRadius: '9px', background: i === currentIdx ? 'rgba(109,40,217,0.12)' : 'transparent', border: `1px solid ${i === currentIdx ? 'rgba(109,40,217,0.3)' : 'transparent'}`, cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s' }}>
                    <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: i === currentIdx ? '#a78bfa' : i < currentIdx ? 'rgba(167,139,250,0.4)' : 'rgba(255,255,255,0.15)', flexShrink: 0 }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '0.78rem', fontWeight: 600, color: i === currentIdx ? '#a78bfa' : 'var(--text-2)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{v.label}</div>
                      <div style={{ fontSize: '0.68rem', color: 'var(--text-3)' }}>{new Date(v.savedAt).toLocaleDateString()}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
