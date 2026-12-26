import './styles/index.css'
import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { App } from './App'

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <App />
  </StrictMode>
)

// production pages are prerendered, so hydrate; the dev server starts empty
if (root.firstElementChild) hydrateRoot(root, app)
else createRoot(root).render(app)
