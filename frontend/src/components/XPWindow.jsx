import { useRef, useState } from "react";

/**
 * Authentic Windows XP styled window component
 * Handles dragging, minimize, maximize, and close actions
 */
function XPWindow({ 
  title, 
  icon, 
  onClose, 
  onMinimize, 
  onFocus,
  children,
  defaultWidth = 800,
  defaultHeight = 600,
  startX = 100,
  startY = 100,
  zIndex
}) {
  const [position, setPosition] = useState({ x: startX, y: startY });
  const [size, setSize] = useState({ width: defaultWidth, height: defaultHeight });
  const [isDragging, setIsDragging] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const [isResizing, setIsResizing] = useState(null);
  const dragOffsetRef = useRef({ x: 0, y: 0 });
  const restoreRef = useRef({ position: { x: startX, y: startY }, size: { width: defaultWidth, height: defaultHeight } });

  // Handle title bar drag
  const handleTitleMouseDown = (e) => {
    if (onFocus) onFocus();
    if (isMaximized) return;
    dragOffsetRef.current = {
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    };
    setIsDragging(true);
  };

  const handleMouseMove = (e) => {
    if (isDragging && !isMaximized) {
      setPosition({
        x: Math.max(0, e.clientX - dragOffsetRef.current.x),
        y: Math.max(0, e.clientY - dragOffsetRef.current.y),
      });
    }

    if (isResizing && !isMaximized) {
      const deltaX = e.clientX - (position.x + size.width);
      const deltaY = e.clientY - (position.y + size.height);

      setSize({
        width: Math.max(300, size.width + deltaX),
        height: Math.max(200, size.height + deltaY),
      });
    }
  };

  const handleMouseUp = (event) => {
    if (isDragging && !isMaximized) {
      restoreRef.current = { position, size };
      if (event.clientY <= 8) {
        setPosition({ x: 0, y: 0 });
        setSize({ width: window.innerWidth, height: window.innerHeight - 48 });
        setIsMaximized(true);
      } else if (event.clientX <= 8) {
        setPosition({ x: 0, y: 0 });
        setSize({ width: window.innerWidth / 2, height: window.innerHeight - 40 });
      } else if (event.clientX >= window.innerWidth - 8) {
        setPosition({ x: window.innerWidth / 2, y: 0 });
        setSize({ width: window.innerWidth / 2, height: window.innerHeight - 40 });
      }
    }
    setIsDragging(false);
    setIsResizing(null);
  };

  const applySnap = (direction) => {
    if (isMaximized) return;
    restoreRef.current = { position, size };
    if (direction === "left" || direction === "right") {
      setPosition({ x: direction === "left" ? 0 : window.innerWidth / 2, y: 0 });
      setSize({ width: window.innerWidth / 2, height: window.innerHeight - 40 });
    }
    if (direction === "maximize") {
      setPosition({ x: 0, y: 0 });
      setSize({ width: window.innerWidth, height: window.innerHeight - 48 });
      setIsMaximized(true);
    }
  };

  const handleWindowKeyDown = (event) => {
    if (!(event.altKey && ["ArrowLeft", "ArrowRight", "ArrowUp"].includes(event.key))) return;
    event.preventDefault();
    if (event.key === "ArrowLeft") applySnap("left");
    if (event.key === "ArrowRight") applySnap("right");
    if (event.key === "ArrowUp") handleMaximize();
  };

  const handleMinimize = () => {
    onMinimize?.();
  };

  const handleMaximize = () => {
    if (isMaximized) {
      setPosition(restoreRef.current.position);
      setSize(restoreRef.current.size);
      setIsMaximized(false);
    } else {
      restoreRef.current = { position, size };
      setPosition({ x: 0, y: 0 });
      setSize({ width: window.innerWidth, height: window.innerHeight - 48 });
      setIsMaximized(true);
    }
  };

  const handleClose = () => {
    onClose?.();
  };

  const handleResizeStart = (e) => {
    e.preventDefault();
    setIsResizing(true);
  };

  return (
    <div
      className="fixed select-none"
      tabIndex={-1}
      onKeyDown={handleWindowKeyDown}
      style={{
        left: position.x,
        top: position.y,
        width: size.width,
        height: size.height,
        cursor: isDragging ? "grabbing" : "default",
        userSelect: "none",
        zIndex: zIndex ?? 40,
      }}
      onMouseDown={() => onFocus && onFocus()}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {/* Window Background with XP style */}
      <div className="w-full h-full flex flex-col bg-gradient-to-b from-[#c0c0c0] to-[#c0c0c0] border-2 border-solid"
        style={{
          borderColor: "#dfdfdf #404040 #404040 #dfdfdf",
          boxShadow: "inset 1px 1px 0 #ffffff, inset -1px -1px 0 #808080, 1px 1px 0 #000000",
        }}
      >
        {/* Title Bar */}
        <div
          onMouseDown={handleTitleMouseDown}
          className="flex items-center justify-between px-2 py-1 cursor-move select-none"
          style={{
            backgroundImage: "linear-gradient(to right, #000080, #1084d7)",
            height: "20px",
          }}
        >
          <div className="flex items-center gap-2">
            {icon && <img src={icon} className="w-4 h-4" alt="icon" />}
            <span className="text-white text-xs font-bold">{title}</span>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleMinimize}
              className="flex items-center justify-center w-6 h-5 text-xs font-bold"
              style={{
                backgroundImage: "linear-gradient(to bottom, #dfdfdf, #808080)",
                border: "2px solid #dfdfdf",
                borderRightColor: "#404040",
                borderBottomColor: "#404040",
                color: "#000",
              }}
              onMouseDown={(e) => e.stopPropagation()}
              title="Minimize"
            >
              _
            </button>

            <button
              type="button"
              onClick={handleMaximize}
              className="flex items-center justify-center w-6 h-5 text-xs font-bold"
              style={{
                backgroundImage: "linear-gradient(to bottom, #dfdfdf, #808080)",
                border: "2px solid #dfdfdf",
                borderRightColor: "#404040",
                borderBottomColor: "#404040",
                color: "#000",
              }}
              onMouseDown={(e) => e.stopPropagation()}
              title={isMaximized ? "Restore" : "Maximize"}
            >
              {isMaximized ? "⊡" : "□"}
            </button>

            <button
              type="button"
              onClick={handleClose}
              className="flex items-center justify-center w-6 h-5 text-xs font-bold text-white"
              style={{
                backgroundImage: "linear-gradient(to bottom, #dfdfdf, #808080)",
                border: "2px solid #dfdfdf",
                borderRightColor: "#404040",
                borderBottomColor: "#404040",
                color: "#000",
              }}
              onMouseDown={(e) => e.stopPropagation()}
              title="Close"
            >
              ×
            </button>
          </div>
        </div>

        {/* Menu Bar (optional) */}
        <div className="px-1 py-0 bg-[#c0c0c0] border-b border-[#dfdfdf]" style={{ borderBottomColor: "#dfdfdf" }}>
          {/* Menu items can go here */}
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-hidden bg-[#c0c0c0] border border-[#c0c0c0]" style={{
          borderColor: "#dfdfdf #808080 #808080 #dfdfdf",
          padding: "2px",
        }}>
          {children}
        </div>

        {/* Resize Handle */}
        {!isMaximized && (
          <div
            onMouseDown={handleResizeStart}
            className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize"
            style={{
              backgroundImage: `linear-gradient(135deg, 
                transparent 0%, 
                transparent calc(100% - 3px), 
                #dfdfdf calc(100% - 3px), 
                #dfdfdf calc(100% - 1px),
                #808080 calc(100% - 1px),
                #808080 100%)`,
            }}
          />
        )}
      </div>
    </div>
  );
}

export default XPWindow;
