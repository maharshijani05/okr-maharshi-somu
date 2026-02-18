import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import Home from './Home.tsx'
import ObjectiveKeyResultProvider from './contexts/ObjectiveKeyResultProvider.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ObjectiveKeyResultProvider>
      <Home />
    </ObjectiveKeyResultProvider>
  </StrictMode>,
)
