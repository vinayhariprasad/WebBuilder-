import { useState } from 'react'
import { Blocks, X, Plus, Search, Trash2, Star, Copy, Check } from 'lucide-react'
import { useApp } from '../context/AppContext'
import toast from 'react-hot-toast'

const PRESET_BLOCKS = [
  {
    id: 'hero-glass', name: 'Glass Hero', category: 'hero', tags: ['hero','glassmorphism'],
    html: `<section style="min-height:100vh;display:flex;align-items:center;justify-content:center;background:#050508;padding:80px 5%;text-align:center;position:relative;overflow:hidden">
<div style="position:absolute;width:600px;height:600px;border-radius:50%;background:radial-gradient(#7c3aed,transparent 70%);top:-200px;left:-200px;opacity:.15;filter:blur(60px)"></div>
<div style="position:relative;z-index:1">
<div style="display:inline-flex;align-items:center;gap:8px;padding:6px 16px;border-radius:99px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);margin-bottom:24px;font-size:.85rem;color:rgba(255,255,255,.6)"><span style="width:8px;height:8px;background:#4ade80;border-radius:50%;display:inline-block"></span> Now Available</div>
<h1 style="font-size:clamp(3rem,8vw,6rem);font-weight:900;color:#f1f0ff;letter-spacing:-.04em;line-height:1.05;margin-bottom:20px">Build <span style="background:linear-gradient(135deg,#a78bfa,#f472b6);-webkit-background-clip:text;-webkit-text-fill-color:transparent">Anything</span><br>With AI</h1>
<p style="font-size:1.1rem;color:rgba(241,240,255,.5);max-width:500px;margin:0 auto 36px;line-height:1.7">Turn your ideas into stunning websites in seconds. No coding required.</p>
<div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap">
<button style="padding:14px 32px;border-radius:14px;background:linear-gradient(135deg,#6d28d9,#9333ea);color:white;font-weight:700;border:none;cursor:pointer;font-size:1rem;box-shadow:0 0 30px rgba(109,40,217,.3)">Get Started Free</button>
<button style="padding:14px 32px;border-radius:14px;background:rgba(255,255,255,.05);color:rgba(255,255,255,.7);border:1px solid rgba(255,255,255,.1);cursor:pointer;font-size:1rem">See Examples</button>
</div></div></section>`
  },
  {
    id: 'features-3col', name: '3-Column Features', category: 'features', tags: ['features','cards'],
    html: `<section style="padding:80px 5%;background:#050508">
<h2 style="text-align:center;font-size:clamp(2rem,4vw,3rem);font-weight:800;color:#f1f0ff;margin-bottom:16px;letter-spacing:-.03em">Everything You Need</h2>
<p style="text-align:center;color:rgba(241,240,255,.5);font-size:1rem;margin-bottom:56px">Built for modern teams that move fast.</p>
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:20px;max-width:1100px;margin:0 auto">
${['⚡ Blazing Fast', '🔒 Secure by Default', '🎨 Fully Customizable'].map((t,i) => `
<div style="padding:28px;border-radius:20px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);transition:all .3s" onmouseover="this.style.transform='translateY(-4px)';this.style.boxShadow='0 20px 60px rgba(0,0,0,.3)'" onmouseout="this.style.transform='none';this.style.boxShadow='none'">
<div style="font-size:1.8rem;margin-bottom:14px">${t.split(' ')[0]}</div>
<h3 style="font-size:1.05rem;font-weight:700;color:#f1f0ff;margin-bottom:8px">${t.split(' ').slice(1).join(' ')}</h3>
<p style="color:rgba(241,240,255,.5);font-size:.875rem;line-height:1.65">Experience the difference with our thoughtfully designed system built for performance and reliability.</p>
</div>`).join('')}
</div></section>`
  },
  {
    id: 'testimonials', name: 'Testimonials Grid', category: 'social-proof', tags: ['testimonials','reviews'],
    html: `<section style="padding:80px 5%;background:#080810">
<h2 style="text-align:center;font-size:clamp(2rem,4vw,3rem);font-weight:800;color:#f1f0ff;margin-bottom:48px;letter-spacing:-.03em">Loved by Thousands</h2>
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px;max-width:1000px;margin:0 auto">
${[{q:'Absolutely transformed our workflow. The ROI was immediate.',n:'Sarah Chen',r:'CTO, TechFlow'},{q:'I shipped our landing page in 20 minutes. Clients were blown away.',n:'Marcus R.',r:'Freelancer'},{q:'The quality of output is unlike anything else on the market.',n:'Priya P.',r:'Product Manager'}].map(t=>`
<div style="padding:24px;border-radius:18px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07)">
<div style="color:#fbbf24;margin-bottom:12px;font-size:.9rem">★★★★★</div>
<p style="color:rgba(241,240,255,.7);font-size:.875rem;line-height:1.7;margin-bottom:16px;font-style:italic">"${t.q}"</p>
<div style="display:flex;align-items:center;gap:10px">
<div style="width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,#6d28d9,#a855f7);display:flex;align-items:center;justify-content:center;color:white;font-weight:700;font-size:.8rem">${t.n[0]}${t.n.split(' ')[1]?.[0]||''}</div>
<div><div style="font-weight:600;font-size:.82rem;color:#f1f0ff">${t.n}</div><div style="color:rgba(241,240,255,.4);font-size:.75rem">${t.r}</div></div>
</div></div>`).join('')}
</div></section>`
  },
  {
    id: 'pricing-3tier', name: '3-Tier Pricing', category: 'pricing', tags: ['pricing','cards'],
    html: `<section style="padding:80px 5%;background:#050508">
<h2 style="text-align:center;font-size:clamp(2rem,4vw,3rem);font-weight:800;color:#f1f0ff;margin-bottom:48px;letter-spacing:-.03em">Simple Pricing</h2>
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;max-width:960px;margin:0 auto">
${[{n:'Starter',p:'$29',f:['5 projects','Basic templates','Email support','Export to ZIP'],pop:false},{n:'Pro',p:'$79',f:['Unlimited projects','All templates','Priority support','Custom domain','Team collaboration'],pop:true},{n:'Enterprise',p:'Custom',f:['Everything in Pro','SSO & SAML','SLA guarantee','Dedicated manager'],pop:false}].map(t=>`
<div style="padding:28px;border-radius:20px;background:${t.pop?'rgba(109,40,217,.12)':'rgba(255,255,255,.04)'};border:${t.pop?'2px solid rgba(109,40,217,.4)':'1px solid rgba(255,255,255,.08)'};position:relative">
${t.pop?'<div style="position:absolute;top:-12px;left:50%;transform:translateX(-50%);padding:4px 14px;border-radius:99px;background:linear-gradient(135deg,#6d28d9,#a855f7);color:white;font-size:.72rem;font-weight:700;white-space:nowrap">Most Popular</div>':''}
<h3 style="font-size:1.1rem;font-weight:700;color:#f1f0ff;margin-bottom:8px">${t.n}</h3>
<div style="font-size:2.2rem;font-weight:900;color:${t.pop?'#a78bfa':'#f1f0ff'};margin-bottom:20px">${t.p}<span style="font-size:.9rem;font-weight:400;color:rgba(241,240,255,.5)">${t.p!=='Custom'?'/mo':''}</span></div>
<ul style="list-style:none;padding:0;margin:0 0 24px;display:flex;flex-direction:column;gap:8px">
${t.f.map(f=>`<li style="display:flex;align-items:center;gap:8px;font-size:.85rem;color:rgba(241,240,255,.7)"><span style="color:#4ade80">✓</span>${f}</li>`).join('')}
</ul>
<button style="width:100%;padding:12px;border-radius:12px;background:${t.pop?'linear-gradient(135deg,#6d28d9,#9333ea)':'rgba(255,255,255,.06)'};color:${t.pop?'white':'rgba(241,240,255,.7)'};border:${t.pop?'none':'1px solid rgba(255,255,255,.1)'};cursor:pointer;font-weight:600;font-size:.9rem">${t.p==='Custom'?'Contact Sales':'Get Started'}</button>
</div>`).join('')}
</div></section>`
  },
  {
    id: 'cta-gradient', name: 'Gradient CTA', category: 'cta', tags: ['cta','conversion'],
    html: `<section style="padding:80px 5%;background:linear-gradient(135deg,rgba(109,40,217,.2),rgba(219,39,119,.15)),#050508;text-align:center">
<div style="max-width:600px;margin:0 auto;padding:56px 40px;border-radius:24px;background:rgba(255,255,255,.04);border:1px solid rgba(109,40,217,.2)">
<h2 style="font-size:clamp(2rem,4vw,3rem);font-weight:800;color:#f1f0ff;margin-bottom:16px;letter-spacing:-.03em">Ready to get started?</h2>
<p style="color:rgba(241,240,255,.55);font-size:1rem;margin-bottom:32px;line-height:1.7">Join thousands of teams already using our platform. Free forever, no credit card required.</p>
<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-bottom:20px">
<button style="padding:14px 36px;border-radius:14px;background:linear-gradient(135deg,#6d28d9,#9333ea);color:white;font-weight:700;border:none;cursor:pointer;font-size:1rem;box-shadow:0 0 30px rgba(109,40,217,.3)">Start for free →</button>
</div>
<p style="color:rgba(241,240,255,.3);font-size:.8rem">No credit card required · Cancel anytime</p>
</div></section>`
  },
  {
    id: 'stats-bar', name: 'Stats Bar', category: 'social-proof', tags: ['stats','metrics'],
    html: `<section style="padding:48px 5%;background:#080810;border-top:1px solid rgba(255,255,255,.06);border-bottom:1px solid rgba(255,255,255,.06)">
<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:40px;max-width:900px;margin:0 auto">
${[['10,000+','Active Users'],['99.9%','Uptime SLA'],['< 30s','Avg Build Time'],['4.9/5','Customer Rating']].map(([v,l])=>`
<div style="text-align:center">
<div style="font-size:2rem;font-weight:900;color:#a78bfa;letter-spacing:-.03em;line-height:1">${v}</div>
<div style="color:rgba(241,240,255,.45);font-size:.8rem;margin-top:4px">${l}</div>
</div>`).join('')}
</div></section>`
  },
  {
    id: 'faq', name: 'FAQ Accordion', category: 'faq', tags: ['faq','accordion'],
    html: `<section style="padding:80px 5%;background:#050508">
<h2 style="text-align:center;font-size:clamp(2rem,4vw,3rem);font-weight:800;color:#f1f0ff;margin-bottom:48px;letter-spacing:-.03em">Frequently Asked Questions</h2>
<div style="max-width:700px;margin:0 auto;display:flex;flex-direction:column;gap:10px" id="faq">
${[['How does it work?','Simply describe your website in plain English and our AI generates complete, production-ready HTML, CSS, and JavaScript in real-time.'],['Is it really free?','Yes! Our core features are completely free. You get unlimited generations with our multi-provider AI system.'],['Can I export the code?','Absolutely. Export your complete project as a ZIP file ready to deploy to Netlify, Vercel, or any hosting provider.'],['Do I need coding skills?','Not at all. If you can describe what you want, our AI handles all the code. However, developers can also edit code directly in the built-in Monaco editor.']].map((([q,a],i)=>`
<div style="border-radius:14px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);overflow:hidden">
<button onclick="const c=this.nextElementSibling;c.style.display=c.style.display==='none'?'block':'none'" style="width:100%;padding:16px 20px;text-align:left;background:none;border:none;cursor:pointer;display:flex;justify-content:space-between;align-items:center;color:#f1f0ff;font-weight:600;font-size:.9rem">
${q}<span style="font-size:1.2rem;color:rgba(241,240,255,.4)">+</span></button>
<div style="display:none;padding:0 20px 16px;color:rgba(241,240,255,.6);font-size:.875rem;line-height:1.7">${a}</div>
</div>`)).join('')}
</div></section>`
  },
  {
    id: 'footer-full', name: 'Full Footer', category: 'footer', tags: ['footer','links'],
    html: `<footer style="padding:64px 5% 24px;background:#020207;border-top:1px solid rgba(255,255,255,.06)">
<div style="display:grid;grid-template-columns:2fr 1fr 1fr 1fr;gap:40px;max-width:1100px;margin:0 auto;flex-wrap:wrap">
<div>
<div style="font-size:1.3rem;font-weight:800;color:#f1f0ff;margin-bottom:12px">WebSage</div>
<p style="color:rgba(241,240,255,.4);font-size:.875rem;line-height:1.7;max-width:260px;margin-bottom:20px">AI-powered website builder. Generate stunning sites in seconds.</p>
<div style="display:flex;gap:10px">
${['Twitter','GitHub','LinkedIn'].map(s=>`<a href="#" style="padding:7px 14px;border-radius:8px;background:rgba(255,255,255,.05);color:rgba(241,240,255,.5);font-size:.78rem;text-decoration:none;border:1px solid rgba(255,255,255,.08)">${s}</a>`).join('')}
</div></div>
${[['Product',['Features','Pricing','Templates','Changelog']],['Company',['About','Blog','Careers','Press']],['Support',['Docs','Help Center','Status','Contact']]].map(([title,links])=>`
<div>
<h4 style="font-size:.8rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:rgba(241,240,255,.35);margin-bottom:16px">${title}</h4>
<ul style="list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:10px">
${links.map(l=>`<li><a href="#" style="color:rgba(241,240,255,.55);text-decoration:none;font-size:.875rem;transition:color .2s" onmouseover="this.style.color='#f1f0ff'" onmouseout="this.style.color='rgba(241,240,255,.55)'">${l}</a></li>`).join('')}
</ul></div>`).join('')}
</div>
<div style="border-top:1px solid rgba(255,255,255,.06);margin-top:48px;padding-top:24px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;max-width:1100px;margin:48px auto 0">
<p style="color:rgba(241,240,255,.25);font-size:.78rem">© ${new Date().getFullYear()} WebSage. All rights reserved.</p>
<div style="display:flex;gap:20px">
${['Privacy','Terms','Cookies'].map(l=>`<a href="#" style="color:rgba(241,240,255,.25);text-decoration:none;font-size:.78rem">${l}</a>`).join('')}
</div></div></footer>`
  },
]

