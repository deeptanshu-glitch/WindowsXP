import landscape from "../assets/Landscape.png";
import HelpSupport from "../assets/HelpSupport.png";
import explorer from "../assets/explorer.png";
import Folder from "../assets/Folder.jpeg";
import Logo from "../assets/Logo.jpeg";
import MyMusic from "../assets/MyMusic.png";
import MyPictures from "../assets/MyPictures.png";
import Notepad from "../assets/Notepad.png";
import Paint from "../assets/Paint.png";
import PC from "../assets/PC.jpeg";
import SnakeIcon from "../assets/Snake.png";
import Search from "../assets/Search.png";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { logout } from "../api/auth.js";
import LogOff from "../assets/LogOff.png";
import GreenLogo from "../assets/GreenLogo.png";
import AllPrograms from "./AllPrograms.jsx";



function Start({
  onOpenSnake,
  onOpenNotepad,
  onOpenExplorer,
  onOpenPaint,
  onOpenComputer,
  onOpenFolder,
  onOpenTerminal,
  onOpenTaskManager,
}) {
  const navigate = useNavigate();
  const [showAllPrograms, setShowAllPrograms] = useState(false);
  const leftItems = [
    { label: "Clippy", icon: HelpSupport, action: () => navigate("/clippy") },
    { label: "Internet Explorer", icon: explorer, action: onOpenExplorer },
    { label: "Notepad", icon: Notepad, action: onOpenNotepad },
    { label: "Paint", icon: Paint, action: onOpenPaint },
    { label: "Snake", icon: SnakeIcon, action: onOpenSnake },
    { label: "Command Prompt", icon: Notepad, action: onOpenTerminal },
    { label: "Task Manager", icon: PC, action: onOpenTaskManager },
  ];

  const rightItems = [
    { label: "My Pictures", icon: MyPictures, action: onOpenFolder },
    { label: "My Music", icon: MyMusic, action: onOpenFolder },
    { label: "My Computer", icon: PC, action: onOpenComputer },
    { label: "Search", icon: Search, action: onOpenExplorer },
  ];

  return (
    <div className="relative w-[330px] overflow-visible rounded-t-md border border-blue-900 shadow-2xl">
      <div className="flex h-12 items-center gap-2 bg-gradient-to-r from-blue-900 via-blue-700 to-blue-400 px-3">
        <img src={Logo} alt="User" className="h-7 w-7 rounded-full border border-white/70 object-cover" />
        <span className="text-sm font-semibold text-white">Yashi</span>
      </div>

      <div className="flex h-[430px] text-[13px]">
        <div
          className="flex w-1/2 flex-col border-r border-blue-200 p-3"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,0.96), rgba(255,255,255,0.96)), url(${landscape})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <div className="space-y-2">
            {leftItems.map((item) => (
              <div
                key={item.label}
                className={`flex items-center gap-2 ${item.action ? "cursor-pointer hover:bg-blue-100 rounded px-1 -mx-1" : ""}`}
                onClick={item.action}
                onKeyDown={(e) => item.action && e.key === "Enter" && item.action()}
                role={item.action ? "button" : undefined}
                tabIndex={item.action ? 0 : undefined}
              >
                <img src={item.icon} alt={item.label} className="h-5 w-5 rounded-sm object-cover shrink-0" />
                <span className="leading-tight">{item.label}</span>
              </div>
            ))}
          </div>

          <div className="mt-auto flex items-center justify-between border-t border-blue-100 pt-2">
            <div className="flex items-center gap-2">

              <span className="font-medium">All Programs</span>
            </div>
            <button
              type="button"
              onClick={() => setShowAllPrograms((prev) => !prev)}
              className="rounded p-0.5 hover:bg-blue-100"
            >
              <img src={GreenLogo} alt="Open All Programs" className="h-4 w-4 object-contain" />
            </button>
          </div>
        </div>

        <div className="w-1/2 bg-blue-50 p-3">
          <div className="space-y-2">
            {rightItems.map((item) => (
              <button
                type="button"
                key={item.label}
                className="flex w-full items-center gap-2 rounded px-1 py-0.5 text-left hover:bg-blue-100"
                onClick={item.action}
              >
                <img src={item.icon} alt={item.label} className="h-5 w-5 rounded-sm object-cover" />
                <span className="leading-tight">{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 border-t border-blue-300 bg-gradient-to-r from-blue-900 to-blue-700 p-2 text-white">
        
        
        
        
        <button
          type="button"
          onClick={async () => {
            try {
              await logout();
              // replace history entry so back button cannot return to a protected
              // page, then push an empty state to clean up any cached entries
              navigate("/", { replace: true });
              window.history.pushState(null, "", "/");
            } catch (error) {
              console.error("Logout failed:", error);
              navigate("/", { replace: true });
              window.history.pushState(null, "", "/");
            }
          }}
          className="flex items-center text-white font-semibold px-3 py-1 rounded-r-xl rounded-l-md cursor-pointer shadow-md"
        >
          <img src={LogOff} alt="Log off" className="mr-2 h-6 w-6 pointer-events-none" />
          <span>Logout</span>
        </button>



      
      </div>

      {showAllPrograms && (
        <div className="absolute bottom-10 left-[100%] z-50 ml-1">
          <AllPrograms
            onOpenSnake={() => {
              onOpenSnake?.();
              setShowAllPrograms(false);
            }}
            onOpenNotepad={() => {
              onOpenNotepad?.();
              setShowAllPrograms(false);
            }}
            onOpenExplorer={() => {
              onOpenExplorer?.();
              setShowAllPrograms(false);
            }}
            onOpenPaint={() => {
              onOpenPaint?.();
              setShowAllPrograms(false);
            }}
            onOpenTerminal={() => {
              onOpenTerminal?.();
              setShowAllPrograms(false);
            }}
            onOpenTaskManager={() => {
              onOpenTaskManager?.();
              setShowAllPrograms(false);
            }}
            onClose={() => setShowAllPrograms(false)}
          />
        </div>
      )}
    </div>
  );
}

export default Start;