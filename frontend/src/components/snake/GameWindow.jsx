import { useEffect, useRef, useState } from "react";

const GAME_URL = "https://googlesnake.org/snake/";

function GameWindow({ onClose }) {
  const [status, setStatus] = useState("loading");
  const [isMinimized, setIsMinimized] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState({ x: 120, y: 70 });
  const [size, setSize] = useState({ width: 980, height: 560 });
  const dragOffsetRef = useRef({ x: 0, y: 0 });
  const restoreRef = useRef({ position: { x: 120, y: 70 }, size: { width: 980, height: 560 } });

  useEffect(() => {
    const timer = setTimeout(() => {
      if (status === "loading") setStatus("error");
    }, 4000);

    return () => clearTimeout(timer);
  }, [status]);

  useEffect(() => {
    if (!isDragging) return undefined;

    const handleMove = (event) => {
      if (isMaximized) return;
      setPosition({
        x: Math.max(0, event.clientX - dragOffsetRef.current.x),
        y: Math.max(0, event.clientY - dragOffsetRef.current.y),
      });
    };

    const handleUp = () => setIsDragging(false);

    window.addEventListener("mousemove", handleMove);
    window.addEventListener("mouseup", handleUp);

    return () => {
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("mouseup", handleUp);
    };
  }, [isDragging, isMaximized]);

  const startDrag = (event) => {
    if (isMaximized) return;
    dragOffsetRef.current = {
      x: event.clientX - position.x,
      y: event.clientY - position.y,
    };
    setIsDragging(true);
  };

  const toggleMaximize = () => {
    if (isMaximized) {
      setPosition(restoreRef.current.position);
      setSize(restoreRef.current.size);
      setIsMaximized(false);
      return;
    }

    restoreRef.current = { position, size };
    setPosition({ x: 8, y: 8 });
    setSize({ width: window.innerWidth - 16, height: window.innerHeight - 64 });
    setIsMaximized(true);
  };

  const minimizeWindow = () => {
    if (!isMaximized) {
      restoreRef.current = { position, size };
    }
    setIsMinimized(true);
  };

  const restoreWindow = () => {
    setIsMinimized(false);
  };

  if (isMinimized) {
    return (
      <button
        type="button"
        onClick={restoreWindow}
        className="fixed bottom-14 left-56 z-[60] flex items-center gap-2 rounded border border-blue-800 bg-blue-700 px-3 py-1 text-sm text-white shadow-lg"
      >
        <span className="font-semibold">Snake</span>
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-[60] bg-black/20">
      <div
        className="absolute overflow-hidden rounded-md border border-blue-900 bg-black shadow-2xl"
        style={{ left: position.x, top: position.y, width: size.width, height: size.height }}
      >
        <div
          onMouseDown={startDrag}
          className="flex cursor-move items-center justify-between bg-gradient-to-r from-blue-900 via-blue-700 to-blue-500 px-3 py-2 text-white"
        >
          <span className="font-semibold">Google Snake</span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={minimizeWindow}
              className="rounded bg-blue-600 px-2 py-0.5 text-sm font-bold hover:bg-blue-500"
              aria-label="Minimize"
            >
              _
            </button>
            <button
              type="button"
              onClick={toggleMaximize}
              className="rounded bg-blue-600 px-2 py-0.5 text-sm font-bold hover:bg-blue-500"
              aria-label={isMaximized ? "Restore" : "Maximize"}
            >
              {isMaximized ? "[]" : "[ ]"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded bg-red-600 px-2 py-0.5 text-sm font-bold hover:bg-red-700"
              aria-label="Close"
            >
              X
            </button>
          </div>
        </div>

        {status === "error" && (
          <div className="px-4 py-5 text-center text-white">
            <p>Cannot embed this game here.</p>
            <a
              href={GAME_URL}
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-block underline"
            >
              Open in new tab
            </a>
          </div>
        )}

        <iframe
          title="Snake Game"
          src={GAME_URL}
          className={`w-full ${status !== "success" ? "hidden" : ""}`}
          style={{ height: "calc(100% - 40px)" }}
          onLoad={() => setStatus("success")}
          allow="clipboard-read; clipboard-write; fullscreen"
        />
      </div>
    </div>
  );
}

export default GameWindow;
