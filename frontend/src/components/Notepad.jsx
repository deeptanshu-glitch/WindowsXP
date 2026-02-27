import { useState } from "react";

export default function Notepad() {
  const [text, setText] = useState("");
  const [isFull, setIsFull] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  const saveText = () => {
    const blob = new Blob([text], { type: "text/plain" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "note.txt";
    link.click();
  };

  if (!isVisible) return null;

  return (
    <div className="bg-[#2e2e2e] h-screen flex items-center justify-center">
      <div
        className={`bg-gray-100 shadow-xl border flex flex-col transition-all duration-300
        ${isFull ? "w-screen h-screen fixed top-0 left-0" : "w-[600px] h-[400px]"}`}
      >
        {/* Title Bar */}
        <div className="bg-blue-600 text-white px-3 py-1 flex justify-between items-center">
          <span>Notepad</span>
          <div className="space-x-2">
            <button onClick={() => setIsVisible(false)}>—</button>
            <button onClick={() => setIsFull(!isFull)}>⬜</button>
            <button onClick={() => setIsVisible(false)}>✕</button>
          </div>
        </div>

        {/* Menu */}
        <div className="bg-gray-200 text-sm px-2 py-1 space-x-4">
          <span>File</span>
          <span>Edit</span>
          <span>Format</span>
          <span>View</span>
          <span>Help</span>
        </div>

        {/* Text Area */}
        <textarea
          className="flex-1 p-2 outline-none resize-none"
          placeholder="Type here..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />

        {/* Footer */}
        <div className="bg-gray-200 p-2 text-right space-x-2">
          <button
            className="px-3 py-1 bg-gray-300 rounded"
            onClick={() => setText("")}
          >
            New
          </button>
          <button
            className="px-3 py-1 bg-gray-300 rounded"
            onClick={saveText}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

