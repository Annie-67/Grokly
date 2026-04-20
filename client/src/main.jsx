import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import App from './App'
import './styles/index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: 'rgba(16, 16, 48, 0.92)',
            color: '#e2e8f0',
            border: '1px solid rgba(124, 58, 237, 0.35)',
            fontFamily: "'DM Sans', sans-serif",
            backdropFilter: 'blur(12px)',
            boxShadow: '0 8px 32px rgba(0,0,0,0.4), 0 0 40px rgba(124,58,237,0.12)',
          },
          success: { iconTheme: { primary: '#2dd4bf', secondary: '#101030' } },
          error: { iconTheme: { primary: '#f87171', secondary: '#101030' } },
        }}
      />
    </BrowserRouter>
  </React.StrictMode>
)
