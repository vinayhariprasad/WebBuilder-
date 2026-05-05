import { useState } from 'react'
import { X, Code2, Copy, Download, CheckCheck } from 'lucide-react'
import Editor from '@monaco-editor/react'
import toast from 'react-hot-toast'

export default function CodeEditorPanel({ html, onClose }) {
  const [copied, setCopied] = useState(false)

  const copy = () => {
    navigator.clipboard.writeText(html || '')
    setCopied(true)
    toast.success('Copied to clipboard!')
    setTimeout(() => setCopied(false), 2000)
  }

  const download = () => {
    const blob = new Blob([html], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'index.html'; a.click()
    URL.revokeObjectURL(url)
    toast.success('index.html downloaded!')
  }

  const lines = (html || '').split('\n').length
  const kb = (new Blob([html || '']).size / 1024).toFixed(1)

  const btnStyle = {
    display:'flex',alignItems:'center',gap:'6px',padding:'6px 12px',borderRadius:'8px',
    background:'var(--surface)',border:'1px solid var(--border)',cursor:'pointer',
    color:'var(--text-2)',fontSize:'0.78rem',fontFamily:'DM Sans,sans-serif',transition:'all 0.2s'
  }

  return (
    <div style={{height:'100%',display:'flex',flexDirection:'column',background:'var(--bg-2,#080810)'}}>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'12px 16px',borderBottom:'1px solid var(--border)',flexShrink:0}}>
        <div style={{display:'flex',alignItems:'center',gap:'8px'}}>
          <Code2 size={15} style={{color:'#a78bfa'}}/>
          <span style={{fontFamily:'Syne,sans-serif',fontWeight:700,fontSize:'0.88rem'}}>HTML Source</span>
          <span style={{color:'var(--text-3)',fontSize:'0.72rem',fontFamily:'DM Mono,monospace'}}>{lines}L · {kb}kb</span>
        </div>
        <button onClick={onClose} style={{background:'none',border:'none',cursor:'pointer',color:'var(--text-3)',padding:'4px',borderRadius:'6px'}}
          onMouseOver={e=>e.currentTarget.style.color='var(--text)'} onMouseOut={e=>e.currentTarget.style.color='var(--text-3)'}>
          <X size={15}/>
        </button>
      </div>

      <div style={{display:'flex',gap:'8px',padding:'10px 16px',borderBottom:'1px solid var(--border)',flexShrink:0}}>
        <button onClick={copy} style={btnStyle}
          onMouseOver={e=>{e.currentTarget.style.borderColor='rgba(109,40,217,0.35)';e.currentTarget.style.color='#a78bfa'}}
          onMouseOut={e=>{e.currentTarget.style.borderColor='var(--border)';e.currentTarget.style.color='var(--text-2)'}}>
          {copied ? <CheckCheck size={13} style={{color:'#a78bfa'}}/> : <Copy size={13}/>}
          {copied ? 'Copied!' : 'Copy'}
        </button>
        <button onClick={download} style={btnStyle}
          onMouseOver={e=>{e.currentTarget.style.borderColor='rgba(109,40,217,0.35)';e.currentTarget.style.color='#a78bfa'}}
          onMouseOut={e=>{e.currentTarget.style.borderColor='var(--border)';e.currentTarget.style.color='var(--text-2)'}}>
          <Download size={13}/> Download .html
        </button>
      </div>

      <div style={{flex:1,overflow:'hidden'}}>
        <Editor
          height="100%"
          language="html"
          value={html || '<!-- No code generated yet -->'}
          theme="vs-dark"
          options={{
            readOnly: true,
            minimap: { enabled: false },
            fontSize: 12,
            lineNumbers: 'on',
            wordWrap: 'on',
            scrollBeyondLastLine: false,
            folding: true,
            renderLineHighlight: 'line',
            padding: { top: 12 },
            fontFamily: 'DM Mono, Fira Code, monospace',
          }}
        />
      </div>
    </div>
  )
}
