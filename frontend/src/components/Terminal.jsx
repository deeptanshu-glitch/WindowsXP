import { useEffect, useMemo, useRef, useState } from "react";
import API_BASE_URL from "../utils/apiConfig";

const API = `${API_BASE_URL}/api/files`;

function splitArguments(input) {
  return input.match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g)?.map((part) =>
    part.replace(/^["']|["']$/g, "")
  ) || [];
}

export default function Terminal() {
  const [files, setFiles] = useState([]);
  const [currentFolder, setCurrentFolder] = useState(null);
  const [username, setUsername] = useState("guest");
  const [input, setInput] = useState("");
  const [, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [lines, setLines] = useState([
    "WinXP Reborn Virtual Terminal",
    "Type 'help' for available commands.",
  ]);
  const inputRef = useRef(null);
  const historyRef = useRef([]);
  const outputRef = useRef(null);

  const loadFiles = async () => {
    const response = await fetch(API, { credentials: "include" });
    if (!response.ok) throw new Error("Unable to access the virtual filesystem.");
    setFiles(await response.json());
  };

  useEffect(() => {
    loadFiles().catch((error) => setLines((prev) => [...prev, `Error: ${error.message}`]));
    fetch(`${API_BASE_URL}/api/auth/me`, { credentials: "include" })
      .then((response) => response.json())
      .then((data) => setUsername(data.user?.username || "guest"))
      .catch(() => setUsername("guest"));
  }, []);

  useEffect(() => {
    outputRef.current?.scrollTo({ top: outputRef.current.scrollHeight });
  }, [lines]);

  const pathParts = useMemo(() => {
    const parts = [];
    let cursor = currentFolder;
    const visited = new Set();
    while (cursor) {
      if (visited.has(String(cursor))) break;
      visited.add(String(cursor));
      const item = files.find((file) => String(file._id) === String(cursor));
      if (!item) break;
      parts.unshift(item.name);
      cursor = item.parent;
    }
    return parts;
  }, [files, currentFolder]);

  const promptPath = pathParts.length ? `/${pathParts.join("/")}` : "/";

  const childrenOf = (parentId) =>
    files.filter((file) => String(file.parent || "") === String(parentId || ""));

  const resolveFolder = (target) => {
    if (!target || target === ".") return currentFolder;
    if (target === "/") return null;
    if (target === "..") {
      if (!currentFolder) return null;
      return files.find((file) => String(file._id) === String(currentFolder))?.parent || null;
    }

    const clean = target.replace(/^\/+/, "").replace(/\/+$/, "");
    if (target.startsWith("/")) {
      let cursor = null;
      for (const name of clean.split("/").filter(Boolean)) {
        const next = files.find((file) =>
          String(file.parent || "") === String(cursor || "") &&
          file.type === "folder" &&
          file.name === name
        );
        if (!next) return undefined;
        cursor = next._id;
      }
      return cursor;
    }

    let cursor = currentFolder;
    for (const name of clean.split("/").filter(Boolean)) {
      if (name === ".") continue;
      if (name === "..") {
        cursor = files.find((file) => String(file._id) === String(cursor))?.parent || null;
        continue;
      }
      const next = files.find((file) =>
        String(file.parent || "") === String(cursor || "") &&
        file.type === "folder" &&
        file.name === name
      );
      if (!next) return undefined;
      cursor = next._id;
    }
    return cursor;
  };

  const findItem = (name) => {
    if (!name) return undefined;
    if (name.startsWith("/") || name.includes("/")) {
      const parts = name.split("/").filter(Boolean);
      const itemName = parts.pop();
      const folderId = resolveFolder(parts.length ? `/${parts.join("/")}` : "/");
      if (folderId === undefined) return undefined;
      return files.find((file) =>
        String(file.parent || "") === String(folderId || "") &&
        file.name === itemName
      );
    }
    return childrenOf(currentFolder).find((file) => file.name === name);
  };

  const appendOutput = (output) => {
    setLines((prev) => [...prev, ...output]);
  };

  const execute = async (raw) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    const nextHistory = [...historyRef.current, trimmed];
    historyRef.current = nextHistory;
    setHistory(nextHistory);
    setHistoryIndex(-1);
    const [command, ...args] = splitArguments(trimmed);

    try {
      switch (command) {
        case "help":
          appendOutput([
            "Available commands:",
            "  help                Show this list",
            "  ls [path]           List virtual folder contents",
            "  cd <folder>         Change virtual folder",
            "  mkdir <name>        Create a folder",
            "  touch <name>        Create an empty text file",
            "  cat <file>          Read a text file",
            "  pwd                 Print virtual working directory",
            "  rm <name>           Move an item to the Recycle Bin",
            "  cp <source> [dest]  Copy an item",
            "  mv <source> <dest>  Move an item",
            "  clear               Clear terminal output",
            "  history             Show command history",
            "  whoami              Show the current user",
          ]);
          break;
        case "ls": {
          const target = args[0] ? resolveFolder(args[0]) : currentFolder;
          if (target === undefined) throw new Error(`ls: no such folder: ${args[0]}`);
          const items = childrenOf(target);
          appendOutput(items.length
            ? items.map((item) => `${item.type === "folder" ? "d" : "-"} ${item.name}`)
            : ["(empty)"]);
          break;
        }
        case "cd": {
          if (!args[0]) {
            setCurrentFolder(null);
            break;
          }
          const target = resolveFolder(args[0]);
          if (target === undefined) throw new Error(`cd: no such folder: ${args[0]}`);
          setCurrentFolder(target);
          break;
        }
        case "mkdir": {
          if (!args[0]) throw new Error("mkdir: missing folder name");
          const response = await fetch(`${API}/folder`, {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: args[0], parent: currentFolder })
          });
          if (!response.ok) throw new Error((await response.json()).message || "mkdir failed");
          await loadFiles();
          appendOutput([`Created folder ${args[0]}`]);
          break;
        }
        case "touch": {
          if (!args[0]) throw new Error("touch: missing file name");
          const response = await fetch(`${API}/file`, {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: args[0], parent: currentFolder })
          });
          if (!response.ok) throw new Error((await response.json()).message || "touch failed");
          await loadFiles();
          appendOutput([`Created file ${args[0]}`]);
          break;
        }
        case "cat": {
          if (!args[0]) throw new Error("cat: missing file name");
          const item = findItem(args[0]);
          if (!item) throw new Error(`cat: no such file: ${args[0]}`);
          if (item.type !== "file") throw new Error(`cat: ${args[0]} is a directory`);
          const response = await fetch(`${API}/download/${item._id}`, { credentials: "include" });
          if (!response.ok) throw new Error(`cat: unable to read ${args[0]}`);
          const content = await response.text();
          appendOutput(content ? content.split(/\r?\n/) : [""]);
          break;
        }
        case "pwd":
          appendOutput([promptPath]);
          break;
        case "rm": {
          if (!args[0]) throw new Error("rm: missing item name");
          const item = findItem(args[0]);
          if (!item) throw new Error(`rm: no such item: ${args[0]}`);
          const response = await fetch(`${API}/${item._id}`, { method: "DELETE", credentials: "include" });
          if (!response.ok) throw new Error(`rm: unable to delete ${args[0]}`);
          await loadFiles();
          appendOutput([`Moved ${args[0]} to Recycle Bin`]);
          break;
        }
        case "cp": {
          if (!args[0]) throw new Error("cp: missing source");
          const item = findItem(args[0]);
          if (!item) throw new Error(`cp: no such item: ${args[0]}`);
          const destination = args[1] ? resolveFolder(args[1]) : currentFolder;
          if (destination === undefined) throw new Error(`cp: no such destination: ${args[1]}`);
          const response = await fetch(`${API}/copy`, {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id: item._id, newParent: destination })
          });
          if (!response.ok) throw new Error(`cp: unable to copy ${args[0]}`);
          await loadFiles();
          appendOutput([`Copied ${args[0]}`]);
          break;
        }
        case "mv": {
          if (!args[0] || !args[1]) throw new Error("mv: usage: mv <source> <destination>");
          const item = findItem(args[0]);
          if (!item) throw new Error(`mv: no such item: ${args[0]}`);
          const destination = resolveFolder(args[1]);
          if (destination === undefined) throw new Error(`mv: no such destination: ${args[1]}`);
          const response = await fetch(`${API}/move`, {
            method: "PUT",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id: item._id, newParent: destination })
          });
          if (!response.ok) throw new Error(`mv: unable to move ${args[0]}`);
          await loadFiles();
          appendOutput([`Moved ${args[0]} to ${args[1]}`]);
          break;
        }
        case "clear":
          setLines([]);
          break;
        case "history":
          appendOutput(nextHistory.map((entry, index) => `${index + 1}  ${entry}`));
          break;
        case "whoami":
          appendOutput([username]);
          break;
        default:
          throw new Error(`${command}: command not found`);
      }
    } catch (error) {
      appendOutput([`Error: ${error.message}`]);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      execute(input);
      setInput("");
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!historyRef.current.length) return;
      const nextIndex = historyIndex < 0
        ? historyRef.current.length - 1
        : Math.max(0, historyIndex - 1);
      setHistoryIndex(nextIndex);
      setInput(historyRef.current[nextIndex]);
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (historyIndex < 0) return;
      const nextIndex = historyIndex + 1;
      if (nextIndex >= historyRef.current.length) {
        setHistoryIndex(-1);
        setInput("");
      } else {
        setHistoryIndex(nextIndex);
        setInput(historyRef.current[nextIndex]);
      }
    }
    if (event.key === "Tab") {
      event.preventDefault();
      const parts = input.split(/\s+/);
      const partial = parts.at(-1) || "";
      const commandNames = ["help", "ls", "cd", "mkdir", "touch", "cat", "pwd", "rm", "cp", "mv", "clear", "history", "whoami"];
      const candidates = parts.length === 1
        ? commandNames.filter((name) => name.startsWith(partial.toLowerCase()))
        : childrenOf(currentFolder)
          .map((item) => item.name)
          .filter((name) => name.toLowerCase().startsWith(partial.toLowerCase()));
      if (candidates.length === 1) {
        parts[parts.length - 1] = candidates[0];
        setInput(parts.join(" "));
      } else if (candidates.length > 1) {
        appendOutput([candidates.join("  ")]);
      }
    }
  };

  return (
    <div
      className="h-full bg-black p-2 font-mono text-sm text-[#d4d4d4]"
      onMouseDown={() => inputRef.current?.focus()}
    >
      <div ref={outputRef} className="h-[calc(100%-24px)] overflow-y-auto whitespace-pre-wrap">
        {lines.map((line, index) => (
          <div key={`${index}-${line}`}>{line}</div>
        ))}
      </div>
      <div className="flex h-6 items-center">
        <span className="whitespace-nowrap text-[#80ff80]">{username}@winxp:{promptPath}$&nbsp;</span>
        <input
          ref={inputRef}
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={handleKeyDown}
          className="min-w-0 flex-1 border-0 bg-transparent text-[#d4d4d4] outline-none"
          aria-label="Virtual terminal command"
          autoComplete="off"
          spellCheck="false"
        />
      </div>
    </div>
  );
}
