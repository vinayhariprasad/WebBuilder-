import { Routes, Route, Navigate } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import BuilderPage from './pages/BuilderPage'
import DashboardPage from './pages/DashboardPage'
import AuthPage from './pages/AuthPage'
import ImportPage from './pages/ImportPage'
import CopywriterPage from './pages/CopywriterPage'
import SharePreviewPage from './pages/SharePreviewPage'
import InsightsDashboard from './pages/InsightsDashboard'
import TimelinePage from './pages/TimelinePage'
import { useApp } from './context/AppContext'

function ProtectedRoute({ children }) {
  const { user } = useApp()
  return user ? children : <Navigate to="/auth" replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/auth" element={<AuthPage />} />
      <Route path="/preview/:id" element={<SharePreviewPage />} />
      <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
      <Route path="/build" element={<ProtectedRoute><BuilderPage /></ProtectedRoute>} />
      <Route path="/import" element={<ProtectedRoute><ImportPage /></ProtectedRoute>} />
      <Route path="/copywriter" element={<ProtectedRoute><CopywriterPage /></ProtectedRoute>} />
      <Route path="/insights" element={<ProtectedRoute><InsightsDashboard /></ProtectedRoute>} />
      <Route path="/timeline" element={<ProtectedRoute><TimelinePage /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
