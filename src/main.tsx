import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import { NavPage } from './pages/NavPage.tsx'
import './styles/tokens.css'
import './styles/reset.css'
import './styles/global.css'

const path = window.location.pathname.replace(/\/+$/, '') || '/'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {path === '/nav' ? <NavPage /> : <App />}
  </StrictMode>,
)
