import { useEffect, useRef, useState } from "react";

const GAME_URL = "https://googlesnake.org/snake/";

function GameWindow({ onClose, isEmbedded = false }) {
  const [status, setStatus] = useState("loading");
  const iframeRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (status === "loading") setStatus("error");
    }, 4000);

    return () => clearTimeout(timer);
  }, [status]);

  if (isEmbedded) {
    return (
      <div className="w-full h-full flex flex-col bg-[#c0c0c0]">
        {status === "error" && (
          <div className="px-4 py-5 text-center text-gray-700 flex flex-col items-center justify-center h-full">
            <p className="mb-2">Cannot embed this game here.</p>
            <a
              href={GAME_URL}
              target="_blank"
              rel="noreferrer"
              className="text-blue-600 underline"
            >
              Open in new tab
            </a>
          </div>
        )}

        {status !== "error" && (
          <iframe
            ref={iframeRef}
            title="Snake Game"
            src={GAME_URL}
            className="w-full h-full border-0"
            onLoad={() => setStatus("success")}
            allow="clipboard-read; clipboard-write; fullscreen"
          />
        )}
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[60] bg-black/20">
      <div className="absolute overflow-hidden rounded-md" style={{
        left: 120, top: 70, width: 980, height: 560,
        backgroundImage: "linear-gradient(to b, #c0c0c0, #c0c0c0)",
        border: "2px solid #c0c0c0",
        boxShadow: "inset 1px 1px 0 #ffffff, inset -1px -1px 0 #808080",
      }}>
        <div className="flex cursor-move items-center justify-between px-3 py-2 text-white" style={{
          backgroundImage: "linear-gradient(to right, #000080, #1084d7)",
          height: "20px",
        }}>
          <span className="font-semibold text-xs">Google Snake</span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded text-sm font-bold"
              style={{
                backgroundImage: "linear-gradient(to bottom, #dfdfdf, #808080)",
                border: "2px solid #dfdfdf",
                borderRightColor: "#404040",
                borderBottomColor: "#404040",
                color: "#000",
                padding: "2px 6px",
              }}
              aria-label="Close"
            >
              ×
            </button>
          </div>
        </div>

        {status === "error" && (
          <div className="px-4 py-5 text-center text-gray-700 flex flex-col items-center justify-center h-full">
            <p className="mb-2">Cannot embed this game here.</p>
            <a
              href={GAME_URL}
              target="_blank"
              rel="noreferrer"
              className="text-blue-600 underline"
            >
              Open in new tab
            </a>
          </div>
        )}

        <iframe
          ref={iframeRef}
          title="Snake Game"
          src={GAME_URL}
          className={`w-full ${status !== "success" ? "hidden" : ""}`}
          style={{ height: "calc(100% - 20px)" }}
          onLoad={() => setStatus("success")}
          allow="clipboard-read; clipboard-write; fullscreen"
        />
      </div>
    </div>
  );
}

export default GameWindow;
