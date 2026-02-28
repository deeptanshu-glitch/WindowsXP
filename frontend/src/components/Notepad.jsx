import { useState } from "react";
import API_BASE_URL from "../utils/apiConfig";

const API = `${API_BASE_URL}/api/files`;

export default function Notepad() {
  const [text, setText] = useState("");
  const [fileId, setFileId] = useState(null);
  const [showFileMenu, setShowFileMenu] = useState(false);
  const [showOpenDialog, setShowOpenDialog] = useState(false);
  const [files, setFiles] = useState([]);

  const saveToServer = async (asNew = false) => {
    try {
      if (fileId && !asNew) {
        await fetch(`${API}/edit/${fileId}`, {
          method: "PUT",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: text }),
        });
        alert("Saved");
      } else {
        const name = prompt("Enter filename to save:");
        if (!name) return;
        const res = await fetch(`${API}/file`, {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, parent: null }),
        });
        if (!res.ok) throw new Error("create failed");
        const data = await res.json();
        setFileId(data._id);
        alert("Saved");
      }
    } catch (e) {
      console.error(e);
      alert("Error saving file");
    }
  };

  const loadFiles = async () => {
    try {
      const res = await fetch(API, { credentials: "include" });
      if (!res.ok) throw new Error("list failed");
      const list = await res.json();
      setFiles(list.filter((f) => f.type === "file"));
    } catch (e) {
      console.error(e);
      alert("Error loading files");
    }
  };

  const openFile = async (file) => {
    try {
      const contentRes = await fetch(`${API}/download/${file._id}`, {
        credentials: "include",
      });
      if (!contentRes.ok) throw new Error("download failed");
      const content = await contentRes.text();
      setText(content);
      setFileId(file._id);
      setShowOpenDialog(false);
    } catch (e) {
      console.error(e);
      alert("Error opening file");
    }
  };

  const newFile = () => {
    setText("");
    setFileId(null);
  };

  const saveText = () => {
    // legacy download
    const blob = new Blob([text], { type: "text/plain" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "note.txt";
    link.click();
  };

  return (
    <div className="flex flex-col h-full relative">
      {/* Menu */}
      <div className="bg-gray-200 text-sm px-2 py-1 relative">
        <span
          className="cursor-pointer"
          onClick={() => setShowFileMenu((f) => !f)}
        >
          File
        </span>
        {showFileMenu && (
          <div
            className="absolute left-0 top-full bg-white border border-gray-300 shadow-md z-10 text-[13px]"
            onMouseLeave={() => setShowFileMenu(false)}
          >
            <div
              className="px-3 py-1 hover:bg-blue-100 cursor-pointer"
              onClick={() => {
                newFile();
                setShowFileMenu(false);
              }}
            >
              New
            </div>
            <div
              className="px-3 py-1 hover:bg-blue-100 cursor-pointer"
              onClick={() => {
                setShowFileMenu(false);
                loadFiles().then(() => setShowOpenDialog(true));
              }}
            >
              Open...
            </div>
            <div
              className="px-3 py-1 hover:bg-blue-100 cursor-pointer"
              onClick={() => {
                saveToServer();
                setShowFileMenu(false);
              }}
            >
              Save
            </div>
            <div
              className="px-3 py-1 hover:bg-blue-100 cursor-pointer"
              onClick={() => {
                saveToServer(true);
                setShowFileMenu(false);
              }}
            >
              Save As...
            </div>
            <div
              className="px-3 py-1 hover:bg-blue-100 cursor-pointer"
              onClick={() => {
                saveText();
                setShowFileMenu(false);
              }}
            >
              Download...
            </div>
          </div>
        )}
        <span className="ml-4">Edit</span>
        <span className="ml-4">Format</span>
        <span className="ml-4">View</span>
        <span className="ml-4">Help</span>
      </div>

      {/* Text Area */}
      {showOpenDialog && (
        <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
          <div className="bg-white w-64 h-64 p-2 flex flex-col">
            <div className="font-bold mb-2">Open File</div>
            <div className="flex-1 overflow-auto border">
              {files.map((f) => (
                <div
                  key={f._id}
                  className="px-2 py-1 cursor-pointer hover:bg-blue-100"
                  onClick={() => openFile(f)}
                >
                  {f.name}
                </div>
              ))}
            </div>
            <div className="mt-2 text-right">
              <button
                className="px-2 py-1 bg-gray-200 rounded"
                onClick={() => setShowOpenDialog(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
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
          onClick={() => newFile()}
        >
          New
        </button>
        <button
          className="px-3 py-1 bg-gray-300 rounded"
          onClick={() => saveToServer()}
        >
          Save
        </button>
      </div>
    </div>
  );
}

