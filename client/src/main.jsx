import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { AuthProvider } from './auth/AuthContext.jsx'
import { LiveProvider } from './live/LiveContext.jsx'
import { installCompat } from './utils/compat.js'
import './styles.css'
import './styles/ui.css'

installCompat()

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <LiveProvider>
          <App />
        </LiveProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
)

requestAnimationFrame(() => {
  window.__appReady = true
})
