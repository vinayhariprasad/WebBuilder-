import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AppProvider } from './context/AppContext'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AppProvider>
        <App />
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: 'rgba(8,8,16,0.95)',
              backdropFilter: 'blur(20px)',
              color: '#f1f0ff',
              border: '1px solid rgba(109,40,217,0.25)',
              fontFamily: 'DM Sans, sans-serif',
              fontSize: '13px',
              borderRadius: '12px',
            },
            success: { iconTheme: { primary: '#a78bfa', secondary: '#04040a' } },
            error: { iconTheme: { primary: '#f472b6', secondary: '#04040a' } },
          }}
        />
      </AppProvider>
    </BrowserRouter>
  </React.StrictMode>
)
