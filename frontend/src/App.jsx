import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";


import {
  RouterProvider,
  createBrowserRouter,
  createRoutesFromElements,
  Route
} from "react-router-dom";


import Desktop from "./components/Desktop.jsx";
import Login from "./components/Login.jsx";
import User from "./components/User.jsx";




const router = createBrowserRouter(
  createRoutesFromElements(
    <Route path='/' element={< Login/>} >
         <Route path='/user' element={<User />}/>
        
         

    </Route>
  )
)
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
  <RouterProvider router={router} />
  </React.StrictMode>
);