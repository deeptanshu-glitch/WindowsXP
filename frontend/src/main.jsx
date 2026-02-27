import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import Login from "./components/Login.jsx"
import User from "./components/User.jsx"

import Filemanager from "./components/Filemanager.jsx"


createRoot(document.getElementById('root')).render(
  <StrictMode>
  <Filemanager />
  </StrictMode>,
)
