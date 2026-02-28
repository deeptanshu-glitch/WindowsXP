import { useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";

import landscape from "../assets/Landscape.png";
import WindowsLogo from "../assets/WindowsLogo.jpeg";
import Paint from "../assets/Paint.png"
import SnakeIcon from "../assets/Snake.png"
import Pc from "../assets/PC.jpeg";
import Folder from "../assets/Folder.jpeg";
import Explorer from "../assets/explorer.png";
import NotepadIcon from "../assets/Notepad.png";
import Start from "./Start.jsx";
import SnakeWindow from "./snake/Snake.jsx";
import XPWindow from "./XPWindow.jsx";
import FileManager from "./FileManager.jsx";
import NotepadApp from "./Notepad.jsx";
import GoogleIframe from "./GoogleIframe.jsx";
import InternetExplorer from "./InternetExplorer.jsx";

const ICON_X = 24;
const ICON_TOP = 20;
const ICON_GAP = 96;
const ICON_WIDTH = 88;

function App() {
   
  const navigate = useNavigate();
  const dragRefs = useRef([]);
  const [dragging, setDragging] = useState(null);
  const [showStart, setShowStart] = useState(false);
  const offset = useRef({ x: 0, y: 0 });

  // Window management state
  const [windows, setWindows] = useState({});
  const windowCounter = useRef(0);

  const setDragRef = useCallback((index, el) => {
    dragRefs.current[index] = el;
  }, []);

  const handleMouseDown = (index, e) => {
    const el = dragRefs.current[index];
    if (!el) return;
    const rect = el.getBoundingClientRect();
    offset.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
    setDragging(index);
  };

  const handleMouseMove = (e) => {
    if (dragging === null) return;
    const el = dragRefs.current[dragging];
    el.style.left = `${e.clientX - offset.current.x}px`;
    el.style.top = `${e.clientY - offset.current.y}px`;
  };

  const handleMouseUp = () => setDragging(null);

  // Window management functions
  const getMaxZ = (winMap) => {
    return Object.values(winMap).reduce((m, w) => Math.max(m, w.zIndex || 0), 0);
  };

  const openWindow = useCallback((type) => {
    const id = `${type}-${++windowCounter.current}`;
    setWindows(prev => {
      const maxZ = getMaxZ(prev);
      return {
        ...prev,
        [id]: {
          type,
          minimized: false,
          zIndex: maxZ + 1
        }
      };
    });
    setShowStart(false);
  }, []);

  const bringToFront = useCallback((windowId) => {
    setWindows(prev => {
      const maxZ = getMaxZ(prev);
      return {
        ...prev,
        [windowId]: { ...prev[windowId], zIndex: maxZ + 1 }
      };
    });
  }, []);

  const minimizeWindow = useCallback((windowId) => {
    setWindows(prev => ({
      ...prev,
      [windowId]: { ...prev[windowId], minimized: true }
    }));
  }, []);

  const restoreWindow = useCallback((windowId) => {
    setWindows(prev => {
      const maxZ = getMaxZ(prev);
      return {
        ...prev,
        [windowId]: { ...prev[windowId], minimized: false, zIndex: maxZ + 1 }
      };
    });
  }, []);

  const closeWindow = useCallback((windowId) => {
    setWindows(prev => {
      const newWindows = { ...prev };
      delete newWindows[windowId];
      return newWindows;
    });
  }, []);

  const icons = [
    { img: Pc, label: "My Computer", action: () => openWindow("computer") },
    { img: Folder, label: "My Folder", action: () => openWindow("folder") },
    { img: Explorer, label: "Internet Explorer", action: () => openWindow("explorer") },
    { img: NotepadIcon, label: "Notepad", action: () => openWindow("notepad") },
    { img: SnakeIcon, label: "Snake", action: () => openWindow("snake") },
    { img: null, label: "Clippy", action: () => navigate("/clippy"), isClippy: true },
  ];

  return (
    <>
      {/* ================= DESKTOP ================= */}
      <div
        className="relative h-screen bg-cover bg-center select-none"
        style={{ backgroundImage: `url(${landscape})` }}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
      >
        {icons.map((icon, i) => (
          <div
            key={i}
            // ref={(el) => (dragRefs.current[i] = el)}
             ref={(el) => setDragRef(i, el)}
            onMouseDown={(e) => handleMouseDown(i, e)}
            onDoubleClick={() => icon.action?.()}
            className="absolute cursor-pointer select-none"
            style={{
              left: ICON_X,
              top: ICON_TOP + i * ICON_GAP,
              width: ICON_WIDTH,
              WebkitTapHighlightColor: "transparent",
            }}
          >
            <div className="flex flex-col items-center text-white p-2 rounded">
              {icon.isClippy ? (
                <div className="w-12 h-12 flex items-center justify-center pointer-events-none" aria-hidden>
                  <svg viewBox="0 0 100 120" className="w-10 h-10" fill="#c0c0c0" stroke="#808080" strokeWidth="1.5">
                    <path d="M 65 15 C 40 15 18 40 18 68 C 18 98 42 118 65 118 C 88 118 108 95 108 68 C 108 45 90 25 68 25 C 50 25 35 38 35 55 C 35 72 48 85 65 85 C 78 85 88 76 88 62 L 88 58 L 62 58 L 62 62 C 62 74 54 82 65 82 C 76 82 85 72 85 55 C 85 35 68 12 65 12 C 45 12 22 35 22 68 C 22 105 48 128 65 128 C 95 128 120 100 120 68 C 120 35 92 5 65 5 L 65 15 Z" />
                    <ellipse cx="58" cy="58" rx="5" ry="6" fill="#222" />
                  </svg>
                </div>
              ) : (
                <img
                  src={icon.img}
                  className="w-12 h-12 pointer-events-none"
                  draggable={false}
                />
              )}
              <span className="text-xs mt-1 text-center leading-tight"
              style={{fontFamily:"Tahoma",
                       textShadow: "1px 1px 2px rgba(0,0,0,0.8)"
              }}>
                {icon.label}
              </span>
            </div>
          </div>
        ))}

        {/* Render all open windows */}
        {Object.entries(windows).map(([id, window]) => {
          if (window.minimized) return null;
          
          const commonProps = {
            zIndex: window.zIndex,
            onFocus: () => bringToFront(id),
            onMinimize: () => minimizeWindow(id),
            onClose: () => closeWindow(id)
          };

          if (window.type === "snake") {
            return (
              <XPWindow key={id}
                {...commonProps}
                title="Google Snake"
                icon={SnakeIcon}
                startX={100 + (Object.keys(windows).indexOf(id) * 30)}
                startY={50 + (Object.keys(windows).indexOf(id) * 30)}
                defaultWidth={980}
                defaultHeight={560}
              >
                <SnakeWindow onClose={() => closeWindow(id)} isEmbedded />
              </XPWindow>
            );
          }
          
          if (window.type === "notepad") {
            return (
              <XPWindow key={id}
                {...commonProps}
                title="Notepad"
                icon={NotepadIcon}
                startX={100 + (Object.keys(windows).indexOf(id) * 30)}
                startY={50 + (Object.keys(windows).indexOf(id) * 30)}
                defaultWidth={600}
                defaultHeight={400}
              >
                <NotepadApp />
              </XPWindow>
            );
          }

          if (window.type === "explorer") {
            return (
              <XPWindow key={id}
                {...commonProps}
                title="Internet Explorer"
                icon={Explorer}
                startX={100 + (Object.keys(windows).indexOf(id) * 30)}
                startY={50 + (Object.keys(windows).indexOf(id) * 30)}
                defaultWidth={900}
                defaultHeight={600}
              >
                <div className="w-full h-full p-0 bg-white">
                  {/* GoogleIframe handles framing errors and provides a fallback */}
                  <GoogleIframe url="https://www.google.com" />
                </div>
              </XPWindow>
            );
          }

          if (window.type === "computer") {
            return (
              <XPWindow key={id}
                {...commonProps}
                title="My Computer"
                icon={Pc}
                startX={100 + (Object.keys(windows).indexOf(id) * 30)}
                startY={50 + (Object.keys(windows).indexOf(id) * 30)}
                defaultWidth={700}
                defaultHeight={500}
              >
                <FileManager />
              </XPWindow>
            );
          }

          if (window.type === "folder") {
            return (
              <XPWindow key={id}
                {...commonProps}
                title="My Folder"
                icon={Folder}
                startX={100 + (Object.keys(windows).indexOf(id) * 30)}
                startY={50 + (Object.keys(windows).indexOf(id) * 30)}
                defaultWidth={700}
                defaultHeight={500}
              >
                <FileManager />
              </XPWindow>
            );
          }

          if (window.type === "paint") {
            return (
              <XPWindow key={id}
                {...commonProps}
                title="Paint"
                icon={Paint}
                startX={100 + (Object.keys(windows).indexOf(id) * 30)}
                startY={50 + (Object.keys(windows).indexOf(id) * 30)}
                defaultWidth={600}
                defaultHeight={400}
              >
                <div className="w-full h-full p-4 bg-white flex items-center justify-center text-gray-600">
                  <p>Paint coming soon...</p>
                </div>
              </XPWindow>
            );
          }
          return null;
        })}
      </div>

      {showStart && (
        <div className="fixed bottom-12 left-2 z-50">
          <Start
            onOpenSnake={() => {
              openWindow("snake");
              setShowStart(false);
            }}
            onOpenNotepad={() => {
              openWindow("notepad");
              setShowStart(false);
            }}
            onOpenExplorer={() => {
              openWindow("explorer");
              setShowStart(false);
            }}
            onOpenPaint={() => {
              openWindow("paint");
              setShowStart(false);
            }}
          />
        </div>
      )}

      {/* ================= TASKBAR (XP STYLE) ================= */}
      <div 
        className="fixed bottom-0 w-full h-10 flex items-center px-1 select-none"
style={{
  background: "linear-gradient(to bottom, #3a6ea5 0%, #2b5f9e 40%, #1f4f8b 100%)",
  borderTop: "2px solid #6fa8dc",
  boxShadow: "inset 0 1px 0 #9fc5f8",
}}
      >
        {/* Start Button */}
        <button
          type="button"
          onClick={() => setShowStart((prev) => !prev)}
          className="flex items-center gap-1 px-4 py-2 rounded-r-md rounded-l-sm font-bold text-sm w-27 "
           style={{backgroundColor:"#4CAF50"
                  
           }}
        >
          <img src={WindowsLogo} className="w-5 h-5 pointer-events-none" />
        <span
          className="text-white drop-shadow-sm"
          style={{ fontFamily: "Tahoma, sans-serif" }}
          >
          Start
         </span>
        </button>

        {/* Open Windows in Taskbar */}
        <div className="flex items-center ml-4 gap-1">
          {Object.entries(windows).map(([id, window]) => {
            const getWindowIcon = (type) => {
              switch(type) {
                case "snake": return SnakeIcon;
                case "notepad": return NotepadIcon;
                case "explorer": return Explorer;
                case "computer": return Pc;
                case "folder": return Folder;
                case "paint": return Paint;
                default: return null;
              }
            };

            const getWindowLabel = (type) => {
              switch(type) {
                case "snake": return "Google Snake";
                case "notepad": return "Notepad";
                case "explorer": return "Internet Explorer";
                case "computer": return "My Computer";
                case "folder": return "My Folder";
                case "paint": return "Paint";
                default: return "Window";
              }
            };

            const icon = getWindowIcon(window.type);
            const label = getWindowLabel(window.type);

            return (
              
              <button
                key={id}
                type="button"
                onClick={() => {
                  if (window.minimized) {
                    restoreWindow(id);
                  }
                }}
                className="flex items-center gap-1 px-4 h-9 rounded-r-full font-bold text-sm"
                style={{
  background: window.minimized
    ? "linear-gradient(to bottom, #ece9d8, #d6d3c4)"
    : "linear-gradient(to bottom, #3a6ea5, #1f4f8b)",
  border: "2px solid #ffffff",
  borderRightColor: "#404040",
  borderBottomColor: "#404040",
  color: window.minimized ? "#000" : "#fff",
  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.6)",
}}
              >
                {icon && <img src={icon} className="w-4 h-4" />}
                <span className="hidden sm:inline">{label}</span>
              </button>
            );
          })}
        </div>

        {/* System Tray (Date/Time placeholder) */}
        <div className="ml-auto flex items-center px-4 h-9 text-xs text-white"
           style={{
           background: "linear-gradient(to bottom, #2b5f9e, #1f4f8b)",
           borderLeft: "1px solid #0f2f5f",
           boxShadow: "inset 1px 0 0 #6fa8dc",
          }}/>
          <span>
            {new Date().toLocaleTimeString([], { hour: '2-digit', minute:'2-digit' })}
          </span>
             
        </div>
      
    </>
  );
}

export default App;