import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { logout } from "../api/auth.js";

import landscape from "../assets/Landscape.png";
import WindowsLogo from "../assets/WindowsLogo.jpeg";
import Paint from "../assets/Paint.png"
import Snake from "../assets/Snake.png"
import Pc from "../assets/Pc.jpeg";
import Folder from "../assets/Folder.jpeg";
import Explorer from "../assets/explorer.png";
import Notepad from "../assets/Notepad.png";
import Start from "./Start.jsx";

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
  const snakeUrl = "https://stackblitz.com/edit/vitejs-vite-1r5gbl1g?embed=1&file=package.json";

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
    { img: Snake, label: "Snake", onClick: () => setShowSnake(true) },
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
            ref={(el) => (dragRefs.current[i] = el)}
            onMouseDown={(e) => handleMouseDown(i, e)}
            onClick={() => icon.onClick?.()}
            className="absolute cursor-pointer select-none"
            style={{
              left: ICON_X,
              top: ICON_TOP + i * ICON_GAP,
              width: ICON_WIDTH,              // ✅ SAME WIDTH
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

      {showSnake && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/35 p-4">
          <div className="w-full max-w-6xl overflow-hidden rounded-md border border-blue-900 bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-gradient-to-r from-blue-900 via-blue-700 to-blue-500 px-3 py-2 text-white">
              <span className="font-semibold">Snake Game</span>
              <button
                type="button"
                onClick={() => setShowSnake(false)}
                className="rounded bg-red-600 px-2 py-0.5 text-sm font-bold hover:bg-red-700"
              >
                X
              </button>
            </div>
            <iframe
              title="Snake Game"
              src={snakeUrl}
              className="h-[75vh] w-full"
              allow="clipboard-read; clipboard-write; fullscreen"
            />
          </div>
        </div>
      )}

      {showStart && (
        <div className="fixed bottom-12 left-2 z-50">
          <Start />
        </div>
      )}

      {/* ================= TASKBAR ================= */}
      <div className="fixed bottom-0 w-full h-12 bg-gradient-to-r from-blue-700 via-blue-600 to-blue-700 flex items-center px-2 shadow-inner">
        <button
          onClick={async () => {
            try {
              await logout();
              navigate("/");
            } catch (error) {
              console.error("Logout failed:", error);
              navigate("/");
            }
          }}
          className="flex items-center bg-red-600 hover:bg-red-700 text-white font-semibold px-3 py-1 rounded-r-xl rounded-l-md cursor-pointer shadow-md"
        >
          <img src={WindowsLogo} className="w-6 h-6 mr-2 pointer-events-none" />
          <span>Logout</span>
        </button>
        <button
          type="button"
          onClick={() => setShowStart((prev) => !prev)}
          className="flex items-center bg-green-600 hover:bg-green-700 text-white font-semibold px-3 py-1 rounded-r-xl rounded-l-md cursor-pointer shadow-md ml-2"
        >
          <img src={WindowsLogo} className="w-6 h-6 mr-2 pointer-events-none" />
          <span>Start</span>
        </button>

        <div className="flex items-center ml-4 space-x-2">
          <div className="flex items-center bg-blue-500 text-white px-3 py-1 rounded-md">
            <img src={Paint} className="w-5 h-5 mr-2 pointer-events-none" />
            <span>Paint</span>
          </div>

          <div className="flex items-center bg-blue-500 text-white px-3 py-1 rounded-md">
            <img src={WindowsLogo} className="w-5 h-5 mr-2 pointer-events-none" />
            <span>Hash Player</span>
          </div>
        </div>
      </div>
    </>
  );
}

export default App;