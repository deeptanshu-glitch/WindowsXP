import { Fragment, useEffect, useMemo, useState } from "react";
import API_BASE_URL from "../utils/apiConfig";

const formatBytes = (bytes) => {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 MB";
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
};

export default function TaskManager({ windows, onCloseWindow, onBringToFront, onRestoreWindow }) {
  const [tab, setTab] = useState("applications");
  const [storageUsage, setStorageUsage] = useState(null);
  const [browserStorage, setBrowserStorage] = useState(null);
  const [navigation, setNavigation] = useState(null);
  const [memory, setMemory] = useState(null);
  const [selectedWindow, setSelectedWindow] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  useEffect(() => {
    let active = true;
    const refresh = async () => {
      const next = {};

      try {
        const response = await fetch(`${API_BASE_URL}/api/files/usage`, { credentials: "include" });
        if (response.ok) next.storageUsage = await response.json();
      } catch {
        next.storageUsage = null;
      }

      if (navigator.storage?.estimate) {
        try {
          next.browserStorage = await navigator.storage.estimate();
        } catch {
          next.browserStorage = null;
        }
      }

      const entry = performance.getEntriesByType("navigation")[0];
      if (entry) {
        next.navigation = {
          domContentLoaded: entry.domContentLoadedEventEnd,
          load: entry.loadEventEnd,
          responseTime: entry.responseEnd - entry.requestStart,
          transferSize: entry.transferSize
        };
      }

      if (performance.memory) {
        next.memory = {
          usedJSHeapSize: performance.memory.usedJSHeapSize,
          totalJSHeapSize: performance.memory.totalJSHeapSize,
          jsHeapSizeLimit: performance.memory.jsHeapSizeLimit
        };
      }

      if (active) {
        setStorageUsage(next.storageUsage || null);
        setBrowserStorage(next.browserStorage || null);
        setNavigation(next.navigation || null);
        setMemory(next.memory || null);
        setLastUpdated(new Date());
      }
    };

    refresh();
    const timer = window.setInterval(refresh, 3000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  const openWindows = useMemo(
    () => Object.entries(windows || {}).map(([id, window]) => ({ id, ...window })),
    [windows]
  );

  const endSelectedTask = () => {
    if (!selectedWindow) return;
    onCloseWindow(selectedWindow);
    setSelectedWindow(null);
  };

  const selected = openWindows.find((window) => window.id === selectedWindow);
  const heapPercent = memory?.jsHeapSizeLimit
    ? Math.min(100, (memory.usedJSHeapSize / memory.jsHeapSizeLimit) * 100)
    : null;

  return (
    <div className="flex h-full flex-col bg-[#ece9d8] text-[11px] text-black">
      <div className="flex border-b border-[#808080] bg-[#ece9d8] px-1 pt-1">
        {[
          ["applications", "Applications"],
          ["processes", "Processes"],
          ["performance", "Performance"]
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={`mr-1 px-3 py-1 ${tab === id ? "border border-b-0 border-[#808080] bg-[#ece9d8]" : "border border-transparent"}`}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "applications" && (
        <div className="flex-1 p-2">
          <div className="grid grid-cols-[1fr_100px] border border-[#808080] bg-white">
            <div className="border-b border-[#808080] bg-[#ece9d8] px-2 py-1 font-bold">Task</div>
            <div className="border-b border-l border-[#808080] bg-[#ece9d8] px-2 py-1 font-bold">Status</div>
            {openWindows.map((window) => (
              <Fragment key={window.id}>
                <button
                  type="button"
                  className={`px-2 py-1 text-left ${selectedWindow === window.id ? "bg-[#316ac5] text-white" : "hover:bg-[#dbe8f8]"}`}
                  onClick={() => setSelectedWindow(window.id)}
                  onDoubleClick={() => {
                    if (window.minimized) onRestoreWindow(window.id);
                    else onBringToFront(window.id);
                  }}
                >
                  {window.type}
                </button>
                <div
                  className={`border-l px-2 py-1 ${selectedWindow === window.id ? "border-l-white bg-[#316ac5] text-white" : "border-l-[#808080]"}`}
                >
                  {window.minimized ? "Minimized" : "Running"}
                </div>
              </Fragment>
            ))}
          </div>
          {openWindows.length === 0 && (
            <div className="mt-3 text-center text-[#404040]">No desktop applications are open.</div>
          )}
        </div>
      )}

      {tab === "processes" && (
        <div className="flex-1 overflow-auto p-2">
          <p className="mb-2 text-[#404040]">
            <strong>Simulated desktop lifecycle:</strong> this table represents React window state, not OS processes.
          </p>
          <div className="grid grid-cols-[1fr_90px_80px] border border-[#808080] bg-white">
            <div className="border-b border-[#808080] bg-[#ece9d8] px-2 py-1 font-bold">Image Name</div>
            <div className="border-b border-l border-[#808080] bg-[#ece9d8] px-2 py-1 font-bold">Window ID</div>
            <div className="border-b border-l border-[#808080] bg-[#ece9d8] px-2 py-1 font-bold">State</div>
            {openWindows.map((window) => (
              <div key={window.id} className="contents">
                <button
                  type="button"
                  className={`px-2 py-1 text-left ${selectedWindow === window.id ? "bg-[#316ac5] text-white" : ""}`}
                  onClick={() => setSelectedWindow(window.id)}
                >
                  {window.type}
                </button>
                <div className="border-l border-[#808080] px-2 py-1">{window.id.slice(-6)}</div>
                <div className="border-l border-[#808080] px-2 py-1">{window.minimized ? "Minimized" : "Active"}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "performance" && (
        <div className="flex-1 overflow-auto p-2">
          <div className="grid gap-2 md:grid-cols-2">
            <div className="border border-[#808080] bg-white p-2">
              <div className="mb-1 font-bold">Browser JavaScript Heap</div>
              {memory ? (
                <>
                  <div className="mb-1">Measured: {formatBytes(memory.usedJSHeapSize)} used / {formatBytes(memory.jsHeapSizeLimit)} limit</div>
                  <div className="h-4 border border-[#808080]">
                    <div className="h-full bg-[#316ac5]" style={{ width: `${heapPercent}%` }} />
                  </div>
                </>
              ) : (
                <div>Not exposed by this browser.</div>
              )}
              <div className="mt-2 text-[#404040]">Source: Chrome performance.memory; unavailable in other browsers.</div>
            </div>

            <div className="border border-[#808080] bg-white p-2">
              <div className="mb-1 font-bold">Page Navigation</div>
              {navigation ? (
                <>
                  <div>DOM content loaded: {navigation.domContentLoaded?.toFixed(1) || "0"} ms</div>
                  <div>Response time: {navigation.responseTime?.toFixed(1) || "0"} ms</div>
                  <div>Transferred: {formatBytes(navigation.transferSize)}</div>
                </>
              ) : (
                <div>No Navigation Timing entry available.</div>
              )}
            </div>

            <div className="border border-[#808080] bg-white p-2">
              <div className="mb-1 font-bold">Virtual Storage</div>
              {storageUsage ? (
                <>
                  <div>Used: {formatBytes(storageUsage.used)} / {formatBytes(storageUsage.quota)}</div>
                  <div className="mt-1 h-4 border border-[#808080]">
                    <div className="h-full bg-[#4f9e4f]" style={{ width: `${storageUsage.usedPercent}%` }} />
                  </div>
                </>
              ) : (
                <div>Unavailable while signed out or backend storage is unreachable.</div>
              )}
            </div>

            <div className="border border-[#808080] bg-white p-2">
              <div className="mb-1 font-bold">Origin Storage Estimate</div>
              {browserStorage ? (
                <>
                  <div>Used: {formatBytes(browserStorage.usage)}</div>
                  <div>Quota: {formatBytes(browserStorage.quota)}</div>
                </>
              ) : (
                <div>Storage Manager API not exposed by this browser.</div>
              )}
            </div>
          </div>
          <div className="mt-2 text-[#404040]">Last measured: {lastUpdated.toLocaleTimeString()}</div>
        </div>
      )}

      <div className="flex h-10 items-center justify-end gap-2 border-t border-[#808080] bg-[#ece9d8] px-2">
        {tab === "applications" && (
          <>
            <button
              type="button"
              className="border-2 border-[#dfdfdf] px-4 py-1 disabled:opacity-50"
              disabled={!selected}
              onClick={() => selected && (selected.minimized ? onRestoreWindow(selected.id) : onBringToFront(selected.id))}
            >
              Switch To
            </button>
            <button
              type="button"
              className="border-2 border-[#dfdfdf] px-4 py-1 disabled:opacity-50"
              disabled={!selected}
              onClick={endSelectedTask}
            >
              End Task
            </button>
          </>
        )}
      </div>
    </div>
  );
}
