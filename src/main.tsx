import '@fontsource/tiro-bangla/bengali-400.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App'
import './shared/theme/tokens.css'
import './shared/ui/ui.css'
import './shared/layout/layout.css'
import './shared/data-display/data-display.css'

const root = document.getElementById('root')

if (!root) {
  throw new Error('The HelloCampus document is missing its root element.')
}

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
