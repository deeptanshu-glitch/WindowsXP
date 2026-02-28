import React, { useEffect, useRef, useState } from "react";

// Simple, defensive iframe loader. Attempts to load a URL in an iframe and
// detects common failure modes (refused framing via X-Frame-Options, cross-
// origin access denial). If the site cannot be shown in a frame the user is
// given a clear message and an option to open the site in a new tab.
export default function GoogleIframe({ url = "https://www.google.com" }) {
  const iframeRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [address, setAddress] = useState(url);

  useEffect(() => {
    // load initial URL
    setAddress(url);
    loadUrl(url);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url]);

  const sanitizeUrl = (value) => {
    if (!value) return "";
    const trimmed = value.trim();
    // allow only http/https for security; prepend https:// if missing
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    return `https://${trimmed}`;
  };

  const loadUrl = (raw) => {
    const href = sanitizeUrl(raw);
    if (!href) return setError("Please enter a valid URL.");
    setError("");
    setLoading(true);
    try {
      if (iframeRef.current) iframeRef.current.src = href;
    } catch (e) {
      setLoading(false);
      setError("Failed to set iframe src.");
    }
  };

  const handleLoad = () => {
    setLoading(false);
    setError("");
    // try to detect framing restrictions
    try {
      const doc = iframeRef.current?.contentDocument || iframeRef.current?.contentWindow?.document;
      if (!doc) {
        setError(
          "⚠ The site cannot be displayed inside this app (cross-origin or X-Frame-Options restriction). Use 'Open in new tab'."
        );
      }
    } catch (e) {
      setError(
        "⚠ The site refused to be displayed in a frame (X-Frame-Options or cross-origin restriction). Open in a new tab instead."
      );
    }
  };

  const handleError = () => {
    setLoading(false);
    setError("⚠ Failed to load the site. It may be blocked or unreachable.");
  };

  return (
    <div style={{ padding: 8, height: "100%", boxSizing: "border-box", display: "flex", flexDirection: "column" }}>
      <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
        <input
          aria-label="Address bar"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") loadUrl(address);
          }}
          placeholder="Enter a URL (e.g. example.com or https://example.com)"
          style={{ flex: 1, padding: 8, border: "1px solid #ccc", borderRadius: 4 }}
        />
        <button className="xp-btn" onClick={() => loadUrl(address)} disabled={loading}>
          Go
        </button>
        <button
          className="xp-btn"
          onClick={() => {
            // refresh current iframe
            try {
              if (iframeRef.current) iframeRef.current.contentWindow.location.reload();
            } catch {
              // if cross-origin, reload by reassigning src
              if (iframeRef.current) iframeRef.current.src = iframeRef.current.src;
            }
          }}
        >
          Reload
        </button>
        <button
          className="xp-btn"
          onClick={() => {
            const href = sanitizeUrl(address) || sanitizeUrl(url);
            window.open(href, "_blank", "noopener,noreferrer");
          }}
        >
          Open in new tab
        </button>
      </div>

      {error && (
        <div style={{ padding: 12, background: "#fff6f6", border: "1px solid #f5c2c2", borderRadius: 4, marginBottom: 8 }}>
          <div style={{ color: "#881" }}>{error}</div>
        </div>
      )}

      <div style={{ flex: 1, border: "1px solid #ccc", minHeight: 160 }}>
        <iframe
          ref={iframeRef}
          title="Internet Explorer"
          onLoad={handleLoad}
          onError={handleError}
          style={{ width: "100%", height: "100%", border: 0 }}
          sandbox="allow-scripts allow-forms allow-same-origin allow-popups"
        />
      </div>
    </div>
  );
}