const CATEGORIES = ['all', 'hero', 'features', 'social-proof', 'pricing', 'cta', 'faq', 'footer', 'custom']

export default function BlockLibrary({ onInsert, currentHtml, onClose }) {
  const { savedBlocks, saveBlock, deleteBlock } = useApp()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [tab, setTab] = useState('preset')
  const [saving, setSaving] = useState(false)
  const [newBlockName, setNewBlockName] = useState('')
  const [newBlockCategory, setNewBlockCategory] = useState('custom')
  const [copied, setCopied] = useState(null)

  const allBlocks = tab === 'preset' ? PRESET_BLOCKS : savedBlocks

  const filtered = allBlocks.filter(b => {
    const matchSearch = !search || b.name.toLowerCase().includes(search.toLowerCase()) || b.tags?.some(t => t.includes(search.toLowerCase()))
    const matchCat = category === 'all' || b.category === category
    return matchSearch && matchCat
  })

  const handleSaveCurrentSection = () => {
    if (!newBlockName.trim()) return toast.error('Enter a name for this block')
    if (!currentHtml) return toast.error('No HTML to save')
    saveBlock({ name: newBlockName, category: newBlockCategory, html: currentHtml, tags: [newBlockCategory] })
    toast.success('Block saved to library!')
    setNewBlockName('')
    setSaving(false)
  }

  const handleCopy = (block) => {
    navigator.clipboard.writeText(block.html)
    setCopied(block.id)
    toast.success('Block HTML copied!')
    setTimeout(() => setCopied(null), 2000)
  }

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: '#080810' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Blocks size={15} style={{ color: '#fbbf24' }} />
          <span style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: '0.88rem' }}>Block Library</span>
        </div>
        <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)', padding: '4px', borderRadius: '6px' }}
          onMouseOver={e => e.currentTarget.style.color = 'var(--text)'} onMouseOut={e => e.currentTarget.style.color = 'var(--text-3)'}>
          <X size={15} />
        </button>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '4px', padding: '10px 12px', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
        {[['preset', 'Presets'], ['saved', `Saved (${savedBlocks.length})`]].map(([t, l]) => (
          <button key={t} onClick={() => setTab(t)}
            style={{ padding: '5px 14px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontSize: '0.78rem', fontFamily: 'DM Sans,sans-serif', fontWeight: 500, transition: 'all 0.2s', background: tab === t ? 'rgba(251,191,36,0.15)' : 'transparent', color: tab === t ? '#fbbf24' : 'var(--text-3)' }}>
            {l}
          </button>
        ))}
        <div style={{ flex: 1 }} />
        <button onClick={() => setSaving(s => !s)} style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '5px 10px', borderRadius: '8px', border: '1px solid var(--border)', cursor: 'pointer', color: 'var(--text-3)', fontSize: '0.75rem', fontFamily: 'DM Sans,sans-serif', background: 'transparent', transition: 'all 0.2s' }}
          onMouseOver={e => { e.currentTarget.style.borderColor = 'rgba(251,191,36,0.4)'; e.currentTarget.style.color = '#fbbf24' }}
          onMouseOut={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-3)' }}>
          <Plus size={12} /> Save Block
        </button>
      </div>

      {/* Save block form */}
      {saving && (
        <div style={{ padding: '12px', borderBottom: '1px solid var(--border)', background: 'rgba(251,191,36,0.04)', flexShrink: 0 }}>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-3)', marginBottom: '8px' }}>Save current generated HTML as a reusable block</p>
          <div style={{ display: 'flex', gap: '6px', marginBottom: '6px' }}>
            <input className="input" style={{ flex: 1, padding: '7px 10px', fontSize: '0.78rem' }} placeholder="Block name..." value={newBlockName} onChange={e => setNewBlockName(e.target.value)} />
            <select value={newBlockCategory} onChange={e => setNewBlockCategory(e.target.value)}
              style={{ padding: '7px 8px', borderRadius: '9px', background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border)', color: 'var(--text)', fontSize: '0.75rem', fontFamily: 'DM Sans,sans-serif', outline: 'none' }}>
              {CATEGORIES.filter(c => c !== 'all').map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <button onClick={handleSaveCurrentSection} style={{ width: '100%', padding: '7px', borderRadius: '8px', background: 'rgba(251,191,36,0.1)', border: '1px solid rgba(251,191,36,0.2)', color: '#fbbf24', cursor: 'pointer', fontSize: '0.78rem', fontFamily: 'DM Sans,sans-serif' }}>
            Save to Library
          </button>
        </div>
      )}

      {/* Search */}
      <div style={{ padding: '10px 12px', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
        <div style={{ position: 'relative' }}>
          <Search size={13} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)' }} />
          <input className="input" style={{ paddingLeft: '30px', fontSize: '0.78rem', padding: '7px 7px 7px 30px' }} placeholder="Search blocks..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginTop: '8px' }}>
          {CATEGORIES.map(c => (
            <button key={c} onClick={() => setCategory(c)}
              style={{ padding: '3px 9px', borderRadius: '99px', fontSize: '0.7rem', fontFamily: 'DM Sans,sans-serif', cursor: 'pointer', border: `1px solid ${category === c ? 'rgba(251,191,36,0.4)' : 'var(--border)'}`, background: category === c ? 'rgba(251,191,36,0.1)' : 'transparent', color: category === c ? '#fbbf24' : 'var(--text-3)', transition: 'all 0.2s', textTransform: 'capitalize' }}>
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Blocks grid */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '10px' }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '32px 16px', color: 'var(--text-3)', fontSize: '0.8rem' }}>
            {tab === 'saved' ? 'No saved blocks yet. Generate sections and save them here.' : 'No blocks found.'}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {filtered.map(block => (
              <div key={block.id} style={{ borderRadius: '12px', background: 'var(--surface)', border: '1px solid var(--border)', overflow: 'hidden' }}>
                {/* Mini preview */}
                <div style={{ height: '120px', background: '#050508', overflow: 'hidden', position: 'relative', cursor: 'pointer' }} onClick={() => onInsert && onInsert(block.html)}>
                  <iframe srcDoc={block.html} style={{ width: '300%', height: '360px', border: 'none', transform: 'scale(0.333)', transformOrigin: 'top left', pointerEvents: 'none' }} sandbox="allow-scripts" title={block.name} />
                  <div style={{ position: 'absolute', inset: 0, background: 'transparent' }} />
                </div>
                <div style={{ padding: '8px 10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{block.name}</div>
                    <div style={{ fontSize: '0.68rem', color: 'var(--text-3)', textTransform: 'capitalize' }}>{block.category}</div>
                  </div>
                  <button onClick={() => handleCopy(block)} style={{ width: '26px', height: '26px', borderRadius: '7px', background: 'transparent', border: '1px solid var(--border)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: copied === block.id ? '#4ade80' : 'var(--text-3)', transition: 'all 0.2s' }}>
                    {copied === block.id ? <Check size={12} /> : <Copy size={12} />}
                  </button>
                  {tab === 'saved' && (
                    <button onClick={() => { deleteBlock(block.id); toast.success('Block deleted') }} style={{ width: '26px', height: '26px', borderRadius: '7px', background: 'transparent', border: '1px solid var(--border)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-3)', transition: 'all 0.2s' }}
                      onMouseOver={e => e.currentTarget.style.color = '#f87171'} onMouseOut={e => e.currentTarget.style.color = 'var(--text-3)'}>
                      <Trash2 size={12} />
                    </button>
                  )}
                  <button onClick={() => onInsert && onInsert(block.html)} style={{ padding: '5px 10px', borderRadius: '7px', background: 'rgba(251,191,36,0.1)', border: '1px solid rgba(251,191,36,0.2)', color: '#fbbf24', cursor: 'pointer', fontSize: '0.72rem', fontFamily: 'DM Sans,sans-serif', fontWeight: 500, whiteSpace: 'nowrap', transition: 'all 0.2s' }}>
                    Insert
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
