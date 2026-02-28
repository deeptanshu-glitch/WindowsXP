# WinXP Reborn  
### A Fully Functional Browser-Based Windows XP Desktop Clone




🎯 Project Overview

**WinXP Reborn** is a fully functional, browser-based clone of the classic Windows XP desktop environment — rebuilt as a full-stack web application.

Our platform faithfully recreates the nostalgic XP aesthetic while delivering a modern, server-backed architecture where:

- 🖥️ Every user has an isolated desktop  
- 💾 All files are securely persisted on the backend  
- 🔐 Nothing critical lives only in local storage  

We combine:

- 🕰️ The nostalgia of early 2000s computing  
- ⚡ Modern full-stack architecture with secure authentication  




# 💡 What's The Problem

Modern web apps are powerful — but they lack the charm and simplicity of classic desktop environments.




### 🔎 Key Challenges

- ❌ **No Secure User Isolation**  
  Shared environments without authentication risk data leakage.

- ❌ **Superficial UI Replicas**  
  Most XP clones mimic visuals but lack full desktop behavior like:
  - Window z-ordering  
  - Resizing  
  - Real system applications
 

    

### ⚠️ Consequences

- No real multi-user support  
- No backend persistence  
- Limited interactivity  




🛠️ Our Solution

We built a full-stack Windows XP desktop simulation with real backend persistence and authentication.




## 1️⃣ User Authentication System 

- ✅ Secure Registration & Login  
- 🔒 Password hashing  
- 🧩 Session management  
- 👤 Each user gets a private, isolated desktop  
- 🛡️ All APIs protected with authentication middleware




## 2️⃣ XP UI Fidelity 

Pixel-faithful recreation of:

- 🌄 Classic XP wallpaper  
- 🟦 Taskbar with Start button  
- 📂 Start menu with XP styling  
- 🪟 Draggable & resizable windows  
- ➖ Minimize / ⬜ Maximize / ❌ Close controls  
- 🔝 Window stacking (z-index management)  
- 🖼️ XP-era iconography  

Inspired directly by the original Windows XP UI.




## 3️⃣ File Manager 

A fully functional file explorer system:

- 📁 Create files & folders  
- ✏️ Rename  
- 🗑️ Delete  
- 📦 Move & copy    
- 💾 Per-user backend persistence  
- 🗄️ Database + server file storage  

Each user's file system is securely sandboxed.




## 4️⃣ Notepad

A working clone of Notepad:

- 📂 Open text files from the file system  
- ✍️ Edit content  
- 💾 Save directly to backend  
- 📝 Plain text (.txt) support  
- 🔐 Real server-side persistence  




## 5️⃣ Internet Explorer (iframe) 

A browser-in-a-browser inspired by Internet Explorer:

- 🌐 Address bar  
- ▶️ Go button  
- 🧭 iframe-based rendering  
- ⚠️ Graceful handling of CORS / X-Frame-Options errors  
- 📢 Clear message when a site refuses embedding  




## 6️⃣ Classic Windows Game 

Implemented fully playable XP-era game:

- 🐍 Snake  

### Features:

- 🎯 Fully playable mechanics  
- 🧮 Score tracking  
- 💀 Game over logic  
- 🎨 XP-style UI  




## 7️⃣ Clippy (AI Assistant) (3/20)

A Clippy-style assistant inspired by Microsoft Office Assistant:

- 🤖 Powered by LLM API  
- 📎 Animated XP-style character  




# ⚙️ Technical Implementation

## 🧠 Backend

- Node.js / Express  
- MongoDB 
- Authentication middleware  
- Password hashing  
- Secure session management  
- Protected API routes  

🔐 All user-related endpoints require authentication.




## 💻 Frontend

- React / Vanilla JavaScript  
- Draggable & resizable window system  
- Z-index window manager  
- Backend state synchronization  
- XP-themed CSS styling  




## 🗄️ Data Persistence

- 👤 User accounts stored securely  
- 📂 Files & folders stored per-user  
- 🛡️ Server-side validation  




# ✅ Key Benefits & Opportunities

## 👩‍💻 For Users

- 🕰️ Nostalgic XP experience  
- 🌍 Multi-device file access  
- 🔐 Secure personal workspace  
- 🖥️ Fully interactive desktop in browser  




## 👨‍💻 For Developers

- 🚀 Demonstrates full-stack capability  
- 🔒 Authentication & authorization  
- 🪟 Complex UI state management  
- 🔄 Real-time API interaction  
- 🤖 AI integration  




# 🚀 Future Enhancements

- Tree view file System Navigation
- Full AI API Integration
- More XP Applications


  

# Team

-BUG SLAYERS
   - Deeptanshu Singh Negi
   - Ayush Sarkar
   - Harsh
   - Yashita  




# 🎥 Watch the Demo Video

🔗 Add your demo link here  

---

# 📚 References & Links

- 🔗 GitHub Repository  
- 📖 Windows XP UI Documentation  
- 📂 Full-Stack Authentication References  
- 🧠 LLM API Documentation  

---

⭐ If you like our project, don’t forget to star this repo!
