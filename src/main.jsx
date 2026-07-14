import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import '@fontsource-variable/inter'
import './index.css'
import App from './App.jsx'
import { JournalProvider } from './context/JournalContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HashRouter>
      <JournalProvider>
        <App />
      </JournalProvider>
    </HashRouter>
  </StrictMode>,
)
