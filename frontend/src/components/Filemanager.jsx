import { useState } from "react";
import {
  FaFolder,
  FaFileAlt,
  FaWindowMinimize,
  FaWindowMaximize,
  FaTimes,
  FaRegWindowRestore,
} from "react-icons/fa";

function FileManager() {
  const [isMinimized, setIsMinimized] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const [isClosed, setIsClosed] = useState(false);

  if (isClosed) return null;

  const files = [
    { name: "Documents", type: "folder" },
    { name: "Pictures", type: "folder" },
    { name: "Music", type: "folder" },
    { name: "resume.pdf", type: "file" },
    { name: "notes.txt", type: "file" },
    { name: "project.zip", type: "file" },
  ];

  return (
    <div
      className={`bg-gray-100 border shadow-lg flex flex-col select-none
      ${isMaximized ? "fixed inset-0" : "w-[900px] h-[550px] mx-auto mt-10"}
      ${isMinimized ? "h-10 overflow-hidden" : ""}`}
      style={{ WebkitTapHighlightColor: "transparent" }}
    >
      {/* ================= TITLE BAR ================= */}
      <div className="h-10 bg-gray-800 text-white flex items-center justify-between px-3">
        <span className="font-medium">File Manager</span>

        <div className="flex items-center gap-4">
          <button onClick={() => setIsMinimized(!isMinimized)}>
            <FaWindowMinimize />
          </button>

          <button onClick={() => setIsMaximized(!isMaximized)}>
            {isMaximized ? <FaRegWindowRestore /> : <FaWindowMaximize />}
          </button>

          <button
            onClick={() => setIsClosed(true)}
            className="hover:text-red-400"
          >
            <FaTimes />
          </button>
        </div>
      </div>

      {/* ================= BODY ================= */}
      {!isMinimized && (
        <div className="flex flex-1">

          {/* Sidebar */}
          <div className="w-56 bg-gray-200 border-r p-4">
            <h3 className="font-semibold mb-3">Quick Access</h3>
            <ul className="space-y-2">
              <li className="hover:bg-gray-300 p-1 rounded">Desktop</li>
              <li className="hover:bg-gray-300 p-1 rounded">Downloads</li>
              <li className="hover:bg-gray-300 p-1 rounded">Documents</li>
            </ul>
          </div>

          {/* Main */}
          <div className="flex-1 bg-white p-6 grid grid-cols-4 gap-8">
            {files.map((item, i) => (
              <div
                key={i}
                className="flex flex-col items-center text-center cursor-pointer"
              >
                {item.type === "folder" ? (
                  <FaFolder className="text-yellow-500 text-5xl" />
                ) : (
                  <FaFileAlt className="text-gray-500 text-5xl" />
                )}
                <span className="mt-2 text-sm">{item.name}</span>
              </div>
            ))}
          </div>

        </div>
      )}
    </div>
  );
}

export default FileManager;