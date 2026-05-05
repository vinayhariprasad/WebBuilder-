import { useState, useRef, useEffect, useCallback } from 'react'
import { useSearchParams, useNavigate, useLocation } from 'react-router-dom'
import toast from 'react-hot-toast'
import { v4 as uuidv4 } from 'uuid'
import { useApp } from '../context/AppContext'
import BuilderToolbar from '../components/BuilderToolbar'
import PromptSidebar from '../components/PromptSidebar'
import PreviewPane from '../components/PreviewPane'
import ChatSidebar from '../components/ChatSidebar'
import FileExplorer from '../components/FileExplorer'
import CodeEditorPanel from '../components/CodeEditorPanel'
import AuditPanel from '../components/AuditPanel'
import DesignTokenEditor from '../components/DesignTokenEditor'
import ShareModal from '../components/ShareModal'
import VersionControl from '../components/VersionControl'
import BlockLibrary from '../components/BlockLibrary'
import UXRulesEngine from '../components/UXRulesEngine'
import ABTestPanel from '../components/ABTestPanel'
import BuildSteps from '../components/BuildSteps'

export default function BuilderPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const location = useLocation()
  const sessionId = useRef(uuidv4()).current
  const { saveProject, trackEvent } = useApp()
  const currentProjectId = useRef(null)

  const [html, setHtml] = useState('')
  const [isBuilding, setIsBuilding] = useState(false)
  const [buildProgress, setBuildProgress] = useState(null)
  const [buildSteps, setBuildSteps] = useState([])
  const [previewMode, setPreviewMode] = useState('desktop')
  const [rightPanel, setRightPanel] = useState(null)
  const [showPrompt, setShowPrompt] = useState(true)
  const [history, setHistory] = useState([])
  const [historyIdx, setHistoryIdx] = useState(-1)
  const [fileStructure, setFileStructure] = useState([])
  const [selectedFile, setSelectedFile] = useState('index.html')
  const [buildConfig, setBuildConfig] = useState(null)
  const [showShare, setShowShare] = useState(false)
  const buildStartTime = useRef(null)

  // Load project or template from navigation state
  useEffect(() => {
    const state = location.state
    if (state?.project) {
      const p = state.project
      setHtml(p.html); setBuildConfig({ prompt: p.prompt, style: p.style, colorTheme: p.colorTheme })
      currentProjectId.current = p.id; setShowPrompt(false)
      setHistory([p.html]); setHistoryIdx(0)
      toast.success('Project loaded!')
    } else if (state?.template) {
      setBuildConfig({ prompt: state.template.prompt, style: state.template.style, colorTheme: state.template.color })
    }
    const urlPrompt = searchParams.get('prompt')
    if (urlPrompt && !state) setTimeout(() => handleBuild({ prompt: urlPrompt, style: 'glassmorphism', colorTheme: 'purple', pages: ['home'] }), 300)
  }, [])

  const pushHistory = useCallback((newHtml) => {
    setHistory(prev => { const t = prev.slice(0, historyIdx + 1); return [...t, newHtml] })
    setHistoryIdx(historyIdx + 1)
  }, [historyIdx])

  const handleBuild = async (config) => {
    setHtml(''); setIsBuilding(true); setBuildProgress({ pct: 0, message: 'Starting...' })
    setBuildSteps([]); setBuildConfig(config); setShowPrompt(false)
    currentProjectId.current = null; buildStartTime.current = Date.now()

    const stepMap = { planning:'🧠 Analyzing vision', design:'🎨 Design system', structure:'🏗️ Building layout', code:'⚡ Writing code', generating:'🤖 AI generating', seo:'🔍 SEO injection', done:'✅ Complete' }
    try {
      const res = await fetch('/api/build/stream', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(config) })
      if (!res.ok) throw new Error(`Server error: ${res.status}`)
      const reader = res.body.getReader(); const decoder = new TextDecoder()
      let buffer = '', htmlAccum = ''
      while (true) {
        const { done, value } = await reader.read(); if (done) break
        buffer += decoder.decode(value, { stream: true }); const lines = buffer.split('\n'); buffer = lines.pop()
        for (const line of lines) {
          if (!line.startsWith('data: ')) continue
          try {
            const event = JSON.parse(line.slice(6))
            if (event.type === 'progress') {
              setBuildProgress({ pct: event.pct, message: event.message })
              setBuildSteps(prev => { const ex = prev.find(s => s.step === event.step); if (ex) return prev; return [...prev, { step: event.step, label: stepMap[event.step] || event.message, done: false }] })
            } else if (event.type === 'chunk') { htmlAccum += event.html_chunk; setHtml(htmlAccum) }
            else if (event.type === 'final') {
              setHtml(event.html); htmlAccum = event.html; pushHistory(event.html)
              setBuildSteps(prev => prev.map(s => ({ ...s, done: true }))); setBuildProgress({ pct: 100, message: '✅ Done!' })
              toast.success('Website generated!'); setRightPanel('chat')
              const saved = saveProject({ prompt: config.prompt, html: event.html, style: config.style, colorTheme: config.colorTheme })
              currentProjectId.current = saved.id
              const buildTime = Date.now() - buildStartTime.current
              trackEvent('build', { style: config.style, color: config.colorTheme, buildTime })
              fetch('/api/build/structure', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ html: event.html, prompt: config.prompt }) }).then(r => r.json()).then(d => setFileStructure(d.files || []))
              setTimeout(() => setBuildProgress(null), 2000)
            } else if (event.type === 'error') { toast.error(event.message); setBuildProgress(null) }
          } catch {}
        }
      }
    } catch (err) { toast.error('Build failed: ' + err.message); setBuildProgress(null) }
    finally { setIsBuilding(false) }
  }

  const handleRefine = async (instruction) => {
    if (!html) return toast.error('Build a site first!')
    if (!instruction?.trim()) return
    setIsBuilding(true); setBuildProgress({ pct: 0, message: 'Applying changes...' })
    try {
      const res = await fetch('/api/chat/refine', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ instruction, currentHtml: html }) })
      if (!res.ok) throw new Error(`Server error: ${res.status}`)
      const reader = res.body.getReader(); const decoder = new TextDecoder()
      let buffer = '', newHtml = ''
      while (true) {
        const { done, value } = await reader.read(); if (done) break
        buffer += decoder.decode(value, { stream: true }); const lines = buffer.split('\n'); buffer = lines.pop()
        for (const line of lines) {
          if (!line.startsWith('data: ')) continue
          try {
            const event = JSON.parse(line.slice(6))
            if (event.type === 'progress') setBuildProgress({ pct: event.pct, message: event.message })
            else if (event.type === 'chunk') { newHtml += event.html_chunk; setHtml(newHtml) }
            else if (event.type === 'final') {
              setHtml(event.html); pushHistory(event.html)
              if (buildConfig && currentProjectId.current) saveProject({ id: currentProjectId.current, prompt: buildConfig.prompt, html: event.html, style: buildConfig.style, colorTheme: buildConfig.colorTheme })
              trackEvent('refine')
              toast.success('Changes applied!'); setTimeout(() => setBuildProgress(null), 1500)
            } else if (event.type === 'error') toast.error(event.message)
          } catch {}
        }
      }
    } catch (err) { toast.error('Refine failed: ' + err.message) }
    finally { setIsBuilding(false); setBuildProgress(null) }
  }

  const handleExport = async () => {
    if (!html) return toast.error('Nothing to export!')
    const toastId = toast.loading('Preparing download...')
    try {
      const res = await fetch('/api/export', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ html, projectName: buildConfig?.prompt?.slice(0, 30) || 'websage-project' }) })
      if (!res.ok) throw new Error('Export failed')
      const blob = await res.blob(); const url = URL.createObjectURL(blob)
      const a = document.createElement('a'); a.href = url; a.download = 'websage-project.zip'; a.click()
      URL.revokeObjectURL(url); trackEvent('export')
      toast.success('Downloaded!', { id: toastId })
    } catch (err) { toast.error('Export failed: ' + err.message, { id: toastId }) }
  }

  const handleInsertBlock = (blockHtml) => {
    if (!html) { setHtml(blockHtml); pushHistory(blockHtml); toast.success('Block inserted!'); return }
    const modified = html.replace('</body>', blockHtml + '\n</body>')
    setHtml(modified); pushHistory(modified)
    if (buildConfig && currentProjectId.current) saveProject({ id: currentProjectId.current, prompt: buildConfig.prompt, html: modified, style: buildConfig.style, colorTheme: buildConfig.colorTheme })
    toast.success('Block inserted into page!')
  }

  const undo = () => { if (historyIdx > 0) { const i = historyIdx - 1; setHistoryIdx(i); setHtml(history[i]); toast('↩ Undone') } }
  const redo = () => { if (historyIdx < history.length - 1) { const i = historyIdx + 1; setHistoryIdx(i); setHtml(history[i]); toast('↪ Redone') } }
  const toggleRight = (panel) => setRightPanel(p => p === panel ? null : panel)
  const handleNewBuild = () => { setHtml(''); setShowPrompt(true); setHistory([]); setHistoryIdx(-1); setRightPanel(null); setBuildSteps([]); setBuildConfig(null); currentProjectId.current = null }

  const PANELS = {
    chat:     { width: '320px', Component: ChatSidebar,       props: { sessionId, html, onRefine: handleRefine, isRefining: isBuilding } },
    audit:    { width: '320px', Component: AuditPanel,        props: { html, onApplyFix: handleRefine } },
    code:     { width: '480px', Component: CodeEditorPanel,   props: { html } },
    tokens:   { width: '300px', Component: DesignTokenEditor, props: { html, onApply: (h) => { setHtml(h); pushHistory(h) } } },
    files:    { width: '256px', Component: FileExplorer,      props: { files: fileStructure, selected: selectedFile, onSelect: setSelectedFile } },
    versions: { width: '380px', Component: VersionControl,    props: { projectId: currentProjectId.current, currentHtml: html, onRestore: (h) => { setHtml(h); pushHistory(h) } } },
    blocks:   { width: '320px', Component: BlockLibrary,      props: { onInsert: handleInsertBlock, currentHtml: html } },
    ux:       { width: '340px', Component: UXRulesEngine,     props: { html, onFix: handleRefine } },
    ab:       { width: '340px', Component: ABTestPanel,       props: { html, projectId: currentProjectId.current, onSwitchVariant: setHtml } },
  }

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg)', overflow: 'hidden' }}>
      <BuilderToolbar
        hasHtml={!!html} isBuilding={isBuilding}
        previewMode={previewMode} onPreviewMode={setPreviewMode}
        onUndo={undo} onRedo={redo} canUndo={historyIdx > 0} canRedo={historyIdx < history.length - 1}
        onExport={handleExport}
        onToggleChat={() => toggleRight('chat')} onToggleAudit={() => toggleRight('audit')}
        onToggleCode={() => toggleRight('code')} onToggleFiles={() => toggleRight('files')}
        onToggleTokens={() => toggleRight('tokens')} onToggleVersions={() => toggleRight('versions')}
        onToggleBlocks={() => toggleRight('blocks')} onToggleUX={() => toggleRight('ux')} onToggleAB={() => toggleRight('ab')}
        activePanel={rightPanel} onNewBuild={handleNewBuild} onDashboard={() => navigate('/dashboard')}
        promptVisible={showPrompt} onTogglePrompt={() => setShowPrompt(s => !s)} onShare={() => setShowShare(true)}
      />

      {buildProgress && (
        <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center', gap: '12px', padding: '6px 14px', background: 'rgba(0,0,0,0.5)', borderBottom: '1px solid rgba(109,40,217,0.1)' }}>
          <div style={{ flex: 1, height: '3px', background: 'rgba(255,255,255,0.05)', borderRadius: '99px', overflow: 'hidden' }}>
            <div className="progress-bar" style={{ height: '100%', width: `${buildProgress.pct}%`, borderRadius: '99px', transition: 'width 0.5s ease' }} />
          </div>
          <span style={{ color: 'var(--text-3)', fontSize: '0.72rem', fontFamily: 'DM Mono,monospace', whiteSpace: 'nowrap' }}>{buildProgress.message}</span>
          <span style={{ color: 'rgba(109,40,217,0.5)', fontSize: '0.72rem', fontFamily: 'DM Mono,monospace' }}>{buildProgress.pct}%</span>
        </div>
      )}

      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {showPrompt && (
          <div style={{ width: '282px', flexShrink: 0, borderRight: '1px solid var(--border)', overflow: 'hidden' }}>
            <PromptSidebar onBuild={handleBuild} isBuilding={isBuilding} onClose={() => setShowPrompt(false)} initialConfig={buildConfig} />
          </div>
        )}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', position: 'relative' }}>
          {buildSteps.length > 0 && isBuilding && !html && <BuildSteps steps={buildSteps} />}
          <PreviewPane html={html} previewMode={previewMode} isBuilding={isBuilding} showPrompt={showPrompt} onShowPrompt={() => setShowPrompt(true)} />
        </div>

        {rightPanel && PANELS[rightPanel] && (() => {
          const { width, Component, props } = PANELS[rightPanel]
          return (
            <div style={{ width, flexShrink: 0, borderLeft: '1px solid var(--border)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              <Component {...props} onClose={() => setRightPanel(null)} />
            </div>
          )
        })()}
      </div>

      {showShare && html && <ShareModal html={html} projectName={buildConfig?.prompt?.slice(0, 40)} onClose={() => setShowShare(false)} />}
    </div>
  )
}
