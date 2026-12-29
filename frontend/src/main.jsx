import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from "react-router-dom";
import './index.css'

import Login from "./components/Login.jsx"
import User from "./components/User.jsx"
import Desktop from "./components/Desktop.jsx";
import Register from "./components/Register.jsx";
import FileManager from "./components/FileManager.jsx";
import ProtectedRoute from "./protected/ProtectedRoute.jsx";


import Clippy from "./components/Clippy.jsx";

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/user" element={<User />} />
        <Route
          path="/clippy"
          element={
            <ProtectedRoute requireAuth={true}>
              <Clippy />
            </ProtectedRoute>
          }
        />
        <Route path="/register" element={<Register />} />
        {/* <Route path="/fileManager" element={<FileManager />} /> */}
        {/* desktop and fileManager are admin‑only pages; they require a token */}
        <Route 
            path="/desktop" 
            element={
               <ProtectedRoute requireAuth={true}>
                    <Desktop /> 
               </ProtectedRoute>
            }
        />
        <Route 
            path="/fileManager" 
            element={
               <ProtectedRoute requireAuth={true}>
                    <FileManager /> 
               </ProtectedRoute>
            }
        />
      </Routes>
    </BrowserRouter>
  </StrictMode>
)
