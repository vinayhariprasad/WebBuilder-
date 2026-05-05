import { Sparkles, Undo2, Redo2, Download, MessageSquare, Shield, Code2, FolderOpen, Plus, Monitor, Tablet, Smartphone, LayoutDashboard, PanelLeft, Share2, Palette, GitBranch, Blocks, Lightbulb, FlaskConical } from 'lucide-react'

export default function BuilderToolbar({
  hasHtml, isBuilding, previewMode, onPreviewMode,
  onUndo, onRedo, canUndo, canRedo,
  onExport, onToggleChat, onToggleAudit, onToggleCode, onToggleFiles,
  onToggleTokens, onToggleVersions, onToggleBlocks, onToggleUX, onToggleAB,
  activePanel, onNewBuild, onDashboard, promptVisible, onTogglePrompt, onShare
}) {
  const PBtn = ({ panel, icon, label, onClick, color }) => {
    const active = activePanel === panel
    const ac = color || 'rgba(109,40,217'
    return (
      <button onClick={onClick} title={label} style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '5px 9px', borderRadius: '8px', border: `1px solid ${active ? `${ac},0.4)` : 'var(--border)'}`, background: active ? `${ac},0.12)` : 'transparent', color: active ? (color ? color.replace('rgba(','').split(',').slice(0,3).join(',') : '#a78bfa') : 'var(--text-3)', cursor: 'pointer', fontSize: '0.72rem', fontFamily: 'DM Sans,sans-serif', fontWeight: 500, transition: 'all 0.2s', whiteSpace: 'nowrap' }}
      onMouseOver={e => { if (!active) { e.currentTarget.style.borderColor = 'var(--border-hover)'; e.currentTarget.style.color = 'var(--text-2)' } }}
      onMouseOut={e => { if (!active) { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-3)' } }}>
        {icon}
        <span className="hidden lg:inline">{label}</span>
      </button>
    )
  }

  const IBtn = ({ onClick, disabled, title, children }) => (
    <button onClick={onClick} disabled={disabled} title={title} style={{ width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '7px', background: 'transparent', border: 'none', cursor: disabled ? 'not-allowed' : 'pointer', color: disabled ? 'rgba(241,240,255,0.15)' : 'var(--text-3)', transition: 'all 0.2s' }}
      onMouseOver={e => { if (!disabled) e.currentTarget.style.color = 'var(--text)' }}
      onMouseOut={e => { if (!disabled) e.currentTarget.style.color = 'var(--text-3)' }}>
      {children}
    </button>
  )

  return (
    <div style={{ height: '48px', display: 'flex', alignItems: 'center', gap: '3px', padding: '0 8px', borderBottom: '1px solid var(--border)', background: 'rgba(4,4,10,0.97)', backdropFilter: 'blur(20px)', flexShrink: 0, zIndex: 50, overflowX: 'auto' }}>
      {/* Logo */}
      <button onClick={onDashboard} style={{ display: 'flex', alignItems: 'center', gap: '6px', marginRight: '2px', background: 'none', border: 'none', cursor: 'pointer', padding: '3px 7px', borderRadius: '8px', transition: 'background 0.2s', flexShrink: 0 }}
        onMouseOver={e => e.currentTarget.style.background = 'var(--surface)'} onMouseOut={e => e.currentTarget.style.background = 'transparent'}>
        <div style={{ width: '22px', height: '22px', borderRadius: '6px', background: 'linear-gradient(135deg,#6d28d9,#db2777)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Sparkles size={11} color="white" />
        </div>
        <span style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: '0.85rem' }}>
          Web<span style={{ background: 'linear-gradient(135deg,#a78bfa,#f472b6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Sage</span>
        </span>
      </button>

      <div style={{ width: '1px', height: '18px', background: 'var(--border)', margin: '0 2px', flexShrink: 0 }} />
      <IBtn onClick={onTogglePrompt} title="Toggle Prompt"><PanelLeft size={14} style={{ color: promptVisible ? '#a78bfa' : 'var(--text-3)' }} /></IBtn>
      <button onClick={onNewBuild} style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '4px 8px', borderRadius: '7px', background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-3)', fontSize: '0.72rem', fontFamily: 'DM Sans,sans-serif', transition: 'all 0.2s', flexShrink: 0 }}
        onMouseOver={e => { e.currentTarget.style.background = 'var(--surface)'; e.currentTarget.style.color = 'var(--text)' }}
        onMouseOut={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-3)' }}>
        <Plus size={12} />New
      </button>
      <IBtn onClick={onUndo} disabled={!canUndo} title="Undo"><Undo2 size={13} /></IBtn>
      <IBtn onClick={onRedo} disabled={!canRedo} title="Redo"><Redo2 size={13} /></IBtn>
      <div style={{ width: '1px', height: '18px', background: 'var(--border)', margin: '0 2px', flexShrink: 0 }} />
      {[{ mode: 'desktop', Icon: Monitor }, { mode: 'tablet', Icon: Tablet }, { mode: 'mobile', Icon: Smartphone }].map(({ mode, Icon }) => (
        <button key={mode} onClick={() => onPreviewMode(mode)} style={{ width: '26px', height: '26px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '7px', background: previewMode === mode ? 'rgba(109,40,217,0.15)' : 'transparent', border: `1px solid ${previewMode === mode ? 'rgba(109,40,217,0.35)' : 'transparent'}`, color: previewMode === mode ? '#a78bfa' : 'var(--text-3)', cursor: 'pointer', transition: 'all 0.2s', flexShrink: 0 }}>
          <Icon size={13} />
        </button>
      ))}

      <div style={{ flex: 1, minWidth: '8px' }} />

      <button onClick={onDashboard} style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '4px 9px', borderRadius: '7px', background: 'transparent', border: '1px solid var(--border)', cursor: 'pointer', color: 'var(--text-3)', fontSize: '0.72rem', fontFamily: 'DM Sans,sans-serif', transition: 'all 0.2s', flexShrink: 0 }}
        onMouseOver={e => { e.currentTarget.style.borderColor = 'var(--border-hover)'; e.currentTarget.style.color = 'var(--text)' }}
        onMouseOut={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-3)' }}>
        <LayoutDashboard size={12} />Dashboard
      </button>

      {hasHtml && (
        <>
          <PBtn panel="versions" icon={<GitBranch size={12}/>} label="History" onClick={onToggleVersions} />
          <PBtn panel="blocks" icon={<Blocks size={12}/>} label="Blocks" onClick={onToggleBlocks} />
          <PBtn panel="ux" icon={<Lightbulb size={12}/>} label="UX" onClick={onToggleUX} />
          <PBtn panel="ab" icon={<FlaskConical size={12}/>} label="A/B" onClick={onToggleAB} />
          <PBtn panel="tokens" icon={<Palette size={12}/>} label="Tokens" onClick={onToggleTokens} />
          <PBtn panel="code" icon={<Code2 size={12}/>} label="Code" onClick={onToggleCode} />
          <PBtn panel="audit" icon={<Shield size={12}/>} label="Audit" onClick={onToggleAudit} />
          <PBtn panel="chat" icon={<MessageSquare size={12}/>} label="Chat" onClick={onToggleChat} />

          <button onClick={onShare} style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '5px 10px', borderRadius: '8px', background: 'transparent', border: '1px solid rgba(219,39,119,0.3)', cursor: 'pointer', color: '#f472b6', fontSize: '0.72rem', fontFamily: 'DM Sans,sans-serif', transition: 'all 0.2s', flexShrink: 0 }}
            onMouseOver={e => e.currentTarget.style.background = 'rgba(219,39,119,0.08)'}
            onMouseOut={e => e.currentTarget.style.background = 'transparent'}>
            <Share2 size={12} />Share
          </button>
          <button onClick={onExport} disabled={isBuilding} style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '5px 12px', borderRadius: '8px', background: 'linear-gradient(135deg,#6d28d9,#7c3aed)', border: 'none', cursor: isBuilding ? 'not-allowed' : 'pointer', color: 'white', fontSize: '0.72rem', fontFamily: 'Syne,sans-serif', fontWeight: 600, opacity: isBuilding ? 0.4 : 1, transition: 'all 0.2s', flexShrink: 0 }}>
            <Download size={12} />Export
          </button>
        </>
      )}
    </div>
  )
}
