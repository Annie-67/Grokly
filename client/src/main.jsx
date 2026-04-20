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
            background: '#16163a',
            color: '#e2e8f0',
            border: '1px solid #2a2a5a',
            fontFamily: "'DM Sans', sans-serif",
          },
          success: { iconTheme: { primary: '#0d9488', secondary: '#16163a' } },
          error: { iconTheme: { primary: '#ef4444', secondary: '#16163a' } },
        }}
      />
    </BrowserRouter>
  </React.StrictMode>
)
