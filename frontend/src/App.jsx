import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import landscape from "../public/Landscape.jpg";
import WindowsLogo from "../public/WindowsLogo.jpeg";
import Paint from  "../public/Paint.png";
import Pc from "../public/Pc.jpeg";
import Folder from "../public/Folder.jpeg";
import Explorer from "../public/explorer.png";
import Notepad from "../public/Notepad.png";



function App() {
  const [count, setCount] = useState(0)

  return (
    <>
    <div
           className="h-screen bg-cover bg-center"
          style={{ backgroundImage: `url(${landscape})` }}
        >

          <div>
         <img src={Pc} alt="Pc" className="w-12 h-12" />
         </div>


         <div>
         <img src={Folder} alt="Folder" className="w-12 h-12" />
         </div>


         <div>
         <img src={Explorer} alt="Explorer" className="w-12 h-12" />
         </div>


           <div>
         <img src={Notepad} alt="Notepad" className="w-12 h-12" />
         </div>

          
           
      </div>





      <div className='flex bg-blue-600 '>


        <div className='flex justify-between bg-green-500'>
          <div>
         <img src={WindowsLogo} alt="Windows Logo" className="w-12 h-12" />
         </div>

          <div>Start</div>
        </div>


        
        <div className='flex justify-between bg-blue-300'>
           <div>
         <img src={Paint} alt="Windows Logo" className="w-12 h-12" />
         </div>
          <div>Paint</div>
        </div>


      
        <div className='flex justify-between bg-blue-300'>
            <div>
         <img src={WindowsLogo} alt="Windows Logo" className="w-12 h-12" />
         </div>
          <div>Hash Player</div>
        </div>


      </div>
    </>
  )
}

export default App
