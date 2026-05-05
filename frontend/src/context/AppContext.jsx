import { createContext, useContext, useState, useCallback, useEffect } from 'react'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ws_user')) || null } catch { return null }
  })
  const [projects, setProjects] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ws_projects')) || [] } catch { return [] }
  })
  const [savedBlocks, setSavedBlocks] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ws_blocks')) || [] } catch { return [] }
  })
  const [insights, setInsights] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ws_insights')) || {
      totalBuilds: 0, totalRefinements: 0, totalExports: 0,
      buildsThisWeek: 0, avgBuildTime: 0, buildHistory: [],
      favoriteStyle: 'glassmorphism', streak: 0, lastActiveDate: null
    } } catch { return {
      totalBuilds: 0, totalRefinements: 0, totalExports: 0,
      buildsThisWeek: 0, avgBuildTime: 0, buildHistory: [],
      favoriteStyle: 'glassmorphism', streak: 0, lastActiveDate: null
    }}
  })

  useEffect(() => { localStorage.setItem('ws_projects', JSON.stringify(projects)) }, [projects])
  useEffect(() => { localStorage.setItem('ws_blocks', JSON.stringify(savedBlocks)) }, [savedBlocks])
  useEffect(() => { localStorage.setItem('ws_insights', JSON.stringify(insights)) }, [insights])

  const trackEvent = useCallback((event, meta = {}) => {
    setInsights(prev => {
      const today = new Date().toDateString()
      const isNewDay = prev.lastActiveDate !== today
      const history = [...(prev.buildHistory || []), { event, meta, date: new Date().toISOString() }].slice(-100)
      const thisWeekBuilds = history.filter(h => {
        const d = new Date(h.date)
        const weekAgo = new Date(Date.now() - 7 * 86400000)
        return h.event === 'build' && d > weekAgo
      }).length

      // Calculate streak
      let streak = prev.streak || 0
      if (isNewDay) {
        const yesterday = new Date(Date.now() - 86400000).toDateString()
        streak = prev.lastActiveDate === yesterday ? streak + 1 : 1
      }

      // Style frequency
      const styleCounts = {}
      history.filter(h => h.event === 'build' && h.meta?.style).forEach(h => {
        styleCounts[h.meta.style] = (styleCounts[h.meta.style] || 0) + 1
      })
      const favoriteStyle = Object.keys(styleCounts).sort((a,b) => styleCounts[b]-styleCounts[a])[0] || 'glassmorphism'

      return {
        ...prev,
        totalBuilds: event === 'build' ? prev.totalBuilds + 1 : prev.totalBuilds,
        totalRefinements: event === 'refine' ? prev.totalRefinements + 1 : prev.totalRefinements,
        totalExports: event === 'export' ? prev.totalExports + 1 : prev.totalExports,
        buildsThisWeek: thisWeekBuilds,
        buildHistory: history,
        favoriteStyle,
        streak,
        lastActiveDate: today,
      }
    })
  }, [])

  // Project with version control
  const saveProject = useCallback((project) => {
    const now = new Date().toISOString()
    setProjects(prev => {
      const existing = prev.find(p => p.id === project.id)
      if (existing) {
        // Add to version history
        const versions = existing.versions || []
        const newVersion = {
          id: `v${versions.length + 1}`,
          html: project.html,
          savedAt: now,
          label: `Version ${versions.length + 1}`,
          prompt: project.prompt || existing.prompt,
        }
        const updated = {
          ...existing,
          ...project,
          updatedAt: now,
          versions: [...versions, newVersion].slice(-20), // Keep last 20 versions
        }
        return prev.map(p => p.id === project.id ? updated : p)
      }
      const newProject = {
        id: project.id || Date.now().toString(),
        name: project.prompt?.slice(0, 50) || 'Untitled Project',
        prompt: project.prompt,
        html: project.html,
        style: project.style,
        colorTheme: project.colorTheme,
        createdAt: now,
        updatedAt: now,
        versions: [{
          id: 'v1',
          html: project.html,
          savedAt: now,
          label: 'Version 1 (Initial)',
          prompt: project.prompt,
        }],
        abVariants: [],
        uxScore: null,
      }
      return [newProject, ...prev].slice(0, 30)
    })
    return project
  }, [])

  const restoreVersion = useCallback((projectId, versionId) => {
    setProjects(prev => prev.map(p => {
      if (p.id !== projectId) return p
      const version = p.versions?.find(v => v.id === versionId)
      if (!version) return p
      return { ...p, html: version.html, updatedAt: new Date().toISOString() }
    }))
  }, [])

  const saveBlock = useCallback((block) => {
    const newBlock = {
      id: Date.now().toString(),
      name: block.name || 'Untitled Block',
      category: block.category || 'custom',
      html: block.html,
      thumbnail: block.thumbnail || null,
      createdAt: new Date().toISOString(),
      tags: block.tags || [],
    }
    setSavedBlocks(prev => [newBlock, ...prev].slice(0, 50))
    return newBlock
  }, [])

  const deleteBlock = useCallback((id) => {
    setSavedBlocks(prev => prev.filter(b => b.id !== id))
  }, [])

  const deleteProject = useCallback((id) => {
    setProjects(prev => prev.filter(p => p.id !== id))
  }, [])

  const login = useCallback((userData) => {
    const u = { ...userData, id: Date.now().toString(), joinedAt: new Date().toISOString() }
    setUser(u)
    localStorage.setItem('ws_user', JSON.stringify(u))
  }, [])

  const logout = useCallback(() => {
    setUser(null)
    localStorage.removeItem('ws_user')
  }, [])

  return (
    <AppContext.Provider value={{
      user, login, logout,
      projects, saveProject, deleteProject, restoreVersion,
      savedBlocks, saveBlock, deleteBlock,
      insights, trackEvent,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export const useApp = () => {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
