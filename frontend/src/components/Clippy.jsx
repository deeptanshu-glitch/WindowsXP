import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API_BASE_URL from "../utils/apiConfig";

const SYSTEM_PROMPT = `You are Clippy, the friendly Microsoft Office paperclip assistant from the 1990s. You are helping a user in a Windows XP-style desktop simulator. Be warm, slightly quirky, and offer context-sensitive help. Keep replies concise (1-3 short paragraphs). Suggest helpful tips about using the desktop, Notepad, Internet Explorer, or other apps when relevant. If the user seems stuck, offer to help. Use simple language.`;

export default function Clippy() {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([
    { role: "assistant", text: "Hi! I'm Clippy, your assistant. It looks like you're using the Windows XP simulator. How can I help you today?" },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pendingConfirmation, setPendingConfirmation] = useState(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  useEffect(scrollToBottom, [messages]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || loading) return;

    setInput("");
    setMessages((prev) => [...prev, { role: "user", text }]);
    setLoading(true);
    setError(null);

    try {
      // use explicit backend URL so development server proxy isn't needed
    const API = `${API_BASE_URL}/api/chat`;
    const res = await fetch(API, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          history: messages.slice(-10).map((m) => ({ role: m.role, content: m.text })),
          systemPrompt: SYSTEM_PROMPT,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `Request failed (${res.status})`);
      }

      const data = await res.json();
      setMessages((prev) => [...prev, {
        role: "assistant",
        text: data.reply || data.text || "I'm not sure how to respond.",
        confirmation: data.confirmation || null
      }]);
      setPendingConfirmation(data.confirmation || null);
    } catch (err) {
      setError(err.message || "Something went wrong.");
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: "Sorry, I couldn't reach the assistant right now. Make sure the API is set up and try again." },
      ]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const respondToConfirmation = async (approved) => {
    if (!pendingConfirmation) return;
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/chat/confirm`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          confirmationId: pendingConfirmation.id,
          approved
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Confirmation failed");
      setMessages((prev) => [...prev, { role: "assistant", text: data.reply }]);
      setPendingConfirmation(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen bg-cover bg-center flex flex-col"
      style={{
        backgroundImage: `url(https://upload.wikimedia.org/wikipedia/commons/2/2a/Bliss_%28Windows_XP%29.png)`,
        backgroundColor: "#3a6ea5",
      }}
    >
      {/* Top bar: Back to Desktop */}
      <div className="flex items-center justify-between px-4 py-2 bg-blue-900/90 text-white shrink-0">
        <button
          type="button"
          onClick={() => navigate("/desktop")}
          className="flex items-center gap-2 px-3 py-1.5 rounded bg-blue-700 hover:bg-blue-600 text-sm font-medium"
        >
          ← Back to Desktop
        </button>
        <span className="text-sm font-bold">Clippy - Your Assistant</span>
      </div>

      <div className="flex-1 flex flex-col sm:flex-row items-center justify-center gap-4 p-4 max-w-4xl mx-auto w-full">
        {/* Animated paperclip */}
        <div className="flex-shrink-0" aria-hidden>
          <div className="relative w-24 h-24 sm:w-32 sm:h-32 animate-bounce-slow">
            <svg
              viewBox="0 0 100 120"
              className="w-full h-full drop-shadow-lg"
              style={{ filter: "drop-shadow(2px 2px 4px rgba(0,0,0,0.3))" }}
            >
              <defs>
                <linearGradient id="clipGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#e8e8e8" />
                  <stop offset="50%" stopColor="#c0c0c0" />
                  <stop offset="100%" stopColor="#a0a0a0" />
                </linearGradient>
              </defs>
              {/* Classic paperclip shape */}
              <path
                fill="url(#clipGrad)"
                stroke="#808080"
                strokeWidth="1.5"
                d="M 65 15 C 40 15 18 40 18 68 C 18 98 42 118 65 118 C 88 118 108 95 108 68 C 108 45 90 25 68 25 C 50 25 35 38 35 55 C 35 72 48 85 65 85 C 78 85 88 76 88 62 L 88 58 L 62 58 L 62 62 C 62 74 54 82 65 82 C 76 82 85 72 85 55 C 85 35 68 12 65 12 C 45 12 22 35 22 68 C 22 105 48 128 65 128 C 95 128 120 100 120 68 C 120 35 92 5 65 5 L 65 15 Z"
              />
              {/* Eye */}
              <ellipse cx="58" cy="58" rx="5" ry="6" fill="#222" className="animate-blink" />
            </svg>
          </div>
        </div>

        {/* Chat card */}
        <div
          className="flex flex-col w-full sm:max-w-md rounded-lg border-2 overflow-hidden flex-1 min-h-[320px]"
          style={{
            borderColor: "#dfdfdf #404040 #404040 #dfdfdf",
            boxShadow: "inset 1px 1px 0 #fff, 3px 3px 8px rgba(0,0,0,0.3)",
            background: "linear-gradient(to bottom, #ece9d8 0%, #e0ddd0 100%)",
          }}
        >
          <div
            className="px-3 py-2 text-white text-sm font-bold"
            style={{ background: "linear-gradient(to right, #0a246a, #236bce)" }}
          >
            Clippy
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-3 min-h-[200px] max-h-[60vh] bg-white/90">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-lg px-3 py-2 text-sm ${
                    m.role === "user"
                      ? "bg-[#316ac5] text-white"
                      : "bg-[#e8e8e0] text-gray-900 border border-[#aca899]"
                  }`}
                >
                  {m.text}
                  {m.confirmation && (
                    <div className="mt-2 flex gap-2">
                      <button
                        type="button"
                        onClick={() => respondToConfirmation(true)}
                        disabled={loading || !pendingConfirmation}
                        className="rounded border border-red-700 bg-red-100 px-2 py-1 text-xs text-red-800"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => respondToConfirmation(false)}
                        disabled={loading || !pendingConfirmation}
                        className="rounded border border-gray-500 bg-gray-100 px-2 py-1 text-xs"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-[#e8e8e0] border border-[#aca899] rounded-lg px-3 py-2 text-sm text-gray-600">
                  <span className="inline-block w-2 h-2 rounded-full bg-gray-500 animate-pulse mr-1" />
                  <span className="inline-block w-2 h-2 rounded-full bg-gray-500 animate-pulse mr-1 animation-delay-150" />
                  <span className="inline-block w-2 h-2 rounded-full bg-gray-500 animate-pulse animation-delay-300" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
          {error && (
            <div className="px-3 py-1 text-xs text-red-600 bg-red-50 border-t border-red-200">
              {error}
            </div>
          )}
          <div className="p-2 border-t border-[#aca899] bg-[#e0ddd0] flex gap-2">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask Clippy anything..."
              className="flex-1 px-3 py-2 border border-[#7f9db9] rounded text-sm outline-none focus:ring-1 focus:ring-blue-500"
              disabled={loading}
            />
            <button
              type="button"
              onClick={sendMessage}
              disabled={loading || !input.trim()}
              className="px-4 py-2 rounded text-sm font-medium text-white bg-[#316ac5] hover:bg-[#2a5a9a] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Send
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes blink {
          0%, 90%, 100% { transform: scaleY(1); }
          95% { transform: scaleY(0.1); }
        }
        .animate-blink { animation: blink 3s ease-in-out infinite; }
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
        .animate-bounce-slow { animation: bounce-slow 2s ease-in-out infinite; }
      `}</style>
    </div>
  );
}
