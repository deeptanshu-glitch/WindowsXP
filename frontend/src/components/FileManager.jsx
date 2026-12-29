import React, { useCallback, useEffect, useRef, useState } from "react";
import { DndProvider, useDrag, useDrop } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import API_BASE_URL from "../utils/apiConfig";
import "./xp.css";

const API = `${API_BASE_URL}/api/files`;
const ItemTypes = { FILE: "file", FOLDER: "folder" };

export default function FileManager() {
  const [files, setFiles] = useState([]);
  const [currentFolder, setCurrentFolder] = useState(null);
  const [expanded, setExpanded] = useState({});
  const [selected, setSelected] = useState(null);
  const [context, setContext] = useState(null);
  const [editingFile, setEditingFile] = useState(null);
  const [editContent, setEditContent] = useState("");
  const [viewMode, setViewMode] = useState("icon");
  const [clipboard, setClipboard] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState(null);
  const [recycleBin, setRecycleBin] = useState(false);
  const [storageUsage, setStorageUsage] = useState(null);
  const uploadInputRef = useRef(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch(API, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch files");
      const data = await res.json();
      setFiles(data);
      setSelected(null);
      if (currentFolder && !data.find(f => String(f._id) === String(currentFolder))) {
        setCurrentFolder(null);
      }
    } catch (err) {
      console.error(err);
      alert("Error loading files");
    }
  }, [currentFolder]);

  useEffect(() => { load(); }, [load]);

  const loadStorageUsage = useCallback(async () => {
    try {
      const res = await fetch(`${API}/usage`, { credentials: "include" });
      if (res.ok) setStorageUsage(await res.json());
    } catch (err) {
      console.error("Unable to load storage usage", err);
    }
  }, []);

  useEffect(() => { loadStorageUsage(); }, [loadStorageUsage]);

  const openRecycleBin = async () => {
    setRecycleBin(true);
    setSearchResults(null);
    const res = await fetch(`${API}/recycle-bin`, { credentials: "include" });
    if (res.ok) setFiles(await res.json());
  };

  const closeRecycleBin = () => {
    setRecycleBin(false);
    load();
  };

  const searchFiles = async (value) => {
    setSearchQuery(value);
    if (!value.trim()) {
      setSearchResults(null);
      closeRecycleBin();
      return;
    }
    const res = await fetch(`${API}/search?q=${encodeURIComponent(value.trim())}`, { credentials: "include" });
    if (res.ok) setSearchResults(await res.json());
  };

  const uploadFiles = async (event) => {
    const selectedFiles = Array.from(event.target.files || []);
    if (!selectedFiles.length) return;
    const form = new FormData();
    selectedFiles.forEach((file) => form.append("files", file));
    form.append("parent", currentFolder || "");
    try {
      const res = await fetch(`${API}/upload`, {
        method: "POST",
        credentials: "include",
        body: form
      });
      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.message || "Upload failed");
      }
      await load();
      await loadStorageUsage();
    } catch (err) {
      alert(err.message);
    } finally {
      event.target.value = "";
    }
  };

  const getBreadcrumbs = () => {
    const chain = [];
    let cur = currentFolder;
    while (cur) {
      const f = files.find(x => String(x._id) === String(cur));
      if (!f) break;
      chain.unshift(f);
      cur = f.parent;
    }
    return chain;
  };

  const toggleFolder = (id) => setExpanded({ ...expanded, [id]: !expanded[id] });
  const handleDelete = async (id) => { await fetch(`${API}/${id}`, { method: "DELETE", credentials: "include" }); load(); loadStorageUsage(); };
  const handleRename = async (id) => { const name = prompt("New name"); if(!name) return; await fetch(`${API}/rename/${id}`, { method:"PUT", credentials:"include", headers:{"Content-Type":"application/json"}, body:JSON.stringify({name}) }); load(); };
  const handleMove = async (id, newParent) => { await fetch(`${API}/move`, { method:"PUT", credentials:"include", headers:{"Content-Type":"application/json"}, body:JSON.stringify({id,newParent}) }); load(); };
  const handleCopy = async (id, newParent) => { await fetch(`${API}/copy`, { method:"POST", credentials:"include", headers:{"Content-Type":"application/json"}, body:JSON.stringify({id,newParent}) }); load(); };

  const pasteClipboard = async () => {
    if (!clipboard) return;
    if (clipboard.operation === "cut") {
      await handleMove(clipboard.id, currentFolder);
    } else {
      await handleCopy(clipboard.id, currentFolder);
    }
    if (clipboard.operation === "cut") setClipboard(null);
  };

  const restoreItem = async (id) => {
    await fetch(`${API}/restore/${id}`, { method: "POST", credentials: "include" });
    openRecycleBin();
  };

  const permanentDelete = async (id) => {
    if (!window.confirm("Permanently delete this item? This cannot be undone.")) return;
    await fetch(`${API}/permanent/${id}`, { method: "DELETE", credentials: "include" });
    openRecycleBin();
    loadStorageUsage();
  };

  const downloadFile = async (id, name) => {
    const res = await fetch(`${API}/download/${id}`, { credentials: "include" });
    if (!res.ok) return alert("Unable to download file");
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    link.click();
    URL.revokeObjectURL(url);
  };

  const showVersions = async (id) => {
    const res = await fetch(`${API}/versions/${id}`, { credentials: "include" });
    if (!res.ok) return alert("Unable to load version history");
    const versions = await res.json();
    if (!versions.length) return alert("No saved versions");
    alert(versions.map((version, index) =>
      `Version ${index + 1}: ${new Date(version.createdAt).toLocaleString()} (${version.size} bytes)`
    ).join("\n"));
  };

  const handleOpen = async (f) => {
    if (f.type === "folder") {
      setCurrentFolder(f._id);
    } else {
      try {
        const res = await fetch(`${API}/download/${f._id}`, { credentials: "include" });
        if (!res.ok) throw new Error("Failed to fetch file");
        const content = await res.text();
        setEditingFile(f);
        setEditContent(content);
      } catch (err) {
        console.error(err);
        alert("Unable to open file");
      }
    }
  };

  const saveFile = async () => {
    try {
      const res = await fetch(`${API}/edit/${editingFile._id}`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: editContent })
      });
      if (!res.ok) throw new Error("Failed to save file");
      setEditingFile(null);
      setEditContent("");
      load();
    } catch (err) {
      console.error(err);
      alert("Error saving file");
    }
  };

  const goUp = () => {
    if (!currentFolder) return;
    const cur = files.find(f=>String(f._id)===String(currentFolder));
    if (cur) setCurrentFolder(cur.parent || null);
  };

  const TreeItem = ({ f, level }) => {
    const [, drag] = useDrag({ type: ItemTypes.FILE, item: { id: f._id, type: f.type } });
    const [, drop] = useDrop({ accept: ItemTypes.FILE, drop: (item) => { if(f.type==="folder"&&item.id!==f._id) handleMove(item.id,f._id); } });

    return (
      <div
        ref={node => drag(drop(node))}
        style={{paddingLeft:`${level*16}px`}}
        className={`tree-item ${selected===f._id?"selected":""}`}
        onClick={()=>{setSelected(f._id); setCurrentFolder(f._id);}}
        onContextMenu={e=>{e.preventDefault();setContext({x:e.pageX,y:e.pageY,id:f._id});}}
      >
        {f.type==="folder"&&(<span onClick={(e)=>{e.stopPropagation();toggleFolder(f._id);}}>{expanded[f._id]?"▼":"▶"} </span>)}
        <span style={{marginRight:"4px"}}>{f.type==="folder"?"📁":"📄"}</span>{f.name}
        {f.type==="folder"&&expanded[f._id]&&buildTree(f._id,level+1)}
      </div>
    );
  };

  const ContentItem = ({ f }) => {
    const [, drag] = useDrag({ type: ItemTypes.FILE, item: { id: f._id, type: f.type } });
    const [, drop] = useDrop({ accept: ItemTypes.FILE, drop: (item) => { if(f.type==="folder"&&item.id!==f._id) handleMove(item.id,f._id); } });

    if (viewMode === "icon") {
      return (
        <div
          ref={node => drag(drop(node))}
          className={`xp-icon-item ${selected===f._id?"selected":""}`}
          onClick={()=>{setSelected(f._id);}}
          onDoubleClick={()=>{setSelected(f._id); handleOpen(f);}}
          onContextMenu={e=>{e.preventDefault();setContext({x:e.pageX,y:e.pageY,id:f._id});}}
        >
          <div className="xp-icon">{f.type==="folder"?"📁":"📄"}</div>
          <div className="xp-label">{f.name}</div>
        </div>
      );
    } else {
      return (
        <div
          ref={node => drag(drop(node))}
          className={`xp-list-item ${selected===f._id?"selected":""}`}
          onClick={()=>{setSelected(f._id);}}
          onDoubleClick={()=>{setSelected(f._id); handleOpen(f);}}
          onContextMenu={e=>{e.preventDefault();setContext({x:e.pageX,y:e.pageY,id:f._id});}}
        >
          <span className="list-icon">{f.type==="folder"?"📁":"📄"}</span>
          <span className="list-name">{f.name}</span>
          <span className="list-type">{f.type}</span>
        </div>
      );
    }
  };

  const buildTree = (parent=null, level=0) =>
    files.filter(f=>String(f.parent)===String(parent)).map(f=><TreeItem key={f._id} f={f} level={level}/>);

  const handleContextAction = (action) => {
    if(!context) return;
    if(action==="rename") handleRename(context.id);
    if(action==="delete") handleDelete(context.id);
    if(action==="copy") setClipboard({ operation: "copy", id: context.id });
    if(action==="cut") setClipboard({ operation: "cut", id: context.id });
    if(action==="paste") pasteClipboard();
    if(action==="download") {
      const item = files.find((file) => String(file._id) === String(context.id));
      if (item?.type === "file") downloadFile(item._id, item.name);
    }
    if(action==="versions") showVersions(context.id);
    if(action==="restore") restoreItem(context.id);
    if(action==="permanent") permanentDelete(context.id);
    setContext(null);
  };

  const addressPath = currentFolder 
    ? getBreadcrumbs().map(f => f.name).join(" \\ ")
    : recycleBin ? "Recycle Bin" : searchResults ? `Search: ${searchQuery}` : "My Computer";

  const visibleFiles = searchResults !== null
    ? searchResults
    : files.filter(f => recycleBin ? true : String(f.parent) === String(currentFolder));

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="xp-window">
        {/* Title Bar */}
        <div className="xp-title">Windows Explorer</div>

        {/* Menu Bar */}
        <div className="xp-menubar">
          <span>File</span>
          <span>Edit</span>
          <span>View</span>
          <span>Tools</span>
          <span>Help</span>
        </div>

        {/* Standard Toolbar */}
        <div className="xp-toolbar">
          <button className="xp-btn" onClick={goUp} disabled={!currentFolder} title="Up">↑ Up</button>
          <div className="toolbar-sep"></div>
          <button className="xp-btn" onClick={()=>{setCurrentFolder(null); closeRecycleBin(); setSearchResults(null);}} title="Home">🏠 Home</button>
          <div className="toolbar-sep"></div>
          <button className={`xp-btn ${viewMode === "icon" ? "active" : ""}`} onClick={()=>setViewMode("icon")} title="Icon View">Icons</button>
          <button className={`xp-btn ${viewMode === "list" ? "active" : ""}`} onClick={()=>setViewMode("list")} title="List View">List</button>
          <button className="xp-btn" onClick={() => uploadInputRef.current?.click()} title="Upload files">Upload</button>
          <button className="xp-btn" onClick={pasteClipboard} disabled={!clipboard} title="Paste">Paste</button>
          <button className="xp-btn" onClick={openRecycleBin} title="Recycle Bin">Recycle Bin</button>
          <input
            ref={uploadInputRef}
            type="file"
            multiple
            className="hidden"
            onChange={uploadFiles}
          />
          <input
            className="xp-address-bar"
            style={{ maxWidth: "180px", marginLeft: "auto" }}
            value={searchQuery}
            onChange={(event) => searchFiles(event.target.value)}
            placeholder="Search"
            aria-label="Search virtual files"
          />
        </div>

        {/* Address Bar */}
        <div className="xp-address">
          <span style={{marginRight:"4px"}}>Address:</span>
          <div className="xp-address-bar">{addressPath}</div>
        </div>

        {/* Main Content */}
        <div className="xp-body">
          {/* Sidebar - Folder Tree */}
          <div className="xp-sidebar">
            <div className="sidebar-section">
              <div style={{fontWeight:"bold",marginBottom:"8px",fontSize:"12px"}}>Folders</div>
              <div className="folder-tree">{buildTree()}</div>
            </div>
          </div>

          {/* Content Area */}
          <div className="xp-content-area">
            {viewMode === "icon" ? (
              <div className="xp-icon-grid">
                {visibleFiles.map(f=>(
                  <ContentItem key={f._id} f={f} />
                ))}
              </div>
            ) : (
              <div className="xp-list-view">
                {visibleFiles.map(f=>(
                  <ContentItem key={f._id} f={f} />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Status Bar */}
        <div className="xp-status">
          {visibleFiles.length} object(s)
          {storageUsage && ` · ${Math.ceil(storageUsage.used / 1024)} KB / ${Math.ceil(storageUsage.quota / 1024 / 1024)} MB`}
          {storageUsage && (
            <div
              role="progressbar"
              aria-label="Storage usage"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={storageUsage.usedPercent}
              style={{ width: "140px", height: "10px", marginLeft: "8px", border: "1px inset #808080", background: "#fff" }}
            >
              <div style={{ width: `${storageUsage.usedPercent}%`, height: "100%", background: "#316ac5" }} />
            </div>
          )}
        </div>

        {/* Context Menu */}
        {context && (
          <div className="context-menu" style={{top:context.y,left:context.x}} onMouseLeave={()=>setContext(null)}>
            {recycleBin ? (
              <>
                <div onClick={()=>handleContextAction("restore")}>Restore</div>
                <div onClick={()=>handleContextAction("permanent")}>Delete Permanently</div>
              </>
            ) : (
              <>
                <div onClick={()=>handleContextAction("rename")}>Rename</div>
                <div onClick={()=>handleContextAction("delete")}>Delete</div>
                <div onClick={()=>handleContextAction("cut")}>Cut</div>
                <div onClick={()=>handleContextAction("copy")}>Copy</div>
                <div onClick={()=>handleContextAction("download")}>Download</div>
                <div onClick={()=>handleContextAction("versions")}>Version History</div>
              </>
            )}
            <hr style={{margin:"2px 0",border:"none",borderTop:"1px solid #999",padding:0}} />
            <div onClick={()=>{setContext(null);const name=prompt("Folder name");if(name)fetch(`${API}/folder`,{method:"POST",credentials:"include",headers:{"Content-Type":"application/json"},body:JSON.stringify({name,parent:currentFolder})}).then(()=>load());}}>New Folder</div>
            <div onClick={()=>{setContext(null);const name=prompt("File name");if(name)fetch(`${API}/file`,{method:"POST",credentials:"include",headers:{"Content-Type":"application/json"},body:JSON.stringify({name,parent:currentFolder})}).then(()=>load());}}>New File</div>
          </div>
        )}

        {/* File Editor Modal */}
        {editingFile && (
          <div className="modal-overlay">
            <div className="editor-window">
              <div className="editor-title">{editingFile.name} - Notepad</div>
              <textarea
                className="editor-textarea"
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
              />
              <div className="editor-buttons">
                <button className="xp-btn" onClick={saveFile}>Save</button>
                <button className="xp-btn" onClick={() => { setEditingFile(null); setEditContent(""); }}>Close</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DndProvider>
  );
}