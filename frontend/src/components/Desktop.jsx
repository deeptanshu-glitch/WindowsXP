import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import landscape from "../assets/Landscape.png";
import WindowsLogo from "../assets/WindowsLogo.jpeg";
import Paint from "../assets/Paint.png";
import SnakeIcon from "../assets/Snake.png";
import Pc from "../assets/Pc.jpeg";
import Folder from "../assets/Folder.jpeg";
import Explorer from "../assets/explorer.png";
import Notepad from "../assets/Notepad.png";
import Start from "./Start.jsx";
import SnakeWindow from "./snake/Snake.jsx";

const ICON_X = 24;
const ICON_TOP = 20;
const ICON_GAP = 96;
const ICON_WIDTH = 88; // 🔥 FIXED WIDTH (IMPORTANT)

function App() {
  const navigate = useNavigate();
  const dragRefs = useRef([]);
  const [dragging, setDragging] = useState(null);
  const [showStart, setShowStart] = useState(false);
  const [showSnake, setShowSnake] = useState(false);
  const offset = useRef({ x: 0, y: 0 });

  const [currentTime, setCurrentTime] = useState(() => new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const handleMouseDown = (index, e) => {
    const rect = dragRefs.current[index].getBoundingClientRect();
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

  const icons = [
    { img: Pc, label: "My Computer" },
    { img: Folder, label: "My Folder" },
    { img: Explorer, label: "Internet Explorer" },
    { img: Notepad, label: "Notepad" },
    {
      img: SnakeIcon,
      label: "Snake",
      onClick: () => {
        setShowSnake(true);
        setShowStart(false);
      },
    },
  ];

  const formattedTime = currentTime.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  const formattedDate = currentTime.toLocaleDateString([], {
    weekday: "short",
    month: "short",
    day: "2-digit",
  });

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
            ref={(el) => (dragRefs.current[i] = el)}
            onMouseDown={(e) => handleMouseDown(i, e)}
            onClick={() => icon.onClick?.()}
            className="absolute cursor-pointer select-none"
            style={{
              left: ICON_X,
              top: ICON_TOP + i * ICON_GAP,
              width: ICON_WIDTH,
              WebkitTapHighlightColor: "transparent",
            }}
          >
            <div className="flex flex-col items-center text-white p-2 rounded">
              <img
                src={icon.img}
                className="w-12 h-12 pointer-events-none"
                draggable={false}
              />
              <span className="text-xs mt-1 text-center leading-tight">
                {icon.label}
              </span>
            </div>
          </div>
        ))}
      </div>

      {showSnake && <SnakeWindow onClose={() => setShowSnake(false)} />}

      {showStart && (
        <div className="fixed bottom-12 left-2 z-50">
          <Start
            onOpenSnake={() => {
              setShowSnake(true);
              setShowStart(false);
            }}
          />
        </div>
      )}

      {/* ================= TASKBAR ================= */}
      <div className="fixed bottom-0 w-full h-12 bg-gradient-to-r from-blue-700 via-blue-600 to-blue-700 flex items-center px-2 shadow-inner">
        {/* Left side: Start + open apps */}
        <div className="flex items-center">
          <button
            type="button"
            onClick={() => setShowStart((prev) => !prev)}
            className="flex items-center bg-green-600 hover:bg-green-700 text-white font-semibold px-3 py-1 rounded-r-xl rounded-l-md cursor-pointer shadow-md ml-2"
          >
            <img
              src={WindowsLogo}
              className="w-6 h-6 mr-2 pointer-events-none"
            />
            <span>Start</span>
          </button>

          <div className="flex items-center ml-4 space-x-2">
            {showSnake && (
              <button
                type="button"
                className="flex items-center bg-blue-500 text-white px-3 py-1 rounded-md"
              >
                <img
                  src={SnakeIcon}
                  className="w-5 h-5 mr-2 pointer-events-none"
                />
                <span>Snake</span>
              </button>
            )}

            <div className="flex items-center bg-blue-500 text-white px-3 py-1 rounded-md">
              <img
                src={Paint}
                className="w-5 h-5 mr-2 pointer-events-none"
              />
              <span>Paint</span>
            </div>
          </div>
        </div>

        {/* Right side: Retro clock */}
        <div className="ml-auto mr-3">
          <div className="flex flex-col items-end bg-black/40 border border-white/40 px-3 py-1 rounded-md font-mono text-xs tracking-widest text-green-300 shadow-[0_0_4px_rgba(0,0,0,0.6)]">
            <span>{formattedTime}</span>
            <span className="opacity-80">{formattedDate}</span>
          </div>
        </div>
      </div>
    </>
  );
}

export default App;