import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/instrument-sans'
import '@fontsource/ibm-plex-mono/400.css'
import '@fontsource/ibm-plex-mono/500.css'
import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/inter-tight'
import '@fontsource/instrument-serif/400-italic.css'
import './styles/site.css'
import './styles/app.css'
import './styles/briefed.css'
import './styles/glass.css'
import App from './App'

// Look switch for previews: ?look=dark or ?look=light (remembered for the session).
try {
  const q = new URLSearchParams(location.search).get('look')
  if (q) sessionStorage.setItem('briefed.look', q)
  const look = q || sessionStorage.getItem('briefed.look')
  document.documentElement.dataset.look = look === 'light' ? 'light' : 'dark'
} catch {
  /* ignore */
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
