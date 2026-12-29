import React, { useCallback, useEffect, useState } from "react";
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
  const handleDelete = async (id) => { await fetch(`${API}/${id}`, { method: "DELETE", credentials: "include" }); load(); };
  const handleRename = async (id) => { const name = prompt("New name"); if(!name) return; await fetch(`${API}/rename/${id}`, { method:"PUT", credentials:"include", headers:{"Content-Type":"application/json"}, body:JSON.stringify({name}) }); load(); };
  const handleMove = async (id, newParent) => { await fetch(`${API}/move`, { method:"PUT", credentials:"include", headers:{"Content-Type":"application/json"}, body:JSON.stringify({id,newParent}) }); load(); };
  const handleCopy = async (id, newParent) => { await fetch(`${API}/copy`, { method:"POST", credentials:"include", headers:{"Content-Type":"application/json"}, body:JSON.stringify({id,newParent}) }); load(); };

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
    if(action==="copy") handleCopy(context.id, currentFolder);
    setContext(null);
  };

  const addressPath = currentFolder 
    ? getBreadcrumbs().map(f => f.name).join(" \\ ")
    : "My Computer";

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
          <button className="xp-btn" onClick={()=>{setCurrentFolder(null);}} title="Home">🏠 Home</button>
          <div className="toolbar-sep"></div>
          <button className={`xp-btn ${viewMode === "icon" ? "active" : ""}`} onClick={()=>setViewMode("icon")} title="Icon View">Icons</button>
          <button className={`xp-btn ${viewMode === "list" ? "active" : ""}`} onClick={()=>setViewMode("list")} title="List View">List</button>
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
                {files.filter(f=>String(f.parent)===String(currentFolder)).map(f=>(
                  <ContentItem key={f._id} f={f} />
                ))}
              </div>
            ) : (
              <div className="xp-list-view">
                {files.filter(f=>String(f.parent)===String(currentFolder)).map(f=>(
                  <ContentItem key={f._id} f={f} />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Status Bar */}
        <div className="xp-status">
          {files.filter(f=>String(f.parent)===String(currentFolder)).length} object(s)
        </div>

        {/* Context Menu */}
        {context && (
          <div className="context-menu" style={{top:context.y,left:context.x}} onMouseLeave={()=>setContext(null)}>
            <div onClick={()=>handleContextAction("rename")}>Rename</div>
            <div onClick={()=>handleContextAction("delete")}>Delete</div>
            <div onClick={()=>handleContextAction("copy")}>Copy</div>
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