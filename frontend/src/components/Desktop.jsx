import { useEffect, useState, useCallback, useRef } from "react";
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
import Terminal from "./Terminal.jsx";
import TaskManager from "./TaskManager.jsx";

const ICON_X = 24;
const ICON_TOP = 20;
const ICON_GAP = 96;
const ICON_WIDTH = 88;
const ICON_STORAGE_KEY = "winxp.desktop.iconPositions";
const WALLPAPER_STORAGE_KEY = "winxp.desktop.wallpaper";

const loadIconPositions = () => {
  try {
    return JSON.parse(localStorage.getItem(ICON_STORAGE_KEY)) || {};
  } catch {
    return {};
  }
};

function App() {
   
  const navigate = useNavigate();
  const [dragging, setDragging] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [showStart, setShowStart] = useState(false);
  const [contextMenu, setContextMenu] = useState(null);
  const [iconPositions, setIconPositions] = useState(loadIconPositions);
  const [wallpaper, setWallpaper] = useState(() => localStorage.getItem(WALLPAPER_STORAGE_KEY) || "landscape");
  const [clock, setClock] = useState(() => new Date());
  const wallpaperInputRef = useRef(null);

  // Window management state
  const [windows, setWindows] = useState({});

  const handleMouseDown = (index, e) => {
    const el = e.currentTarget;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setDragOffset({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    setDragging(index);
  };

  const handleMouseMove = (e) => {
    if (dragging === null) return;
    const maxX = window.innerWidth - ICON_WIDTH;
    const maxY = window.innerHeight - 96;
    setIconPositions((prev) => ({
      ...prev,
      [dragging]: {
        left: Math.max(0, Math.min(maxX, e.clientX - dragOffset.x)),
        top: Math.max(0, Math.min(maxY, e.clientY - dragOffset.y)),
      },
    }));
  };

  const handleMouseUp = () => {
    if (dragging !== null) {
      localStorage.setItem(ICON_STORAGE_KEY, JSON.stringify(iconPositions));
    }
    setDragging(null);
  };

  useEffect(() => {
    const timer = window.setInterval(() => setClock(new Date()), 1000);
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setShowStart(false);
        setContextMenu(null);
      }
    };
    window.addEventListener("keydown", handleEscape);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // Window management functions
  const getMaxZ = (winMap) => {
    return Object.values(winMap).reduce((m, w) => Math.max(m, w.zIndex || 0), 0);
  };

  const openWindow = useCallback((type) => {
    const id = `${type}-${crypto.randomUUID()}`;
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

  useEffect(() => {
    const handleDesktopShortcuts = (event) => {
      if (event.altKey && event.key === "F4") {
        const topWindow = Object.entries(windows).sort(([, a], [, b]) => b.zIndex - a.zIndex)[0];
        if (topWindow) closeWindow(topWindow[0]);
        event.preventDefault();
      }
      if (event.ctrlKey && event.key.toLowerCase() === "e") {
        openWindow("explorer");
        event.preventDefault();
      }
      if (event.ctrlKey && event.key.toLowerCase() === "n") {
        openWindow("notepad");
        event.preventDefault();
      }
      if (event.ctrlKey && event.key.toLowerCase() === "t") {
        openWindow("terminal");
        event.preventDefault();
      }
      if (event.ctrlKey && event.shiftKey && event.key === "Escape") {
        openWindow("taskmanager");
        event.preventDefault();
      }
      if (event.key === "Meta") {
        setShowStart((prev) => !prev);
        event.preventDefault();
      }
    };
    window.addEventListener("keydown", handleDesktopShortcuts);
    return () => window.removeEventListener("keydown", handleDesktopShortcuts);
  }, [closeWindow, openWindow, windows]);

  const icons = [
    { img: Pc, label: "My Computer", action: () => openWindow("computer") },
    { img: Folder, label: "My Folder", action: () => openWindow("folder") },
    { img: Explorer, label: "Internet Explorer", action: () => openWindow("explorer") },
    { img: NotepadIcon, label: "Notepad", action: () => openWindow("notepad") },
    { img: SnakeIcon, label: "Snake", action: () => openWindow("snake") },
    { img: NotepadIcon, label: "Command Prompt", action: () => openWindow("terminal") },
    { img: Pc, label: "Task Manager", action: () => openWindow("taskmanager") },
    { img: null, label: "Clippy", action: () => navigate("/clippy"), isClippy: true },
  ];

  return (
    <>
      {/* ================= DESKTOP ================= */}
      <div
        className="relative h-screen bg-cover bg-center select-none"
        style={wallpaper === "landscape" ? { backgroundImage: `url(${landscape})` } : { background: wallpaper }}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onContextMenu={(event) => {
          event.preventDefault();
          setContextMenu({ x: event.clientX, y: event.clientY });
          setShowStart(false);
        }}
        onClick={() => setContextMenu(null)}
      >
        <input
          ref={wallpaperInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => {
              const value = String(reader.result);
              setWallpaper(value);
              try {
                localStorage.setItem(WALLPAPER_STORAGE_KEY, value);
              } catch {
                localStorage.removeItem(WALLPAPER_STORAGE_KEY);
              }
              setContextMenu(null);
            };
            reader.readAsDataURL(file);
          }}
        />
        {icons.map((icon, i) => (
          <div
            key={i}
            data-desktop-icon={i}
            onMouseDown={(e) => handleMouseDown(i, e)}
            onDoubleClick={() => icon.action?.()}
            className="absolute cursor-pointer select-none"
            style={{
              left: iconPositions[i]?.left ?? ICON_X,
              top: iconPositions[i]?.top ?? ICON_TOP + i * ICON_GAP,
              width: ICON_WIDTH,
              WebkitTapHighlightColor: "transparent",
            }}
            onContextMenu={(event) => event.stopPropagation()}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                icon.action?.();
              }
            }}
            role="button"
            tabIndex={0}
            aria-label={`${icon.label} desktop icon`}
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

        {contextMenu && (
          <div
            role="menu"
            className="fixed z-[100] w-44 border border-[#808080] bg-[#ece9d8] py-1 text-xs shadow-lg"
            style={{ left: Math.min(contextMenu.x, window.innerWidth - 176), top: Math.min(contextMenu.y, window.innerHeight - 180) }}
            onClick={(event) => event.stopPropagation()}
          >
            <button type="button" role="menuitem" className="block w-full px-3 py-1 text-left hover:bg-[#316ac5] hover:text-white" onClick={() => openWindow("explorer")}>
              Open Explorer
            </button>
            <button type="button" role="menuitem" className="block w-full px-3 py-1 text-left hover:bg-[#316ac5] hover:text-white" onClick={() => openWindow("notepad")}>
              New Notepad
            </button>
            <button type="button" role="menuitem" className="block w-full px-3 py-1 text-left hover:bg-[#316ac5] hover:text-white" onClick={() => openWindow("terminal")}>
              Open Command Prompt
            </button>
            <button type="button" role="menuitem" className="block w-full px-3 py-1 text-left hover:bg-[#316ac5] hover:text-white" onClick={() => openWindow("taskmanager")}>
              Open Task Manager
            </button>
            <hr className="my-1 border-t border-[#808080]" />
            <button type="button" role="menuitem" className="block w-full px-3 py-1 text-left hover:bg-[#316ac5] hover:text-white" onClick={() => {
              setIconPositions({});
              localStorage.removeItem(ICON_STORAGE_KEY);
              setContextMenu(null);
            }}>
              Arrange Icons
            </button>
            <button type="button" role="menuitem" className="block w-full px-3 py-1 text-left hover:bg-[#316ac5] hover:text-white" onClick={() => {
              setWallpaper("landscape");
              localStorage.removeItem(WALLPAPER_STORAGE_KEY);
              setContextMenu(null);
            }}>
              Restore XP Wallpaper
            </button>
            <button type="button" role="menuitem" className="block w-full px-3 py-1 text-left hover:bg-[#316ac5] hover:text-white" onClick={() => {
              setWallpaper("linear-gradient(135deg, #1f4f8b 0%, #5aa5df 55%, #cbe8ff 100%)");
              localStorage.setItem(WALLPAPER_STORAGE_KEY, "linear-gradient(135deg, #1f4f8b 0%, #5aa5df 55%, #cbe8ff 100%)");
              setContextMenu(null);
            }}>
              Blue Theme
            </button>
            <button type="button" role="menuitem" className="block w-full px-3 py-1 text-left hover:bg-[#316ac5] hover:text-white" onClick={() => {
              setContextMenu(null);
              wallpaperInputRef.current?.click();
            }}>
              Load Custom Wallpaper...
            </button>
          </div>
        )}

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
          if (window.type === "terminal") {
            return (
              <XPWindow key={id}
                {...commonProps}
                title="Command Prompt"
                icon={NotepadIcon}
                startX={120 + (Object.keys(windows).indexOf(id) * 30)}
                startY={60 + (Object.keys(windows).indexOf(id) * 30)}
                defaultWidth={720}
                defaultHeight={420}
              >
                <Terminal />
              </XPWindow>
            );
          }
          if (window.type === "taskmanager") {
            return (
              <XPWindow key={id}
                {...commonProps}
                title="Windows Task Manager"
                icon={Pc}
                startX={140 + (Object.keys(windows).indexOf(id) * 30)}
                startY={70 + (Object.keys(windows).indexOf(id) * 30)}
                defaultWidth={700}
                defaultHeight={460}
              >
                <TaskManager
                  windows={windows}
                  onCloseWindow={closeWindow}
                  onBringToFront={bringToFront}
                  onRestoreWindow={restoreWindow}
                />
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
            onOpenComputer={() => {
              openWindow("computer");
              setShowStart(false);
            }}
            onOpenFolder={() => {
              openWindow("folder");
              setShowStart(false);
            }}
            onOpenTerminal={() => {
              openWindow("terminal");
              setShowStart(false);
            }}
            onOpenTaskManager={() => {
              openWindow("taskmanager");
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
                case "terminal": return NotepadIcon;
                case "taskmanager": return Pc;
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
                case "terminal": return "Command Prompt";
                case "taskmanager": return "Windows Task Manager";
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
                  } else {
                    bringToFront(id);
                  }
                }}
                aria-label={window.minimized ? `Restore ${label}` : `Focus ${label}`}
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
        <div className="ml-auto flex items-center px-3 h-9 text-xs text-white"
           style={{
           background: "linear-gradient(to bottom, #2b5f9e, #1f4f8b)",
           borderLeft: "1px solid #0f2f5f",
           boxShadow: "inset 1px 0 0 #6fa8dc",
          }}>
          <time dateTime={clock.toISOString()}>
            {clock.toLocaleTimeString([], { hour: '2-digit', minute:'2-digit' })}
          </time>
        </div>
      </div>
    </>
  );
}

export default App;