import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import landscape from "../public/Landscape.png";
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
  className="h-screen bg-cover bg-center p-4"
  style={{ backgroundImage: `url(${landscape})` }}
>
  <div className="flex flex-col space-y-6 w-24">

    {/* My Computer */}
    <div className="flex flex-col items-center text-white cursor-pointer hover:bg-blue-500/30 p-2 rounded">
      <img src={Pc} alt="My Computer" className="w-12 h-12" />
      <span className="text-sm mt-1 text-center drop-shadow-md">
        My Computer
      </span>
    </div>

    {/* My Folder */}
    <div className="flex flex-col items-center text-white cursor-pointer hover:bg-blue-500/30 p-2 rounded">
      <img src={Folder} alt="My Folder" className="w-12 h-12 " />
      <span className="text-sm mt-1 text-center drop-shadow-md">
        My Folder
      </span>
    </div>

    {/* Internet Explorer */}
    <div className="flex flex-col items-center text-white cursor-pointer hover:bg-blue-500/30 p-2 rounded">
      <img src={Explorer} alt="Internet Explorer" className="w-12 h-12" />
      <span className="text-sm mt-1 text-center drop-shadow-md">
        Internet Explorer
      </span>
    </div>

    {/* Notepad */}
    <div className="flex flex-col items-center text-white cursor-pointer hover:bg-blue-500/30 p-2 rounded">
      <img src={Notepad} alt="Notepad" className="w-12 h-12" />
      <span className="text-sm mt-1 text-center drop-shadow-md">
        Notepad
      </span>
    </div>

  </div>
</div>






     <div className="fixed bottom-0 w-full h-12 bg-gradient-to-r from-blue-700 via-blue-600 to-blue-700 flex items-center px-2 shadow-inner">

  {/* Start Button */}
  <div className="flex items-center bg-green-600 hover:bg-green-700 text-white font-semibold px-3 py-1 rounded-r-xl rounded-l-md cursor-pointer shadow-md">
    <img src={WindowsLogo} alt="Windows Logo" className="w-6 h-6 mr-2" />
    <span>Start</span>
  </div>

  {/* Open Apps */}
  <div className="flex items-center ml-4 space-x-2">

    <div className="flex items-center bg-blue-500 hover:bg-blue-400 text-white px-3 py-1 rounded-md cursor-pointer">
      <img src={Paint} alt="Paint" className="w-5 h-5 mr-2" />
      <span>Paint</span>
    </div>

    <div className="flex items-center bg-blue-500 hover:bg-blue-400 text-white px-3 py-1 rounded-md cursor-pointer">
      <img src={WindowsLogo} alt="Hash Player" className="w-5 h-5 mr-2" />
      <span>Hash Player</span>
    </div>

  </div>

</div>
    </>
  )
}

export default App
