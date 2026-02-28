import { useState, useRef, useCallback } from "react";

const HOME_URL = "https://www.google.com";
const SEARCH_URL = "https://www.google.com/search?q=";

function normalizeUrl(input) {
  const trimmed = (input || "").trim();
  if (!trimmed) return HOME_URL;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return "https://" + trimmed;
}

/**
 * Internet Explorer-style browser: real navigation via iframe, address bar, back/forward, search.
 */
function InternetExplorer() {
  const [currentUrl, setCurrentUrl] = useState(HOME_URL);
  const [addressInput, setAddressInput] = useState(HOME_URL);
  const [history, setHistory] = useState([HOME_URL]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [iframeKey, setIframeKey] = useState(0);
  const [statusText, setStatusText] = useState("Done");
  const iframeRef = useRef(null);

  const showQoogleHome = currentUrl === HOME_URL || currentUrl === HOME_URL + "/";

  const canBack = historyIndex > 0;
  const canForward = historyIndex < history.length - 1;

  const navigateTo = useCallback((url, addToHistory = true) => {
    const normalized = normalizeUrl(url);
    setCurrentUrl(normalized);
    setAddressInput(normalized);
    setStatusText("Done");
    if (addToHistory) {
      setHistory((prev) => {
        const trimmed = prev.slice(0, historyIndex + 1);
        trimmed.push(normalized);
        return trimmed;
      });
      setHistoryIndex((prev) => prev + 1);
    }
  }, [historyIndex]);

  const goBack = () => {
    if (!canBack) return;
    const newIndex = historyIndex - 1;
    setHistoryIndex(newIndex);
    setCurrentUrl(history[newIndex]);
    setAddressInput(history[newIndex]);
    setStatusText("Done");
  };

  const goForward = () => {
    if (!canForward) return;
    const newIndex = historyIndex + 1;
    setHistoryIndex(newIndex);
    setCurrentUrl(history[newIndex]);
    setAddressInput(history[newIndex]);
    setStatusText("Done");
  };

  const refresh = () => {
    setIframeKey((k) => k + 1);
    setStatusText("Done");
  };

  const goHome = () => navigateTo(HOME_URL, true);

  const handleAddressSubmit = (e) => {
    e.preventDefault();
    navigateTo(addressInput, true);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const query = (e.target.query?.value || "").trim();
    if (!query) return;
    navigateTo(SEARCH_URL + encodeURIComponent(query), true);
  };

  return (
    <div className="w-full h-full flex flex-col bg-[#ece9d8]">
      {/* Menu Bar */}
      <div
        className="flex items-center gap-0 px-1 py-0.5 shrink-0 text-xs border-b border-[#aca899]"
        style={{
          background: "linear-gradient(to bottom, #fff 0%, #e8e8e8 100%)",
        }}
      >
        {["File", "Edit", "View", "Favorites", "Tools", "Help"].map((item) => (
          <span
            key={item}
            className="px-2 py-1 cursor-pointer hover:bg-[#316ac5] hover:text-white"
          >
            {item}
          </span>
        ))}
      </div>

      {/* Toolbar */}
      <div
        className="flex items-center gap-1 px-1.5 py-1 shrink-0 border-b border-[#aca899]"
        style={{
          background: "linear-gradient(to bottom, #fff 0%, #e8e8e8 100%)",
        }}
      >
        <button
          type="button"
          onClick={goBack}
          disabled={!canBack}
          className="px-1.5 py-0.5 text-xs border border-[#aca899] rounded-none hover:bg-[#e0e0e0] disabled:opacity-50 disabled:cursor-not-allowed"
          style={{
            background: "linear-gradient(to bottom, #fff 0%, #e0e0e0 100%)",
          }}
        >
          Back
        </button>
        <button
          type="button"
          onClick={goForward}
          disabled={!canForward}
          className="px-1.5 py-0.5 text-xs border border-[#aca899] rounded-none hover:bg-[#e0e0e0] disabled:opacity-50 disabled:cursor-not-allowed"
          style={{
            background: "linear-gradient(to bottom, #fff 0%, #e0e0e0 100%)",
          }}
        >
          Forward
        </button>
        <button
          type="button"
          onClick={refresh}
          className="px-1.5 py-0.5 text-xs border border-[#aca899] rounded-none hover:bg-[#e0e0e0]"
          style={{
            background: "linear-gradient(to bottom, #fff 0%, #e0e0e0 100%)",
          }}
        >
          Refresh
        </button>
        <button
          type="button"
          onClick={goHome}
          className="px-1.5 py-0.5 text-xs border border-[#aca899] rounded-none hover:bg-[#e0e0e0]"
          style={{
            background: "linear-gradient(to bottom, #fff 0%, #e0e0e0 100%)",
          }}
        >
          Home
        </button>
        <span className="px-1 text-[#808080]">|</span>
        <button
          type="button"
          className="px-1.5 py-0.5 text-xs border border-[#aca899] rounded-none hover:bg-[#e0e0e0]"
          style={{
            background: "linear-gradient(to bottom, #fff 0%, #e0e0e0 100%)",
          }}
        >
          Search
        </button>
        <button
          type="button"
          className="px-1.5 py-0.5 text-xs border border-[#aca899] rounded-none hover:bg-[#e0e0e0]"
          style={{
            background: "linear-gradient(to bottom, #fff 0%, #e0e0e0 100%)",
          }}
        >
          Favorites
        </button>
      </div>

      {/* Address Bar */}
      <form
        onSubmit={handleAddressSubmit}
        className="flex items-center gap-1.5 px-1.5 py-1 shrink-0 border-b border-[#aca899] bg-white text-xs"
      >
        <span className="text-black shrink-0">Address</span>
        <input
          type="text"
          name="address"
          className="flex-1 border border-[#7f9db9] px-1 py-0.5 text-xs min-w-0"
          value={addressInput}
          onChange={(e) => setAddressInput(e.target.value)}
          onBlur={() => setAddressInput(currentUrl)}
        />
        <button
          type="submit"
          className="px-2 py-0.5 text-xs border border-[#aca899] bg-[#e0e0e0] hover:bg-[#d0d0d0]"
        >
          Go
        </button>
      </form>

      {/* Content: Qoogle home or iframe for real URLs */}
      <div className="flex-1 min-h-0 flex flex-col bg-white relative">
        {showQoogleHome ? (
          <div className="flex-1 overflow-auto p-8 text-center font-sans">
            <form onSubmit={handleSearchSubmit} className="max-w-xl mx-auto">
              <div
                className="text-6xl font-bold mb-6 tracking-tight"
                style={{ letterSpacing: "-2px" }}
              >
                <span className="text-[#4285f4]">Q</span>
                <span className="text-[#ea4335]">o</span>
                <span className="text-[#fbbc05]">o</span>
                <span className="text-[#4285f4]">g</span>
                <span className="text-[#34a853]">l</span>
                <span className="text-[#ea4335]">e</span>
              </div>
              <div className="mb-4 text-sm">
                <span className="mx-3 text-[#1a0dab]">Web</span>
                <span className="mx-3 text-[#1a0dab]">Videos</span>
              </div>
              <input
                name="query"
                type="text"
                placeholder="Search"
                className="w-full px-4 py-2.5 text-base border border-gray-300 rounded-full mb-4"
              />
              <div className="mb-6">
                <button
                  type="submit"
                  className="px-4 py-2 mx-1 text-sm border border-gray-200 bg-[#f8f9fa] hover:bg-gray-200 rounded"
                >
                  Qoogle Search
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    const form = e.currentTarget.closest("form");
                    const q = (form?.query?.value || "").trim();
                    if (q) window.open(SEARCH_URL + encodeURIComponent(q) + "&btnI=1", "_blank");
                  }}
                  className="px-4 py-2 mx-1 text-sm border border-gray-200 bg-[#f8f9fa] hover:bg-gray-200 rounded"
                >
                  I'm Feeling Lucky
                </button>
              </div>
              <p className="text-xs text-gray-500">
                ©2022 Qoogle — Searching 8,757,878,787 web pages
              </p>
            </form>
          </div>
        ) : (
          <>
            <iframe
              key={iframeKey}
              ref={iframeRef}
              title="Browser content"
              src={currentUrl}
              className="w-full h-full border-0 block"
              onLoad={() => setStatusText("Done")}
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
            />
            <div className="absolute bottom-0 left-0 right-0 h-6 pointer-events-none bg-gradient-to-t from-black/10 to-transparent" />
          </>
        )}
      </div>

      {/* Status Bar */}
      <div
        className="shrink-0 px-1.5 py-0.5 text-xs border-t border-[#aca899] flex justify-between"
        style={{
          background: "linear-gradient(to bottom, #e8e8e0 0%, #d0d0c8 100%)",
        }}
      >
        <span>{statusText}</span>
        <span>Internet</span>
      </div>
    </div>
  );
}

export default InternetExplorer;
