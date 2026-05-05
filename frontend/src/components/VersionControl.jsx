import { useState } from 'react'
import { GitBranch, RotateCcw, X, Clock, ChevronRight, Eye, Diff } from 'lucide-react'
import { useApp } from '../context/AppContext'
import toast from 'react-hot-toast'

function timeAgo(date) {
  const diff = Date.now() - new Date(date).getTime()
  const m = Math.floor(diff / 60000)
  const h = Math.floor(diff / 3600000)
  const d = Math.floor(diff / 86400000)
  if (m < 1) return 'Just now'
  if (m < 60) return `${m}m ago`
  if (h < 24) return `${h}h ago`
  return `${d}d ago`
}

export default function VersionControl({ projectId, currentHtml, onRestore, onClose }) {
  const { projects, restoreVersion } = useApp()
  const project = projects.find(p => p.id === projectId)
  const versions = project?.versions || []
  const [previewing, setPreviewing] = useState(null)
  const [comparing, setComparing] = useState(null)

  const handleRestore = (version) => {
    restoreVersion(projectId, version.id)
    onRestore(version.html, version)
    toast.success(`Restored to ${version.label}`)
  }

  const handlePreview = (version) => {
    setPreviewing(previewing?.id === version.id ? null : version)
    setComparing(null)
  }

  const handleCompare = (version) => {
    setComparing(comparing?.id === version.id ? null : version)
    setPreviewing(null)
  }

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: '#080810' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <GitBranch size={15} style={{ color: '#60a5fa' }} />
          <span style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: '0.88rem' }}>Version History</span>
          <span style={{ padding: '2px 8px', borderRadius: '99px', background: 'rgba(96,165,250,0.1)', border: '1px solid rgba(96,165,250,0.2)', color: '#60a5fa', fontSize: '0.7rem' }}>
            {versions.length} versions
          </span>
        </div>
        <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)', padding: '4px', borderRadius: '6px' }}
          onMouseOver={e => e.currentTarget.style.color = 'var(--text)'} onMouseOut={e => e.currentTarget.style.color = 'var(--text-3)'}>
          <X size={15} />
        </button>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '12px' }}>
        {versions.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 16px', color: 'var(--text-3)', fontSize: '0.82rem' }}>
            No versions saved yet. Build a website to start tracking history.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {/* Current */}
            <div style={{ padding: '10px 12px', borderRadius: '10px', background: 'rgba(74,222,128,0.06)', border: '1px solid rgba(74,222,128,0.2)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#4ade80', flexShrink: 0 }} />
                <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#4ade80', flex: 1 }}>Current (Working)</span>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-3)' }}>Live</span>
              </div>
            </div>

            {/* Versions (newest first) */}
            {[...versions].reverse().map((version, i) => {
              const isActive = previewing?.id === version.id || comparing?.id === version.id
              return (
                <div key={version.id} style={{
                  padding: '10px 12px', borderRadius: '10px', cursor: 'pointer',
                  background: isActive ? 'rgba(96,165,250,0.06)' : 'var(--surface)',
                  border: `1px solid ${isActive ? 'rgba(96,165,250,0.3)' : 'var(--border)'}`,
                  transition: 'all 0.2s',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'rgba(96,165,250,0.4)', flexShrink: 0 }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)', marginBottom: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {version.label}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-3)', fontSize: '0.7rem' }}>
                        <Clock size={10} />
                        {timeAgo(version.savedAt)}
                        {version.prompt && <span>· {version.prompt.slice(0, 30)}...</span>}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
                      <button onClick={() => handlePreview(version)} title="Preview this version"
                        style={{ width: '26px', height: '26px', borderRadius: '7px', background: previewing?.id === version.id ? 'rgba(96,165,250,0.15)' : 'transparent', border: `1px solid ${previewing?.id === version.id ? 'rgba(96,165,250,0.4)' : 'var(--border)'}`, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: previewing?.id === version.id ? '#60a5fa' : 'var(--text-3)', transition: 'all 0.2s' }}>
                        <Eye size={12} />
                      </button>
                      <button onClick={() => handleCompare(version)} title="Compare with current"
                        style={{ width: '26px', height: '26px', borderRadius: '7px', background: comparing?.id === version.id ? 'rgba(251,191,36,0.15)' : 'transparent', border: `1px solid ${comparing?.id === version.id ? 'rgba(251,191,36,0.4)' : 'var(--border)'}`, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: comparing?.id === version.id ? '#fbbf24' : 'var(--text-3)', transition: 'all 0.2s' }}>
                        <Diff size={12} />
                      </button>
                      <button onClick={() => handleRestore(version)} title="Restore this version"
                        style={{ width: '26px', height: '26px', borderRadius: '7px', background: 'transparent', border: '1px solid var(--border)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-3)', transition: 'all 0.2s' }}
                        onMouseOver={e => { e.currentTarget.style.borderColor = 'rgba(167,139,250,0.4)'; e.currentTarget.style.color = '#a78bfa' }}
                        onMouseOut={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-3)' }}>
                        <RotateCcw size={12} />
                      </button>
                    </div>
                  </div>

                  {/* Inline preview */}
                  {previewing?.id === version.id && (
                    <div style={{ marginTop: '10px', borderRadius: '8px', overflow: 'hidden', border: '1px solid rgba(96,165,250,0.2)', height: '200px', background: 'white' }}>
                      <iframe
                        srcDoc={version.html}
                        style={{ width: '100%', height: '100%', border: 'none', transform: 'scale(0.5)', transformOrigin: 'top left', width: '200%', height: '400px' }}
                        sandbox="allow-scripts"
                        title={`Preview ${version.label}`}
                      />
                    </div>
                  )}

                  {/* Compare view */}
                  {comparing?.id === version.id && (
                    <div style={{ marginTop: '10px' }}>
                      <div style={{ display: 'flex', gap: '4px', marginBottom: '6px' }}>
                        <span style={{ fontSize: '0.7rem', padding: '2px 8px', borderRadius: '6px', background: 'rgba(251,191,36,0.1)', border: '1px solid rgba(251,191,36,0.2)', color: '#fbbf24' }}>
                          {version.label}
                        </span>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-3)', display: 'flex', alignItems: 'center' }}>vs</span>
                        <span style={{ fontSize: '0.7rem', padding: '2px 8px', borderRadius: '6px', background: 'rgba(74,222,128,0.1)', border: '1px solid rgba(74,222,128,0.2)', color: '#4ade80' }}>
                          Current
                        </span>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px' }}>
                        {[{ label: version.label, html: version.html, color: '#fbbf24' }, { label: 'Current', html: currentHtml, color: '#4ade80' }].map(({ label, html, color }) => (
                          <div key={label} style={{ borderRadius: '8px', overflow: 'hidden', border: `1px solid ${color}30`, background: 'white', height: '160px', position: 'relative' }}>
                            <div style={{ position: 'absolute', top: '4px', left: '4px', zIndex: 10, padding: '2px 6px', borderRadius: '4px', background: 'rgba(0,0,0,0.7)', fontSize: '0.65rem', color, fontFamily: 'DM Mono,monospace' }}>{label}</div>
                            <iframe srcDoc={html} style={{ width: '200%', height: '320px', border: 'none', transform: 'scale(0.5)', transformOrigin: 'top left', pointerEvents: 'none' }} sandbox="allow-scripts" title={label} />
                          </div>
                        ))}
                      </div>
                      <button onClick={() => handleRestore(version)} style={{ width: '100%', marginTop: '8px', padding: '7px', borderRadius: '8px', background: 'rgba(251,191,36,0.1)', border: '1px solid rgba(251,191,36,0.2)', cursor: 'pointer', color: '#fbbf24', fontSize: '0.78rem', fontFamily: 'DM Sans,sans-serif', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                        <RotateCcw size={12} /> Restore this version
                      </button>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
