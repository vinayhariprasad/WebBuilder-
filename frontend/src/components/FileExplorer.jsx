import { useState } from 'react'
import { X, FolderOpen, Folder, FileCode, FileText, File, ChevronRight, ChevronDown } from 'lucide-react'

const LANG_ICONS = {
  html:       { icon: FileCode,  color: '#f97316' },
  css:        { icon: FileCode,  color: '#60a5fa' },
  javascript: { icon: FileCode,  color: '#fbbf24' },
  json:       { icon: FileText,  color: '#4ade80' },
  markdown:   { icon: FileText,  color: '#a78bfa' },
}

function FileNode({ item, depth=0, selected, onSelect }) {
  const [open, setOpen] = useState(true)
  const isFolder = item.type === 'folder'
  const lang = LANG_ICONS[item.language] || { icon: File, color: 'var(--text-3)' }
  const Icon = isFolder ? (open ? FolderOpen : Folder) : lang.icon
  const isSelected = selected === item.path && !isFolder

  return (
    <div>
      <button
        onClick={() => isFolder ? setOpen(o => !o) : onSelect(item.path)}
        style={{
          width:'100%',display:'flex',alignItems:'center',gap:'6px',padding:'5px 12px',textAlign:'left',
          paddingLeft:`${12 + depth*14}px`,background: isSelected ? 'rgba(109,40,217,0.12)' : 'transparent',
          border:`1px solid ${isSelected ? 'rgba(109,40,217,0.25)' : 'transparent'}`,borderRadius:'8px',
          cursor:'pointer',transition:'all 0.15s',color: isSelected ? '#a78bfa' : 'var(--text-2)',
          fontSize:'0.8rem',fontFamily:'DM Sans,sans-serif',
        }}
        onMouseOver={e=>{ if(!isSelected){ e.currentTarget.style.background='rgba(255,255,255,0.03)' }}}
        onMouseOut={e=>{ if(!isSelected){ e.currentTarget.style.background='transparent' }}}>
        {isFolder && (
          <span style={{color:'var(--text-3)',display:'flex',alignItems:'center'}}>
            {open ? <ChevronDown size={10}/> : <ChevronRight size={10}/>}
          </span>
        )}
        <Icon size={13} style={{color: isFolder ? '#fbbf24' : lang.color, flexShrink:0}}/>
        <span style={{flex:1,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{item.name}</span>
        {!isFolder && item.size > 0 && (
          <span style={{color:'var(--text-3)',fontSize:'0.7rem',fontFamily:'DM Mono,monospace',flexShrink:0}}>
            {(item.size/1024).toFixed(1)}k
          </span>
        )}
      </button>
      {isFolder && open && item.children?.map(child => (
        <FileNode key={child.path} item={child} depth={depth+1} selected={selected} onSelect={onSelect}/>
      ))}
    </div>
  )
}

export default function FileExplorer({ files, selected, onSelect, onClose }) {
  const buildTree = (flatFiles) => {
    if (!flatFiles?.length) return []
    const map = {}
    flatFiles.forEach(f => { map[f.path] = { ...f, children: [] } })
    const root = []
    flatFiles.forEach(f => {
      const parts = f.path.split('/')
      if (parts.length === 1) root.push(map[f.path])
      else {
        const parentPath = parts.slice(0,-1).join('/')
        if (map[parentPath]) map[parentPath].children.push(map[f.path])
        else root.push(map[f.path])
      }
    })
    return root
  }

  const tree = buildTree(files)
  const fileCount = files?.filter(f=>f.type==='file').length || 0
  const folderCount = files?.filter(f=>f.type==='folder').length || 0

  return (
    <div style={{height:'100%',display:'flex',flexDirection:'column',background:'var(--bg-2,#080810)'}}>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'12px 16px',borderBottom:'1px solid var(--border)',flexShrink:0}}>
        <div style={{display:'flex',alignItems:'center',gap:'8px'}}>
          <FolderOpen size={15} style={{color:'#fbbf24'}}/>
          <span style={{fontFamily:'Syne,sans-serif',fontWeight:700,fontSize:'0.88rem'}}>Project Files</span>
        </div>
        <button onClick={onClose} style={{background:'none',border:'none',cursor:'pointer',color:'var(--text-3)',padding:'4px',borderRadius:'6px'}}
          onMouseOver={e=>e.currentTarget.style.color='var(--text)'} onMouseOut={e=>e.currentTarget.style.color='var(--text-3)'}>
          <X size={15}/>
        </button>
      </div>

      <div style={{flex:1,overflowY:'auto',padding:'8px'}}>
        {tree.length === 0 ? (
          <div style={{textAlign:'center',padding:'40px 20px',color:'var(--text-3)',fontSize:'0.8rem'}}>
            Build a website to see the file structure
          </div>
        ) : (
          tree.map(item => <FileNode key={item.path} item={item} selected={selected} onSelect={onSelect}/>)
        )}
      </div>

      {fileCount > 0 && (
        <div style={{padding:'10px 16px',borderTop:'1px solid var(--border)',color:'var(--text-3)',fontSize:'0.72rem',fontFamily:'DM Mono,monospace'}}>
          {fileCount} files · {folderCount} folders
        </div>
      )}
    </div>
  )
}
